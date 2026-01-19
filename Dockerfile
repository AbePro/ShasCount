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
# Build Next.js
RUN npm run build

# ---- Runtime (small + secure) ----
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

# Copy only what we need to run the built app
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public

# If you have next.config.* or other runtime files, copy them too:
COPY --from=builder /app/next.config.* ./
COPY --from=builder /app/src ./src

EXPOSE 3000

# Render sets PORT, Next uses 3000 by default, so map it:
ENV PORT=3000

CMD ["npm", "run", "start"]
