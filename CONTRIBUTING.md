# Contributing to KAVENTRA

Thank you for your interest in contributing to **KAVENTRA: The Unified Project & Client Delivery Operating System**.

## 1. Monorepo Architecture & Principles (TVQ-REP-001)

KAVENTRA is maintained as a single monorepository with strictly bounded workspaces:
- `apps/web-workspace`: Internal team delivery workspace (Next.js 14, port 3000)
- `apps/web-portal`: External client review room and sign-offs (Next.js 14, port 3001)
- `apps/web-admin`: Platform operator console and dual-custody mode (Next.js 14, port 3002)
- `apps/backend`: NestJS modular monolith API with 13 PostgreSQL domain schemas (port 4000)
- `packages/database`: Canonical Prisma schema, SQL migrations, and seed assets
- `packages/contracts`: Shared Zod validation schemas and CloudEvents contracts
- `packages/api-client`: OpenAPI-generated typed API clients
- `packages/ui`: Accessible presentation primitives (Radix UI + Tailwind CSS)

### Strict Boundary Rules
- **No Database Imports in Browser Code:** `@tavryqo/database` is strictly server-side. Frontends communicate with the backend exclusively via REST/WebSocket APIs.
- **Client Projection Isolation:** External client portals consume purpose-built projections with zero exposure of internal workspace chatter, profit margins, or unassigned tasks.

## 2. Commit Message Convention

All commits must adhere to [Conventional Commits](https://www.conventionalcommits.org/):
```
<type>(<scope>): <short description>
```
Valid types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`.

## 3. Local Development Workflow

```bash
# Install dependencies
pnpm install

# Start database, cache & storage services
docker-compose up -d

# Generate Prisma client across 13 schemas & apply migrations
pnpm db:generate
pnpm db:migrate

# Seed development dataset
pnpm db:seed

# Run all 4 services concurrently
pnpm dev
```

## 4. Verification Suite

Before submitting pull requests, run the master endpoint verification suite:
```bash
npm run verify
```
All 13 core engines and API routes must pass with HTTP 200/201.
