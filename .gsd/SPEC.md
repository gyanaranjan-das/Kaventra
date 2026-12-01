# SPEC.md — KAVENTRA Project Specification

> **Status**: `FINALIZED`

## Vision
**KAVENTRA** is a unified, multi-tenant Project & Client Delivery Operating System that connects internal team execution (`Organization Workspace`) with external stakeholder approvals (`Client Portal`) and SaaS governance (`Platform Admin`), backed by strict PostgreSQL Row-Level Security (RLS), real-time collaboration, and a polished public marketing presence.

## Goals
1. **Complete Brand & Workspace Unification** — Align all repository folders, package scopes, documentation, and environment configuration under **KAVENTRA** with zero legacy `TAVRYQO` leakage in user-facing or developer-facing surfaces.
2. **Production-Grade Full-Stack Wiring** — Replace all remaining hardcoded `localhost:4000` calls and mock UI fallbacks in `web-workspace`, `web-portal`, and `web-admin` with environment-configured, contract-validated API calls.
3. **End-to-End Quality & CI Enforcement** — Remove silent CI fallbacks (`|| true`), pass all Vitest unit/architecture suites, Turborepo `lint`/`typecheck`/`build`, and Playwright E2E critical journeys.
4. **Release R6 Expansion** — Deliver post-GA capabilities: workflow automation builder, resource capacity forecasting, executive analytics dashboards, and enterprise SAML/SSO readiness.

## Non-Goals (Out of Scope)
- Rewriting the NestJS modular monolith into microservices.
- Breaking existing PostgreSQL 13-schema RLS boundaries or `PlatformService.getRoadmapRegister()` contract compatibility.
- Installing third-party animation frameworks outside `motion/react`.

## Constraints
- **Monorepo**: `pnpm@9.1.0` + `turbo@^2.0.0` with strict workspace boundaries.
- **Security**: All tenant data must enforce `set_config` RLS and zero-leakage Client Portal projections.
- **Solo + AI Execution**: All plans must be atomic (2–3 tasks max per plan) with verifiable CLI/HTTP/test outputs.

## Success Criteria
- [ ] Root project directory and documentation reflect **KAVENTRA** cleanly.
- [ ] Zero hardcoded `http://localhost:4000` URLs in frontend production code paths (all use `NEXT_PUBLIC_API_URL` / `@tavryqo/api-client`).
- [ ] `pnpm turbo run lint typecheck build` passes across all 15 workspace packages with 0 errors.
- [ ] All Vitest suites (`tests/`, `packages/`) and Playwright E2E journeys (`e2e/`) pass without masked CI failures.

---

*Last updated: 2026-12-01*
