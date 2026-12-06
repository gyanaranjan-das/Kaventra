# TAVRYQO-SLD-005: Backend Module Architecture

**Status:** Approved (`SLD v0.1`)

## Final Architectural Clarifications
1. **NestJS Modular Monolith**: Nine domain modules (`identity`, `organization`, `projects`, `collaboration`, `client`, `resources`, `analytics`, `automation`/`integrations`, `platform` + `authorization`/`billing`) in `apps/backend/src/`.
2. **Automated Module Boundaries**: `npm run test:boundaries` (`apps/backend/scripts/check-module-boundaries.mjs`) verifies cross-module isolation.
3. **Database Ownership**: Shared PostgreSQL database with clear per-module table ownership.
4. **Independent API & Worker Entry Points**:
   - API: `apps/backend/src/main.ts`
   - Worker: `apps/backend/src/worker/main.ts` (`npm run start:worker`)
5. **Centralized Entitlement Engine**: `PlatformService.getOrganizationEntitlements` computes effective plan entitlements (`FREE`, `PRO`, `BUSINESS`, `ENTERPRISE`).
