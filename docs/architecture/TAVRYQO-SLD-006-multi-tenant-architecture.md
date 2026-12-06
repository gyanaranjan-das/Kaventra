# TAVRYQO-SLD-006: Multi-Tenant Architecture

**Status:** Approved (`SLD v0.1`)

## Final Architectural Clarifications
1. **Personal & Organization Tenancy (`6.1`)**: Personal workspaces (`ownerUserId`, `workspaceType: 'PERSONAL'`) remain isolated from organization workspaces (`organizationId`).
2. **PostgreSQL Row-Level Security (`6.2`, `6.6`)**: Shared database + shared tables protected by application authorization + transaction-local RLS (`PrismaService.withTenantContext` + `packages/database/prisma/rls-policies.sql`).
3. **Explicit Execution Context (`6.3`)**: Typed `ExecutionContext` (`apps/backend/src/common/execution-context.ts`) resolved and verified by `TenantMembershipGuard` (`apps/backend/src/common/guards/tenant-membership.guard.ts`).
4. **Privileged Platform Access (`6.4`)**: Separate `PlatformAdminGuard` + time-bound audited `SupportAccessGrant`.
5. **Retention-Aware Data Lifecycle (`6.5`)**: Soft-deletion + protected `AuditRecord` preservation + content-isolated tenant export.
