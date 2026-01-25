# ---- Base image ----
FROM node:20-alpine AS base
WORKDIR /app

# ---- Dependencies (cached) ----
FROM base AS deps
COPY package*.json ./
RUN npm ci

# ---- Build ----
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# --------------------------------------------------
# Ensure required env vars exist during BUILD time
# (Next prerender happens during `npm run build`)
# --------------------------------------------------
RUN test -n "$NEXT_PUBLIC_SUPABASE_URL" || (echo "ERROR: NEXT_PUBLIC_SUPABASE_URL is missing during Docker build" && exit 1)
RUN test -n "$NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY" || (echo "ERROR: NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY is missing during Docker build" && exit 1)
RUN test -n "$SUPABASE_SERVICE_ROLE_KEY" || (echo "ERROR: SUPABASE_SERVICE_ROLE_KEY is missing during Docker build" && exit 1)

# --------------------------------------------------
# Create .env.local inside the container
# using YOUR exact variable names
# --------------------------------------------------
RUN printf "NEXT_PUBLIC_SUPABASE_URL=%s\nNEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=%s\nSUPABASE_SERVICE_ROLE_KEY=%s\n" \
  "$NEXT_PUBLIC_SUPABASE_URL" \
  "$NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY" \
  "$SUPABASE_SERVICE_ROLE_KEY" \
  > .env.local

# (Optional) Debug once — REMOVE after it works
RUN echo "----- .env.local created in builder -----" \
 && sed 's/=.*/=***REDACTED***/' .env.local \
 && echo "----------------------------------------"

RUN npm run build

# ---- Runtime ----
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.* ./
COPY --from=builder /app/src ./src

EXPOSE 3000
CMD ["npm", "run", "start"]
