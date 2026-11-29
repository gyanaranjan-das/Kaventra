# KAVENTRA UI/UX Schema Description
**Document ID:** TVQ-FE-001  
**Version:** 1.0  
**Status:** Working Engineering Baseline  
**Applies to:** Organization Workspace, Client Portal, Platform Super Admin  

---

## 1. Purpose & Scope
This document establishes the canonical user-interface architecture, interaction design model, navigation shells, component systems, and tenant-isolation experience boundaries for KAVENTRA.

It provides the authoritative frontend architecture for:
- **Application Boundaries:** The three distinct frontend web clients, their target audiences, and independent deployment surfaces.
- **Information Architecture:** High-level navigation grouping, routing schemas, and workspace-switching paradigms.
- **Layout Shells & Page Anatomy:** Structural anatomy of viewports across desktop, tablet, and mobile.
- **Component & Screen State Schemas:** Universal UI state models (loading, loaded, empty, error, conflict, offline) and design system component categories.
- **Security & Privacy UX:** Explicit projection boundaries for clients, support-access visual indicators, and permission-aware progressive disclosure.

---

## 2. Product Experience & Host Topography

```
====================================================================================================
                                KAVENTRA THREE-APPLICATION TOPOGRAPHY
====================================================================================================
Application                 Target Audience                     Primary Purpose            Host
----------------------------------------------------------------------------------------------------
1. Organization Workspace   Personal users, team members,       Project execution, tasks,  app.tavryqo.com
                            workspace admins, org owners        collaboration, resources   
2. Client Portal            Invited client contacts, external   Deliverable reviews,       portal.tavryqo.com
                            reviewers, external stakeholders    approvals, feedback        
3. Platform Super Admin     Authorized internal platform        SaaS operations, health,   admin.tavryqo.com
                            operators, security officers        tenants, support grants    
====================================================================================================
```

*Shared Package Principle:* All three applications reside in the Turborepo monorepo (`apps/web-workspace`, `apps/web-portal`, `apps/web-admin`). They import shared UI design primitives (`@tavryqo/ui`), API client DTOs (`@tavryqo/api-client`), and validation schemas (`@tavryqo/contracts`), but **maintain completely separate routing trees, state stores, and session cookies**.

---

## 3. Experience Principles

1. **Context is Always Visible:** Active personal workspace, organization, and workspace context are permanently displayed in the navigation shell.
2. **Progressive Disclosure:** Primary task controls are immediate; administrative, metadata, and advanced configurations are accessible via drawers, tabs, or contextual detail panes.
3. **Permission-Aware Presentation:** Inaccessible actions are disabled or omitted with clear tooltips; UI hiding never replaces backend authorization.
4. **Explicit Client Projections:** Internal tasks, internal comments, resource utilization, and team notes are never rendered in the Client Portal. Only explicitly shared deliverable versions are exposed.
5. **Recoverable & Confirmable Actions:** Destructive operations (project deletion, workspace transfer, secret revocation) require explicit modal confirmation and type-to-confirm safeguards.
6. **Accessible by Default:** Semantic HTML, WCAG 2.1 AA color contrast compliance, full keyboard navigability, and visible focus rings across all component states.
7. **Predictable State Feedback:** Every asynchronous mutation communicates instant progress (skeletons, progress bars, optimistically rendered cards, or error toasts).

---

## 4. Global Information Architecture & Navigation

### 4.1 Organization Workspace (`app.tavryqo.com`)
```
[Workspace Navigation Tree]
├── 01. Home (Personal work dashboard, assigned tasks, recent files, activity)
├── 02. Projects & Tasks
│   ├── Directory (All accessible projects with status & priority filters)
│   └── Project Canvas (Kanban Board, List, Gantt Timeline, Milestones, Saved Views)
├── 03. Inbox & Collaboration (Channels, Direct Messages, Threads, Mentions, Notifications)
├── 04. Clients (Client organizations, active client projects, deliverables, approval log)
├── 05. Resources
│   ├── Scheduling (Resource allocation, team capacity, availability heatmap)
│   ├── Time Tracking (Active timers, timesheets, approval queue)
│   └── File Vault (Folder trees, files, immutable versions, previews, documents)
├── 06. Analytics & Intelligence (Dashboards, custom reports, exports, AI insights)
├── 07. Automations & Integrations (DAG workflow editor, executions, connections, webhooks)
├── 08. Workspace Settings (Workspace profile, members, teams, custom roles)
├── 09. Organization Settings (Org profile, verified domains, audit export)
└── 10. Billing & Plans (Subscription tier, usage meters, invoice history)
```

### 4.2 Client Portal (`portal.tavryqo.com`)
```
[Client Portal Navigation Tree]
├── 01. Overview (Pending approvals, active deliverable review queue)
├── 02. Projects (Explicitly shared client projects only)
├── 03. Deliverables (Submitted deliverable versions, approval status, file links)
├── 04. Approvals & Feedback (Review requests, decision history, change request notes)
├── 05. Files & Assets (Vetted, scanned project files shared by provider)
├── 06. Activity Log (Client-safe audit projection; no internal chatter)
├── 07. Team Contacts (Client team members and provider primary contacts)
└── 08. Account & Security (Profile, MFA factor setup, notification preferences)
```

### 4.3 Platform Super Admin (`admin.tavryqo.com`)
```
[Super Admin Navigation Tree]
├── 01. Platform Overview (System health, active tenants, API throughput, error rates)
├── 02. Tenants & Organizations (Tenant directory, suspension controls, quota overrides)
├── 03. User Management (Global user lifecycles, account security status)
├── 04. Commercial Administration (Plans, plan prices, promotion codes, dunning health)
├── 05. Feature Flags (Targeted feature toggles, environment overrides)
├── 06. Support Access Management (Time-bounded support grants, dual-custody log)
├── 07. Security & Compliance (Security events, legal holds, audit ledger)
├── 08. Integration Providers (Global provider configurations, OAuth application keys)
└── 09. System Health (Outbox backlog, Redis queues, S3 storage metrics, WAL lag)
```

---

## 5. Layout Shells & Screen Anatomy

### 5.1 Desktop Standard Viewport Shell
```
+---------------------------------------------------------------------------------------------------+
| Top Utility Header: [Org / Workspace Selector] | [Global Search / Command (Ctrl+K)] | [User Menu] |
+-----------------------+---------------------------------------------------------------------------+
| Primary Sidebar       | Page Header: [Breadcrumbs] [Page Title] [Context Actions (New Task, etc.)] |
|                       +---------------------------------------------------------------------------+
| • Home                | Context Filter Bar: [Views: Board|List|Gantt] [Filters] [Sort] [Group By] |
| • Projects            +---------------------------------------------------+-----------------------+
| • Inbox               | Main Content Canvas                               | Context Detail Drawer |
| • Clients             | (Kanban Columns / Virtualized Data Table /        | (Task Detail Sheet,   |
| • Resources           |  Document Editor / Analytics Dashboard Grid)      |  Activity Timeline,   |
| • Settings            |                                                   |  or Metadata Panel)   |
|                       |                                                   |                       |
+-----------------------+---------------------------------------------------+-----------------------+
| Bottom Utility: [Active Running Timer Indicator (00:42:15)] | [Network Status: Online (Synced)]    |
+---------------------------------------------------------------------------------------------------+
```

### 5.2 Responsive Layout Reorganization
- **Desktop ($\ge 1280$px):** Persistent 260px collapsible sidebar; dual-pane canvas with flyout detail drawer (480px).
- **Tablet ($768$px – $1279$px):** Collapsed navigation rail (64px icons); detail drawers convert to full-height overlay sheets.
- **Mobile ($< 768$px):** Hidden off-canvas drawer triggered by hamburger menu; primary action bar pinned to sticky bottom bar; wide Kanban boards convert to swipeable tabs or vertical list view.

---

## 6. Standard Screen State Schema

Every asynchronous data-driven view adheres strictly to the **12-State UI Lifecycle Contract**:

```
+----------------------------------------------------------------------------------------------------+
|                                    12-STATE UI LIFECYCLE SCHEMA                                    |
+----+----------------------+------------------------------------------------------------------------+
| #  | State                | UI Component Behavior & User Feedback                                  |
+----+----------------------+------------------------------------------------------------------------+
| 01 | Initial Loading      | Render structural skeleton placeholders matching exact content height. |
| 02 | Loaded Content       | Render authorized domain data; enable interactive controls.            |
| 03 | Empty (Zero Data)    | Explain emptiness with an actionable CTA ("Create your first project").|
| 04 | Filtered Empty       | Indicate 0 matches for active query; provide one-click "Clear Filters".|
| 05 | Partial Failure      | Render successful widgets; isolate failed cards with a retry button.   |
| 06 | Full Failure         | Display user-friendly error envelope (RFC 7807) + "Retry" action.      |
| 07 | Permission Denied    | Render clean 403 screen without exposing protected resource existence. |
| 08 | Not Found (404)      | Neutral 404 illustration with link back to Workspace Home.             |
| 09 | Saving / Mutation    | Disable duplicate clicks; display inline spinner or progress bar.      |
| 10 | Saved / Success      | Transient toast notification confirming persistence.                   |
| 11 | Optimistic Conflict  | Alert user that record was updated elsewhere; offer diff/refresh.      |
| 12 | Disconnected / Stale | Display non-blocking top warning banner: "Reconnecting to live sync...".|
+----+----------------------+------------------------------------------------------------------------+
```

---

## 7. Security & Isolation Experience Boundaries

### 7.1 Client Portal Projection Safeguards
- **Zero Cross-Talk:** The Client Portal codebase contains no routes, components, or stores relating to internal project discussions, internal assignees, cost rates, or workspace admin.
- **Watermarking & Scanned Downloads:** File links in the Client Portal resolve only to presigned S3 URLs of verified, scanned file versions (`scan_status = 'CLEAN'`).

### 7.2 Platform Super Admin Support Mode Banner
- When a platform operator enters a tenant context via an active `support_access_grant`, the Admin Shell renders a **persistent high-contrast amber security banner**:
  ```
  [!] ELEVATED SUPPORT ACCESS ACTIVE | Target Tenant: Acme Corp (UUID: 7a2e...) 
      Reason: Ticket #4892 (DB Inconsistency) | Expiration: 01:14:22 remaining | [Terminate Access]
  ```
- All actions executed while this banner is active are stamped with `app.access_mode = 'support'` in database audit records.

---

## 8. Open Design Inputs (Delegated to Document TVQ-FE-002: Design System)
The following visual decisions are formally delegated to the upcoming Design System specification:
1. Final typography font family and type scale (Inter / Roboto Flex baseline).
2. Semantic design token palette (light/dark mode background, foreground, border, and accent colors).
3. Component elevation, corner radius, and micro-interaction animation tokens.
