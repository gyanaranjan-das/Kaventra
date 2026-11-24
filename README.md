# TAVRYQO

> A project management and collaboration platform for the people delivering the work and the clients receiving it.

TAVRYQO is a multi-tenant SaaS platform designed to bring project delivery, team coordination, client communication, resource management, and operational oversight into one unified environment.

It is built for individuals and organizations that need to plan work, coordinate contributors, track delivery, and give clients a controlled, verified view of progress and outcomes. Rather than treating internal project management and external client collaboration as disconnected software silos, TAVRYQO connects them while maintaining strict physical boundaries around ownership, permissions, and data isolation.

---

> [!NOTE]
> **Project Status:** The product and engineering specifications are complete, reconciled, and baseline-locked across Phases 1 through 5. This README describes the canonical product architecture and engineering standards; implementation proceeds in accordance with the documented wave sequence.

---

## Table of Contents
- [Product Overview](#product-overview)
  - [Organization Workspace](#1-organization-workspace)
  - [Client Portal](#2-client-portal)
  - [Platform Administration](#3-platform-administration)
- [Product & Commercial Model](#product--commercial-model)
- [Core Design Principles](#core-design-principles)
- [System Architecture](#system-architecture)
  - [Architectural Topology](#architectural-topology)
  - [Technology Baseline](#technology-baseline)
- [Security & Data Boundaries](#security--data-boundaries)
- [Documentation Architecture](#documentation-architecture)
- [Monorepo Organization](#monorepo-organization)
- [Development & Implementation Roadmap](#development--implementation-roadmap)
- [Contributing & Governance](#contributing--governance)
- [License & Legal](#license--legal)

---

## Product Overview

TAVRYQO is organized around **three distinct, independently deployed applications**. Each application serves a dedicated audience and enforces its own routing tree, navigation shell, and security boundary:

```
+---------------------------------------------------------------------------------------------------+
|                                      TAVRYQO APPLICATION SUITE                                     |
+----------------------------------+----------------------------------+-----------------------------+
| 1. Organization Workspace        | 2. Client Portal                 | 3. Platform Administration  |
| app.tavryqo.com                  | portal.tavryqo.com               | admin.tavryqo.com           |
+----------------------------------+----------------------------------+-----------------------------+
| Internal delivery teams, owners, | External client contacts,        | Authorized internal SaaS    |
| managers, and contributors       | reviewers, and stakeholders      | operators and security staff|
+----------------------------------+----------------------------------+-----------------------------+
```

### 1. Organization Workspace
The primary execution hub for personal users, organizations, and cross-functional teams:
- **Projects & Tasks:** Kanban boards, list views, Gantt timelines, milestones, task dependencies, and configurable workflow versions.
- **Hierarchical Tenancy:** Granular membership across Organizations, Workspaces, Teams, and Projects.
- **Collaboration:** Scoped communication channels, single-level threaded messages, direct mentions, pins, and notification preference queues.
- **Resource Management:** Capacity planning, visual heatmaps, allocation conflicts, timesheets, and a global single-active-timer engine.
- **Unified File Vault:** S3-backed storage, immutable file versions, automated quarantine scanning, and derived document previews.
- **Analytics & BI:** Standardized data sources, custom metric definitions, dashboard widgets, and scheduled reporting.
- **Automations & Integrations:** Event-driven DAG workflows, approval nodes, third-party OAuth connections, and webhook subscriptions.
- **Commercial Management:** Billing accounts, subscription tiers, and entitlement quota monitoring.

### 2. Client Portal
A dedicated, external-facing portal engineered to allow clients to participate in project reviews without exposing provider-internal workspace operations:
- **Controlled Projections:** Access is limited strictly to projects and milestones explicitly shared by the provider.
- **Deliverable Reviews:** Version-specific submissions locking immutable file snapshots.
- **Structured Approvals:** Sequential and parallel approval chains, formal sign-offs, and revision request workflows.
- **Safe Activity Streams:** Real-time progress updates scrubbed clean of internal notes, cost metrics, and unshared conversations.

> [!IMPORTANT]
> Client access is never inherited from internal project membership. Data must be deliberately projected through the client-experience access model.

### 3. Platform Administration
An isolated cockpit for authorized TAVRYQO SaaS operators:
- **Tenant Management:** Organization directories, account lifecycles, and tenant-suspension controls.
- **Feature Governance:** Targeted feature flags, environment overrides, and entitlement catalog maintenance.
- **Support Access Controls:** Time-bounded, dual-custody support access grants with persistent security banners and strict audit attribution.
- **Security & Compliance:** Platform-wide security event investigation, immutable audit log analysis, and legal-hold enforcement.
- **Operational Health:** Real-time monitoring of Outbox queues, worker pools, WAL archival lag, and storage health.

---

## Product & Commercial Model

TAVRYQO enforces a scope-aware account, workspace, and billing hierarchy:

```
[Global Identity: users]
   ├── Personal Workspace (Personal Owner, organization_id = NULL)
   │     └── Projects, Tasks, Files, Timers
   │
   └── Organization Account (Multi-user tenant, organization_id NOT NULL)
         ├── Organization Workspaces (Team scopes)
         │     └── Projects, Tasks, Files, Timers
         └── Billing Account (Owns commercial subscription & entitlements)
```

- **Separation of Concerns:** Permissions govern *capability* (what an actor is allowed to do); Entitlements govern *capacity* (what features and quotas the commercial plan permits).
- **Subscription Decoupling:** Subscriptions attach to `billing_accounts`, not directly to individual workspaces. A personal workspace is never conflated with an organization account.

---

## Core Design Principles

1. **Authoritative Ownership:** Every persistent entity has exactly one owning module schema and explicit tenant context (`workspace_id`).
2. **Defensive Tenant Isolation:** Multi-tenancy is enforced relationally through composite foreign keys, transaction-local PostgreSQL Row-Level Security (RLS), and application guards.
3. **Explicit Client Projections:** Internal tasks and conversations are isolated; external clients interact only through published deliverable models.
4. **Least-Privilege Authorization:** Roles and granular permissions are verified on every request; UI presentation reflects permissions but never acts as a security boundary.
5. **Durable Asynchronous Processing:** Background operations utilize the Transactional Outbox pattern, distributed leases, and idempotent consumers to ensure at-least-once delivery.
6. **Immutable Evidence & History:** Audit logs, security detections, published workflow versions, and deliverable review decisions are append-only.
7. **Operational Resilience:** Base backups, continuous Write-Ahead Log (WAL) archiving, and Point-in-Time Recovery (PITR) are foundational design constraints.

---

## System Architecture

### Architectural Topology
TAVRYQO is engineered as a **modular monolith**—maximizing operational simplicity and transactional integrity while keeping business boundaries decoupled:

```
                                 TAVRYQO PLATFORM
                                        │
             ┌──────────────────────────┼──────────────────────────┐
             ▼                          ▼                          ▼
   Organization Workspace         Client Portal           Platform Admin
     (app.tavryqo.com)         (portal.tavryqo.com)     (admin.tavryqo.com)
             │                          │                          │
             └──────────────────────────┼──────────────────────────┘
                                        ▼
                                  API GATEWAY
                         (REST & Realtime WebSockets)
                                        │
             ┌──────────────────────────┴──────────────────────────┐
             ▼                                                     ▼
    MODULAR BACKEND ENGINE                                BACKGROUND WORKER POOL
  (NestJS Domain Modules)                               (Outbox, Scanners, Schedulers)
             │                                                     │
             ├──────────────────────────┬──────────────────────────┤
             ▼                          ▼                          ▼
     PostgreSQL 16+             Private Object Vault         Redis 7+ Cluster
  (13 Domain Schemas + RLS)   (S3-Compatible Storage)    (Pub/Sub, Caching, Leases)
```

### Technology Baseline
- **Frontend Applications:** Next.js 14+ (App Router), React 18+, TypeScript 5.x (Strict), Radix UI Primitives, Tailwind CSS.
- **Backend Application:** NestJS 10.x Modular Monolith, TypeScript 5.x, Node.js 20 LTS.
- **Relational Storage:** PostgreSQL 16+ with 13 isolated domain schemas, UUIDv7 time-ordered primary keys, and transaction-local RLS.
- **ORM & Persistence:** Prisma ORM for type-safe models, accompanied by reviewed raw SQL migrations for triggers, composite keys, and RLS policies.
- **Ephemeral Cache & Messaging:** Redis 7+ for session verification, rate limiting, and BullMQ task queues.
- **Binary Storage:** S3-compatible private object storage with quarantine prefixes and automated antivirus scanning pipelines.
- **Contracts:** OpenAPI 3.1 specifications with auto-generated TypeScript clients and CloudEvents 1.0 JSON payloads.

---

## Security & Data Boundaries

- **Database Row-Level Security (RLS):** Every tenant table enforces `FORCE ROW LEVEL SECURITY`. Transactions inject tenant context via `set_config('app.workspace_id', ..., TRUE)` preventing connection-pool leakage.
- **Zero Client Leakage:** The Client Portal codebase has zero access to internal task tables, internal notes, cost rates, or provider-side analytics.
- **Dual-Custody Support Access:** Platform staff cannot view customer data without a time-bounded (max 2h), peer-approved `support_access_grant` logged to the audit ledger.
- **Credential Segregation:** Third-party OAuth tokens, webhook signing secrets, and API keys are stored encrypted via AES-256-GCM / KMS and isolated from standard application logs.
- **Storage Protection:** File binaries are inaccessible via direct public links; all transfers require signed presigned URLs verified against tenant access policies.

---

## Documentation Architecture

All system behavior is defined in canonical engineering specifications. Reference the master index at [`docs/MASTER-SPECIFICATION-INDEX.md`](file:///d:/Ediyrex%20projects/TAVRYQO/docs/MASTER-SPECIFICATION-INDEX.md):

```
docs/
├── MASTER-SPECIFICATION-INDEX.md         # Canonical master specification registry
│
├── frontend/
│   ├── TVQ-FE-001-ui-ux-schema.md        # UI/UX information architecture & 12-state schema
│   ├── TVQ-FE-004-application-flow-spec.md# End-to-end user journeys & state machines
│   └── TVQ-FE-009-application-implementation-spec.md # Frontend codebase structure & DoD
│
├── milestones/
│   ├── milestone_1_technical_closure.md  # 14 Database resolutions & 187 reconciled tables
│   ├── milestone_2_engineering_specifications.md # OpenAPI DTOs, CloudEvents & S3 pipelines
│   ├── milestone_3_development_blueprint.md      # Monorepo architecture & E2E test matrix
│   └── milestone_4_development_readiness.md      # Architecture freeze & Go-decision
│
└── pending_work_tracker.md               # 42-Item master readiness checklist (100% Complete)
```

---

## Monorepo Organization

TAVRYQO utilizes a **Turborepo + pnpm** workspace structure:

```
tavryqo/
├── apps/
│   ├── web-workspace/                  # Next.js 14 Organization Workspace
│   ├── web-portal/                     # Next.js 14 Client Portal
│   ├── web-admin/                      # Next.js 14 Platform Super Admin
│   └── backend/                        # NestJS Modular Monolith API
│
├── packages/
│   ├── database/                       # Prisma models (13 schemas) & SQL migrations
│   ├── api-client/                     # Generated OpenAPI TypeScript client
│   ├── contracts/                      # Shared Zod validation schemas
│   ├── ui/                             # Radix UI + Tailwind styled component primitives
│   ├── design-tokens/                  # Typography, spacing, and semantic color tokens
│   ├── auth-client/                    # Frontend session & MFA hooks
│   ├── config-eslint/                  # Shared ESLint standards
│   └── config-typescript/              # Central tsconfig baselines
│
├── turbo.json                          # Turborepo task graph
├── pnpm-workspace.yaml                 # Monorepo workspace package layout
└── README.md                           # This document
```

---

## Development & Implementation Roadmap

Implementation proceeds in accordance with the **5-Wave Implementation Sequence**:

- [x] **Phase 1 – 5 Architecture & Specification Baseline:** Complete & Locked.
- [ ] **Wave 1: Monorepo Scaffolding & Core Infrastructure:**
  - Setup Turborepo, pnpm workspaces, and TypeScript 5.x strict configurations.
  - Establish `packages/database` with 13 PostgreSQL schemas and initial RLS migrations.
  - Implement NestJS application bootstrap and `DatabaseContextService`.
- [ ] **Wave 2: Identity, Tenancy & Security Context:**
  - Build Identity (Argon2id, MFA, WebAuthn) and Organization modules.
  - Enforce transaction-local RLS interceptors; verify 2-tenant isolation suite.
- [ ] **Wave 3: Core Domain Services:**
  - Projects & Tasks (recursive hierarchies, DAG dependency validation, Kanban).
  - Resources (S3 upload pipeline, single active timer, timesheets).
  - Collaboration (channels, realtime WebSocket streams) and Transactional Outbox.
- [ ] **Wave 4: Commercial, Client & Platform Operations:**
  - Client Portal projections, deliverable review chains, and immutable approvals.
  - Billing engine (Stripe webhooks, minor-unit calculations, entitlement guards).
  - Platform Admin (support access grants, feature flags, audit ledger).
- [ ] **Wave 5: Frontends, E2E Integration & Production Hardening:**
  - Deliver all three Next.js 14 applications (`web-workspace`, `web-portal`, `web-admin`).
  - Execute full E2E test suites across all 14 critical business flows.
  - Complete automated PITR restore drills and production release cutover.

---

## Contributing & Governance

TAVRYQO follows a strict specification-first engineering methodology:
1. **No Undocumented Changes:** All architectural or relational alterations must be preceded by an Architecture Decision Record (ADR) updating the canonical specifications in `docs/`.
2. **Defensive Testing:** Every pull request modifying persistence must include positive, negative, and concurrent race-condition tests against real PostgreSQL instances.
3. **Branch Protection:** All merges to `main` require passing CI checks (TypeCheck, Lint, Unit/MSW Tests, Database Migration Upgrade Tests, and Build verification).

---

## License & Legal

Copyright © 2026 Ediyrex. All rights reserved.

This repository contains proprietary software and design assets. No license, commercial right, or permission to reproduce or redistribute this source code is granted without explicit written authorization from Ediyrex.
