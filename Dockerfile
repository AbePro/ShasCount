# ---- Base image ----
FROM node:20-alpine AS base
WORKDIR /app

# ---- Dependencies (install once, cached) ----
FROM base AS deps
COPY package*.json ./
RUN npm ci

# ---- Build ----
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# ✅ Create .env.local inside the container for Next build
# (Render Environment variables must be set in the Render dashboard)
RUN printf "SUPABASE_URL=%s\nSUPABASE_ANON_KEY=%s\nNEXT_PUBLIC_SUPABASE_URL=%s\nNEXT_PUBLIC_SUPABASE_ANON_KEY=%s\n" \
  "$SUPABASE_URL" "$SUPABASE_ANON_KEY" "$NEXT_PUBLIC_SUPABASE_URL" "$NEXT_PUBLIC_SUPABASE_ANON_KEY" \
  > .env.local

# Build Next.js
RUN npm run build

# ---- Runtime (small + secure) ----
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
