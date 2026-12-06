# TAVRYQO-SLD-004: Application and Interface Architecture

**Status:** Approved (`SLD v0.1`)

## Frontend Applications
| Application | Directory | Deployment |
| :--- | :--- | :--- |
| Organization Workspace | `apps/web-workspace` | Independent Next.js + TypeScript |
| Client Portal | `apps/web-portal` | Independent Next.js + TypeScript |
| Platform Super Admin | `apps/web-admin` | Independent Next.js + TypeScript |

## Shared Packages & State Management
- **Shared Packages**: `packages/ui`, `packages/contracts`, `packages/query-core` (including `createTavryqoApiClient`), `packages/database`.
- **State**: TanStack Query (server state), Zustand (global client state), React state (local UI), React Hook Form / schema validation (forms).
- **Sessions**: `HttpOnly`, `SameSite=Lax` cookie-based sessions (`tavryqo_session`) with sliding refresh (`POST /api/v1/auth/refresh`) and `FE-SEC-001`–`FE-SEC-010`.
