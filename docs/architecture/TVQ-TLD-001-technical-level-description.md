# KAVENTRA

# Technical Level Description

**Technical architecture, application structure, infrastructure, integrations and implementation constraints**

---

## Document information

| Field | Description |
|---|---|
| Project | KAVENTRA |
| Document | Technical Level Description (TLD) |
| Document ID | TVQ-TLD-001 |
| Version | 1.0 |
| Format | Markdown |
| Status | Consolidated technical baseline |
| Product category | Multi-tenant project management and collaboration SaaS |
| Applications | Organization Workspace, Client Portal, Platform Super Admin |
| Intended audience | Software architects, backend engineers, frontend engineers, database engineers, security engineers, QA, DevOps and operations |
| Parent document | KAVENTRA Project-Level Description |

> **Status and interpretation:** This document describes the intended technical architecture and the recommended external-provider configuration for KAVENTRA. It is an engineering specification, not evidence that the software, cloud accounts, provider integrations or production infrastructure have already been deployed. Existing approved architecture decisions take precedence. Items explicitly marked **TBD** are not silently resolved by this document. API credentials listed below are names and types only. No real secret values belong in this file.

---

# 1. Purpose and scope

This document translates the KAVENTRA Project-Level Description into a technical solution baseline. It explains how the platform is intended to be structured, how its applications communicate, how business domains own data, how authentication and tenant isolation are enforced, how external services are integrated, and how the system is built, tested, deployed and operated.

The Technical Level Description covers:

1. System context and architectural principles.
2. Logical and deployable architecture.
3. Frontend applications and shared frontend packages.
4. Backend modular-monolith structure and module responsibilities.
5. Database, Prisma and tenant-isolation architecture.
6. Authentication, authorization and entitlement enforcement.
7. API contracts and realtime communication.
8. Events, background workers and reliable processing.
9. File storage and object lifecycle.
10. External provider selection and required credentials.
11. Secrets management and environment configuration.
12. Security, privacy and operational controls.
13. Infrastructure, deployment and CI/CD.
14. Testing, performance, recovery and release-readiness requirements.

This document does not replace the detailed database schema, API endpoint specification, individual event contracts, UI/UX schema, screen specifications or deployment runbooks. Those documents remain authoritative for their respective implementation details.

## 1.1 Source-of-truth hierarchy

Where two documents discuss the same subject, use the following order:

1. Approved architecture decisions and the architecture decision register.
2. The detailed specification for the relevant domain, such as Database Detailed Design, API Detailed Specification or Identity and Authorization Design.
3. This Technical Level Description for cross-system technical structure.
4. The Project-Level Description for product context and scope.
5. Working examples, diagrams and illustrative code snippets.

A proposed route, package name, environment variable or deployment option in this document must not silently override a more specific approved specification.

## 1.2 What this document does not do

- It does not claim all described features have been implemented.
- It does not define customer-specific OAuth tokens in advance. Those tokens are created when a customer authorizes a connection.
- It does not contain real API keys, passwords, certificates or private keys.
- It does not invent numerical performance, availability, RPO or RTO targets.
- It does not force every optional integration to be enabled on the first production release.
- It does not convert the modular monolith into microservices.

---

# 2. Technical objectives

The solution must meet the following technical objectives.

| Objective | Technical requirement |
|---|---|
| Application separation | Maintain three separately deployable frontend applications with distinct route trees and access boundaries. |
| Backend modularity | Keep the core backend as a modular monolith with explicit domain ownership and contracts. |
| Tenant isolation | Enforce personal, organization, workspace, project and client boundaries in trusted backend and database paths. |
| Data ownership | Give each business module authoritative ownership of its entities and behavior. |
| API consistency | Publish versioned REST contracts and generated TypeScript clients. |
| Realtime support | Use WebSockets for selected live collaboration and notification use cases. |
| Reliable async processing | Use durable Outbox/Inbox patterns, retries, idempotency and recoverable worker leases. |
| File security | Keep binaries private and make PostgreSQL metadata and authorization authoritative. |
| Credential security | Separate platform secrets, provider credentials, workflow secrets and KAVENTRA-issued API credentials. |
| Commercial enforcement | Keep entitlements and usage limits separate from authorization permissions. |
| Operability | Provide logs, metrics, traces, health checks, alerts, backups and tested recovery procedures. |
| Maintainability | Use strict TypeScript, repeatable migrations, module-owned repositories and automated tests. |

---

# 3. System context

KAVENTRA consists of three user-facing applications, one shared backend platform, independently runnable worker processes, persistent data services and external service integrations.

## 3.1 User-facing applications

| Application | Proposed host | Primary audience | Technical boundary |
|---|---|---|---|
| Organization Workspace | `app.tavryqo.com` | Personal users, organization owners/admins, workspace members, teams and project participants | Internal customer workspace application |
| Client Portal | `portal.tavryqo.com` | Invited client contacts, client administrators, reviewers and viewers | External client-facing application with dedicated client DTOs and authorization |
| Platform Super Admin | `admin.tavryqo.com` | Authorized KAVENTRA platform operators | Privileged platform-operations application |

The hostnames are the intended address convention. DNS, certificates, deployment routing and environment-specific hostnames are defined in the infrastructure configuration.

## 3.2 External system context

KAVENTRA is expected to communicate with the following external systems through backend-owned integration adapters:

- Resend for transactional email delivery.
- Cloudflare R2 for private object storage.
- Razorpay for payment processing and recurring billing.
- Infisical for application-secret distribution.
- AWS Key Management Service (AWS KMS) for cryptographic key management and envelope encryption.
- OpenAI API for optional AI capabilities.
- Google Cloud OAuth for supported Google services.
- Microsoft Entra ID for supported Microsoft 365 integrations.
- Slack for supported workspace messaging integrations.
- GitHub Apps for development-related integrations.
- HubSpot OAuth for CRM integration.
- Cloudflare Turnstile for bot protection.
- Sentry for error monitoring.
- PostHog for product analytics.
- MSG91 for optional transactional SMS.
- Cloudflare for DNS, CDN and web security services.

Only registered and implemented provider capabilities are exposed in the product. Provider registration does not imply that every endpoint or feature offered by that provider is supported by KAVENTRA.

## 3.3 Context diagram

```mermaid
flowchart TB
    U[Personal and organization users] --> OW[Organization Workspace]
    C[Invited client contacts] --> CP[Client Portal]
    P[Platform operators] --> SA[Platform Super Admin]

    OW --> API[KAVENTRA API and realtime layer]
    CP --> API
    SA --> API

    API --> DB[(PostgreSQL)]
    API --> REDIS[(Redis)]
    API --> OBJ[(Private object storage)]
    API --> WORK[Background workers]
    WORK --> DB
    WORK --> REDIS
    WORK --> EXT[External provider adapters]

    EXT --> EMAIL[Resend]
    EXT --> PAY[Razorpay]
    EXT --> AI[OpenAI]
    EXT --> OAUTH[Google / Microsoft / Slack / GitHub / HubSpot]
    EXT --> OBS[Sentry / PostHog]
    EXT --> SMS[MSG91]
    EXT --> SEC[Infisical / AWS KMS]
```

---

# 4. Architecture principles and constraints

## 4.1 Modular monolith

The backend is a modular monolith. Business domains are separated through module boundaries, application services, contracts and repository ownership. The initial architecture does not create a network of independently deployed microservices for every domain.

Background workers may run as separate processes or deployable worker entry points while using the same backend codebase and domain contracts.

## 4.2 One repository

Use one monorepo based on npm workspaces and Turborepo. Frontend applications, backend services, shared packages, generated clients, database assets and documentation are maintained together while retaining separate build and deployment targets.

## 4.3 Explicit domain ownership

A module owns its business records and state transitions. Other modules must use defined contracts rather than importing another module's repository or directly changing its tables.

## 4.4 Backend is the security authority

Frontend route guards, hidden buttons and disabled controls improve usability but are not security controls. The backend validates authentication, authorization, tenant context, resource ownership and entitlements for every protected operation.

## 4.5 PostgreSQL is authoritative for business state

PostgreSQL stores durable business records, access relationships, billing state, audit history and transactional event records. Redis is used for caching, coordination, queues and ephemeral state, not as the authoritative source of business history.

## 4.6 Private object storage

Object storage holds file binaries. PostgreSQL holds authoritative metadata, ownership, version relationships, sharing records and access controls. A storage object key or file UUID alone must never authorize access.

## 4.7 At-least-once events

Events are delivered at least once. Consumers must be idempotent. The design does not claim exactly-once external side effects or global ordering across all events.

## 4.8 No credential leakage

Provider keys, OAuth refresh tokens, private keys, payment secrets, encryption materials and platform secrets must never be embedded in browser bundles, source control, ordinary logs or customer-facing responses.

---

# 5. Logical architecture

```text
KAVENTRA PLATFORM
|
+-- Frontend applications
|   +-- Organization Workspace (Next.js)
|   +-- Client Portal (Next.js)
|   +-- Platform Super Admin (Next.js)
|
+-- Backend platform
|   +-- NestJS REST API
|   +-- WebSocket gateway
|   +-- Authentication and authorization infrastructure
|   +-- Business modules
|   +-- Integration adapters
|   +-- Application services and repositories
|
+-- Background processing
|   +-- Outbox publisher
|   +-- Event consumers
|   +-- Notification delivery
|   +-- File processing
|   +-- Integration synchronization
|   +-- Automation execution
|   +-- Analytics and reporting jobs
|   +-- Retention and reconciliation jobs
|
+-- Data services
|   +-- PostgreSQL, separate schema per business module
|   +-- Redis for cache, queues and ephemeral state
|   +-- Private S3-compatible object storage
|
+-- External service adapters
    +-- Email and SMS
    +-- Payments
    +-- AI
    +-- OAuth and third-party applications
    +-- Monitoring and analytics
    +-- Secrets and key management
```

## 5.1 Logical request path

1. A user accesses the relevant frontend application.
2. The frontend sends a request to the API over HTTPS.
3. The backend resolves the authenticated actor and session.
4. The backend derives the trusted account, organization, workspace and access mode from validated context.
5. Authorization evaluates the action and resource scope.
6. Entitlement and usage checks run where the requested capability is commercially gated.
7. The owning domain module executes the operation.
8. PostgreSQL constraints and row-level security provide additional integrity and isolation controls.
9. If the operation requires an event, the business mutation and Outbox record are committed atomically.
10. The API returns a DTO, not a raw Prisma model.
11. Background workers process durable asynchronous work.

---

# 6. Frontend technical architecture

## 6.1 Framework baseline

- Next.js for the three web applications.
- React for component composition and interactive UI.
- TypeScript with strict type checking.
- Shared design-system primitives and tokens where appropriate.
- OpenAPI-generated TypeScript API clients.
- Zod for appropriate frontend runtime validation and form schemas.
- TanStack Query or the approved server-state library for remote data lifecycle.
- Zustand only for appropriate client-owned state, not as a duplicate server database.
- Vitest and React Testing Library for frontend unit and component tests.
- Playwright for browser end-to-end testing.

Exact dependency versions are pinned in repository manifests and must not be inferred from this document.

## 6.2 Application separation

Each frontend application has:

- Its own Next.js application entry point.
- Its own route hierarchy and layout shells.
- Its own navigation and application context.
- Its own session-aware access behavior.
- Its own build and deployment target.
- Application-specific screens and feature modules.

Shared packages may contain visual primitives, design tokens, generated API clients, non-sensitive types, validation utilities and test helpers. They must not contain server-only secrets or privileged backend logic.

## 6.3 Organization Workspace

Owns the internal customer experience for:

- Account and workspace context.
- Organization, team and membership administration.
- Projects, tasks, workflows, milestones and dependencies.
- Channels, messages and notifications.
- Client relationship management from the provider's side.
- Deliverable preparation and submission.
- Resource planning, allocations and time tracking.
- Files, folders, documents and asset collections.
- Dashboards, reports and analytics.
- Integrations and automation.
- Billing and usage views where authorized.

## 6.4 Client Portal

Uses dedicated client-facing routes, API DTOs and authorization. It must not import internal Organization Workspace pages and rely on hiding internal fields. The backend returns client-specific projections based on client membership, explicit project visibility, access grants and resource-level permission.

## 6.5 Platform Super Admin

Uses platform-only route groups, platform authorization and platform administration APIs. Sensitive tenant-content access is only available through an explicit, valid, purpose-limited and time-bound support grant.

## 6.6 Frontend rendering and data rules

- Use server and client components deliberately.
- Keep privileged API calls on the server side where appropriate.
- Never place private provider credentials in `NEXT_PUBLIC_` variables.
- Treat frontend data as untrusted input at the backend boundary.
- Do not import Prisma or database packages into browser code.
- Use generated API clients from the OpenAPI contract.
- Keep UI permission presentation consistent with the server's effective permissions.
- Do not assume an entitlement or permission based only on a role label in client state.
- Provide explicit loading, empty, error, success and stale-data states.

## 6.7 Realtime client behavior

WebSocket connections are used only for selected realtime capabilities such as message updates, notifications, collaboration signals and relevant status updates. They must authenticate through the approved application session mechanism and subscribe only to server-authorized channels or topics.

Transient typing and presence information may be stored in Redis with expiry. Durable messages, notifications and business activity remain in PostgreSQL.

---

# 7. Backend technical architecture

## 7.1 Framework and runtime

- NestJS backend.
- TypeScript strict mode.
- REST API for request/response operations.
- WebSocket gateway for realtime functionality.
- Prisma as the primary database access layer.
- Reviewed SQL for database-native constructs not adequately represented by Prisma.
- Jest for backend unit and integration tests.
- OpenAPI for API contract generation.

## 7.2 Backend module boundaries

| Module | Owns | Does not own |
|---|---|---|
| Identity | User identities, authentication credentials, sessions, MFA, passkeys and identity lifecycle | Organization/project permissions |
| Organization | Organizations, workspaces, teams, memberships, invitations and settings | Authentication credentials |
| Authorization | Permissions, roles, role assignments, resource grants and policy evaluation | Billing entitlements or source business records |
| Projects | Projects, tasks, workflows, task assignments, dependencies, milestones and project activity | Messages, files or client approval records |
| Collaboration | Channels, messages, reactions, mentions, read state and durable notifications | Project/task ownership |
| Client | Client organizations, contacts, memberships, project visibility, deliverables, reviews, feedback and approvals | Internal organization membership |
| Resources | Resource planning, time entries, allocations, files, folders, versions, documents and calendars | Client visibility policy itself |
| Analytics | Metrics, dashboards, reports, aggregates, forecasts and authorized insights | Ownership of operational source data |
| Integrations | Provider catalogue, integration definitions, connections, credentials, scopes and synchronization infrastructure | Business records owned by source modules |
| Automation | Automation definitions, versions, triggers, graph, conditions, schedules and executions | Direct ownership of projects, billing or files |
| Billing | Billing accounts, subscriptions, plans, invoices, payments, refunds and usage metering | Authorization roles |
| Platform | Platform settings, feature flags, support grants and platform administration | Unrestricted tenant-content access |
| Audit | Audit records, security events, event definitions, Outbox/Inbox, replay and legal holds | Source business behavior |

The physical module/schema ownership of every entity must match the canonical database entity inventory. Where older drafts combine Integration and Automation infrastructure, the single authoritative owner must be recorded without duplicating tables.

## 7.3 Backend layering

Each module follows the established layered backend design. The exact layer names are governed by the backend architecture specification, but responsibilities are separated into:

1. Presentation: controllers, route handlers, DTO parsing and response mapping.
2. Application: use cases, orchestration and transaction boundaries.
3. Domain: business rules, domain models and state transitions.
4. Persistence: module-owned repositories and Prisma/SQL access.
5. Infrastructure: provider adapters, event publishers, external service clients and technical integrations.

Controllers must not contain business rules. Prisma records must not be returned directly as public API responses.

## 7.4 Cross-module communication

Modules communicate through exported application/domain contracts, events or narrowly defined interfaces. A module must not import another module's internal repository or directly write to its tables. Cross-module workflows coordinate through contracts and explicit transaction/event strategy.

---

# 8. Database and persistence architecture

## 8.1 Primary database

PostgreSQL is the authoritative relational database. Business modules use separate PostgreSQL schemas within the database deployment.

The canonical schema set is:

1. `identity`
2. `organization`
3. `authorization`
4. `projects`
5. `collaboration`
6. `client`
7. `resources`
8. `analytics`
9. `integrations`
10. `automation`
11. `billing`
12. `platform`
13. `audit`

The table-to-schema mapping is controlled by the final database entity inventory. In particular, the physical ownership of `integration_sync_states`, calendar connection linkage, approval workflow run/snapshot records, upload session records, billing entities and platform entities must be unambiguous.

## 8.2 Database conventions

- UUID primary keys with UUIDv7 generation strategy.
- `TIMESTAMPTZ` for instants.
- `DATE` for date-only business concepts.
- Explicit numeric precision for monetary and measured quantities.
- `VARCHAR` with checks or enumerated constraints for controlled status values as specified.
- JSONB only for genuinely flexible structured data, not as a replacement for relational modelling.
- Explicit `created_at` and `updated_at` conventions.
- Database-managed `updated_at` behavior where defined by the database foundation.
- Foreign-key deletion defaults to `RESTRICT`, with explicit exceptions.
- Indexes designed around tenant-scoped query patterns and verified with query plans.

## 8.3 Prisma architecture

- One central generated Prisma Client strategy from `packages/database`.
- One canonical Prisma schema containing the approved PostgreSQL schemas using supported multi-schema functionality.
- Explicit `@@schema`, `@@map` and `@map` mappings.
- Module-owned repositories encapsulate Prisma operations.
- No cross-module repository imports.
- API DTOs and domain types remain distinct from Prisma persistence types.
- Custom SQL migrations are used for RLS policies, database triggers, partial indexes, advanced constraints, locking patterns and other constructs requiring SQL control.

The installed Prisma version and supported features must be pinned and verified before schema generation and migration implementation.

## 8.4 Migrations

Prisma Migrate is the primary migration history, supplemented by reviewed SQL migrations. Applied production migrations are immutable. Migration design uses expand, migrate and contract patterns for changes that could affect live data or deployed code.

Production DDL is executed by a dedicated migrator identity. API and worker runtime roles must not have general schema-alteration permissions. Large index creation and validation must use appropriate PostgreSQL procedures, including non-transactional concurrent index creation where required.

## 8.5 Row-level security

Applicable tenant-owned tables use PostgreSQL Row-Level Security. Policies use trusted transaction-local context derived by the backend after authentication and authorization processing.

Illustrative context:

```ts
interface DatabaseSecurityContext {
  userId: string | null;
  organizationId: string | null;
  workspaceId: string | null;
  accessMode: "user" | "system" | "support";
  correlationId: string;
}
```

The context must not be accepted as trusted merely because a browser submits it. The backend resolves it from the authenticated actor, route resource, membership and authorized support grant.

The backend sets transaction-local PostgreSQL configuration within the same database transaction used for protected queries. Policies use both `USING` and `WITH CHECK` where relevant. Applicable tables use `ENABLE ROW LEVEL SECURITY` and `FORCE ROW LEVEL SECURITY`.

RLS is an additional tenant boundary. It does not replace the Authorization module's permission evaluation.

## 8.6 Database roles

Separate database roles are used for distinct runtime responsibilities:

- API runtime role.
- Worker runtime role.
- Migrator role.
- Analytics/read-only role.
- Retention operator role.
- Restricted security operations role.

Ordinary runtime roles must not be superusers, schema owners or possess `BYPASSRLS`. Worker and operational roles receive only the access required for their specific processing responsibilities.

---

# 9. Identity, authorization and entitlement architecture

## 9.1 Authentication

Identity owns authentication. The approved direction uses opaque application sessions rather than assuming every browser session is a JWT.

- Password credentials use the approved password hashing strategy.
- Email verification and password-reset tokens are random, short-lived and stored as hashes.
- Session identifiers/verifiers are generated securely and stored according to the identity design.
- MFA secrets are encrypted.
- Recovery codes are stored as one-way hashes and are single-use.
- Passkeys use WebAuthn credentials and challenge validation.
- External identity connections use issuer and subject identifiers, not email alone, as stable identity linkage.
- Logout and revocation invalidate applicable active session state.

A `JWT_SECRET` is not required solely because a framework tutorial uses JWTs. A signing key is needed only for a separately specified token-based flow, such as a particular service-to-service or short-lived delegated token contract.

## 9.2 Authorization

Authorization uses the established hybrid model:

- Role-based permissions.
- Scoped role assignments.
- Resource-level permissions.
- Contextual authorization policies.
- Explicit deny precedence and default deny behavior.
- Platform, organization, workspace and project scopes as applicable.

The backend is the final authority. Critical operations may require fresh permission evaluation rather than relying on stale cached decisions.

## 9.3 Entitlements

Billing owns commercial plans, subscriptions, usage and entitlement state. Authorization owns actor permissions.

An operation may require both:

1. Permission to perform the action on the resource.
2. An active entitlement and remaining usage allowance for the capability.

A paid subscription does not grant access to another tenant's data. An administrator role does not override commercial restrictions unless an explicit product rule allows it.

## 9.4 Support access

Platform support access to customer content must be explicit, purpose-limited, time-bound, revocable and attributable. The platform role by itself is not a standing tenant-content access grant.

---

# 10. API architecture

## 10.1 API style

The primary application API uses REST over HTTPS with a versioned path convention, initially `/v1`. WebSockets support selected realtime functionality.

## 10.2 API ownership

- Each endpoint belongs to one backend module.
- Request and response DTOs are explicit.
- Public APIs never expose Prisma models directly.
- Validation rejects unknown fields where the contract requires strict input.
- Pagination, sorting and filtering are bounded and allowlisted.
- Sensitive operations use idempotency where appropriate.
- Concurrency-sensitive updates use optimistic version checks or database transaction controls.
- API errors follow a common error contract.
- API changes are reflected in OpenAPI and generated clients.

## 10.3 Authentication methods

| Caller | Authentication mechanism |
|---|---|
| Browser applications | Approved opaque session mechanism and secure cookies |
| External customer applications | KAVENTRA-issued scoped API credentials |
| OAuth integrations | Provider-issued OAuth tokens obtained after consent |
| Incoming provider webhooks | Provider-specific signature verification and replay/deduplication checks |
| Outbound KAVENTRA webhooks | Per-subscription KAVENTRA signing secret |
| Internal workers | Narrow service identity and trusted worker execution context |

## 10.4 KAVENTRA-issued API credentials

KAVENTRA API credentials authenticate external applications to KAVENTRA. They are not the same as credentials KAVENTRA uses to access Google, Slack or another provider.

Requirements:

- Generate high-entropy random credentials.
- Display the raw value only once at creation or rotation.
- Persist only a verifier hash, never the raw API credential.
- Bind each credential to a user or organization API client owner.
- Enforce explicit scopes, expiry and revocation.
- Apply rate limits and usage auditing.
- Invalidate applicable authentication/cache state after revocation.
- Never issue tenant API credentials with platform privileges through ordinary user flows.

No permanent global `KAVENTRA_API_KEY` environment variable is required. Credentials are created per owner and stored in the database using the approved API credential schema.

## 10.5 OpenAPI

OpenAPI is the canonical machine-readable REST contract. Generated TypeScript clients are consumed by frontend applications. Contract checks run in CI to detect incompatible changes and ensure that frontend usage matches backend definitions.

## 10.6 WebSocket security

WebSocket handshakes authenticate the current application session. Subscription requests are authorized on the server. A client cannot subscribe to another user's, workspace's or tenant's channel by guessing a topic identifier.

---

# 11. Events, background workers and automation execution

## 11.1 Transactional Outbox

When a business mutation requires an event, the business mutation and Outbox record are inserted in the same PostgreSQL transaction. If the transaction rolls back, both operations roll back. If it commits, the event remains durably available for publication.

## 11.2 Delivery semantics

- Delivery is at-least-once.
- Consumers are idempotent.
- Inbox records prevent duplicate logical processing for a consumer and processing generation.
- Retry and dead-letter handling are explicit.
- Worker claims use leases and recover expired work.
- Ordering is preserved only where business correctness requires it, such as an aggregate sequence.
- No global event order is promised.

## 11.3 Worker categories

The worker catalogue includes, as applicable:

- Outbox event publisher.
- Inbox event consumers.
- Email notification dispatcher.
- SMS dispatcher if enabled.
- Webhook delivery dispatcher.
- Incoming webhook processor.
- File upload completion and object reconciliation.
- Malware scanning and file quarantine.
- Preview and thumbnail generation.
- Integration synchronization.
- Automation trigger and execution workers.
- Scheduled automation dispatcher.
- Report generation and export.
- Analytics aggregate refresh.
- Forecast and insight generation.
- Billing usage aggregation and reconciliation.
- Retention and deletion processing.
- Operational cleanup and orphan detection.

Each worker specification must define inputs, outputs, owning module, service identity, concurrency, lease duration, retry policy, timeout, idempotency strategy and observability requirements.

## 11.4 Automation safety

Automation definitions are versioned. Published versions are immutable. Workflow graphs are validated as directed acyclic graphs for the initial implementation. Conditions use a constrained expression grammar and must not execute arbitrary SQL, JavaScript or Python. Sensitive operations require policy-driven approval. Automation can orchestrate source-module operations but cannot bypass source-module authorization.

---

# 12. File and object storage architecture

## 12.1 Storage provider

Cloudflare R2 is the selected S3-compatible object storage target. The application uses an S3-compatible storage adapter so the business modules do not become tightly coupled to provider-specific APIs.

## 12.2 Ownership model

- Resources owns file metadata, folder relationships, file versions, sharing and document associations.
- The object store holds private binaries.
- PostgreSQL remains the authoritative source for file identity, ownership and permissions.
- Access is granted only after backend authorization.

## 12.3 File lifecycle

1. User requests an upload session.
2. Backend validates file type, size, tenant scope and permission.
3. Backend creates durable upload-session metadata.
4. Backend issues a narrowly scoped upload URL or multipart instructions.
5. Client uploads directly to private object storage where the protocol permits.
6. Client requests completion.
7. Backend verifies object existence, size and checksum.
8. File enters scanning/quarantine where required.
9. Successful processing creates/activates file metadata and version.
10. Preview and thumbnail jobs run asynchronously.
11. Downloads are authorized and delivered using short-lived access capabilities.
12. Deletion marks metadata and schedules controlled object cleanup and reconciliation.

The durable upload-session and multipart-tracking model must be completed in the database schema. Redis alone is not the authoritative record for multipart upload completion.

## 12.4 Storage credentials

R2 requires an account identifier, bucket, S3 endpoint, Access Key ID and Secret Access Key. Use a token scoped to the exact bucket and required object permissions. Cloudflare documents the S3-compatible credential and endpoint setup in its [R2 S3 API guide](https://developers.cloudflare.com/r2/get-started/s3/) and [R2 authentication guide](https://developers.cloudflare.com/r2/api/tokens/).

---

# 13. External providers and API credentials

This section records the recommended provider lineup for KAVENTRA. It distinguishes global KAVENTRA application credentials from customer-specific credentials created when a customer connects an external service.

## 13.1 Credential categories

| Category | Meaning | Storage rule |
|---|---|---|
| Platform provider credential | KAVENTRA's own application key or OAuth client credential used to call a provider | Server-side secret manager; rotate and scope per environment |
| Customer integration credential | OAuth access/refresh token or provider credential obtained for one customer connection | Encrypt and store against the specific integration connection; never share across tenants |
| KAVENTRA API credential | A credential issued by KAVENTRA to an external application | Show once; store verifier hash and metadata in PostgreSQL |
| Webhook signing secret | Secret used to sign outgoing KAVENTRA webhook payloads | Generate per webhook subscription and store encrypted for signing |
| Automation secret | Secret supplied for a specific automation workflow | Store in the separate automation secret model with workflow scope |
| Infrastructure credential | Database, cache, storage, cloud, deployment or secret-manager authentication | Inject at runtime from the secret manager or workload identity |
| Public configuration | Non-secret identifiers, public keys, DSNs or host values intended for browser use | May be exposed only where provider documentation explicitly defines them as public |

## 13.2 Selected provider register

| Capability | Selected provider | Credential model | Use in KAVENTRA |
|---|---|---|---|
| Transactional email | Resend | Restricted API key and verified sending domain | Verification, invitations, password resets and transactional notifications |
| Object storage | Cloudflare R2 | S3-compatible Access Key ID and Secret Access Key | Private documents, attachments, deliverables and file versions |
| Payments and recurring billing | Razorpay | Key ID, Key Secret and separate webhook secret | Checkout, payments, subscriptions, refunds and billing events |
| Secret management | Infisical | Machine identity and workload authentication | Secure distribution of application secrets by environment |
| Encryption key management | AWS KMS | Workload IAM identity/role and KMS key identifier | Envelope encryption for sensitive stored credentials and selected secret material |
| AI services | OpenAI API | Project/service-account API key | AI assistance, summaries, insight explanations and workflow drafting |
| Google integrations | Google Cloud OAuth | OAuth Client ID and Client Secret | Google Calendar, Drive or other explicitly supported Google APIs |
| Microsoft integrations | Microsoft Entra ID | Application ID and certificate/federated credential | Microsoft 365 and supported Graph APIs |
| Slack integration | Slack App | Client ID, Client Secret and Signing Secret | Workspace installation, event verification and messaging integration |
| Development integration | GitHub App | App ID, private key, client credentials and webhook secret | Repository, issue and development-event access |
| CRM integration | HubSpot public OAuth app | Client ID and Client Secret | Customer-authorized CRM access and synchronization |
| Bot protection | Cloudflare Turnstile | Public Site Key and server-only Secret Key | Registration and public-form bot mitigation |
| Error monitoring | Sentry | Project DSN and restricted auth token for CI/release operations | Frontend/backend error reporting and release instrumentation |
| Product analytics | PostHog | Public project key; optional restricted server API key | Product event capture, funnels and analytics |
| Transactional SMS | MSG91 | Auth Key plus sender/template and DLT configuration | SMS notifications if enabled for the product and market |
| DNS/CDN/security | Cloudflare | Scoped API token only for automated Cloudflare API operations | DNS automation, CDN and selected edge security controls |

Vendor selection does not remove the need to verify account eligibility, region, compliance, product plan and provider terms before production activation.

## 13.3 Resend: transactional email

**Required configuration**

```env
RESEND_API_KEY=
EMAIL_FROM=
EMAIL_REPLY_TO=
```

**Credential handling**

- Create separate development, staging and production API keys.
- Use a sending-only key rather than full-access permissions for the runtime mail dispatcher.
- Restrict the key to the verified KAVENTRA sending domain where supported.
- Verify the sending domain and configure the DNS authentication records required by Resend, including SPF and DKIM. Configure DMARC as part of the domain email policy.
- Keep the API key on the backend and in the notification worker only.
- Do not send email from a browser application directly using the provider key.

Resend supports keys with different permissions, including sending access and domain restriction. See [Resend API key permissions](https://resend.com/changelog/new-api-key-permissions), [domain configuration information](https://resend.com/changelog/domain-verification-events) and [Resend domain authentication overview](https://resend.com/migrate/mailgun).

## 13.4 Cloudflare R2: file storage

**Required configuration**

```env
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
R2_ENDPOINT=
R2_REGION=auto
```

**Credential handling**

- Create separate credentials/buckets or suitably isolated credentials for each environment.
- Scope permissions to the specific bucket and required read/write capabilities.
- Keep the Secret Access Key server-side.
- Use the S3-compatible endpoint associated with the account.
- Do not expose storage credentials to the browser. The backend issues time-limited upload/download capabilities after authorization.
- Keep bucket names, account IDs and endpoints in configuration; treat access keys and secret access keys as secrets.

Official references: [R2 S3 API guide](https://developers.cloudflare.com/r2/get-started/s3/) and [R2 API token authentication](https://developers.cloudflare.com/r2/api/tokens/).

## 13.5 Razorpay: payments and subscriptions

**Required configuration**

```env
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
```

**Credential handling**

- Keep Test Mode and Live Mode credentials separate.
- `RAZORPAY_KEY_ID` may be supplied to the browser checkout integration where required by Razorpay's checkout flow.
- `RAZORPAY_KEY_SECRET` is backend-only and must never appear in browser bundles, logs or API responses.
- `RAZORPAY_WEBHOOK_SECRET` is a separate secret used to validate webhook signatures.
- Validate webhook signatures against the raw request body before parsing or processing the event.
- Deduplicate webhook processing using provider event identifiers and application idempotency records.
- Reconcile payment and subscription state with the provider when webhook delivery is delayed, duplicated or out of order.
- Use Razorpay's subscription product only after the merchant account and recurring-payment methods are enabled for the business.

Razorpay API requests use Key ID and Key Secret authentication. Its documentation describes [API authentication](https://razorpay.com/docs/api/authentication/) and [subscription plan creation](https://razorpay.com/docs/api/payments/subscriptions/create-plan/). Razorpay webhook validation uses an HMAC signature and requires idempotent handling; see [Validate and Test Webhooks](https://razorpay.com/docs/webhooks/validate-test/).

## 13.6 Infisical: application secret management

**Preferred workload authentication**

Use a Machine Identity. Where the deployment platform supports an appropriate trusted identity method, prefer workload identity/OIDC or a cloud-native authentication method over a long-lived static client secret. If Universal Auth is used, maintain:

```env
INFISICAL_CLIENT_ID=
INFISICAL_CLIENT_SECRET=
INFISICAL_PROJECT_ID=
INFISICAL_ENVIRONMENT=
INFISICAL_BASE_URL=
```

The Client ID is an identifier. The Client Secret is a secret. The application exchanges the machine identity credential for a short-lived access token and uses that token to fetch only the secrets allowed to that identity.

**Operational rule:** The bootstrap credential used to authenticate to Infisical cannot be stored only inside Infisical itself. It must be provisioned by the runtime/deployment identity mechanism or deployment secret store. Give separate machine identities to separate environments and workloads with minimal permissions.

See the [Infisical Machine Identities documentation](https://infisical.com/docs/documentation/platform/identities/machine-identities) and [Universal Auth material](https://infisical.com/blog/introducing-machine-identities).

## 13.7 AWS KMS: application-level encryption

**Recommended configuration**

```env
AWS_REGION=
AWS_KMS_KEY_ID=
```

Production workloads should use an IAM role, workload identity or other supported federated identity to call KMS. Do not create permanent IAM user access keys for the application unless there is no supported alternative. Local development should use an individual developer profile or a controlled local credential process.

Use KMS to protect data-encryption keys for envelope encryption. The application encrypts sensitive values using a data key and stores the encrypted data key with the ciphertext. Plaintext data keys are removed from memory as soon as practical. KMS permissions must be restricted to the required key and operations, such as `GenerateDataKey` and `Decrypt` for the relevant service identity.

KMS is for cryptographic key control. Infisical is for application secret distribution. They are complementary, not interchangeable. See [AWS KMS GenerateDataKey](https://docs.aws.amazon.com/kms/latest/APIReference/API_GenerateDataKey.html), [data key guidance](https://docs.aws.amazon.com/kms/latest/developerguide/data-keys.html) and [KMS IAM best practices](https://docs.aws.amazon.com/kms/latest/developerguide/iam-policies-best-practices.html).

## 13.8 OpenAI API: AI features

**Required configuration**

```env
OPENAI_API_KEY=
OPENAI_PROJECT_ID=
OPENAI_MODEL=
```

`OPENAI_PROJECT_ID` and `OPENAI_MODEL` are configuration identifiers, not secret values. The API key is server-side only.

Use a project-scoped service account for deployed backend workloads rather than an individual developer's personal key. Limit permissions and usage to the required project. Separate development and production projects or service accounts where practical. The model identifier is configuration and can be changed without modifying domain modules.

AI requests must pass through a KAVENTRA-owned AI provider adapter. AI output is untrusted input and must not bypass authorization, validation, approval or business rules. Do not send unnecessary customer personal data or confidential records to the provider. Apply data minimization and appropriate provider account settings before production use.

See [OpenAI API keys and service accounts](https://developers.openai.com/api/docs/guides/api-keys) and [project API key management](https://help.openai.com/en/articles/9186755-managing-projects-in-the-api-platform).

## 13.9 Google Cloud OAuth

**Required configuration**

```env
GOOGLE_OAUTH_CLIENT_ID=
GOOGLE_OAUTH_CLIENT_SECRET=
GOOGLE_OAUTH_REDIRECT_URI=
```

The OAuth Client ID is an application identifier. The Client Secret is backend-only. The redirect URI must exactly match a registered URI in the Google Cloud project.

Enable only the Google APIs KAVENTRA implements. Request minimum scopes and use incremental authorization where appropriate. A customer authorizes the KAVENTRA app; Google then issues customer-specific tokens. Store the access token and refresh token encrypted against that customer's integration connection. Do not place customer tokens in global environment variables.

See [Google OAuth 2.0 for Web Server Applications](https://developers.google.com/identity/protocols/oauth2/web-server).

## 13.10 Microsoft Entra OAuth

**Recommended production configuration**

```env
MICROSOFT_CLIENT_ID=
MICROSOFT_TENANT_ID=
MICROSOFT_REDIRECT_URI=
MICROSOFT_CERTIFICATE_REFERENCE=
```

Use a certificate or federated credential for the confidential server application in production. A client secret may be used for local development or controlled testing if necessary, but it must not be the preferred production credential. Store private certificate material in the secret/key-management system and reference it through configuration.

The tenant strategy, supported Microsoft Graph permissions and consent model must be set explicitly. Do not request broad Graph permissions when a narrower scope is sufficient.

See [Microsoft Entra application credentials](https://learn.microsoft.com/en-us/entra/identity-platform/how-to-add-credentials) and [application registration](https://learn.microsoft.com/en-us/graph/auth-register-app-v2).

## 13.11 Slack App

**Required configuration**

```env
SLACK_CLIENT_ID=
SLACK_CLIENT_SECRET=
SLACK_SIGNING_SECRET=
SLACK_REDIRECT_URI=
```

- Client ID identifies the Slack app.
- Client Secret is used for the OAuth code exchange and must remain server-side.
- Signing Secret verifies incoming Slack requests.
- Workspace installation creates customer-specific tokens, which are encrypted and stored per integration connection.
- Request only the minimum bot and user scopes required by supported features.

See [Slack app OAuth distribution](https://docs.slack.dev/tools/java-slack-sdk/guides/app-distribution/), [OAuth installation](https://docs.slack.dev/authentication/installing-with-oauth/) and [request signature verification](https://docs.slack.dev/authentication/verifying-requests-from-slack/).

## 13.12 GitHub App

**Required configuration**

```env
GITHUB_APP_ID=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
GITHUB_PRIVATE_KEY_REFERENCE=
GITHUB_WEBHOOK_SECRET=
GITHUB_APP_SLUG=
```

The GitHub App private key must be protected as high-sensitivity secret material. Prefer a secret-manager reference rather than a plaintext PEM value in a general environment file. The webhook secret is separate and used to verify signed webhook deliveries. App installation tokens are created dynamically and must be scoped to the installation and permissions granted by the repository owner.

Use a GitHub App rather than a broad personal access token for multi-tenant repository integrations. See [GitHub App quickstart](https://docs.github.com/en/apps/creating-github-apps/writing-code-for-a-github-app/quickstart) and [private key management](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/managing-private-keys-for-github-apps).

## 13.13 HubSpot OAuth

**Required configuration**

```env
HUBSPOT_CLIENT_ID=
HUBSPOT_CLIENT_SECRET=
HUBSPOT_REDIRECT_URI=
```

Use a public OAuth app for customer-authorized multi-account CRM integration. Do not use one private-app token as a shared credential for every KAVENTRA customer. Each connected HubSpot account has its own granted scopes and token lifecycle. Store its refresh/access credentials encrypted against the integration connection.

**Version requirement:** New HubSpot integrations should use the current date-versioned OAuth API rather than building against the legacy v1 token endpoints. HubSpot announced deprecation of the legacy v1 OAuth endpoints effective February 16, 2027. At the time of this document, its changelog identifies the newer date-versioned endpoint family, including `POST /oauth/2026-03/token`, introspection and revoke operations. Recheck the latest HubSpot API documentation immediately before implementation because OAuth endpoint versions may evolve.

See [HubSpot OAuth token management](https://developers.hubspot.com/blog/oauth-token-management-hubspot-integrations), [OAuth v1 deprecation notice](https://developers.hubspot.com/changelog/v1-oauth-api-deprecation) and [OAuth v3 endpoint announcement](https://developers.hubspot.com/changelog/new-oauth-v3-api-endpoints-and-standardized-error-responses).

## 13.14 Cloudflare Turnstile

**Required configuration**

```env
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
```

The Site Key is public and is used by the browser widget. The Secret Key is server-only and is used by the backend to validate the widget token with Cloudflare Siteverify. Client-side widget completion alone is not sufficient. Tokens must be validated server-side and treated as short-lived, single-use proof.

See [Turnstile getting started](https://developers.cloudflare.com/turnstile/get-started/) and [server-side validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/).

## 13.15 Sentry

**Recommended configuration**

```env
NEXT_PUBLIC_SENTRY_DSN=
SENTRY_DSN=
SENTRY_AUTH_TOKEN=
SENTRY_ORG=
SENTRY_PROJECT=
```

The DSN is a project ingestion identifier used by SDKs to send error events. It is not equivalent to a privileged Sentry API authentication token. The Sentry auth token is only for CI/release operations that need authenticated Sentry API access or source-map upload. Keep it out of browser code and ordinary runtime environments wherever possible.

Sentry's API documentation notes that legacy API keys are disabled for new accounts and recommends authentication tokens for API operations. See [Sentry API authentication](https://docs.sentry.io/api/auth/) and [DSN lookup](https://docs.sentry.io/api/projects/resolve-a-dsn-to-its-project/).

## 13.16 PostHog

**Recommended configuration**

```env
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=
POSTHOG_PERSONAL_API_KEY=
```

The PostHog project API key used by browser SDKs to send events is designed to be public. A personal API key is a privileged credential for private PostHog API operations and must remain server-side. Do not include a personal API key in frontend bundles. Only configure it if KAVENTRA actually needs to query or administer PostHog through its private API.

Configure PII masking and event-property minimization before enabling session replay or capturing sensitive application screens. See [PostHog feature flag installation and project key explanation](https://posthog.com/docs/feature-flags/installation) and [PostHog API authentication](https://posthog.com/docs/api).

## 13.17 MSG91

**Required if SMS delivery is enabled**

```env
MSG91_AUTH_KEY=
MSG91_SENDER_ID=
MSG91_TEMPLATE_ID=
MSG91_DLT_ENTITY_ID=
```

`MSG91_AUTH_KEY` is secret. Sender ID, template ID and DLT entity/template identifiers are configuration values and may not be secret, but should still be controlled as operational configuration.

For India-based SMS traffic, complete applicable DLT entity, sender/header and content-template registration before production sending. Ensure that the approved content, sender ID and template identifiers match the request configuration. Use MSG91 only for supported transactional and consent-appropriate notifications.

See [MSG91 SMS API authentication](https://docs.msg91.com/en/sms/add-flow), [MSG91 integration instructions](https://msg91.com/help/api/how-can-i-integrate-sms-api) and [India DLT registration process](https://msg91.com/en/help/dlt-registration-in-india/step-by-step-guide-to-implement-dlt-in-sms).

## 13.18 Cloudflare DNS and CDN API

**Required only for automated DNS/zone management**

```env
CLOUDFLARE_API_TOKEN=
CLOUDFLARE_ZONE_ID=
CLOUDFLARE_ACCOUNT_ID=
```

Use a scoped API token, ideally account-owned for automation, with only the required zone and DNS permissions. Do not use the Global API Key for application automation. Zone and Account IDs are identifiers; the API Token is secret. If DNS is configured manually in the Cloudflare dashboard, KAVENTRA does not need a runtime Cloudflare API token.

See [Cloudflare API token creation](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/) and [Cloudflare API overview](https://developers.cloudflare.com/api/overview/).

---

# 14. Consolidated environment variable catalogue

The following is a naming baseline for `.env.example` and secret-manager configuration. It must not contain real credential values. Provider-specific adapters may require additional identifiers or settings as their integrations are implemented.

```env
# --------------------------------------------------
# APPLICATION AND ORIGIN CONFIGURATION
# --------------------------------------------------
NODE_ENV=
APP_ENV=
APP_URL=
API_URL=
ORGANIZATION_APP_URL=
CLIENT_PORTAL_URL=
PLATFORM_ADMIN_URL=
API_PUBLIC_URL=
WEBSOCKET_PUBLIC_URL=

# --------------------------------------------------
# POSTGRESQL
# --------------------------------------------------
DATABASE_URL=
DIRECT_URL=

# --------------------------------------------------
# REDIS
# --------------------------------------------------
REDIS_URL=

# --------------------------------------------------
# RESEND EMAIL
# --------------------------------------------------
RESEND_API_KEY=
EMAIL_FROM=
EMAIL_REPLY_TO=

# --------------------------------------------------
# CLOUDFLARE R2 OBJECT STORAGE
# --------------------------------------------------
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
R2_ENDPOINT=
R2_REGION=auto

# --------------------------------------------------
# RAZORPAY PAYMENTS
# --------------------------------------------------
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=

# --------------------------------------------------
# INFISICAL SECRET MANAGEMENT
# --------------------------------------------------
INFISICAL_BASE_URL=
INFISICAL_PROJECT_ID=
INFISICAL_ENVIRONMENT=
INFISICAL_CLIENT_ID=
INFISICAL_CLIENT_SECRET=

# --------------------------------------------------
# AWS KMS / WORKLOAD IDENTITY
# --------------------------------------------------
AWS_REGION=
AWS_KMS_KEY_ID=
AWS_ROLE_ARN=
# Use the platform's workload identity / credential chain in production.
# Do not add static AWS access keys unless there is no supported alternative.

# --------------------------------------------------
# OPENAI
# --------------------------------------------------
OPENAI_API_KEY=
OPENAI_PROJECT_ID=
OPENAI_MODEL=

# --------------------------------------------------
# GOOGLE OAUTH
# --------------------------------------------------
GOOGLE_OAUTH_CLIENT_ID=
GOOGLE_OAUTH_CLIENT_SECRET=
GOOGLE_OAUTH_REDIRECT_URI=

# --------------------------------------------------
# MICROSOFT ENTRA
# --------------------------------------------------
MICROSOFT_CLIENT_ID=
MICROSOFT_TENANT_ID=
MICROSOFT_REDIRECT_URI=
MICROSOFT_CERTIFICATE_REFERENCE=

# --------------------------------------------------
# SLACK APP
# --------------------------------------------------
SLACK_CLIENT_ID=
SLACK_CLIENT_SECRET=
SLACK_SIGNING_SECRET=
SLACK_REDIRECT_URI=

# --------------------------------------------------
# GITHUB APP
# --------------------------------------------------
GITHUB_APP_ID=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
GITHUB_PRIVATE_KEY_REFERENCE=
GITHUB_WEBHOOK_SECRET=
GITHUB_APP_SLUG=

# --------------------------------------------------
# HUBSPOT OAUTH
# --------------------------------------------------
HUBSPOT_CLIENT_ID=
HUBSPOT_CLIENT_SECRET=
HUBSPOT_REDIRECT_URI=

# --------------------------------------------------
# CLOUDFLARE TURNSTILE
# --------------------------------------------------
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=

# --------------------------------------------------
# SENTRY
# --------------------------------------------------
NEXT_PUBLIC_SENTRY_DSN=
SENTRY_DSN=
SENTRY_AUTH_TOKEN=
SENTRY_ORG=
SENTRY_PROJECT=

# --------------------------------------------------
# POSTHOG
# --------------------------------------------------
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=
POSTHOG_PERSONAL_API_KEY=

# --------------------------------------------------
# MSG91 SMS
# --------------------------------------------------
MSG91_AUTH_KEY=
MSG91_SENDER_ID=
MSG91_TEMPLATE_ID=
MSG91_DLT_ENTITY_ID=

# --------------------------------------------------
# CLOUDFLARE DNS AUTOMATION (OPTIONAL)
# --------------------------------------------------
CLOUDFLARE_API_TOKEN=
CLOUDFLARE_ZONE_ID=
CLOUDFLARE_ACCOUNT_ID=
```

## 14.1 Public versus secret values

| Variable or credential | Classification | Browser exposure |
|---|---|---|
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public site identifier | Allowed for widget use |
| `NEXT_PUBLIC_POSTHOG_KEY` | Public project event-ingestion key | Allowed for SDK use |
| `NEXT_PUBLIC_SENTRY_DSN` | Project event-ingestion DSN | Allowed for SDK use |
| `RAZORPAY_KEY_ID` | Public checkout identifier when required by checkout SDK | May be provided to checkout client as documented |
| `RESEND_API_KEY` | Secret | Never |
| `R2_SECRET_ACCESS_KEY` | Secret | Never |
| `RAZORPAY_KEY_SECRET` | Secret | Never |
| `RAZORPAY_WEBHOOK_SECRET` | Secret | Never |
| `INFISICAL_CLIENT_SECRET` | Secret | Never |
| AWS workload credentials | Secret/identity material | Never |
| `OPENAI_API_KEY` | Secret | Never |
| OAuth client secrets | Secret | Never |
| Slack signing secret | Secret | Never |
| GitHub private key and webhook secret | High-sensitivity secrets | Never |
| `HUBSPOT_CLIENT_SECRET` | Secret | Never |
| `TURNSTILE_SECRET_KEY` | Secret | Never |
| `SENTRY_AUTH_TOKEN` | Secret | Never |
| `POSTHOG_PERSONAL_API_KEY` | Secret | Never |
| `MSG91_AUTH_KEY` | Secret | Never |
| `CLOUDFLARE_API_TOKEN` | Secret | Never |

**Rule:** A variable is not safe to expose merely because it is named `KEY`, `ID` or `DSN`. Exposure is determined by the provider's documented credential purpose and permission model.

---

# 15. Customer-specific integration credential lifecycle

Global OAuth application credentials identify KAVENTRA to the provider. They do not grant KAVENTRA access to every customer's account.

For each customer integration:

1. An authorized KAVENTRA user selects a registered provider.
2. The backend checks whether the actor can create a connection for the selected owner type.
3. The backend creates a short-lived OAuth state record and redirects the user to the provider.
4. The provider asks the customer to consent to the requested scopes.
5. The provider redirects to KAVENTRA's registered callback.
6. The backend validates state and exchanges the authorization code using the server-side client credential.
7. The backend validates the granted scopes and provider identity.
8. Access and refresh tokens are encrypted and stored against the integration connection.
9. The connection is activated only after the required validation succeeds.
10. The worker refreshes tokens through the provider adapter where supported.
11. Disconnecting a connection revokes provider access where supported, removes or disables stored credentials and records the action.
12. Scope changes require a new consent or provider authorization process where applicable.

Customer-specific tokens must never be stored as one shared environment variable. Their ownership is a database relationship and encryption context, not a deployment-wide secret.

---

# 16. Credential security and secret lifecycle

## 16.1 No secrets in source control

- `.env`, local certificates, PEM files, private keys and exported OAuth credential files are excluded from Git.
- `.env.example` contains only variable names and safe placeholders.
- Secret scanning runs in CI or repository protection tooling.
- A leaked secret is revoked and rotated, not merely deleted from the latest commit.

## 16.2 Environment separation

Development, staging and production use distinct credentials wherever a provider supports separation. Payment test credentials must never be used as production credentials, and production payment credentials must never be placed in local development files.

## 16.3 Least privilege

- Resend runtime key: sending-only and domain-restricted.
- R2 token: only the required bucket and object permissions.
- Razorpay secret: backend payment service only.
- OpenAI service account: the specific project and workload permissions required.
- Cloudflare API token: only required zone/account actions.
- Infisical machine identity: only required project/environment/folder permissions.
- AWS workload role: only the required KMS key and cryptographic operations.
- OAuth provider scopes: minimum capabilities required for the feature.

## 16.4 Rotation

Every provider credential must have an owner, environment, purpose, creation date, rotation procedure and revocation procedure. Rotation follows a replacement-first sequence where supported:

1. Create a new credential.
2. Store it in the secret manager.
3. Deploy or refresh the workload.
4. Verify the integration.
5. Revoke the previous credential.
6. Record the rotation and validate that no old deployment remains active.

For credentials with one-time display, the secret must be captured securely at creation. The team must not rely on being able to retrieve it later.

## 16.5 Internal generated secrets

KAVENTRA generates several internal credentials at runtime or during setup:

- KAVENTRA API credentials for external API clients.
- Outbound webhook signing secrets per subscription.
- Automation workflow secrets.
- Opaque session tokens and session verifiers.
- Password-reset and email-verification tokens.
- OAuth state and nonce values.
- MFA recovery codes.
- Temporary upload credentials and signed URLs.

These are not all static provider API keys. Each has its own lifecycle and storage strategy. API credentials and one-time tokens are stored as hashes when future recovery is not required. Secrets that must be used again to sign or authenticate outbound requests are encrypted and access-controlled.

---

# 17. Data flows and transaction boundaries

## 17.1 User registration and onboarding

```mermaid
sequenceDiagram
    actor User
    participant Web as Organization Workspace
    participant API as Identity API
    participant DB as PostgreSQL
    participant Mail as Resend

    User->>Web: Submit registration
    Web->>API: Registration request
    API->>API: Validate request and registration policy
    API->>DB: Create identity and verification token hash
    API->>Mail: Queue verification email
    Mail-->>User: Verification message
    User->>Web: Open verification link
    Web->>API: Verify token
    API->>DB: Validate hash, expiry and mark email verified
    API-->>Web: Verification result
```

The raw verification token is not persisted in plaintext. Email delivery is asynchronous and retryable.

## 17.2 Project/task mutation

A task operation is authorized in the project/workspace context, validated against workflow rules and committed through the Projects module. A required audit record and Outbox event are written in the correct transaction boundary. Other modules react through event contracts rather than directly changing task tables.

## 17.3 File upload

The backend authorizes and creates a durable upload session, then issues limited object-store upload instructions. The object is verified on completion and its metadata is committed in PostgreSQL. Scanning and preview work run asynchronously. A client-facing share remains a separate explicit authorization decision.

## 17.4 Payment and subscription lifecycle

1. Backend creates the provider-side payment/subscription resource using the server-side Razorpay key pair.
2. The checkout identifier required by the provider SDK is returned to the frontend where applicable.
3. Browser checkout collects payment details through the provider's approved flow.
4. Backend verifies the final payment state through trusted provider response/API and webhook processing.
5. Webhook signature is validated using the webhook secret and the raw payload.
6. Event identity is deduplicated.
7. Billing records and entitlement changes are applied idempotently.
8. Audit and domain events are recorded.

A browser redirect or client success callback alone is not the authoritative proof of payment.

## 17.5 External OAuth connection

A provider adapter runs the OAuth state/consent/code exchange, validates the resulting connection, encrypts customer tokens and saves the granted scopes. The integration connection is isolated by owner and tenant. Provider business operations continue through the adapter and relevant source module.

## 17.6 AI request

The owning module authorizes the user and selects only the minimum necessary context. The AI adapter calls the configured provider from the backend. The result is validated, sanitized and presented as advisory output unless a separate authorized workflow explicitly permits a follow-up action. AI must not directly write to privileged business records or bypass human approvals.

---

# 18. Observability and operational telemetry

## 18.1 Logging

Use structured logs with appropriate fields such as:

- Timestamp and severity.
- Application/service name.
- Environment and release identifier.
- Correlation ID and trace ID.
- Request/operation identifier.
- Module and action.
- Safe actor and tenant identifiers where appropriate.
- Result, error class and duration.

Do not log passwords, access tokens, refresh tokens, API secrets, full payment data, private document bodies or raw MFA secrets. PII must be minimized or masked.

## 18.2 Metrics

Monitor at least:

- API request volume, latency and error rates.
- Authentication and authorization failures.
- PostgreSQL connection use, query latency, locks and deadlocks.
- Redis availability, memory, queue depth and latency.
- Outbox backlog and oldest pending event age.
- Inbox duplicate and failure counts.
- Worker concurrency, lease expiry, retries and dead letters.
- Email and SMS delivery results.
- Webhook delivery failures and signature rejections.
- Integration connection health and token refresh failures.
- File upload, scanning and preview failures.
- Payment webhook and reconciliation state.
- Object storage usage and orphan-object count.
- WebSocket connections and reconnect behavior.

## 18.3 Sentry and PostHog boundaries

Sentry is used for error diagnostics and selected performance instrumentation. PostHog is used for product analytics. Product analytics events must not contain secrets or unnecessary sensitive business content. Session replay requires masking and data collection review. Analytics must not be used to reconstruct data the actor was not authorized to access.

## 18.4 Alerting and runbooks

Alert conditions, thresholds, on-call escalation and response procedures are defined in the operations documents. The implementation must provide runbooks for database saturation, queue backlog, stuck workers, failed email/webhooks, payment reconciliation, integration token failures, object-storage errors and suspected security incidents.

---

# 19. Infrastructure and deployment architecture

## 19.1 Deployable units

The deployment architecture must support independent deployment of:

- Organization Workspace frontend.
- Client Portal frontend.
- Platform Super Admin frontend.
- NestJS API.
- Background worker processes.
- Scheduled worker processes where operationally separate.

PostgreSQL, Redis and object storage are externalized services from the application runtime perspective.

## 19.2 Infrastructure vendor decisions

| Infrastructure area | Baseline | Status/notes |
|---|---|---|
| DNS | Cloudflare | Selected provider; exact zone setup and access policy are deployment work |
| CDN/edge protection | Cloudflare | Selected provider; define cache and security rules per application/API |
| Object storage | Cloudflare R2 | Selected provider |
| Secret management | Infisical | Selected provider; establish workload identities and environment separation |
| Encryption key management | AWS KMS | Selected service; define region, key policy, workload identity and cost controls |
| PostgreSQL hosting | TBD | Select managed or self-managed operating model, region, backup/PITR and connection pooling |
| Redis hosting | TBD | Select managed or self-managed service, persistence policy and HA requirements |
| Compute/container hosting | TBD | Select hosting for Next.js, NestJS and workers based on runtime and region requirements |
| Container registry | TBD | Choose private registry if private images are used |
| CI/CD execution | GitHub Actions is the proposed baseline | Final pipeline and deployment permissions must be specified |

The provider choices for email, payments and third-party integrations do not determine where the API or PostgreSQL must be hosted.

## 19.3 Environment model

At minimum:

- Local development.
- Staging.
- Production.

A shared development environment may be added if required. Each environment has its own database, Redis namespace/service, storage bucket, OAuth application or provider configuration, email credentials, payment mode and secret-manager environment.

Production data must not be copied into local development fixtures. Synthetic or anonymized data is used for testing.

## 19.4 CI/CD pipeline

The pipeline should perform:

1. Dependency installation using the committed lockfile.
2. Formatting and lint checks.
3. Type checking.
4. Unit tests.
5. Backend and frontend integration tests.
6. Database migration validation.
7. RLS and tenant-isolation tests.
8. API/OpenAPI contract validation.
9. Event contract checks.
10. Dependency and secret scanning.
11. Frontend/backend/worker builds.
12. Container build and image scanning where containers are used.
13. Deployment to the target environment.
14. Health checks and smoke tests.
15. Controlled promotion to the next environment.

Runtime API and worker identities must not have general database DDL permissions. Production migrations run through a dedicated migrator job or deployment stage.

## 19.5 Deployment safety

- Use HTTPS for every public application and API endpoint.
- Configure secure cookies and appropriate browser security headers.
- Use environment-specific callback URLs and webhook endpoints.
- Apply graceful shutdown to API and worker processes.
- Ensure worker leases recover after process interruption.
- Deploy compatible database migrations using expand/migrate/contract where necessary.
- Maintain a rollback or forward-fix procedure for every release.

---

# 20. Security architecture

## 20.1 Application security

- Validate all input at the API boundary.
- Use secure session cookie attributes and origin/CSRF protections appropriate to the session architecture.
- Apply rate limits to authentication, password-reset, verification, API credential and public endpoints.
- Protect against brute force, credential stuffing, replay and session fixation.
- Use strict CORS allowlists for the three application origins and approved provider callbacks.
- Use HTTPS and secure browser policies.
- Keep server-side secrets out of client bundles and API payloads.
- Validate redirect URLs and OAuth state.
- Verify webhook signatures using the provider's documented algorithm and raw request body.
- Protect outbound webhook destinations against SSRF, private IP access and DNS rebinding.

## 20.2 Tenant security

- Resolve tenant context from trusted server state.
- Enforce ownership in repositories and service operations.
- Use composite tenant relationships and database constraints where specified.
- Apply RLS on applicable tenant-owned tables.
- Test cross-tenant read, write, search, export and file access.
- Ensure background workers do not accidentally reuse another tenant's context.

## 20.3 Client Portal security

Client visibility must be explicitly configured. The backend returns a client-safe projection rather than a provider-side internal model. Access requires a valid client identity, active client membership, client-project relationship or visibility configuration, applicable grant and resource-level authorization.

## 20.4 Platform security

Platform operators have platform-scoped permissions. Tenant-content access requires a separate support grant with a purpose, scope, start/end time, revocation and audit record. Support access must not be implemented as a blanket RLS bypass for platform staff.

## 20.5 Webhook security

- Validate signature against the raw body.
- Validate timestamp/replay rules where supported.
- Enforce request size limits.
- Deduplicate provider event identifiers.
- Do not trust event order.
- Queue expensive work after verification.
- Redact provider payloads before logging.
- Keep inbound and outbound webhook records distinct.

## 20.6 Privacy and compliance

Data classification, lawful basis, regional requirements, contractual retention periods, data subject processes and processor agreements must be maintained in the privacy/compliance register. This technical document does not assert legal compliance by itself.

---

# 21. Testing and quality engineering

## 21.1 Testing stack

| Layer | Tooling baseline | Coverage focus |
|---|---|---|
| Backend unit tests | Jest | Domain rules, application services, adapters and utilities |
| Backend integration tests | Jest with real PostgreSQL/Redis dependencies where required | Persistence, transactions, RLS, worker and integration behavior |
| Frontend unit/component tests | Vitest and React Testing Library | Components, forms, interaction and state behavior |
| Browser end-to-end | Playwright | Complete user journeys across each application |
| API contract | OpenAPI validation and generated-client checks | Request/response compatibility |
| Database migration | PostgreSQL migration test pipeline | Clean install, upgrade and schema drift |
| Security | Automated and targeted manual tests | Tenant isolation, auth, secret exposure, webhook security, SSRF and privilege boundaries |
| Performance | Load and query testing tools selected in NFR plan | API, database, queue, file and realtime throughput |

## 21.2 Mandatory cross-system scenarios

- Personal account registration and verification.
- Organization creation and owner initialization.
- Workspace creation and switching.
- Invitation, acceptance and membership revocation.
- Role and resource permission enforcement.
- Project creation, task lifecycle and workflow transition.
- Task assignment and concurrency conflict.
- Collaboration message and notification delivery.
- Client invitation and project visibility.
- Deliverable upload, version submission, feedback and approval.
- File authorization and expired share link.
- Resource allocation capacity and time entry.
- Billing subscription creation, payment, failure, webhook retry and cancellation.
- Integration OAuth, token refresh, scope reduction and disconnect.
- Automation execution, failure, retry and human approval.
- Platform support grant creation, use, expiry and audit.
- Tenant data export and deletion.
- Backup restore and object reconciliation.

## 21.3 Quality gates

Release gates must include:

- No unresolved critical security defects.
- No known cross-tenant data exposure.
- Successful migration and rollback/forward-fix validation.
- Successful critical end-to-end journeys.
- Verified webhook signature and idempotency handling.
- Successful backup restoration test for the release baseline.
- No leaked secrets in source control or browser bundles.
- Defined alert coverage for critical dependencies.
- Performance acceptance against the approved NFR targets.

---

# 22. Non-functional requirements and measurable targets

The architecture establishes quality expectations, but numerical targets must be defined in the Non-Functional Requirements document and operating model.

| NFR area | Target to define | Validation method |
|---|---|---|
| API latency | p50/p95/p99 per endpoint class | Load test and production telemetry |
| Availability | Monthly availability objective per application/API | Uptime monitoring and incident records |
| Error rate | Error budget and acceptable failure ratio | Metrics and alerting |
| Concurrency | Concurrent users, editors, requests and worker jobs | Load and concurrency tests |
| Scale | Users, organizations, workspaces, projects, tasks, messages and file volume assumptions | Capacity model and growth tests |
| Realtime | Message/notification delivery latency and reconnect behavior | WebSocket tests and telemetry |
| File handling | Max file size, upload duration, scan latency and download behavior | Upload and storage tests |
| Database | Connection budget, query latency, growth and lock behavior | Query monitoring and load tests |
| Queue processing | Backlog tolerance, throughput and maximum processing delay | Worker load and failure tests |
| Recovery | RPO and RTO | Restore/PITR drills |
| Security | Required assurance level and incident response objectives | Security testing and review |

No numerical threshold is invented in this document. The approved NFR register must define values before production readiness.

---

# 23. Backup, disaster recovery and retention

## 23.1 PostgreSQL recovery

The database operating model must define:

- Automated base backups.
- WAL archiving and point-in-time recovery.
- Encryption and restricted backup access.
- Backup retention policy.
- Restore validation.
- Cross-region or off-site recovery where required by the approved availability strategy.
- Database integrity checks after restore.
- Restore runbooks and responsibility assignments.

## 23.2 Object storage recovery

Object storage needs a separate recovery plan for binaries, versions, previews, exports and quarantine objects. Database restoration alone does not restore file binaries. Reconciliation must identify database references to missing objects and objects with no valid metadata record.

## 23.3 Redis recovery

Redis cache and ephemeral state may be rebuilt. Queue state must be recoverable from durable database records such as Outbox and worker state. Redis must not become the sole durable record of business-critical work.

## 23.4 Retention and deletion

Retention policies are configurable by data category, jurisdiction, contract and purpose. Legal holds block applicable disposal. Retention operators use controlled, auditable deletion/anonymization flows. Backup retention and live application retention are distinct policies.

---

# 24. Implementation sequence and technical dependencies

The implementation sequence is dependency-driven. It is not a fixed release calendar.

| Workstream | Primary dependencies | Technical outputs |
|---|---|---|
| 1. Repository and engineering foundation | None | Monorepo, workspace configuration, lint/typecheck/test pipeline, environment templates |
| 2. Database foundation | Repository and infrastructure | PostgreSQL, Prisma schema/client, migration pipeline, runtime roles, RLS foundation |
| 3. Identity | Database foundation | Users, credentials, sessions, verification, MFA and passkeys |
| 4. Organization and authorization | Identity | Personal/org accounts, workspaces, memberships, roles and permission evaluation |
| 5. API platform | Identity and backend foundation | API conventions, OpenAPI, generated clients, error handling and rate limits |
| 6. Projects and tasks | Organization and authorization | Projects, tasks, workflow, task history and concurrency rules |
| 7. Collaboration | Identity, organization and projects | Messages, channels, notifications, WebSockets and Outbox consumers |
| 8. Resources and storage | Organization, authorization and storage infrastructure | File upload protocol, object storage, resource allocations and time tracking |
| 9. Client experience | Identity, organization, projects, resources and authorization | Client identities, visibility, deliverables, review and approval flows |
| 10. Billing and entitlements | Identity, account model and payment provider | Billing accounts, subscriptions, payment reconciliation and entitlement checks |
| 11. Analytics | Source business modules and access policies | Metrics, dashboards, reports and controlled aggregates |
| 12. Integrations and automation | API/event foundation, credential vault and source modules | Provider adapters, OAuth, webhooks, automation graph and worker execution |
| 13. Platform administration | Identity, billing, audit and platform controls | Super Admin, feature flags and support access |
| 14. Production readiness | All relevant workstreams | Security, NFR, observability, backup/restore, deployment and release checks |

---

# 25. Technical decisions that remain deployment-specific

The architectural direction is established, but the following details must be finalized in the appropriate engineering or infrastructure register before production:

1. Managed PostgreSQL provider, region, HA model and connection pooling.
2. Managed Redis provider, region, persistence and availability configuration.
3. Compute/runtime host for Next.js applications, NestJS API and worker processes.
4. Container registry and container deployment model, if used.
5. Final Node.js, Next.js, NestJS, Prisma and PostgreSQL version pins.
6. Domain DNS records, TLS automation and production callback URL inventory.
7. Provider account ownership, billing contact, terms and production eligibility.
8. Exact email sending domains and sender identities.
9. Exact R2 buckets, regions/jurisdictions, lifecycle rules and access policies.
10. AWS KMS region, key policy, key aliases, rotation and IAM workload identities.
11. Infisical project/environment hierarchy and machine identity permissions.
12. Razorpay merchant onboarding, supported recurring-payment methods and production webhook setup.
13. Google OAuth verification, consent screen and requested API scopes.
14. Microsoft tenant strategy, app certificate and Graph permissions.
15. Slack distribution model and requested scopes.
16. GitHub App permissions and installation model.
17. HubSpot public app certification/scopes and OAuth API version compatibility.
18. PostHog data region and PII masking configuration.
19. Sentry environment/release organization and project layout.
20. SMS sender, DLT entity and template registration if MSG91 is enabled.
21. Numeric performance, availability, RPO and RTO targets.
22. Retention periods and jurisdiction-specific data handling rules.

These are technical implementation/deployment details, not reasons to redesign the approved product architecture.

---

# 26. Technical acceptance criteria

The technical baseline is considered implementation-ready when the following are true:

- Three frontend applications have explicit deployment, route and access boundaries.
- The backend module ownership map is consistent with the database schemas.
- No business module relies on another module's private repository.
- API DTOs and OpenAPI contracts are defined for the intended release scope.
- Authentication, tenant context, authorization and entitlement checks are specified consistently.
- RLS policies and database runtime roles are specified for applicable data.
- File metadata and object-storage access have one clear ownership/security model.
- Outbox/Inbox, worker retries and idempotency are documented and testable.
- External provider credentials are listed, classified and stored through the selected secret/key-management design.
- Customer OAuth tokens are stored per integration connection and tenant.
- No production secret is committed or exposed in browser code.
- Database migrations and test environments are reproducible.
- CI validates formatting, types, tests, migration and API contracts.
- Observability covers critical API, database, worker, payment, storage and integration paths.
- Backup, restore and incident runbooks are defined and tested.
- NFR values are approved and can be validated through measurable tests.

---

# 27. Official technical references

The following links are primary provider references for the selected external credential and integration models. Provider requirements can change, so engineers must recheck these documents before implementing or rotating credentials.

| Provider | Reference |
|---|---|
| Resend | [API key permissions](https://resend.com/changelog/new-api-key-permissions), [domain verification](https://resend.com/changelog/domain-verification-events) |
| Cloudflare R2 | [S3 API](https://developers.cloudflare.com/r2/get-started/s3/), [R2 API tokens](https://developers.cloudflare.com/r2/api/tokens/) |
| Razorpay | [API authentication](https://razorpay.com/docs/api/authentication/), [subscriptions](https://razorpay.com/docs/api/payments/subscriptions/create-plan/), [webhook verification](https://razorpay.com/docs/webhooks/validate-test/) |
| Infisical | [Machine identities](https://infisical.com/docs/documentation/platform/identities/machine-identities), [Universal Auth overview](https://infisical.com/blog/introducing-machine-identities) |
| AWS KMS | [GenerateDataKey API](https://docs.aws.amazon.com/kms/latest/APIReference/API_GenerateDataKey.html), [data keys](https://docs.aws.amazon.com/kms/latest/developerguide/data-keys.html), [IAM policy best practices](https://docs.aws.amazon.com/kms/latest/developerguide/iam-policies-best-practices.html) |
| OpenAI | [API keys and service accounts](https://developers.openai.com/api/docs/guides/api-keys), [project key management](https://help.openai.com/en/articles/9186755-managing-projects-in-the-api-platform) |
| Google | [OAuth web server flow](https://developers.google.com/identity/protocols/oauth2/web-server) |
| Microsoft | [Entra application credentials](https://learn.microsoft.com/en-us/entra/identity-platform/how-to-add-credentials), [app registration](https://learn.microsoft.com/en-us/graph/auth-register-app-v2) |
| Slack | [OAuth installation](https://docs.slack.dev/authentication/installing-with-oauth/), [signing request verification](https://docs.slack.dev/authentication/verifying-requests-from-slack/) |
| GitHub | [GitHub App quickstart](https://docs.github.com/en/apps/creating-github-apps/writing-code-for-a-github-app/quickstart), [private key management](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/managing-private-keys-for-github-apps) |
| HubSpot | [OAuth token management](https://developers.hubspot.com/blog/oauth-token-management-hubspot-integrations), [v1 deprecation notice](https://developers.hubspot.com/changelog/v1-oauth-api-deprecation), [OAuth v3 announcement](https://developers.hubspot.com/changelog/new-oauth-v3-api-endpoints-and-standardized-error-responses) |
| Cloudflare Turnstile | [Getting started](https://developers.cloudflare.com/turnstile/get-started/), [server-side validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/) |
| Sentry | [API authentication](https://docs.sentry.io/api/auth/), [DSN lookup](https://docs.sentry.io/api/projects/resolve-a-dsn-to-its-project/) |
| PostHog | [Project key/client installation](https://posthog.com/docs/feature-flags/installation), [API authentication](https://posthog.com/docs/api) |
| MSG91 | [SMS API template](https://docs.msg91.com/en/sms/add-flow), [India DLT registration](https://msg91.com/en/help/dlt-registration-in-india/step-by-step-guide-to-implement-dlt-in-sms) |
| Cloudflare | [API token creation](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/), [API overview](https://developers.cloudflare.com/api/overview/) |

---

# 28. Relationship to the remaining KAVENTRA documentation

This Technical Level Description is the technical bridge between the Project-Level Description and the implementation-specific documents.

| Document | Relationship to this TLD |
|---|---|
| Project-Level Description | Defines product purpose, users, applications, capability scope and business context. |
| Software Level Description | Defines software requirements and externally observable functional behavior. |
| Repository and Monorepo Structure | Defines exact apps, packages, paths, workspace configuration and dependency rules. |
| Frontend UI/UX Schema | Defines information architecture, layout and interface behavior. |
| Design System | Defines visual tokens and reusable presentation rules. |
| Screen Specification | Defines each screen's content, actions and states. |
| App Flow | Defines user journeys and business process sequences. |
| App Implementation | Translates frontend behavior into application implementation responsibilities. |
| Backend Detailed Design | Defines module layers, services, contracts and repository responsibilities. |
| Database Detailed Design | Defines exact entities, columns, keys, constraints, indexes, RLS and migrations. |
| API Detailed Specification | Defines endpoint-level requests, responses, validation and permissions. |
| Events and Background Processing | Defines event envelopes, producers, consumers, retry and replay behavior. |
| Storage and File Implementation | Defines upload sessions, object metadata, file versions, sharing and lifecycle. |
| Security and Privacy | Defines threat controls, data classification, incident handling and privacy obligations. |
| NFR and Operations | Defines measurable performance, reliability, recovery and service objectives. |
| Testing and Release Plan | Defines executable test coverage, quality gates and release sequence. |

---

# 29. Technical summary

KAVENTRA is technically designed as a multi-tenant SaaS with three separately deployable Next.js applications, a NestJS modular-monolith backend, REST and WebSocket interfaces, PostgreSQL as the authoritative relational store, Prisma for primary data access, Redis for cache/coordination/ephemeral state, private S3-compatible object storage, and durable asynchronous processing built around a transactional Outbox and idempotent consumers.

The backend is divided into business domains with explicit ownership. Authentication, authorization, tenant isolation and commercial entitlements are separate concerns. Client-facing information is intentionally projected and shared. Platform personnel do not receive automatic access to customer data. Provider credentials, customer integration tokens, automation secrets, KAVENTRA-issued API credentials and infrastructure secrets have distinct lifecycles and storage controls.

The selected external-service baseline is Resend, Cloudflare R2, Razorpay, Infisical, AWS KMS, OpenAI, Google Cloud OAuth, Microsoft Entra, Slack, GitHub Apps, HubSpot OAuth, Cloudflare Turnstile, Sentry, PostHog, MSG91 and Cloudflare DNS/CDN. These services are integrated through backend adapters and secret-management boundaries. Only public identifiers explicitly designed for browser use may be exposed to frontend applications.

This TLD establishes the technical structure and credential inventory. The detailed database, API, event, UI, testing and deployment documents provide the exact implementation contracts. Production readiness depends on completing the deployment-specific decisions and validating the security, reliability, performance and recovery requirements defined by those documents.
