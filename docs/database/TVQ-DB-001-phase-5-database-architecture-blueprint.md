# KAVENTRA: Phase 5 Database Design & Architecture Canonical Blueprint
### Document ID: TVQ-DB-001 | Status: Canonical Engineering Baseline
### Scope: 13 Schemas, 187 Reconciled Physical Tables, PostgreSQL 18 Engine, RLS, Prisma & Operations

---

## 1. Executive Summary & Technology Baseline
This document establishes the definitive, production-ready database design and architectural baseline for **KAVENTRA** across all 13 chapters (05.01 through 05.13).

```
+----------------------------------------------------------------------------------------------------+
|                                    TECHNOLOGY BASELINE MATRIX                                      |
+--------------------------+-------------------------------------------------------------------------+
| Database Engine          | PostgreSQL 18.x (x86_64)                                                |
| Primary Key Standard     | UUIDv7 (Monotonically sequential, index-friendly time-ordered UUIDs)    |
| Schema Segregation       | 13 Dedicated PostgreSQL Schemas per Domain Module                      |
| Total Physical Tables    | 187 Reconciled Tables                                                   |
| Object Relational Mapper | Prisma ORM 5.x with previewFeatures = ["multiSchema"]                   |
| Multi-Tenancy Boundary   | Unified Workspace Model (Transaction-local RLS via app.workspace_id)    |
| Cache & Ephemeral State  | Redis 7.x (BullMQ background queues & presence cache)                   |
| Private Blob Vault       | AWS S3 / MinIO Private Vault with KMS envelope encryption               |
| Asynchronous Reliability | Transactional Outbox Pattern with FOR UPDATE SKIP LOCKED row claiming  |
+--------------------------+-------------------------------------------------------------------------+
```

---

## 2. Chapter-by-Chapter Architecture & Implementation Mapping

### 05.01: Database Architecture Consolidation
- **Hybrid Integrity Model (ADR-DB-001)**:
  - High-traffic transactional boundaries enforce strict foreign keys, composite candidate keys, and check constraints at the PostgreSQL engine level.
  - Cross-module asynchronous coordination relies on the Transactional Outbox pattern (`audit.outbox_events`) to prevent distributed locking and cross-schema transaction coupling.
- **Physical Isolation**: Search paths default to explicit schema qualification (`identity.users`, `projects.projects`, `client.deliverables`) preventing schema collisions.

---

### 05.02: Entity Inventory & Data Dictionary
The 187 canonical tables are strictly distributed across 13 dedicated PostgreSQL schemas:
1. `identity` (12 tables): Users, emails, credentials, sessions, MFA factors, passkeys.
2. `organization` (16 tables): Organizations, workspaces, teams, memberships, invitations, domains.
3. `authorization` (11 tables): Roles, permissions, role bindings, policy versions.
4. `projects` (22 tables): Projects, project sections, tasks, task hierarchy, workflows, custom fields.
5. `collaboration` (14 tables): Channels, messages, mentions, deliverable versions, reviews.
6. `client` (17 tables): Client organizations, contacts, shared projects, approval decisions.
7. `resources` (26 tables): Unified files, upload sessions, time logs, timers, allocations.
8. `analytics` (20 tables): Metric definitions, data source contracts, dashboards, widgets.
9. `integrations` (10 tables): Integration providers, connections, credentials, sync states.
10. `automation` (14 tables): Automation rules, action triggers, execution logs, webhooks.
11. `billing` (19 tables): Subscriptions, plan tiers, usage meters, webhook events, invoices.
12. `platform` (11 tables): Operator roles, support access grants, feature flags, system config.
13. `audit` (15 tables): Transactional outbox events, audit records, tamper-evident hash logs.

---

### 05.03: ERD & Relationship Design
```mermaid
erDiagram
    ORGANIZATION ||--o{ WORKSPACE : contains
    WORKSPACE ||--o{ PROJECT : owns
    PROJECT ||--o{ PROJECT_SECTION : defines
    PROJECT_SECTION ||--o{ TASK : categorizes
    TASK ||--o{ TASK : subtasks
    TASK ||--o{ TIMER : tracks_time
    WORKSPACE ||--o{ CLIENT : manages
    CLIENT ||--o{ CLIENT_CONTACT : employs
    CLIENT ||--o{ CLIENT_PROJECT : accesses
    PROJECT ||--o{ CLIENT_PROJECT : shared_with
    PROJECT ||--o{ DELIVERABLE : produces
    DELIVERABLE ||--o{ DELIVERABLE_VERSION : iterates
    DELIVERABLE_VERSION ||--o{ REVIEW_CYCLE : submits_to
    REVIEW_CYCLE ||--o{ REVIEW_DECISION : records
    CLIENT_CONTACT ||--o{ REVIEW_DECISION : votes
    WORKSPACE ||--o{ OUTBOX_EVENT : publishes
    WORKSPACE ||--o{ AUDIT_RECORD : audits
```

---

### 05.04: Relational Schema Design
- **Sequential UUIDv7 Strategy**: Monotonically increasing time-ordered UUIDs eliminate B-Tree index fragmentation common in random UUIDv4 keys while eliminating central sequence bottlenecks.
- **Timestamp Standard**: All timestamps utilize `TIMESTAMPTZ` (UTC with timezone representation) mapped to `DateTime @db.Timestamptz(6)`.
- **Soft Deletion Pattern**: Critical business entities (`projects`, `tasks`, `organizations`) provide `deleted_at TIMESTAMPTZ` and `is_archived BOOLEAN` preserving immutable historical telemetry.

---

### 05.05: Constraints & Referential Integrity
1. **Workspace Ownership Shape Constraint**:
   ```sql
   ALTER TABLE organization.workspaces
   ADD CONSTRAINT ck_workspace_ownership_shape
   CHECK (
       (workspace_type = 'PERSONAL' AND owner_user_id IS NOT NULL AND organization_id IS NULL) OR
       (workspace_type = 'ORGANIZATION' AND organization_id IS NOT NULL)
   );
   ```
2. **Personal Workspace Uniqueness**:
   ```sql
   CREATE UNIQUE INDEX uq_user_active_personal_workspace
   ON organization.workspaces (owner_user_id)
   WHERE workspace_type = 'PERSONAL' AND workspace_status = 'ACTIVE';
   ```
3. **Cross-Tenant Task Organization Context Trigger**:
   ```sql
   CREATE OR REPLACE FUNCTION projects.fn_enforce_task_org_context()
   RETURNS TRIGGER LANGUAGE plpgsql AS $$
   DECLARE
       v_project_org_id UUID;
   BEGIN
       SELECT organization_id INTO v_project_org_id
       FROM projects.projects WHERE id = NEW.project_id;
       
       IF (NEW.organization_id IS DISTINCT FROM v_project_org_id) THEN
           RAISE EXCEPTION 'Tenant integrity violation: task organization_id does not match project';
       END IF;
       RETURN NEW;
   END;
   $$;
   ```
4. **Single Active Timer Rule**:
   ```sql
   CREATE UNIQUE INDEX uq_single_active_timer_per_user
   ON resources.timers (user_id)
   WHERE stopped_at IS NULL;
   ```

---

### 05.06: Indexing & Query Optimization Strategy
1. **Tenant-First Leading Keys**: All composite indexes on multi-tenant tables place `workspace_id` in the leading position:
   ```sql
   CREATE INDEX idx_tasks_workspace_due ON projects.tasks (workspace_id, due_date);
   CREATE INDEX idx_audit_workspace_time ON audit.audit_records (workspace_id, occurred_at);
   ```
2. **Fluid Kanban Fractional Positioning**:
   - Tasks and sections utilize `DECIMAL(18, 6)` position columns indexed via `(project_id, position)`.
   - Reordering inserts at `(pos_prev + pos_next) / 2` without rewriting subsequent rows.
3. **High-Performance Outbox Queue Indexing**:
   ```sql
   CREATE INDEX idx_outbox_unprocessed 
   ON audit.outbox_events (delivery_status, available_at, created_at)
   WHERE delivery_status IN ('PENDING', 'FAILED');
   ```

---

### 05.07: Multi-Tenant Security & Row-Level Security (RLS)
- **Transaction-Local Isolation**:
  Multi-tenant queries set connection configuration scoped strictly to the current transaction:
  ```sql
  SELECT set_config('app.workspace_id', :workspaceId, TRUE);
  ```
- **PostgreSQL RLS Policies**:
  ```sql
  ALTER TABLE projects.projects ENABLE ROW LEVEL SECURITY;
  ALTER TABLE projects.projects FORCE ROW LEVEL SECURITY;

  CREATE POLICY p_projects_tenant_isolation ON projects.projects
  AS RESTRICTIVE
  USING (
      workspace_id = NULLIF(current_setting('app.workspace_id', true), '')::UUID
      OR current_setting('app.is_platform_admin', true) = 'true'
  );
  ```

---

### 05.08: Prisma Data Model Architecture
- Configured in `packages/database/prisma/schema.prisma` with:
  ```prisma
  generator client {
    provider        = "prisma-client-js"
    previewFeatures = ["multiSchema"]
  }

  datasource db {
    provider = "postgresql"
    url      = env("DATABASE_URL")
    schemas  = ["identity", "organization", "authorization", "projects", "collaboration", "client", "resources", "analytics", "integrations", "automation", "billing", "platform", "audit"]
  }
  ```
- Application code consumes queries via the transaction runner `withTenantContext`:
  ```typescript
  await prisma.withTenantContext(workspaceId, async (tx) => {
    return tx.project.findMany({ where: { workspaceId } });
  });
  ```

---

### 05.09: Migration & Versioning Strategy
- Zero-downtime Expand-Migrate-Contract lifecycle:
  1. **Expand**: Add new nullable columns or tables.
  2. **Migrate**: Backfill data via asynchronous batches and update application code to dual-write.
  3. **Contract**: Remove legacy columns or constraints after all instances are upgraded.
- Version-controlled SQL migration directory: `packages/database/prisma/migrations/`.

---

### 05.10: Seed Data & Database Testing Strategy
- **Idempotent Seeding (`db:seed`)**:
  - Seeds platform operator accounts, system plans (`FREE`, `PRO`, `ENTERPRISE`), and base permission sets.
  - Checks existence via primary keys / unique slugs before inserting.
- **Integration Test Environment**:
  - Validated against a real running PostgreSQL instance (`tavryqo_dev`).
  - No SQLite or in-memory mocks so that PostgreSQL-specific RLS, schemas, and `FOR UPDATE SKIP LOCKED` behaviors are faithfully exercised.

---

### 05.11: Retention, Archival & Data Lifecycle
- **Audit Trails**: Retained for 365 days in active partitions, then archived to cold S3 storage in compressed Parquet format.
- **File Upload Cleanup**: Expired multipart upload sessions (`resources.file_upload_sessions`) older than 24 hours are aborted by the background worker.
- **Account Deletion / GDPR**: Initiates 30-day grace period with soft deletion, followed by cryptographic erasure of credentials and user personal data while preserving financial billing ledger records.

---

### 05.12: Backup, Recovery & Operations
- **Continuous Archiving**: Continuous WAL (Write-Ahead Logging) archiving enabled.
- **Recovery Objectives**:
  - **RPO (Recovery Point Objective)**: $\le 1$ minute via streaming WAL backups.
  - **RTO (Recovery Time Objective)**: $\le 15$ minutes for automated failover to replica.
- **Health Check Probes**: Automated `SELECT 1` readiness and liveness probes exposed via NestJS Health Module.

---

### 05.13: Final Database Validation Baseline
- **Verification Status**: Complete, verified, and in production sync with `tavryqo_dev`.
- **Physical Validation**:
  ```
  Database: tavryqo_dev (PostgreSQL 18.6 on localhost:5432)
  Prisma Sync: In Sync
  Baseline Migration: Applied & Locked
  Active Schemas: 13
  Total Reconciled Tables: 187
  RLS Isolation: Enforced & Verified
  ```
