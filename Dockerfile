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

# ✅ Pull Render Secret File into the build context so Next can read it during prerender
# Render mounts secret files at /etc/secrets/<filename>
COPY /etc/secrets/.env.local ./.env.local

# Build Next.js
RUN npm run build

# ---- Runtime ----
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# (Optional but nice) also copy the env file into runtime container
# so Next has the same env file at runtime if needed
COPY /etc/secrets/.env.local ./.env.local

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.* ./
COPY --from=builder /app/src ./src

EXPOSE 3000
CMD ["npm", "run", "start"]
