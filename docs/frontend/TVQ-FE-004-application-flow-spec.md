# KAVENTRA Application Flow Specification
**Document ID:** TVQ-FE-004  
**Version:** 1.0  
**Status:** Baseline User Journey & Business-Flow Specification  
**Applies to:** Organization Workspace, Client Portal, Platform Super Admin  

---

## 1. Purpose & Scope
This document specifies the end-to-end user journeys, state transitions, authentication resolution paths, and business execution workflows across the three KAVENTRA applications: **Organization Workspace**, **Client Portal**, and **Platform Super Admin**.

It bridges high-level information architecture (TVQ-FE-001) and backend API/database contracts (TVQ-API-001 / Phase 5 DB) by formally capturing:
- Entry point routing and principal resolution.
- Onboarding and membership creation invariants.
- Project lifecycle and task execution flows.
- Scoped client-facing deliverable reviews and immutable approval cycles.
- Asynchronous resource, timer, and S3 upload pipelines.
- Super admin dual-custody support access workflows.

---

## 2. Application Entry & Authentication

The server remains authoritative for authentication and scope. The client application shell never trusts a workspace ID, organization ID, client ID, or role supplied solely by browser state or URL parameters.

```mermaid
flowchart TD
  A[Open KAVENTRA application] --> B{Authenticated session?}
  B -- No --> C[Sign in or register]
  C --> D{Authentication successful?}
  D -- No --> E[Show safe error or recovery path]
  E --> C
  D -- Yes --> F[Resolve authenticated principal]
  B -- Yes --> F
  F --> G{Application context}
  G -- Organization Workspace --> H[Resolve memberships and workspace context]
  G -- Client Portal --> I[Resolve client relationships and active grants]
  G -- Platform Admin --> J[Resolve platform operator privileges]
  H --> K[Render authorized workspace shell]
  I --> L[Render client-safe portal shell]
  J --> M[Render privileged admin shell]
```

---

## 3. First-Time User & Workspace Onboarding

Onboarding maintains strict identity boundary isolation. An invitation to an organization workspace never merges an existing personal workspace, nor does an email domain automatically convey membership.

```mermaid
flowchart TD
  A[User registers or accepts an invitation] --> B[Verify identity as required]
  B --> C{Existing active membership or invitation?}
  C -- Invitation exists --> D[Validate invitation and accept]
  C -- No invitation --> E[Offer permitted account setup]
  E --> F{Create personal context or organization?}
  F -- Personal --> G[Create or resolve personal workspace]
  F -- Organization --> H[Create organization and initial workspace]
  D --> I[Resolve granted memberships]
  G --> J[Load onboarding status]
  H --> J
  I --> J
  J --> K[Show next required setup tasks]
  K --> L[Workspace home]
```

---

## 4. Organization & Workspace Invitation Flow

1. **Initiate:** Authorized actor (`org:admin` or `workspace:admin`) opens the membership management panel.
2. **Scope Selection:** Actor selects the target scope (`Organization`, `Workspace`, or `Team`).
3. **Draft Invitation:** Invitee email and eligible role assignment are selected.
4. **Validation:** Backend verifies actor's permission boundary and active tenant context.
5. **Dispatch:** Invitation token hash is persisted in `organization.workspace_invitations` (expires in 7 days); notification event emitted via Outbox.
6. **Authentication:** Invitee follows presigned link, authenticates, or registers.
7. **Verification:** Backend validates invitation status (`PENDING`), expiry, and target email match.
8. **Acceptance:** Invitee confirms acceptance.
9. **Atomic Commit:** Transaction inserts `workspace_memberships`, assigns default roles, sets invitation status to `ACCEPTED`, and appends `workspace_membership_history`.
10. **Hydration:** Client refreshes tenant context and mounts authorized navigation routes.

---

## 5. Project Creation & Task Execution Flow

```mermaid
flowchart TD
  A[Open Projects] --> B[Create project]
  B --> C[Select workspace context]
  C --> D[Enter project details]
  D --> E[Backend validates permission and ownership]
  E --> F[Project created]
  F --> G[Add project members]
  G --> H[Select or configure workflow]
  H --> I[Create sections and milestones]
  I --> J[Create tasks]
  J --> K[Assign primary assignee/collaborators/reviewers]
  K --> L[Work progresses through valid transitions]
  L --> M[Comments, activity and notifications]
  M --> N[Complete task/project criteria]
```

### Core Execution Invariants:
- **Project Membership $\neq$ Admin Role:** Participation grants read/comment access; mutation requires explicit project-level permissions.
- **Assignment Invariants:** Exactly one active primary assignee enforced via partial unique index (`uq_task_active_primary_assignee`); separate collaborator and reviewer junctions.
- **Workflow Integrity:** Task status transitions must reference the project's locked `workflow_version_id`.
- **DAG Dependencies:** Predecessor and successor tasks must belong to the same project; circular dependencies are rejected under a project-level row lock (`SELECT FOR UPDATE`).

---

## 6. Collaboration & Realtime Messaging Flow

1. **Channel Mount:** User selects an authorized channel.
2. **Scope Validation:** Backend confirms channel membership and tenant scope (`workspace_id`).
3. **Cursor Load:** Frontend fetches paginated message history and last-read cursor (`message_read_cursors`).
4. **Message Dispatch:** User posts a message or single-level thread reply.
5. **Persistence:** Message persisted in `collaboration.messages`; transactional outbox record written.
6. **Outbox Fanout:** Background worker claims event and broadcasts to Redis Pub/Sub cluster.
7. **Client Reception:** Connected WebSocket gateways push payload to authorized room members.
8. **Read Marker:** As messages intersect viewport, frontend debounces updates to `collaboration.message_read_cursors`.

---

## 7. Client Onboarding & Portal Access

```mermaid
flowchart TD
  A[Provider creates client contact] --> B[Invite client contact]
  B --> C[Client authenticates or registers]
  C --> D[Verify identity and invitation]
  D --> E[Create/link client membership]
  E --> F[Resolve client role and active grants]
  F --> G[Load Client Portal overview]
  G --> H[Show only explicitly shared projects/items]
```

*Tenant Isolation Rule:* The external client organization belongs to the provider workspace. Client portal users possess credentials in `identity.users` but are strictly partitioned from internal organization workspaces. They receive access only to explicit projections (`client.client_projects`).

---

## 8. Deliverable Submission & Approval Flow

```mermaid
flowchart TD
  A[Provider prepares deliverable] --> B[Upload file and create version]
  B --> C[Complete scanning/processing]
  C --> D[Submit exact version for review]
  D --> E[Client receives review request]
  E --> F[Client opens version]
  F --> G{Decision}
  G -- Approve --> H[Persist approval decision]
  G -- Request revision --> I[Persist feedback/revision request]
  G -- Reject, if supported --> J[Persist rejection and reason]
  I --> K[Provider reviews feedback]
  J --> K
  K --> L[Create new deliverable version]
  L --> D
  H --> M[Mark review outcome and notify relevant actors]
```

*Immutability Invariant:* Client approval decisions (`client.approval_decisions`) reference the exact immutable `deliverable_version_id`. A provider cannot alter an uploaded file binary under an active review; any changes necessitate a new sequential version.

---

## 9. Resource Allocation & Time Tracking

### 9.1 Resource Scheduling
1. User opens the capacity heatmap.
2. Selects a resource and proposed timeframe (`starts_at`, `ends_at`).
3. Client requests provisional allocation.
4. Backend runs conflict validation against active `resource_capacities` inside a serializable transaction.
5. If valid, `resources.resource_allocations` is committed; otherwise, a structured conflict error is returned with alternative slots.

### 9.2 Global Timer Engine
1. User clicks "Start Timer" on an assigned task.
2. Backend checks partial unique index `uq_user_open_timer` on `resources.timers WHERE stopped_at IS NULL`.
3. If an open timer already exists, the API rejects with `409 Conflict` (single concurrent timer platform-wide).
4. On stop, `stopped_at` is stamped, duration computed, and a corresponding draft `time_entries` record is generated.

---

## 10. File Upload & Vault Processing Pipeline

1. **Pre-Flight Request:** Client sends file metadata (`filename`, `sizeBytes`, `mimeType`, `folderId`).
2. **Quota & Auth Check:** API verifies workspace storage quota and user permissions; reserves quota.
3. **Session Allocation:** API generates S3 presigned upload URL targeting the quarantine bucket prefix and creates `resources.file_upload_sessions`.
4. **Direct Binary Transfer:** Client streams binary directly to S3.
5. **Completion Call:** Client calls `/upload-complete`; backend validates S3 ETag and byte length.
6. **Asynchronous Scan:** Background worker triggers antivirus scan and thumbnail generation.
7. **Promotion:** Upon clean scan, object is moved to private vault storage; `resources.file_versions` status set to `AVAILABLE`.

---

## 11. Commercial Billing & Entitlement Lifecycle

1. **Account Resolution:** Authorized billing actor navigates to `/billing`.
2. **Entitlement State:** Client fetches current plan, active addons, and meter usages.
3. **Plan Upgrade/Change:** User initiates checkout.
4. **Gateway Session:** Backend calls payment gateway (Stripe) to create a hosted checkout session.
5. **Webhook Handshake:** Gateway emits signed webhook $\rightarrow$ API verifies cryptographic signature idempotently.
6. **State Transition:** Transaction updates `billing.subscriptions`, logs `billing.payments`, recalculates plan entitlements in Redis, and appends audit logs.

---

## 12. Integration Connection & OAuth Handshake

1. **Provider Discovery:** User browses verified integrations directory.
2. **Scope Declaration:** System displays requested OAuth scopes and target ownership (`USER` vs `ORGANIZATION`).
3. **Authorization Redirect:** User completes consent screen on third-party provider (e.g., Google Calendar, GitHub).
4. **Callback Exchange:** Backend exchanges authorization code for refresh/access tokens.
5. **Vault Encryption:** Tokens encrypted using AES-256-GCM via KMS keys; stored in `integrations.integration_credentials`. Raw tokens are never logged or returned to frontend.

---

## 13. Automation DAG Authoring & Execution

1. **Visual DAG Graph:** User links trigger, condition, action, and approval nodes.
2. **Validation:** Backend verifies graph topology (acyclic, valid branch conditions).
3. **Immutability:** Publishing freezes `automation_workflow_versions` as immutable.
4. **Event Trigger:** Incoming event matching trigger condition queues an execution job.
5. **Worker Execution:** Distributed workers process steps with distributed Redis leases and exponential retries.
6. **Human-in-the-Loop:** Approval nodes pause execution until authorized user submits approval decision.

---

## 14. Platform Support Access Flow

```mermaid
flowchart TD
  A[Platform operator identifies support need] --> B[Request scoped support grant]
  B --> C[Enter purpose, tenant/resource scope and duration]
  C --> D[Backend validates platform privilege and policy]
  D --> E{Grant authorized?}
  E -- No --> F[Request denied and audited]
  E -- Yes --> G[Activate time-bound support context]
  G --> H[Show persistent support-mode indicator]
  H --> I[Access only granted scope]
  I --> J[Record sensitive access actions]
  J --> K[Grant expires or is revoked]
  K --> L[End support context and retain audit history]
```

*Dual-Custody Protection:* Elevated support access requires approval from an independent security officer. All sessions are strictly time-bounded (max 2 hours) and display an amber persistent warning banner.

---

## 15. Cross-Application Flow Governance

- **Session Isolation:** A user authenticated on `app.tavryqo.com` does not automatically gain access to `admin.tavryqo.com`.
- **Projection Boundaries:** Navigating from an internal project view to a client deliverable link validates client-specific access tokens; internal fields are scrubbed.
- **Audit Attribution:** Every transition across all 15 business flows emits a standard audit record capturing actor, IP, timestamp, and correlation ID.
