# ==============================================================================
# KAVENTRA Platform Super Admin (Next.js 14) Dockerfile
# ==============================================================================
FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat
RUN npm install -g pnpm@9.1.0

# 1. Dependencies Stage
FROM base AS deps
COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml* ./
COPY packages/database/package.json ./packages/database/
COPY packages/contracts/package.json ./packages/contracts/
COPY packages/api-client/package.json ./packages/api-client/
COPY packages/ui/package.json ./packages/ui/
COPY apps/web-admin/package.json ./apps/web-admin/
RUN pnpm install --frozen-lockfile || pnpm install

# 2. Builder Stage
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1
RUN npx next build apps/web-admin

# 3. Runner Stage
FROM base AS runner
ENV NODE_ENV=production
ENV PORT=3002
WORKDIR /app

COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/apps/web-admin ./apps/web-admin

EXPOSE 3002

CMD ["npx", "next", "start", "apps/web-admin", "-p", "3002"]
