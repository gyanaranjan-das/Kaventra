# Changelog

All notable changes to **KAVENTRA** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-11-25

### Added
- **Monorepo Architecture (TVQ-REP-001):**
  - Turborepo task graph and pnpm workspace scaffolding across 4 applications and 4 shared packages.
- **Database & Multi-Tenancy (TVQ-TLD-001 / Phase 5):**
  - Synced 13 PostgreSQL domain schemas (`identity`, `organization`, `authorization`, `projects`, `collaboration`, `client`, `resources`, `analytics`, `integrations`, `automation`, `billing`, `platform`, `audit`).
  - Row-Level Security (RLS) policies with transaction-local context (`app.workspace_id`).
- **Backend Modular Monolith:**
  - NestJS 10.x backend with OpenAPI 3.1 Swagger documentation at `/api/docs`.
  - Identity service with Argon2id password hashing and WebAuthn FIDO2 passkey authentication.
  - Cycle-free DAG task dependency engine with DFS cycle loop detection.
  - S3 file vault with multipart upload init and quarantine clearance.
  - Transactional Outbox dispatcher with polling and HMAC-SHA256 signed webhooks.
  - Billing service with tiered quotas, Stripe checkout sessions, and webhook handler.
  - Platform operator support grants with 120-minute expiration caps.
  - Automated database backup snapshot and 365-day cold archive retention engine (`pnpm db:backup`).
- **Three Next.js 14 Frontend Applications:**
  - **Organization Workspace (Port 3000):** Kanban board, Gantt timeline, Team Capacity heatmap, Realtime Chat, S3 Vault, Automations, Billing, and Security & Passkeys dashboard.
  - **Client Portal (Port 3001):** Flow 8 active deliverable review room, version comparison diffs (v2.0 vs v2.1), and Flow 6 reviewer onboarding (`/accept-invite`).
  - **Platform Super Admin (Port 3002):** System metrics, tenant directory, security audit log explorer, and in-UI database backup execution trigger.
- **Containerization & CI/CD:**
  - Multi-stage production `Dockerfile`s and `docker-compose.prod.yml`.
  - GitHub Actions CI workflow in `.github/workflows/ci.yml`.
  - Master 13-engine verification test suite in `packages/database/src/verify-endpoints.js`.
