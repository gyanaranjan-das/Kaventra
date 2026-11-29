# KAVENTRA

# Repository and Monorepo Specification

**Document ID:** TVQ-REP-001  
**Version:** 1.0  
**Format:** Markdown  
**Document type:** Repository architecture and engineering specification  
**Parent documents:** KAVENTRA Project-Level Description; KAVENTRA Technical Level Description  
**Applies to:** All frontend applications, backend modules, shared packages, database assets, workers, infrastructure definitions, scripts and engineering documentation

> **Document status and interpretation:** This document translates KAVENTRA's established one-repository architecture, npm workspaces and Turborepo baseline into a practical repository structure and set of dependency rules. It is a repository specification, not evidence that the repository has already been created. Directory and package names below form the proposed canonical implementation layout. Where an existing, more specific approved repository decision defines a name or path differently, preserve that decision and update this document to match it. Items marked **TBD** require a deliberate implementation choice; they must not be guessed in source code.

---

## 1. Purpose

This document defines how the KAVENTRA source code, applications, backend modules, shared packages, database assets, generated artifacts, documentation and infrastructure configuration are organized in one monorepository.

It establishes:

1. The purpose and boundaries of the repository.
2. The responsibilities of each top-level directory.
3. The three frontend application workspaces.
4. The backend and background-processing code organization.
5. Shared package ownership and dependency rules.
6. The central database package and Prisma generation strategy.
7. Workspace dependency and import conventions.
8. Root-level configuration and development scripts.
9. Turborepo task orchestration and caching expectations.
10. Coding standards, testing and quality gates.
11. Environment configuration and secret-handling rules.
12. CI/CD, build and deployment boundaries.
13. Repository maintenance, contribution and change-management rules.

The objective is to keep one coherent engineering codebase without turning it into one inseparable application. The applications remain independently buildable and deployable. The backend remains a modular monolith. Shared packages are introduced only where a clear reuse or contract boundary exists.

## 2. Repository objectives

| Objective | Repository requirement |
|---|---|
| One source repository | Maintain the product's applications, backend, packages, database assets, infrastructure and documentation in one Git repository. |
| Independent applications | Keep the Organization Workspace, Client Portal and Platform Super Admin as distinct Next.js application workspaces. |
| Backend modularity | Keep backend business domains inside a modular monolith with explicit module ownership. |
| Controlled reuse | Put reusable code in purpose-specific packages rather than creating arbitrary shared folders. |
| Independent deployment | Allow each frontend application and backend runtime to have its own build and deployment target. |
| Central database access | Maintain one canonical Prisma schema and generated Prisma Client strategy in `packages/database`. |
| Contract consistency | Generate frontend API clients from the canonical OpenAPI contract. |
| Security boundaries | Prevent browser applications from importing database clients, private credentials or privileged server code. |
| Reproducible builds | Pin toolchain versions and commit the npm lockfile. |
| Maintainability | Enforce TypeScript strict mode, linting, formatting, test conventions and dependency rules. |
| Traceability | Keep implementation documentation and architecture decisions version-controlled with the code. |

## 3. Repository architecture decisions

The following decisions establish the repository baseline.

| Area | Decision |
|---|---|
| Repository model | One monorepository for KAVENTRA. |
| Package manager | npm with npm workspaces. |
| Monorepo task orchestration | Turborepo. |
| Frontend applications | Three separately deployable Next.js applications using React and TypeScript. |
| Backend | NestJS and TypeScript, organized as a modular monolith. |
| Background processing | Independently runnable worker entry point(s) using the same backend codebase and domain contracts. |
| Database package | One central package named `packages/database` owns the canonical Prisma schema, migrations, seed assets and generated client access. |
| API contracts | OpenAPI is the source contract for generated TypeScript API clients. |
| Frontend validation | Zod is used where runtime validation is required, with clear ownership to avoid duplicate contract definitions. |
| Backend tests | Jest. |
| Frontend unit/component tests | Vitest and React Testing Library. |
| Browser end-to-end tests | Playwright. |
| Code quality | TypeScript strict mode, ESLint and Prettier. |
| Commit convention | Conventional Commits. |

Exact Node.js, npm, Next.js, React, NestJS, Prisma and Turborepo versions must be pinned in repository configuration after compatibility is verified. This document intentionally does not invent version numbers.

## 4. Repository boundary

The monorepository contains the source required to develop, test, package and operate KAVENTRA. It does not mean every runtime component must be deployed together.

The repository includes:

- Three user-facing web applications.
- The NestJS backend application and its business modules.
- Worker entry points for asynchronous processing.
- Shared frontend and backend-safe packages.
- The central database package.
- Generated API clients and their generation configuration.
- Product, technical and implementation documentation.
- Infrastructure and deployment definitions.
- Repository automation and maintenance scripts.
- Root configuration and CI workflows.

The repository does **not** place production secrets, customer data, uploaded customer files, database dumps, private credentials or runtime-generated artifacts under version control.

## 5. Canonical top-level structure

The following is the proposed canonical repository layout.

```text
KAVENTRA/
|
+-- apps/
|   +-- organization-workspace/       # Primary customer workspace application
|   +-- client-portal/                # External client application
|   +-- platform-admin/               # KAVENTRA platform administration application
|   +-- backend/                      # NestJS modular monolith and runtime entry points
|
+-- packages/
|   +-- ui/                           # Shared, application-neutral UI primitives
|   +-- design-tokens/                # Shared visual tokens and theme definitions
|   +-- api-client/                   # Generated TypeScript API clients
|   +-- validation/                   # Reusable runtime validation utilities where justified
|   +-- shared-types/                 # Non-sensitive, cross-package types
|   +-- frontend-config/              # Shared frontend tooling configuration
|   +-- testing/                      # Shared test utilities and fixtures
|   +-- database/                     # Prisma schema, migrations, seeds and central client
|
+-- docs/
|   +-- product/                      # Project-level and software-level documentation
|   +-- architecture/                 # Technical architecture and architecture decisions
|   +-- repository/                   # Repository and monorepo specification
|   +-- backend/                      # Backend module and implementation specifications
|   +-- frontend/                     # UI/UX and frontend implementation specifications
|   +-- database/                     # Database detailed design and ERDs
|   +-- api/                          # API specification and OpenAPI source artifacts
|   +-- events-workers/               # Event catalogue and worker contracts
|   +-- storage/                      # File and object-storage specifications
|   +-- security/                      # Security and privacy specifications
|   +-- infrastructure/               # Infrastructure and deployment specifications
|   +-- operations/                   # Monitoring, backup, recovery and runbooks
|   +-- testing/                      # Cross-system testing and acceptance
|   +-- implementation/               # Implementation sequence and release plan
|
+-- infrastructure/                  # Infrastructure-as-code and deployment configuration
|   +-- environments/                 # Environment-specific non-secret configuration
|   +-- containers/                   # Dockerfiles and container support files
|   +-- deployment/                   # Deployment manifests and platform configuration
|   +-- monitoring/                    # Monitoring and alert configuration
|
+-- scripts/                         # Repository-level development and maintenance scripts
|
+-- .github/
|   +-- workflows/                    # CI and release automation
|   +-- ISSUE_TEMPLATE/               # Issue templates, if public/internal workflow uses them
|   +-- PULL_REQUEST_TEMPLATE.md
|
+-- .editorconfig
+-- .gitignore
+-- .npmrc
+-- .nvmrc or .node-version           # Exact choice to be standardized
+-- .prettierignore
+-- .prettierrc.json
+-- eslint.config.*                   # Root lint configuration where appropriate
+-- package.json                      # Root workspace manifest and scripts
+-- package-lock.json                 # Canonical npm dependency lockfile
+-- turbo.json                        # Turborepo task graph
+-- tsconfig.base.json                # Shared TypeScript compiler baseline
+-- README.md                         # Repository entry point
+-- CONTRIBUTING.md                  # Contributor and development workflow
+-- SECURITY.md                       # Security reporting and handling policy
+-- CHANGELOG.md                      # Release-level change history, if maintained centrally
+-- LICENSE                           # Only after the project license is established
```

This tree is intentionally organized by deployable applications, shared packages, documentation and infrastructure. It is not a mirror of the PostgreSQL schema list. Database schemas and backend modules remain organized according to domain ownership within their own canonical specifications.

## 6. Applications under `apps/`

Each directory under `apps/` represents a deployable application or runtime entry point. Applications may use shared packages, but they retain their own composition, route tree, configuration and deployment lifecycle.

### 6.1 `apps/organization-workspace/`

**Purpose:** Primary KAVENTRA application for personal users, organization owners and administrators, workspace members, teams and project participants.

Responsibilities include:

- Account and workspace context.
- Organization, workspace, team and membership experiences.
- Projects, tasks, workflows, milestones and dependencies.
- Collaboration, channels, messages and notifications.
- Provider-side client management and explicit client sharing configuration.
- Deliverable preparation and submission.
- Resources, allocations and time tracking.
- Files, folders, documents and asset collections.
- Analytics and reporting views.
- Integration and automation interfaces.
- Billing and usage surfaces where the actor is authorized.

Suggested application structure:

```text
apps/organization-workspace/
|
+-- public/
+-- src/
|   +-- app/                         # Next.js App Router routes and layouts
|   +-- features/
|   |   +-- identity/
|   |   +-- workspace-context/
|   |   +-- organizations/
|   |   +-- teams/
|   |   +-- projects/
|   |   +-- collaboration/
|   |   +-- clients/
|   |   +-- deliverables/
|   |   +-- resources/
|   |   +-- files/
|   |   +-- analytics/
|   |   +-- automation/
|   |   +-- integrations/
|   |   +-- billing/
|   |   +-- settings/
|   +-- components/                  # Application-level composition
|   +-- lib/                         # Application-specific adapters and utilities
|   +-- styles/
|   +-- test/
+-- next.config.*
+-- tsconfig.json
+-- package.json
```

Feature folders own page-specific composition and client interactions. They must consume API contracts and backend behavior rather than recreate server-side business rules.

### 6.2 `apps/client-portal/`

**Purpose:** Dedicated external application for invited client contacts, client administrators, reviewers and viewers.

Responsibilities include:

- Client sign-in and identity flows.
- Client organization and contact context.
- Viewing explicitly shared projects and approved project information.
- Viewing deliverables and immutable versions.
- Submitting reviews, comments, feedback and revision requests.
- Completing assigned approval actions.
- Accessing explicitly shared files and documents.
- Viewing client-facing activity and notifications.

Suggested application structure:

```text
apps/client-portal/
|
+-- public/
+-- src/
|   +-- app/
|   +-- features/
|   |   +-- identity/
|   |   +-- client-context/
|   |   +-- shared-projects/
|   |   +-- deliverables/
|   |   +-- reviews/
|   |   +-- approvals/
|   |   +-- files/
|   |   +-- notifications/
|   |   +-- profile/
|   +-- components/
|   +-- lib/
|   +-- styles/
|   +-- test/
+-- next.config.*
+-- tsconfig.json
+-- package.json
```

**Mandatory boundary:** The Client Portal must use client-specific API DTOs and backend projections. It must not import internal Organization Workspace pages and rely on hiding internal-only fields. Shared UI primitives are acceptable; shared internal business-page components are not acceptable where they risk exposing provider-side data or actions.

A project identifier or file identifier does not authorize access. The backend must validate client membership, explicit project visibility, access grants and the requested resource scope.

### 6.3 `apps/platform-admin/`

**Purpose:** Restricted application for authorized KAVENTRA platform operators.

Responsibilities include:

- Platform account and tenant administration.
- Platform configuration and feature controls.
- Billing and plan administration within platform permissions.
- Platform security and audit investigation.
- Controlled customer-support access workflows.
- Service and background-processing operational views.
- Restricted operational actions and administration.

Suggested application structure:

```text
apps/platform-admin/
|
+-- public/
+-- src/
|   +-- app/
|   +-- features/
|   |   +-- platform-auth/
|   |   +-- tenants/
|   |   +-- accounts/
|   |   +-- subscriptions/
|   |   +-- entitlements/
|   |   +-- feature-management/
|   |   +-- support-access/
|   |   +-- security-events/
|   |   +-- audit/
|   |   +-- operations/
|   +-- components/
|   +-- lib/
|   +-- styles/
|   +-- test/
+-- next.config.*
+-- tsconfig.json
+-- package.json
```

Platform privileges do not grant standing access to customer content. Tenant-content access must be authorized by a valid, purpose-limited and time-bound support grant. Support mode must be clearly identified in the interface and audited.

### 6.4 `apps/backend/`

**Purpose:** NestJS modular monolith serving the three frontend applications, external API clients and integration adapters.

The backend owns:

- Authentication and session validation.
- Authorization and resource-level policy evaluation.
- Tenant and application context resolution.
- Entitlement and usage enforcement.
- Business use cases and domain rules.
- PostgreSQL access through module-owned repositories.
- API DTO validation and response mapping.
- WebSocket authorization and event delivery.
- Provider adapters and integration credential use.
- Transactional Outbox creation and event publication coordination.
- Background job and worker bootstrapping.
- Audit and security event production.

Suggested backend layout:

```text
apps/backend/
|
+-- src/
|   +-- main.ts                      # HTTP/API bootstrap
|   +-- worker.main.ts               # Worker bootstrap, if workers share this workspace
|   +-- app.module.ts
|   +-- config/
|   +-- common/
|   |   +-- context/
|   |   +-- decorators/
|   |   +-- errors/
|   |   +-- guards/
|   |   +-- interceptors/
|   |   +-- logging/
|   |   +-- pipes/
|   |   +-- telemetry/
|   +-- modules/
|   |   +-- identity/
|   |   +-- organization/
|   |   +-- authorization/
|   |   +-- projects/
|   |   +-- collaboration/
|   |   +-- client/
|   |   +-- resources/
|   |   +-- analytics/
|   |   +-- integrations/
|   |   +-- automation/
|   |   +-- billing/
|   |   +-- platform/
|   |   +-- audit/
|   +-- realtime/
|   +-- integrations-runtime/
|   +-- workers/
|   +-- health/
|   +-- test/
+-- test/
+-- nest-cli.json
+-- tsconfig.json
+-- package.json
```

The names above reflect the established business-domain map. The exact module folder and layer names must match the Backend Schema and Module Design specification.

### 6.5 Worker execution model

Background processing is part of the backend platform. It does not create a new microservice boundary for every worker.

Worker responsibilities include:

- Transactional Outbox publishing.
- Event consumption and Inbox processing.
- Notification and email delivery.
- File processing, scanning and preview generation.
- Integration synchronization.
- Automation execution.
- Analytics refresh and report generation.
- Retention, archival and reconciliation.
- Scheduled billing and usage operations where specified.

The initial repository may use a separate worker bootstrap entry point inside `apps/backend`, producing a separately runnable process from the same codebase. This avoids duplicating business logic or importing another application workspace's private source code.

If operational requirements later demand a separate `apps/workers` workspace, it must be introduced through an explicit repository change. The worker runtime must continue to use the same module-owned application contracts and must not duplicate domain logic.

---

## 7. Shared packages under `packages/`

A shared package is created when code has a stable purpose, a clear owner and more than one legitimate consumer. A shared package must not become a dumping ground for miscellaneous helpers or an indirect way to bypass module ownership.

Packages should use a consistent internal naming convention such as `@tavryqo/<package-name>`. The exact package names are part of the repository implementation and must be reflected consistently in `package.json` exports and TypeScript configuration.

### 7.1 `packages/ui/`

**Purpose:** Application-neutral presentation primitives and reusable UI composites.

Potential contents:

- Button, input, select, checkbox and form primitives.
- Dialog, popover, dropdown and tooltip primitives.
- Typography, icon and surface components.
- Table primitives and generic data-display elements.
- Accessible interaction primitives.

Rules:

- Do not place project, task, billing or client business workflows in this package.
- Do not place API calls, data repositories or server actions in generic UI primitives.
- Do not place application-specific navigation or access policy in shared primitives.
- Keep components accessible and themeable.
- Do not expose privileged or server-only code to browser bundles.

Application-specific compositions belong in the owning application or feature module.

### 7.2 `packages/design-tokens/`

**Purpose:** Shared design variables used by the three applications.

Potential contents:

- Color tokens.
- Typography tokens.
- Spacing and sizing tokens.
- Border, radius and shadow tokens.
- Breakpoints and responsive variables.
- Theme definitions and CSS custom properties.

The exact token values are governed by the Design System document. The package provides a technically consumable representation of those values. It must not become a second source of truth separate from the design-system specification and design assets.

### 7.3 `packages/api-client/`

**Purpose:** Generated TypeScript clients for the KAVENTRA API.

Responsibilities:

- Hold generated endpoint types and request/response models.
- Provide configured API client entry points or typed service interfaces as defined by the API architecture.
- Preserve API version and generation metadata.
- Support the three frontend applications without exposing backend persistence models.

Rules:

- Generated code must be reproducible from the canonical OpenAPI source.
- Manual edits to generated files are prohibited.
- API contract changes require regeneration and contract checks.
- Do not place private credentials or backend-only provider clients in this package.
- Do not duplicate Prisma models or internal domain entities in frontend-facing types.

### 7.4 `packages/validation/`

**Purpose:** Reusable runtime validation utilities where there is a clear cross-application requirement.

Potential contents:

- Shared form validation primitives.
- Common scalar validators.
- Safe parsing helpers.
- Schemas intentionally shared at a public application boundary.

Rules:

- The backend remains authoritative for server-side validation.
- API request and response contracts must remain governed by OpenAPI/API specifications.
- Do not independently maintain duplicate schemas that can drift from backend DTOs.
- Do not move sensitive server-side business validation into a browser-consumable package merely to share code.

### 7.5 `packages/shared-types/`

**Purpose:** Small, non-sensitive types that are genuinely shared across multiple packages.

Suitable examples:

- Generic identifiers and pagination primitives.
- Shared non-secret enum representations where contract ownership is clear.
- Correlation metadata types where multiple applications require the same public shape.

Not suitable:

- Prisma-generated model types.
- Database repository types.
- Private domain entities.
- Authentication secrets or provider token models.
- A copy of every backend TypeScript interface.

Prefer generated API contract types over hand-maintained duplicates.

### 7.6 `packages/frontend-config/`

**Purpose:** Shared frontend configuration that is safe for frontend applications to consume.

Potential contents:

- Shared ESLint configuration for frontend workspaces.
- Shared TypeScript frontend configuration.
- Shared PostCSS or styling configuration where needed.
- Shared build conventions.

Server-only configuration, database secrets and backend runtime settings do not belong here.

### 7.7 `packages/testing/`

**Purpose:** Shared test utilities that improve consistency without coupling application behavior.

Potential contents:

- Reusable test data builders that contain no production data.
- Mock API helpers.
- Shared test render utilities.
- Common Playwright fixtures where cross-application reuse is legitimate.
- Test-only factories and deterministic identifiers.

Rules:

- Production code must not depend on this package.
- Fixtures must not contain real customer data, credentials or private information.
- Test helpers must preserve tenant isolation and permission boundaries rather than bypass them.

### 7.8 `packages/database/`

**Purpose:** Central database package and Prisma ownership boundary.

This package is server-side only.

Responsibilities:

- Canonical Prisma schema.
- Generated Prisma Client strategy.
- Prisma migrations.
- Reviewed custom SQL migrations.
- Seed definitions.
- Database utility code that is genuinely cross-module infrastructure.
- Database test setup utilities where appropriate.

Suggested structure:

```text
packages/database/
|
+-- prisma/
|   +-- schema.prisma
|   +-- migrations/
|   +-- seed.ts
|   +-- seed-data/
+-- src/
|   +-- client.ts
|   +-- transaction.ts
|   +-- security-context.ts
|   +-- types.ts
+-- test/
+-- package.json
+-- tsconfig.json
```

Database architecture rules:

1. Use one central generated Prisma Client strategy.
2. Maintain one canonical Prisma schema with the approved PostgreSQL schemas.
3. Use the Prisma multi-schema feature supported by the pinned Prisma version.
4. Map models and fields explicitly to physical schemas and table/column names.
5. Keep repository implementations inside the owning backend modules.
6. Do not let one business module import another module's repository.
7. Keep API DTOs and domain models separate from Prisma persistence models.
8. Use reviewed SQL migrations for RLS policies, triggers, partial indexes, advanced constraints, locking patterns and database features that require SQL control.
9. Do not expose this package to the three browser applications.
10. Runtime API and worker processes receive only the database privileges required for their responsibilities.

The PostgreSQL schema inventory is:

- `identity`
- `organization`
- `authorization`
- `projects`
- `collaboration`
- `client`
- `resources`
- `analytics`
- `integrations`
- `automation`
- `billing`
- `platform`
- `audit`

The final table-to-schema mapping is controlled by the canonical Database Detailed Design and entity inventory. Do not infer schema ownership from a folder name or create a duplicate table to resolve an unclear owner.

---

## 8. Backend module internal structure

Each backend business module follows the established layered structure. The exact names can follow the canonical Backend Schema and Module Design specification, but the separation of responsibilities is mandatory.

Illustrative module layout:

```text
modules/projects/
|
+-- presentation/
|   +-- controllers/
|   +-- dto/
|   +-- mappers/
|   +-- guards/                  # Only module-specific policy integration where justified
|
+-- application/
|   +-- use-cases/
|   +-- services/
|   +-- contracts/
|   +-- orchestration/
|
+-- domain/
|   +-- entities/
|   +-- value-objects/
|   +-- policies/
|   +-- events/
|   +-- errors/
|
+-- persistence/
|   +-- repositories/
|   +-- mappers/
|
+-- infrastructure/
|   +-- adapters/
|   +-- event-handlers/
|
+-- projects.module.ts
```

### 8.1 Layer responsibilities

| Layer | Responsibility | Must not do |
|---|---|---|
| Presentation | HTTP/WS transport, request parsing, DTO validation and response mapping | Own business rules or issue arbitrary database queries |
| Application | Use cases, orchestration, transaction boundaries and application contracts | Bypass module ownership or expose persistence models as API contracts |
| Domain | Business invariants, state transitions and domain concepts | Depend on HTTP controllers, browser code or infrastructure vendors |
| Persistence | Module-owned repository implementation and database mapping | Be imported directly by another module |
| Infrastructure | External adapters, provider clients, event transport and technical integrations | Become an alternative owner of business data |

### 8.2 Module ownership

The module directory names map to the established business domains:

| Module | Primary ownership |
|---|---|
| `identity` | User identity, credentials, sessions, MFA and passkeys |
| `organization` | Organizations, workspaces, teams, memberships, invitations and settings |
| `authorization` | Permissions, roles, assignments, resource grants and policy evaluation |
| `projects` | Projects, tasks, workflows, dependencies, milestones and project activity |
| `collaboration` | Channels, messages, reactions, mentions, read state and durable notifications |
| `client` | Client organizations, contacts, memberships, client visibility, deliverables, reviews, feedback and approvals |
| `resources` | Resource planning, time tracking, files, folders, versions, documents and calendar-related records |
| `analytics` | Metrics, dashboards, reports, aggregates, forecasts and authorized insights |
| `integrations` | Provider catalogue, definitions, connections, provider credentials, scopes and synchronization ownership as finalized in the database inventory |
| `automation` | Automation definitions, versions, triggers, workflow graphs, schedules and executions |
| `billing` | Billing accounts, subscriptions, plans, invoices, payments, refunds and usage metering |
| `platform` | Platform settings, feature flags, support grants and platform administration |
| `audit` | Audit records, security events, event definitions, Outbox/Inbox, replay and legal holds |

### 8.3 Cross-module dependency rules

- A module may call another module through an explicitly exported application contract.
- A module must not import another module's private repository.
- A module must not directly write another module's tables.
- A module must not duplicate another module's business rules.
- Cross-module state changes must use a defined orchestration and transaction/event strategy.
- Shared technical infrastructure may be reused only through deliberately owned packages or exported contracts.
- Cyclic module dependencies are prohibited.

The dependency direction should generally be:

```text
Presentation
    |
    v
Application
    |
    v
Domain contracts and policies
    |
    v
Persistence / Infrastructure adapters
```

Application orchestration may coordinate multiple modules through public contracts. It must not reach into their internal persistence implementations.

---

## 9. Dependency architecture

The repository must keep dependency direction understandable and enforceable.

### 9.1 High-level dependency model

```mermaid
flowchart TB
    OW[Organization Workspace] --> UI[Shared UI and Design Tokens]
    CP[Client Portal] --> UI
    PA[Platform Admin] --> UI

    OW --> APIClient[Generated API Client]
    CP --> APIClient
    PA --> APIClient

    OW --> FConfig[Frontend Config]
    CP --> FConfig
    PA --> FConfig

    APIClient --> OpenAPI[Canonical OpenAPI Contract]
    BE[Backend Modular Monolith] --> DB[Central Database Package]
    Worker[Worker Runtime Entry Point] --> BE

    BE --> PG[(PostgreSQL)]
    BE --> Redis[(Redis)]
    BE --> Storage[Private Object Storage]
    Worker --> PG
    Worker --> Redis
```

### 9.2 Allowed dependency direction

| Consumer | May depend on | Must not depend on |
|---|---|---|
| Organization Workspace | UI, design tokens, frontend config, generated API client, approved validation and non-sensitive shared types | Prisma Client, backend repositories, private provider adapters, platform secret manager credentials |
| Client Portal | UI primitives, design tokens, client-safe API client contracts and client-specific frontend utilities | Internal Workspace page modules, Prisma Client, provider credential storage or platform admin internals |
| Platform Admin | UI primitives, design tokens, platform API contracts and platform-specific utilities | Unrestricted tenant repositories or database direct access from the browser |
| Backend module | Central database package, its own module layers, approved cross-module contracts and server-side infrastructure | Frontend application source code, another module's private repository |
| Worker runtime | Backend application/domain contracts, central database package and worker infrastructure | Browser application packages or direct access to another module's internal repository |
| Shared UI | Design tokens and presentation-only utilities | Backend, database, external integrations, application business modules |
| API client | Generated OpenAPI contracts and safe transport utilities | Prisma models, private backend classes and secrets |
| Database package | Prisma and database-related infrastructure | Frontend application packages |

### 9.3 Dependency restrictions

The following are prohibited:

- Importing files across application directories using relative paths.
- Importing `apps/backend` source files into frontend applications.
- Importing `packages/database` into any browser bundle.
- Exposing generated Prisma types as public API contracts.
- Importing module-private repositories across backend domains.
- Creating circular workspace package dependencies.
- Making a shared package depend on an application workspace.
- Placing secrets in a package that is compiled for the browser.
- Using `any` to bypass package contract incompatibilities without documented justification.

Use declared workspace dependencies and package exports rather than deep relative imports across package boundaries.

---

## 10. Workspace and package naming conventions

Use the following conventions consistently:

| Item | Convention | Example |
|---|---|---|
| Root directory | `KAVENTRA/` | Repository root |
| App directories | Lowercase kebab-case | `organization-workspace/` |
| Package directories | Lowercase kebab-case | `design-tokens/` |
| Workspace package names | `@tavryqo/<name>` | `@tavryqo/api-client` |
| React components | PascalCase | `TaskBoard.tsx` |
| TypeScript functions and variables | camelCase | `resolveWorkspaceContext` |
| TypeScript types and classes | PascalCase | `WorkspaceContext` |
| Constants | UPPER_SNAKE_CASE where appropriate | `DEFAULT_PAGE_SIZE` |
| File names | Consistent kebab-case or domain convention | `task-board.tsx` or `task.service.ts` |
| Tests | Match source name with test suffix | `task.service.spec.ts` |
| Environment variables | UPPER_SNAKE_CASE | `DATABASE_URL` |
| PostgreSQL schema/table names | Follow Database Detailed Design conventions | `projects.tasks` |

Use one consistent filename convention inside each application and backend module. Do not create competing styles within the same package.

## 11. Root-level configuration

### 11.1 Root `package.json`

The root manifest owns workspace setup and repository-level scripts. It should not become the runtime dependency owner for every application.

Responsibilities:

- Declare `apps/*` and `packages/*` as npm workspaces.
- Mark the repository as private.
- Pin the package manager version through the `packageManager` field.
- Define the supported Node.js engine range after version selection.
- Provide root scripts that delegate to workspace scripts or Turborepo.
- Own shared development tooling only where it is genuinely repository-wide.

Illustrative shape:

```json
{
  "name": "tavryqo",
  "private": true,
  "packageManager": "npm@<pinned-version>",
  "workspaces": [
    "apps/*",
    "packages/*"
  ],
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "lint": "turbo run lint",
    "typecheck": "turbo run typecheck",
    "test": "turbo run test",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "clean": "turbo run clean"
  }
}
```

This is an illustrative manifest shape. Actual workspace filters and scripts must match the final package names and tooling commands.

### 11.2 `package-lock.json`

- Commit the root npm lockfile.
- Use `npm ci` in CI and reproducible build environments.
- Do not maintain separate lockfiles inside workspaces.
- Do not mix npm, pnpm and Yarn lockfiles in the same repository.
- Update the lockfile whenever dependency manifests change.
- Review dependency tree changes where they affect runtime or security.

### 11.3 Node.js and npm version pinning

The repository must establish one supported Node.js version and a compatible npm version.

- Record the selected Node.js version in the agreed version file, such as `.nvmrc` or `.node-version`.
- Pin the package manager version in the root manifest.
- Align the `engines` field with the supported runtime.
- Use the same toolchain in local development, CI and production build images.
- Upgrade the toolchain deliberately and validate all applications and packages.

The exact version is **TBD until the framework and dependency compatibility matrix is finalized**.

### 11.4 `.npmrc`

Use repository npm configuration only for deliberate and documented settings, such as workspace behavior, registry configuration or peer-dependency handling. Do not use permissive dependency-resolution flags to hide incompatible dependency trees without investigation.

### 11.5 TypeScript configuration

`tsconfig.base.json` defines common strict TypeScript behavior. Each application and package extends the base and specifies its own build/runtime options.

Baseline expectations:

- `strict: true`.
- Consistent module and target settings compatible with the selected toolchain.
- Explicit path aliases only where they do not bypass workspace package boundaries.
- No TypeScript path alias that makes an app import another package's private `src` directory.
- Separate browser and server compilation settings where necessary.

### 11.6 ESLint and Prettier

- Use one consistent formatting standard.
- Run lint checks in CI.
- Run formatting checks in CI.
- Keep shared configuration in the root or a dedicated configuration package.
- Use application-specific overrides only where required by framework or runtime differences.
- Do not disable rules globally merely to make a failing codebase pass.

---

## 12. Turborepo task architecture

Turborepo coordinates repository tasks. It does not replace npm workspaces or define runtime business architecture.

### 12.1 Task responsibilities

| Task | Purpose |
|---|---|
| `dev` | Run selected application development servers and supporting watch tasks. |
| `build` | Build applications and packages in dependency order. |
| `lint` | Run ESLint for the relevant workspace. |
| `typecheck` | Run TypeScript validation. |
| `test` | Run unit and integration test suites. |
| `test:e2e` | Run browser-level end-to-end tests where configured. |
| `generate` | Generate Prisma Client and API client artifacts from canonical sources. |
| `db:migrate` | Invoke database migration workflows through the database package. |
| `db:seed` | Seed approved reference/development/test data as applicable. |
| `clean` | Remove generated build outputs and caches safely. |

Database migrations must not automatically execute as a side effect of a general application build.

### 12.2 Task dependency model

The task graph should express dependency ordering explicitly.

Typical relationships:

- A package build completes before a dependent application build.
- API client generation completes before frontend type checking and build when generated contracts change.
- Prisma generation completes before backend compilation when database schema changes.
- Lint and typecheck can run independently where possible.
- Tests depend on the relevant compile/generation steps and test infrastructure.
- End-to-end tests run after the target applications and backend are available.

Illustrative `turbo.json` shape:

```json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": [".next/**", "dist/**", "build/**"]
    },
    "lint": {
      "dependsOn": ["^lint"]
    },
    "typecheck": {
      "dependsOn": ["^typecheck"]
    },
    "test": {
      "dependsOn": ["^build"],
      "outputs": ["coverage/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "clean": {
      "cache": false
    }
  }
}
```

The actual pipeline must account for generated Prisma and API client artifacts, environment-sensitive tasks and test outputs. Do not cache secrets or environment-specific outputs in remote build caches.

### 12.3 Build caching

- Cache deterministic build, lint and typecheck outputs.
- Declare task outputs explicitly.
- Declare environment variables that affect a task's output.
- Do not include secret values in cache keys or logs.
- Disable caching for local development servers and non-deterministic tasks.
- Validate cache behavior when code generation or environment-dependent builds are introduced.

---

## 13. Package manifests and exports

Every application and shared package must have its own `package.json`.

Each package manifest should define:

- A unique workspace package name.
- A private flag where the package is not intended for public publication.
- Runtime dependencies.
- Development dependencies.
- Scripts for build, lint, typecheck and test where applicable.
- Explicit `exports` for supported public entry points.
- TypeScript/build output paths.

### 13.1 Public package exports

Consumers import from the package's public name:

```ts
import { Button } from "@tavryqo/ui";
import { tokens } from "@tavryqo/design-tokens";
import { createApiClient } from "@tavryqo/api-client";
```

Do not import private package implementation paths such as:

```ts
// Prohibited cross-package deep imports
import { InternalThing } from "../../../../packages/ui/src/internal/internal-thing";
```

Package exports define the supported interface. Internal folders may change without requiring every consumer to change.

### 13.2 Dependency ownership

- Put a dependency in the workspace that directly uses it.
- Put a root development tool at the root only when it is genuinely shared.
- Avoid duplicate framework installations across workspaces unless required by the workspace model.
- Avoid adding a dependency to a shared package because one app needs it if the other consumers do not.
- Review dependency additions for license, maintenance, security, bundle size and runtime implications.

### 13.3 Package versioning

Internal packages may follow a coordinated monorepo release model. Public package publication is not assumed. The initial repository should avoid unnecessary independent release machinery unless external package distribution becomes a real requirement.

---

## 14. Frontend organization rules

The three frontend applications use Next.js, React and TypeScript, but they remain separate application workspaces.

### 14.1 Feature-oriented organization

Inside each application:

- Use the Next.js `app/` directory for route segments, layouts and route-level composition.
- Keep domain-specific components, queries, hooks and feature behavior within the relevant `features/` directory.
- Put application-only generic composition in `components/`.
- Put application adapters and technical helpers in `lib/`.
- Keep styles and tests close to the owning application or feature where appropriate.

### 14.2 Shared versus application-specific code

| Code | Location |
|---|---|
| Generic accessible button/input/dialog primitives | `packages/ui` |
| Common color/spacing/typography tokens | `packages/design-tokens` |
| Generated REST client types and operations | `packages/api-client` |
| Workspace-specific project board | `apps/organization-workspace/src/features/projects` |
| Client-specific deliverable review | `apps/client-portal/src/features/deliverables` |
| Platform support-access interface | `apps/platform-admin/src/features/support-access` |
| Workspace context resolution UI | Organization Workspace feature/application layer |
| Client visibility projection | Backend Client module and client-specific API contract |

Do not share an entire page merely because two applications display related information. The same underlying business concept may need different DTOs, permissions, workflows and interface behavior in different applications.

### 14.3 Server and client code boundaries

- Use Next.js Server Components and Client Components deliberately.
- Keep private provider credentials and privileged backend configuration server-side.
- Do not import Prisma or `packages/database` into frontend code.
- Keep API calls behind the approved API client/session integration.
- Avoid duplicating server data in a global client state store.
- Avoid sending large protected data sets to the browser when a smaller projection is sufficient.

---

## 15. Backend organization rules

The NestJS backend is structured as one modular monolith.

### 15.1 Module organization

- One directory per business module.
- Each module owns its use cases, domain behavior and repository implementation.
- Each module exports only its intended application/domain contracts.
- Controllers handle transport and response mapping, not business orchestration.
- Cross-module requests use public contracts or events.
- Database tables remain owned by one module as defined in the canonical entity inventory.

### 15.2 No cross-module repository access

A backend module may not directly import or call another module's private repository. If one business operation needs another domain's behavior, use an exported application contract or explicit orchestration.

This rule protects the modular monolith from turning into a collection of folders that all write to each other's data.

### 15.3 Worker entry points

Worker processes may use the same backend modules and repository code as the API process. They must run under worker-specific configuration and database permissions. A worker is not automatically trusted to access every tenant record; it must establish a valid job/system/tenant context according to its purpose and the approved security design.

---

## 16. Database package rules

`packages/database` is the only canonical location for Prisma schema and migration history.

### 16.1 Prisma schema ownership

- One canonical schema file or schema structure as established by the database design.
- PostgreSQL multi-schema definitions for the approved business schemas.
- Explicit database table and column mappings.
- Central generated Prisma Client.
- No independently generated Prisma Client per business module.

### 16.2 Repository ownership

Module-owned repositories live in the owning backend module. The shared database package provides the generated client and narrowly scoped database infrastructure, not a universal repository layer that absorbs business logic.

### 16.3 Custom SQL

Reviewed SQL migrations are required for PostgreSQL features that Prisma schema syntax does not adequately express, including where applicable:

- Row-Level Security policies and `FORCE ROW LEVEL SECURITY`.
- Database triggers and functions.
- Partial indexes.
- Advanced composite constraints.
- Specialized locking or `SKIP LOCKED` patterns.
- Other approved database-native features.

### 16.4 Migration immutability

- Applied migrations are immutable.
- Corrective changes are delivered as new migrations.
- Production DDL is executed by a dedicated migrator identity.
- API and worker runtime roles do not receive general DDL permissions.
- Migration ordering and expand/migrate/contract behavior follow the Database Migration Strategy.

---

## 17. API contract and code generation

OpenAPI is the canonical API contract used to generate TypeScript clients.

### 17.1 Contract lifecycle

1. Define or update the API contract in the owning backend/API specification.
2. Generate or update the OpenAPI artifact through the established contract-generation process.
3. Validate the OpenAPI document.
4. Generate TypeScript client artifacts into `packages/api-client`.
5. Run type checks and API contract tests.
6. Update frontend consumers.
7. Commit generated changes where the repository's code-generation policy requires them.

### 17.2 Generated artifact rules

- Generated client files must not be edited manually.
- Generation must be reproducible.
- The generator version and configuration must be pinned.
- Generated files must identify their source contract/version where practical.
- Contract changes must be reviewed for compatibility.
- Do not expose internal Prisma models through generated public API types.

The final location of the canonical OpenAPI source artifact must be consistent with Chapter 07 API design. This document's repository tree places API source documents under `docs/api/`; a dedicated contract package may be introduced if the API-generation workflow requires one.

---

## 18. Testing layout and conventions

Tests must live close to the code they validate or in a clearly designated test directory. Shared test infrastructure belongs in `packages/testing` only where it has multiple legitimate consumers.

### 18.1 Backend tests

- Jest for unit and integration testing.
- Unit tests for domain rules and application use cases.
- Repository tests against real PostgreSQL for database-specific behavior.
- Module integration tests for cross-contract interactions.
- API tests for request validation, authentication, authorization and response mapping.
- Worker tests for leases, retries, idempotency and recovery.

### 18.2 Frontend tests

- Vitest for unit tests.
- React Testing Library for component behavior.
- Playwright for browser end-to-end journeys.
- Accessibility checks for key application screens and interactions.
- API mock usage only where it does not replace important backend integration tests.

### 18.3 Database tests

Database-specific tests must run against the supported PostgreSQL engine, not rely solely on an in-memory substitute. This is required for RLS, partial indexes, composite constraints, JSONB behavior, transaction isolation, locks and migration validation.

### 18.4 Test data

- Use deterministic fixtures and builders.
- Use separate test identities and tenants.
- Never use production customer data as fixtures.
- Never include real API keys or provider tokens.
- Test cross-tenant denial explicitly.
- Test client portal isolation and platform support-grant boundaries.

---

## 19. Code quality and development standards

### 19.1 TypeScript

- Use strict TypeScript settings.
- Avoid `any`; justify exceptional use.
- Keep API DTOs, domain types and persistence types distinct.
- Prefer explicit public package exports.
- Avoid unsafe type assertions as a substitute for runtime validation.

### 19.2 Formatting and linting

- ESLint provides static code-quality enforcement.
- Prettier provides consistent formatting.
- CI checks formatting and linting.
- Local editor integrations should use the repository's root configuration.

### 19.3 Commit conventions

Use Conventional Commits, for example:

```text
feat(projects): add milestone management
fix(client-portal): enforce deliverable version access
refactor(authorization): centralize scope evaluation
chore(repo): update shared TypeScript configuration
test(database): cover workspace ownership constraints
docs(architecture): clarify worker execution boundary
```

Commit scope should identify the affected domain, application or package where practical.

### 19.4 Pull request expectations

A pull request should identify:

- Purpose and affected product capability.
- Applications, modules and packages changed.
- Database migrations or entity changes.
- API and event contract changes.
- Security and tenant-boundary implications.
- Tests executed and their results.
- Configuration or environment variable changes.
- Documentation updates.
- Deployment or rollback considerations.

Cross-module changes require explicit review of ownership and dependency impact.

---

## 20. Environment configuration and secret management

### 20.1 Environment files

Environment files are local configuration inputs, not version-controlled secret stores.

Allowed repository examples:

- `.env.example` containing variable names and safe placeholders only.
- Environment schema documentation.
- Non-secret defaults that are safe for local use.

Prohibited:

- Real API keys.
- Production database passwords.
- OAuth client secrets.
- Private keys and certificates.
- Payment secrets.
- Encryption key material.
- Customer integration tokens.
- Production object-storage credentials.

### 20.2 Secret ownership

The technical baseline selects Infisical for application secret distribution and AWS KMS for cryptographic key management. Their credentials and integration details are defined in the Technical Level Description and deployment configuration.

The repository must distinguish:

1. Platform environment secrets used by KAVENTRA services.
2. Provider credentials used by KAVENTRA to access external services.
3. Customer integration credentials created when an individual or organization authorizes a provider connection.
4. Automation secrets scoped to a workflow.
5. KAVENTRA-issued API credentials used by external applications.
6. User authentication/session secrets and cryptographic key material.

Customer integration tokens and workflow secrets are not stored as ordinary static environment variables. They are managed through the approved encrypted credential/data model.

### 20.3 Frontend environment variables

- Only intentionally public values may use `NEXT_PUBLIC_` or equivalent browser-exposed prefixes.
- No server-side API key may be imported into browser code.
- The build must not embed secrets into static assets.
- Public analytics project identifiers and Turnstile site keys must be treated according to their provider's public-key model; their corresponding server secrets remain server-side.

### 20.4 Environment separation

Maintain distinct configuration and credentials for:

- Local development.
- Shared development or test environment, if used.
- Staging.
- Production.

Production secrets must not be copied into local development or test fixtures.

---

## 21. Local development experience

The repository should support a predictable local setup for a developer joining the project.

### 21.1 Prerequisites

The final onboarding guide must state the pinned versions of:

- Node.js.
- npm.
- Docker or the selected local infrastructure runtime, if required.
- Git.
- Supported operating systems and any platform-specific requirements.

The exact versions must match the root manifests and CI environment.

### 21.2 Local services

The local development environment may use containerized instances of infrastructure dependencies such as:

- PostgreSQL.
- Redis.
- S3-compatible object storage or a local storage emulator.

External services such as Resend, Razorpay, OpenAI and OAuth providers should use test/development credentials or mocks according to the feature being developed. A developer must not need production credentials to run unrelated application areas.

### 21.3 Bootstrap workflow

The repository onboarding guide should define a verified sequence similar to:

1. Clone the repository.
2. Install the pinned Node.js and npm versions.
3. Run `npm ci`.
4. Copy the safe environment example to the local environment file.
5. Configure local infrastructure connection values.
6. Start local database and Redis services.
7. Run Prisma Client generation.
8. Apply local migrations.
9. Seed approved development reference data.
10. Start the backend API and worker runtime as required.
11. Start the selected frontend application(s).
12. Run lint, typecheck and tests.

Exact command names must be implemented in the root and workspace `package.json` files before being represented as executable onboarding instructions.

---

## 22. CI pipeline architecture

CI must validate the affected workspaces and their dependencies.

### 22.1 Baseline pull request pipeline

1. Checkout the repository.
2. Install the pinned Node.js/npm toolchain.
3. Run `npm ci`.
4. Validate workspace manifests and lockfile consistency.
5. Run formatting checks.
6. Run ESLint.
7. Run TypeScript checks.
8. Generate or validate Prisma Client where required.
9. Validate Prisma schema and migrations.
10. Validate OpenAPI and generated API clients.
11. Run backend unit tests.
12. Run frontend unit/component tests.
13. Run database integration tests against PostgreSQL.
14. Run relevant Playwright tests.
15. Build affected applications and packages.
16. Run dependency/security checks.
17. Publish test and build artifacts for inspection where needed.

### 22.2 Affected-workspace execution

Turborepo should identify affected workspaces and required dependencies. A change to a shared package must trigger checks for its dependent applications. A documentation-only change may use a lighter path where policy permits, but must not bypass required checks for a changed technical contract.

### 22.3 Protected branches

- Require CI to pass before merging to protected branches.
- Require appropriate code review for sensitive or cross-module changes.
- Prevent direct commits to protected production branches according to the selected Git hosting policy.
- Keep deployment credentials in the CI secret store.
- Separate CI build permissions from production deployment permissions.

The exact branch names and review thresholds are repository policy choices and should be recorded in `CONTRIBUTING.md` or the engineering workflow specification.

---

## 23. Build and deployment boundaries

The repository is shared; deployments are not necessarily shared.

| Deployable target | Source workspace | Deployment responsibility |
|---|---|---|
| Organization Workspace | `apps/organization-workspace` | Customer workspace frontend |
| Client Portal | `apps/client-portal` | External client frontend |
| Platform Super Admin | `apps/platform-admin` | Privileged platform frontend |
| Backend API | `apps/backend` API entry point | REST and WebSocket backend runtime |
| Worker runtime | `apps/backend` worker entry point or agreed worker deployment target | Background processing |

Each target should have:

- Its own build command or filtered Turborepo target.
- Its own runtime environment configuration.
- Its own health/readiness behavior where relevant.
- Its own deployment pipeline or deployment target.
- Its own rollback approach.

Shared packages are built as dependencies of their consumers. They are not independently deployed unless a future architecture explicitly introduces a separately hosted package service, which is not part of the current design.

Database migrations are executed as a controlled release operation by the dedicated migrator process. They must not run automatically in every frontend or API container startup.

---

## 24. Infrastructure and repository ownership

`infrastructure/` stores version-controlled infrastructure and deployment definitions.

Suggested responsibilities:

| Directory | Contents |
|---|---|
| `infrastructure/environments/` | Non-secret environment-specific values and deployment overlays |
| `infrastructure/containers/` | Dockerfiles and container build support |
| `infrastructure/deployment/` | Application deployment definitions, service configuration and routing |
| `infrastructure/monitoring/` | Metrics, dashboards, alert and monitoring configuration |

Infrastructure code must not include raw production secrets. References to secret-manager paths or runtime secret injection are acceptable where they do not expose secret material.

The deployment technology and infrastructure-as-code tool must follow the Infrastructure and Deployment specification. They are not silently selected by the repository layout itself.

---

## 25. Documentation ownership inside the repository

`docs/` is version-controlled alongside the source code.

The documentation structure should include:

```text
docs/
|
+-- product/
|   +-- project-level-description.md
|   +-- software-level-description.md
|
+-- architecture/
|   +-- technical-level-description.md
|   +-- architecture-decision-register.md
|   +-- system-context.md
|
+-- repository/
|   +-- repository-and-monorepo-specification.md
|   +-- dependency-boundaries.md
|
+-- backend/
|   +-- backend-schema-and-module-design.md
|
+-- frontend/
|   +-- ui-ux-schema-description.md
|   +-- design-system.md
|   +-- screen-specification.md
|   +-- app-flow.md
|   +-- navigation-and-route-specification.md
|   +-- frontend-api-integration.md
|   +-- role-permission-ui-matrix.md
|   +-- frontend-state-and-data-management.md
|   +-- app-implementation.md
|   +-- frontend-testing-and-acceptance.md
|
+-- database/
|   +-- database-detailed-design.md
|   +-- entity-inventory.md
|   +-- erd/
|
+-- api/
|   +-- api-detailed-specification.md
|   +-- openapi/
|
+-- events-workers/
|   +-- event-catalogue.md
|   +-- background-processing.md
|
+-- storage/
|   +-- storage-and-file-implementation.md
|
+-- security/
|   +-- security-and-privacy.md
|
+-- infrastructure/
|   +-- infrastructure-and-deployment.md
|
+-- operations/
|   +-- observability.md
|   +-- backup-and-recovery.md
|   +-- runbooks/
|
+-- testing/
|   +-- testing-and-quality-strategy.md
|
+-- implementation/
    +-- implementation-roadmap.md
    +-- release-plan.md
```

Exact file names must match the final document register. A documentation index should identify the owner, version, status and authoritative source for each major specification.

### 25.1 Documentation change rule

When code changes affect a public contract, module boundary, database design, UI flow, security behavior or deployment procedure, update the authoritative document in the same change set or linked change request.

Do not maintain contradictory copies of an API, database table inventory, route map or permission matrix in multiple files. Reference the authoritative document.

---

## 26. Git and repository hygiene

### 26.1 `.gitignore`

The root ignore rules must cover at minimum:

- `node_modules/`.
- Build outputs such as `dist/`, `.next/`, `build/` and coverage outputs.
- Local `.env` files and secret files.
- Logs and temporary files.
- Local databases, dumps and customer data.
- IDE and operating-system artifacts where appropriate.
- Generated caches such as `.turbo/`.
- Test reports and temporary browser artifacts unless intentionally retained as CI artifacts.

Generated source that is required for reproducible builds may be committed according to its package's generation policy. Runtime output and cache files must not be committed.

### 26.2 Repository hygiene

- Keep root-level configuration purposeful and minimal.
- Do not add large generated binaries to Git.
- Do not commit customer uploads or database exports.
- Do not commit credentials, private keys or certificates.
- Do not commit local environment files containing secrets.
- Avoid creating arbitrary top-level folders without documenting their ownership.
- Remove abandoned packages and scripts through reviewed changes.

### 26.3 Large assets

Design exports, sample documents, videos and large binary fixtures should use the repository's approved asset storage or artifact system rather than growing the source repository without a clear reason. Only non-sensitive, size-appropriate fixtures needed for tests should be tracked directly.

---

## 27. Repository security requirements

The repository itself is part of the security boundary.

- Use least-privilege access to the Git repository and deployment workflows.
- Protect main/release branches.
- Require review for changes to authentication, authorization, RLS, database migrations, payment handling and secret management.
- Run dependency and secret scanning.
- Pin or constrain critical build tools and review updates.
- Protect CI tokens and deployment credentials.
- Avoid running untrusted pull-request code with production secrets.
- Separate build/test credentials from production deployment credentials.
- Keep customer integration tokens encrypted in the approved runtime storage architecture.
- Never put raw provider credentials into source code or generated client bundles.
- Record security-sensitive operational changes through the approved audit process.

A frontend application's separate directory is not itself a security boundary. Server authorization, API contracts, database controls and client-facing projections enforce the actual access rules.

---

## 28. Repository change management

A repository change must be evaluated according to its impact.

### 28.1 Package addition

Before adding a workspace package, document:

- Its purpose.
- Its owner.
- Its intended consumers.
- Its public exports.
- Its runtime environment (browser, server or test-only).
- Its dependency direction.
- Its build and test responsibilities.
- Why the code should not remain in an existing owner.

### 28.2 Application addition

A new deployable application requires:

- A defined user audience and product purpose.
- A distinct route and access boundary.
- A deployment target.
- API and authorization contracts.
- Environment configuration.
- Testing and monitoring coverage.
- Documentation updates.

### 28.3 Module restructuring

Moving backend files must not change domain ownership accidentally. A database table remains owned by its documented module even if file paths or runtime entry points change.

### 28.4 Architecture decisions

Changes to package boundaries, application separation, backend modularity, database ownership, authentication or deployment architecture must be recorded in the architecture decision register with:

- Context and problem.
- Decision.
- Alternatives considered.
- Rationale.
- Affected packages and applications.
- Migration and compatibility impact.
- Security and operational consequences.

---

## 29. Repository implementation sequence

The repository should be established in a dependency-aware order.

### Stage 1: Root foundation

- Create the Git repository.
- Initialize npm workspaces.
- Add Turborepo.
- Pin Node.js and npm versions.
- Add root TypeScript, ESLint and Prettier configuration.
- Add root scripts and `.gitignore`.
- Add CI workflow skeleton.

### Stage 2: Application skeletons

- Create the three Next.js applications.
- Create the NestJS backend workspace.
- Create API and worker entry points.
- Add health checks and environment validation.
- Confirm independent builds for each application/runtime.

### Stage 3: Shared packages

- Create the UI package.
- Create design tokens package.
- Create generated API client package and OpenAPI generation workflow.
- Create validation and safe shared-types packages where needed.
- Create shared testing utilities.

### Stage 4: Database foundation

- Create `packages/database`.
- Add canonical Prisma schema.
- Configure approved PostgreSQL schemas.
- Implement migration and custom SQL conventions.
- Add Prisma generation and database test workflows.

### Stage 5: Backend module structure

- Create the 13 domain module directories.
- Enforce module layering.
- Establish public module contracts.
- Implement database repository ownership.
- Establish shared authentication, authorization and tenant context infrastructure.

### Stage 6: Quality and delivery pipeline

- Complete workspace test commands.
- Configure affected-package CI.
- Add OpenAPI and Prisma generation checks.
- Add build artifacts and deployment workflows.
- Add dependency, code and secret scanning.
- Write onboarding and operational instructions.

The order is a repository implementation sequence, not a feature release commitment. Product MVP scope and business priorities remain governed by the Project-Level Description and implementation roadmap.

---

## 30. Repository acceptance criteria

The repository foundation is considered technically complete when the following conditions are met.

### 30.1 Workspace foundation

- [ ] One Git repository contains the approved applications, backend, packages, database assets, docs and infrastructure definitions.
- [ ] npm workspaces discover all intended apps and packages.
- [ ] One root npm lockfile is used.
- [ ] Node.js and npm versions are pinned and match CI.
- [ ] Turborepo can list and execute workspace tasks.
- [ ] Root scripts are documented and working.

### 30.2 Applications

- [ ] Organization Workspace builds independently.
- [ ] Client Portal builds independently.
- [ ] Platform Super Admin builds independently.
- [ ] Backend API builds and starts independently.
- [ ] Worker runtime can start separately from the API runtime.
- [ ] Applications do not import each other's private source code.

### 30.3 Packages and boundaries

- [ ] Every shared package has an owner, purpose and public exports.
- [ ] Workspace imports use package names rather than cross-package relative paths.
- [ ] No circular package dependencies exist.
- [ ] Frontend applications cannot import `packages/database`.
- [ ] Client Portal does not depend on internal Organization Workspace feature pages.
- [ ] Backend modules do not import one another's private repositories.

### 30.4 Database and API generation

- [ ] `packages/database` is the only canonical Prisma schema/client package.
- [ ] Prisma Client generation is reproducible.
- [ ] Migrations are version-controlled and immutable after application.
- [ ] OpenAPI client generation is reproducible.
- [ ] Generated artifacts are not manually edited.

### 30.5 Quality and security

- [ ] TypeScript strict checks pass.
- [ ] ESLint and Prettier checks pass.
- [ ] Backend Jest tests run.
- [ ] Frontend Vitest/React Testing Library tests run.
- [ ] Playwright E2E tests can target the applications.
- [ ] No real secrets or customer data are present in the repository.
- [ ] CI secret scanning and dependency checks are configured.
- [ ] Production migrations require a dedicated migrator workflow.

### 30.6 Development and delivery

- [ ] A new developer can follow the onboarding instructions.
- [ ] Local infrastructure dependencies can be started reproducibly.
- [ ] Each app/runtime has a defined build artifact.
- [ ] Deployment targets are separate where intended.
- [ ] Documentation identifies authoritative specifications and change ownership.

---

## 31. Open implementation decisions

The core repository direction is established. The following details must be finalized in the actual repository configuration or reconciled against the more specific engineering chapters:

1. Exact Node.js and npm versions.
2. Exact Next.js, React, NestJS, Prisma and Turborepo versions.
3. Exact canonical workspace package names and package export maps.
4. Whether worker processes use a second entry point in `apps/backend` or a dedicated `apps/workers` workspace. The preferred initial approach is a second entry point in the same backend workspace unless deployment constraints require a distinct workspace.
5. Exact OpenAPI source file location and whether generation is performed from NestJS metadata or a committed contract artifact.
6. Exact CI branch protections, reviewer requirements and release branch model.
7. Exact infrastructure-as-code and deployment platform choices, as controlled by the Infrastructure and Deployment specification.
8. Exact local infrastructure tooling and bootstrap commands.
9. Exact generated-artifact commit policy for Prisma Client and API clients.
10. Exact internal package release/versioning policy.

These points are repository implementation details. They must be resolved before the relevant automation or package is built, but they do not change the established one-monorepo, three-application, modular-monolith architecture.

---

## 32. Summary

KAVENTRA uses one npm-workspaces monorepository orchestrated by Turborepo. The repository contains three separately deployable Next.js applications, one NestJS modular backend, independently runnable background-processing entry points, shared packages, a central database package, documentation, infrastructure definitions and engineering automation.

The repository structure preserves the system's core boundaries:

- Applications remain independently deployable and have distinct access contexts.
- The Client Portal uses client-specific API contracts and never relies on hiding internal workspace data in the browser.
- Platform administration remains separate and privileged.
- Backend business domains own their data and repository implementations.
- Modules communicate through public contracts and events, not private repository imports.
- PostgreSQL and Prisma are centrally managed through `packages/database`.
- Frontend applications consume generated API clients and never import database persistence code.
- Redis supports coordination, queues and ephemeral state, not authoritative business history.
- Private object storage holds binaries while PostgreSQL controls ownership and access metadata.
- CI, tests, migrations and deployment targets are reproducible and separately controlled.

The purpose of the monorepository is not to make every part of KAVENTRA depend on every other part. It is to keep the platform in one maintainable codebase while making ownership, dependencies, deployment boundaries and security responsibilities explicit.

**This specification is the repository-level bridge between the KAVENTRA Technical Level Description and the actual source-code implementation.**
