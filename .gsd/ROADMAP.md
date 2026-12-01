---
milestone: KAVENTRA v1.1 (Post-GA Hardening & R6)
version: 1.1.0
updated: 2026-12-01T20:46:00+05:30
---

# Roadmap

> **Current Phase:** 1 - Rebrand & Environment Hardening
> **Status:** planning

## Must-Haves (from SPEC)

- [ ] Root folder, documentation, and internal package references unified under **KAVENTRA**
- [ ] Zero hardcoded `http://localhost:4000` URLs in frontend production code paths
- [ ] All 15 monorepo packages pass `lint`, `typecheck`, `build`, and Vitest suites
- [ ] Unmasked CI/CD pipeline and passing Playwright E2E critical journeys
- [ ] Release R6 expansion features (Automation, Capacity Forecasting, Executive Analytics)

---

## Phases

### Phase 1: Rebrand & Environment Hardening
**Status:** 🔄 In Progress
**Objective:** Complete the KAVENTRA brand/folder migration, update root metadata and docs, and eliminate hardcoded `localhost` URLs in frontend apps.
**Requirements:** REQ-BRAND-01, REQ-ENV-01

**Plans:**
- [ ] Plan 1.1: Rename project folder to `KAVENTRA`, update `README.md` / `package.json` metadata, and centralize API base URLs
- [ ] Plan 1.2: Audit and migrate remaining `@tavryqo/*` package scopes to `@kaventra/*` (or lock compatibility aliases)

---

### Phase 2: Workspace, Portal & Admin Live API Parity
**Status:** ⬜ Not Started
**Objective:** Replace remaining mock/seed placeholders in `web-workspace`, `web-portal`, and `web-admin` with live backend REST + Socket.IO queries via `query-core`.
**Depends on:** Phase 1
**Requirements:** REQ-WS-01, REQ-PT-01, REQ-AD-01

**Plans:**
- [ ] Plan 2.1: Wire `web-workspace` Files Vault & Project Workspace views to live S3/Projects APIs
- [ ] Plan 2.2: Verify `web-portal` tokenized review room, deliverable sign-off, and zero-leakage projection boundaries
- [ ] Plan 2.3: Wire `web-admin` tenant directory, support grants, and outbox/WAL telemetry to live `platform` endpoints

---

### Phase 3: Quality Gates, E2E & CI Enforcement
**Status:** ⬜ Not Started
**Objective:** Remove silent CI fallbacks (`|| true`), stabilize all Vitest architectural/unit tests, and validate all 4 Playwright E2E critical journeys against live services.
**Depends on:** Phase 2
**Requirements:** REQ-QA-01, REQ-CI-01

**Plans:**
- [ ] Plan 3.1: Harden `.github/workflows/ci.yml` and verify `turbo run lint typecheck build` + Vitest suite
- [ ] Plan 3.2: Execute and pass all Playwright E2E specs (`01-auth` through `04-platform-support-grant`)

---

### Phase 4: Release R6 Expansion & Production Launch
**Status:** ⬜ Not Started
**Objective:** Deliver post-GA R6 capabilities (workflow automation builder, resource capacity forecasting, executive analytics) and validate Docker production topology.
**Depends on:** Phase 3
**Requirements:** REQ-R6-01, REQ-OPS-01

**Plans:**
- [ ] Plan 4.1: Workflow Automation Rule Builder & Trigger Engine UI (`web-workspace` + `automation` module)
- [ ] Plan 4.2: Resource Capacity Forecasting & Executive Analytics Dashboards (`analytics` + `resources`)
- [ ] Plan 4.3: Production Docker Compose & PITR/Health Gate Verification

---

## Progress Summary

| Phase | Status | Plans | Complete |
|-------|--------|-------|----------|
| 1 | 🔄 | 0/2 | 0% |
| 2 | ⬜ | 0/3 | 0% |
| 3 | ⬜ | 0/2 | 0% |
| 4 | ⬜ | 0/3 | 0% |

---

## Timeline

| Phase | Started | Completed | Duration |
|-------|---------|-----------|----------|
| 1 | 2026-12-01 | — | — |
| 2 | — | — | — |
| 3 | — | — | — |
| 4 | — | — | — |
