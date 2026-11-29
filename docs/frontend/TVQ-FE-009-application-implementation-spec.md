# KAVENTRA Application Implementation Specification
**Document ID:** TVQ-FE-009  
**Version:** 1.0  
**Status:** Frontend Implementation Blueprint  
**Applies to:** Organization Workspace, Client Portal, Platform Super Admin  

---

## 1. Purpose & Scope
This document translates KAVENTRA's product architecture, low-level designs (LLD), UI/UX Schema (TVQ-FE-001), and Application Flows (TVQ-FE-004) into an actionable, engineer-ready frontend implementation model.

It establishes:
- Technology stack constraints, package dependencies, and monorepo boundaries.
- Domain feature folder layouts adhering to clean architecture.
- Component layering standards (primitives $\rightarrow$ shared composites $\rightarrow$ domain components $\rightarrow$ feature views).
- Strict server vs. client component rendering boundaries.
- Client-side cache, query key, and WebSocket synchronization policies.
- Form validation pipelines aligned with backend OpenAPI 3.1 DTOs.
- Clear Definition of Done (DoD) for frontend engineering sprints.

---

## 2. Technology Baseline

```
+------------------------------------+---------------------------------------------------------------+
| Layer                              | Standard Selected Technology                                  |
+------------------------------------+---------------------------------------------------------------+
| Framework                          | Next.js 14+ (App Router), React 18+, TypeScript 5.x (Strict)  |
| Monorepo Architecture              | Turborepo + pnpm workspaces                                   |
| Component Primitives               | Radix UI Primitives + Tailwind CSS 3.4+                       |
| State & Cache Management           | TanStack Query (React Query) v5 + Zustand (UI State only)     |
| Form Handling & Validation         | React Hook Form + Zod (Reusing backend contract schemas)       |
| API Integration                    | OpenAPI-generated TypeScript Axios/Fetch client               |
| Unit & Component Testing           | Vitest + React Testing Library + MSW (Mock Service Worker)    |
| End-to-End Testing                 | Playwright                                                    |
| Realtime Communication             | Socket.io Client / Native WebSocket over WSS                  |
+------------------------------------+---------------------------------------------------------------+
```

*Architectural Invariant:* The `@tavryqo/database` package belongs strictly to the backend/data layer and **must never be imported into any browser bundle or frontend package**.

---

## 3. Application Boundaries & Isolation

```
====================================================================================================
                             FRONTEND APPLICATION BOUNDARIES & SCOPE
====================================================================================================
Application                 Root Path             Audience                Auth / Session Scope
----------------------------------------------------------------------------------------------------
1. Organization Workspace   apps/web-workspace    Team members & admins   Cookie: tavryqo_session
2. Client Portal            apps/web-portal       External clients only   Cookie: tavryqo_client_session
3. Platform Super Admin     apps/web-admin        Platform operators      Cookie: tavryqo_admin_session
====================================================================================================
```

- **Organization Workspace:** Owns internal project boards, recursive task trees, resource scheduling, realtime team channels, file vault, analytics, and billing surfaces.
- **Client Portal:** Completely separate Next.js app consuming purpose-built client projections (`client.client_projects`, `client.deliverables`). It **never imports internal project views or components**, eliminating client-side data leakage.
- **Platform Super Admin:** Isolated operational cockpit. Accesses tenant data strictly through active `support_access_grants` stamped with high-visibility amber security banners.

---

## 4. Monorepo Package & App Hierarchy

```
tavryqo/
├── apps/
│   ├── web-workspace/                  # Organization Workspace (app.tavryqo.com)
│   ├── web-portal/                     # External Client Portal (portal.tavryqo.com)
│   ├── web-admin/                      # Platform Super Admin (admin.tavryqo.com)
│   └── backend/                        # NestJS API & Outbox Workers
│
├── packages/
│   ├── ui/                             # Radix + Tailwind styled primitive components
│   ├── design-tokens/                  # Typography, spacing, and semantic color tokens
│   ├── api-client/                     # Auto-generated OpenAPI typed client functions
│   ├── contracts/                      # Canonical Zod schemas (CreateTaskSchema, etc.)
│   ├── auth-client/                    # Session resolution, token storage, and MFA hooks
│   ├── config-eslint/                  # Shared linting configs
│   └── config-typescript/              # Shared tsconfig bases
│
├── turbo.json
└── pnpm-workspace.yaml
```

---

## 5. Domain Feature Module Structure

Each Next.js application organizes code by business domain under `src/features/` rather than placing all components in a flat global directory:

```
src/
├── app/                                # Next.js 14 App Router routes & layouts
│   ├── (auth)/                         # Login, Register, Recovery route group
│   ├── (dashboard)/                    # Authenticated workspace layout group
│   │   ├── projects/
│   │   ├── collaboration/
│   │   ├── resources/
│   │   └── layout.tsx                  # Persistent sidebar shell
│   └── api/                            # Edge route handlers / Webhooks
│
├── features/
│   ├── identity/                       # Login forms, MFA factor enrollment, sessions
│   ├── workspace-context/              # Org/Workspace switcher, tenant header
│   ├── projects/                       # Kanban boards, Task sheets, Gantt timeline
│   │   ├── components/                 # TaskCard, SectionColumn, DependencyEdge
│   │   ├── hooks/                      # useProjectBoard, useTaskMutation
│   │   ├── api/                        # projectsApi client adapters
│   │   └── types/                      # Frontend-specific view model types
│   ├── collaboration/                  # Realtime message streams, read cursors
│   ├── resources/                      # S3 upload dropzone, active timers, allocations
│   ├── client-experience/              # Deliverable submissions, approval history
│   ├── billing/                        # Plan cards, quota meter bars, Stripe checkout
│   └── analytics/                      # Metric cards, Chart.js/Recharts wrappers
│
├── components/                         # App-wide composite layout components
│   ├── navigation/                     # AppSidebar, BreadcrumbBar, CommandPalette
│   └── feedback/                       # GlobalToastHost, ErrorBoundary
│
├── lib/
│   ├── api-client.ts                   # Configured Axios/Fetch client with interceptors
│   ├── query-client.ts                 # Configured TanStack Query Client
│   └── socket-client.ts                # Authenticated WebSocket gateway connection
│
└── styles/
    └── globals.css                     # Tailwind directives & CSS variable tokens
```

---

## 6. Component Layering Hierarchy

```
[Layer 5: Application Shell]
└── Next.js Root Layouts, Route Guards, Context Providers (QueryClient, AuthProvider)
      ▼
[Layer 4: Feature Views & Pages]
└── ProjectBoardPage, ChannelChatView, DeliverableReviewView (Orchestrates queries & mutations)
      ▼
[Layer 3: Domain Components]
└── TaskCard, AssigneeAvatarGroup, ApprovalDecisionBadge, RunningTimerPill
      ▼
[Layer 2: Shared Composites]
└── DataTable, FilterBar, ModalDialog, ContextMenu, FormFieldWrapper
      ▼
[Layer 1: Design Primitives (@tavryqo/ui)]
└── Button, Input, Select, Checkbox, Badge, Tooltip, Sheet, Skeleton
```

---

## 7. Rendering Boundaries: Server vs. Client Components

```
+------------------------------------+------------------------------------+
| Server Components (RSC)            | Client Components ('use client')   |
+------------------------------------+------------------------------------+
| • Root & nested layout shells      | • Interactive buttons, menus, tabs |
| • Static marketing/legal pages     | • Kanban drag-and-drop boards      |
| • Initial data prefetching (SSR)   | • Live chat message composers      |
| • Route-level authorization guards | • Realtime WebSocket subscribers   |
| • Metadata & SEO tags injection    | • Complex form inputs (RHF + Zod)  |
| • Private API token security       | • Audio/Video previews & timers    |
+------------------------------------+------------------------------------+
```

### Critical Invariants:
1. **Zero Secret Leakage:** Server components never pass `process.env` secrets or raw database credentials into client props.
2. **Minimal Payload Hydration:** Server fetches request only required scalar columns; never ship large JSON blobs to client components when only a 3-field projection is displayed.

---

## 8. Data Fetching, Caching & Realtime Sync

### 8.1 TanStack Query Key Structure
Query keys are scoped strictly by active tenant context to prevent cache cross-contamination:
```typescript
export const projectKeys = {
  all: (workspaceId: string) => ['workspaces', workspaceId, 'projects'] as const,
  lists: (workspaceId: string, filter?: string) => [...projectKeys.all(workspaceId), 'list', { filter }] as const,
  detail: (workspaceId: string, projectId: string) => [...projectKeys.all(workspaceId), 'detail', projectId] as const,
  board: (workspaceId: string, projectId: string) => [...projectKeys.detail(workspaceId, projectId), 'board'] as const,
};
```

### 8.2 Realtime Cache Invalidation Pattern
When WebSocket receives a domain event (`com.tavryqo.projects.task.status_changed`), the frontend does not manually splice complex state; it invalidates the targeted query key:
```typescript
socket.on('task.status_changed', (event: TaskStatusChangedEvent) => {
  queryClient.invalidateQueries({
    queryKey: projectKeys.board(event.workspaceId, event.projectId),
  });
});
```

---

## 9. S3 Presigned Upload Integration Flow

```typescript
export async function uploadFileWithProgress(
  file: File,
  workspaceId: string,
  onProgress: (percent: number) => void
): Promise<{ fileId: string; versionId: string }> {
  // Step 1: Preflight API call
  const session = await apiClient.post('/api/v1/resources/files/upload-init', {
    workspaceId,
    filename: file.name,
    sizeBytes: file.size,
    mimeType: file.type,
  });

  // Step 2: Direct S3 streaming via presigned URL
  await axios.put(session.data.uploadUrl, file, {
    headers: { 'Content-Type': file.type },
    onUploadProgress: (progressEvent) => {
      const percent = Math.round((progressEvent.loaded * 100) / (progressEvent.total || file.size));
      onProgress(percent);
    },
  });

  // Step 3: Complete upload
  const result = await apiClient.post('/api/v1/resources/files/upload-complete', {
    uploadSessionId: session.data.sessionId,
  });

  return result.data;
}
```

---

## 10. Frontend Definition of Done (DoD)

A frontend user story or feature is complete and merge-ready only when:
- [ ] Route is registered, guarded by session/permission checks, and typed in Next.js router.
- [ ] All 12 screen lifecycle states (Loading, Loaded, Empty, Filtered Empty, Error, Denied, Offline, etc.) are handled.
- [ ] Input forms validated with canonical Zod schemas matching OpenAPI DTOs.
- [ ] Responsive across Desktop ($\ge 1280$px), Tablet ($768$px), and Mobile ($< 768$px).
- [ ] WCAG 2.1 AA accessibility checks pass (visible focus rings, aria labels, keyboard operable).
- [ ] Vitest unit tests pass with $> 80\%$ branch coverage on custom hooks and utility logic.
- [ ] Mock Service Worker (MSW) component tests verify error handling and optimistic mutations.
- [ ] Playwright E2E happy-path and authorization-failure tests pass in CI.
- [ ] Zero bundle size leaks (`@tavryqo/database` or node modules not included in client output).
