<div align="center">

# ⚡ KAVENTRA

### **The Unified Project & Client Delivery Operating System**

[![Architecture: Modular Monolith](https://img.shields.io/badge/Architecture-Modular%20Monolith-6366f1?style=for-the-badge&logo=nestjs&logoColor=white)](#system-architecture)
[![Database: PostgreSQL 16+](https://img.shields.io/badge/Database-PostgreSQL%2016+-336791?style=for-the-badge&logo=postgresql&logoColor=white)](#database-blueprint)
[![Multi-Tenancy: RLS Enforced](https://img.shields.io/badge/Security-Row--Level%20Security-10b981?style=for-the-badge&logo=shield&logoColor=white)](#security--isolation)
[![Frontend: Next.js 14](https://img.shields.io/badge/Frontend-Next.js%2014-000000?style=for-the-badge&logo=next.js&logoColor=white)](#application-suite)
[![Turborepo](https://img.shields.io/badge/Monorepo-Turborepo-ef4444?style=for-the-badge&logo=turborepo&logoColor=white)](#monorepo-structure)

<br/>

**A mission-critical, multi-tenant SaaS platform built to unify internal delivery execution, team coordination, and external client approvals into one single, high-performance workspace.**

[Explore Specifications](./docs/MASTER-SPECIFICATION-INDEX.md) • [View Architecture](#system-architecture) • [Implementation Roadmap](#implementation-waves)

<br/>

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                   THE CORE PARADIGM                                    │
│                                                                                        │
│   INTERNAL TEAMS (Workspace)  ◀─── [Synchronized & Segregated] ───▶  CLIENTS (Portal)  │
│   • Kanban & Gantt Sprints                                          • Deliverable Vetting│
│   • Realtime Channels & Outbox                                      • Immutable Reviews │
│   • Resource Capacity & Timers                                      • Formal Sign-offs  │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

</div>

---

## 🌟 Why KAVENTRA?

Most project management tools treat **internal team execution** and **external client communication** as disconnected systems. Providers juggle internal boards on one tool and email PDFs or external links on another, leading to scope creep, lost feedback, and unauthorized leaks.

**KAVENTRA bridges this gap natively:**
- 🛡️ **Zero-Leakage Client Projections:** External clients never see internal chatter, unassigned tasks, or profit margins. Deliverables are published via immutable snapshots.
- 🏢 **Unified Tenancy:** Seamlessly switch between personal freelancer workspaces and multi-tier enterprise organizations without data duplication.
- ⚡ **High-Velocity Realtime Core:** Event-driven architecture with Transactional Outbox, WebSocket fanouts, and BullMQ worker pools.
- 🔒 **Defense-in-Depth:** Hardware-grade security using WebAuthn Passkeys, Argon2id hashing, and PostgreSQL Row-Level Security (RLS) forced at the database engine level.

---

## 🚀 The Three-Application Suite

KAVENTRA deploys as three purpose-built web applications sharing a unified design system and API contract:

<table>
  <tr>
    <td width="33%" align="center">
      <h3>🏢 Organization Workspace</h3>
      <code>app.kaventra.com</code>
      <br/><br/>
      <p align="left">
        The command center for delivery teams, project managers, and contributors.
      </p>
      <ul align="left">
        <li>Interactive Kanban & Gantt views</li>
        <li>Subtasks with cycle-free DAG dependencies</li>
        <li>Resource capacity heatmaps & timers</li>
        <li>Realtime channel messaging & threads</li>
        <li>Private S3-backed file vault</li>
      </ul>
    </td>
    <td width="33%" align="center">
      <h3>🤝 Client Portal</h3>
      <code>portal.kaventra.com</code>
      <br/><br/>
      <p align="left">
        A tailored, zero-distraction portal for stakeholders, reviewers, and clients.
      </p>
      <ul align="left">
        <li>Explicitly projected project deliverables</li>
        <li>Immutable version-locked file reviews</li>
        <li>Formal sign-off & revision workflows</li>
        <li>Client-safe milestone progress tracking</li>
        <li>Scanned, verified download vaults</li>
      </ul>
    </td>
    <td width="33%" align="center">
      <h3>🛡️ Platform Admin</h3>
      <code>admin.kaventra.com</code>
      <br/><br/>
      <p align="left">
        An isolated operations cockpit for internal KAVENTRA operators.
      </p>
      <ul align="left">
        <li>Tenant directory & suspension controls</li>
        <li>Time-bounded dual-custody support mode</li>
        <li>Plan, pricing & feature flag toggles</li>
        <li>Security event & audit log explorer</li>
        <li>Outbox queue & WAL latency health</li>
      </ul>
    </td>
  </tr>
</table>

---

## 🏗️ System Architecture

KAVENTRA is engineered as a **Modular Monolith**—delivering the velocity and transaction guarantees of a single backend with the domain boundaries of microservices:

```mermaid
graph TD
    subgraph Clients ["Web Client Applications (Next.js 14 App Router)"]
        W1["🏢 Organization Workspace<br/><code>app.kaventra.com</code>"]
        W2["🤝 Client Portal<br/><code>portal.kaventra.com</code>"]
        W3["🛡️ Platform Admin<br/><code>admin.kaventra.com</code>"]
    end

    subgraph Gateway ["Edge & Routing Layer"]
        GW["REST API Gateway + Realtime WebSocket WSS"]
    end

    subgraph Core ["Modular Backend (NestJS 10.x)"]
        M1[Identity & Auth]
        M2[Org & Tenancy]
        M3[Projects & Tasks]
        M4[Collaboration]
        M5[Resources & S3]
        M6[Billing Engine]
        M7[Audit & Outbox]
    end

    subgraph Data ["Data & Asynchronous Persistence"]
        PG[("🐘 PostgreSQL 16+<br/>13 Schemas · 187 Tables<br/>Row-Level Security (RLS)")]
        RD[("⚡ Redis 7+ Cluster<br/>BullMQ · Pub/Sub · Leases")]
        S3[("🪣 Private S3 Vault<br/>Quarantine Scanning")]
    end

    Clients --> GW
    GW --> Core
    Core --> PG
    Core --> RD
    Core --> S3
```

---

## 🛠️ Tech Stack & Ecosystem

```
Core Backend        NestJS 10.x · Node.js 20 LTS · TypeScript 5.x · Prisma ORM
Frontend Suite      Next.js 14 (App Router) · React 18 · Tailwind CSS · Radix UI
State & Fetching    TanStack Query v5 · Zustand · React Hook Form · Zod
Primary Database    PostgreSQL 16+ (Partitioned into 13 Domain Schemas)
Caching & Events    Redis 7+ · BullMQ · Transactional Outbox Pattern
Object Storage      AWS S3 / Cloudflare R2 (Presigned Multipart + ClamAV Scan)
Testing & Quality   Playwright (E2E) · Vitest · React Testing Library · MSW
Monorepo Tooling    Turborepo · pnpm Workspaces · Docker Compose
```

---

## 📂 Monorepo Architecture

```
kaventra/
├── 📁 apps/
│   ├── 🌐 web-workspace/          # Next.js 14 — Organization Workspace
│   ├── 🤝 web-portal/             # Next.js 14 — External Client Portal
│   ├── 🛡️ web-admin/              # Next.js 14 — Platform Super Admin
│   └── ⚙️ backend/                # NestJS 10.x Modular Monolith
│
├── 📁 packages/
│   ├── 🐘 database/               # Canonical 13-schema Prisma models & SQL migrations
│   ├── 📡 api-client/             # Auto-generated OpenAPI 3.1 TypeScript client
│   ├── 📜 contracts/              # Shared Zod validation schemas & CloudEvents
│   ├── 🎨 ui/                     # Accessible component system (Radix + Tailwind)
│   ├── 🔤 design-tokens/          # Brand typography, scales & semantic palettes
│   └── 🔐 auth-client/            # Browser session management & WebAuthn helpers
│
├── 📁 docs/                       # Complete engineering specification baseline
├── ⚡ turbo.json                  # Turborepo task graph & build pipelines
└── 📦 pnpm-workspace.yaml         # Monorepo workspace configuration
```

---

## ⚡ Quick Start & Local Execution

### 1. Prerequisites
- **Node.js**: `>= 20.0.0 LTS`
- **pnpm**: `>= 9.0.0`
- **PostgreSQL**: `16+` (or `18.6`)
- **Docker Compose** (for PostgreSQL, Redis & MinIO services)

### 2. Environment Setup & Database Provisioning
```bash
# Clone the repository
git clone https://github.com/Ediyrex/KAVENTRA.git
cd KAVENTRA

# Install monorepo dependencies
pnpm install

# Start local backing infrastructure (Postgres 16, Redis 7, MinIO S3)
docker-compose up -d

# Generate Prisma Client across 13 schemas & apply migrations
pnpm db:generate
pnpm db:migrate

# Seed canonical development dataset
pnpm db:seed
```

### 3. Launching the Services

You can run all services concurrently via Turborepo or launch individual apps:

```bash
# Run all applications simultaneously
pnpm dev

# Or run individual applications:
pnpm dev:backend    # NestJS API on http://localhost:4000
pnpm dev:workspace  # Organization Workspace on http://localhost:3000
pnpm dev:portal     # External Client Portal on http://localhost:3001
pnpm dev:admin      # Platform Super Admin on http://localhost:3002
```

### 4. Port & Route Allocation Reference

| Application / Service | Port / URL | Key Features & Responsibilities |
|---|---|---|
| **Modular Backend API** | `http://localhost:4000/api/v1` | NestJS 10.x Modular Monolith, 13 Schemas, Transactional Outbox |
| **OpenAPI Swagger UI** | `http://localhost:4000/api/docs` | Interactive OpenAPI 3.1 schema explorer & request runner |
| **Organization Workspace** | `http://localhost:3000` | Kanban Board, Gantt Timeline, Capacity Heatmap, S3 Vault, Automations |
| **External Client Portal** | `http://localhost:3001` | Active Deliverable Review, Version Diffs, Feedback & Approvals |
| **Portal Invite Acceptance** | `http://localhost:3001/accept-invite` | Flow 6 Reviewer Token Validation & One-Click Access Activation |
| **Platform Super Admin** | `http://localhost:3002` | Live System Metrics, 120m Support Access Grants, Security Audit Logs |

### 5. Verification & Database Maintenance Scripts

```bash
# Run end-to-end smoke test (WebAuthn Passkeys, Client Invites & DAG Engine)
node packages/database/src/test-passkeys-invite-backup.js

# Run automated database snapshot backup & 365-day partition retention sweep
pnpm db:backup
```

---

## 🔒 Security & Data Boundaries

- **Transaction-Local RLS Context:** PostgreSQL sessions inject tenant context dynamically via `set_config('app.workspace_id', :id, TRUE)`. Connection pools never leak context across requests.
- **Hardware-Grade Auth:** Argon2id password hashing + WebAuthn FIDO2 passkeys + TOTP MFA.
- **Client Vault Quarantine:** Direct S3 uploads land in an isolated `quarantine/` prefix. Binaries are scanned for malware before being promoted to `AVAILABLE`.
- **Dual-Custody Support Access:** Platform operators require peer authorization for support access grants (Max duration: 120m). All actions are permanently audited.

---

## 🚦 Implementation Waves

Development is structured into **5 sequential build waves** governed by strict CI/CD quality gates:

```
[Wave 1: Monorepo & DB]  ▶  [Wave 2: Identity & Org]  ▶  [Wave 3: Core Domains]
  • Turborepo scaffolding      • Argon2id + WebAuthn       • Projects, Tasks & DAG
  • 13 Schemas & RLS DDL       • Workspaces & Memberships   • S3 Vault & Timers
  • Prisma Client Setup        • RLS Interceptors           • Realtime Outbox

                                       ▼
                         [Wave 5: Frontends & Launch]  ◀  [Wave 4: Client & Billing]
                           • Next.js Apps Assembly          • Client Portal Projections
                           • Playwright 14 Critical Flows   • Stripe Webhooks & Quotas
                           • Zero-Downtime Cutover          • Super Admin Support Mode
```

---

## 📖 Canonical Specifications

For comprehensive technical specifications, relational DDL, and API contracts, refer to the frozen design registry:

| Specification Document | Area & Focus |
|---|---|
| [**MASTER SPECIFICATION INDEX**](./docs/MASTER-SPECIFICATION-INDEX.md) | Canonical index of all system specifications (Phases 1–5). |
| [**TVQ-FE-001: UI/UX Schema**](./docs/frontend/TVQ-FE-001-ui-ux-schema.md) | Shell anatomies, responsive breakpoints, and 12-state UI model. |
| [**TVQ-FE-004: Application Flows**](./docs/frontend/TVQ-FE-004-application-flow-spec.md) | End-to-end user journeys, deliverable approvals, and DAG flows. |
| [**TVQ-FE-009: Frontend Blueprint**](./docs/frontend/TVQ-FE-009-application-implementation-spec.md) | App Router layout, component layering, and Definition of Done. |

---

<div align="center">

**Built with precision by the Ediyrex Engineering Team.**  
*Copyright © 2026 Ediyrex. All rights reserved.*

</div>
