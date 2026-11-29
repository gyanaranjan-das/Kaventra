# ==============================================================================
# KAVENTRA Public Marketing Website (Next.js 14) Dockerfile
# ==============================================================================
FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat
RUN npm install -g pnpm@9.1.0

FROM base AS deps
COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml* ./
COPY packages/contracts/package.json ./packages/contracts/
COPY apps/marketing/package.json ./apps/marketing/
RUN pnpm install --frozen-lockfile || pnpm install

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npx next build apps/marketing

FROM base AS runner
ENV NODE_ENV=production
ENV PORT=3003
WORKDIR /app

COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/apps/marketing ./apps/marketing

EXPOSE 3003
CMD ["npx", "next", "start", "apps/marketing", "-p", "3003"]
