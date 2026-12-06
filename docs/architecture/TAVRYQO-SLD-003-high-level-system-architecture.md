# TAVRYQO-SLD-003: High-Level System Architecture

**Status:** Approved (`SLD v0.1`)

## Final Architectural Clarifications
- **Identity**: Central TAVRYQO identity (`IdentityService`) with pluggable OAuth/SSO providers.
- **API Entry**: Dedicated API gateway boundary with backend authorization (`SessionAuthGuard`, `PlatformAdminGuard`, hybrid RBAC).
- **Tenant Isolation**: Application-level authorization + PostgreSQL Row-Level Security (`PrismaService.withTenantContext`).
- **Realtime**: Integrated backend `RealtimeGateway` over Socket.IO.
- **File Storage**: Private object storage with signed, time-limited download access (`ResourcesService`).
