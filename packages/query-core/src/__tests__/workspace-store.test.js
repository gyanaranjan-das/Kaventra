"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const index_1 = require("../index");
(0, vitest_1.describe)('useWorkspaceStore (TVQ-FE-008 & TVQ-TEST-001 Section 8)', () => {
    (0, vitest_1.beforeEach)(() => {
        const store = index_1.useWorkspaceStore.getState();
        store.setActiveTab('dashboard');
        store.setActiveViewMode('kanban');
        store.setActiveWorkspace('9339a4f0-34b0-4fd6-9e36-2bf5215efa26');
        store.setActiveOrganization('c6366f14-8af8-4f52-9606-4bb4eb414d98');
        if (store.sidebarCollapsed) {
            store.toggleSidebar();
        }
    });
    (0, vitest_1.it)('initializes with default operational workspace state', () => {
        const state = index_1.useWorkspaceStore.getState();
        (0, vitest_1.expect)(state.activeTab).toBe('dashboard');
        (0, vitest_1.expect)(state.activeViewMode).toBe('kanban');
        (0, vitest_1.expect)(state.sidebarCollapsed).toBe(false);
        (0, vitest_1.expect)(state.activeWorkspaceId).toBe('9339a4f0-34b0-4fd6-9e36-2bf5215efa26');
        (0, vitest_1.expect)(state.activeOrganizationId).toBe('c6366f14-8af8-4f52-9606-4bb4eb414d98');
    });
    (0, vitest_1.it)('updates activeTab correctly without modifying other state', () => {
        const store = index_1.useWorkspaceStore.getState();
        store.setActiveTab('vault');
        (0, vitest_1.expect)(index_1.useWorkspaceStore.getState().activeTab).toBe('vault');
        (0, vitest_1.expect)(index_1.useWorkspaceStore.getState().activeViewMode).toBe('kanban');
    });
    (0, vitest_1.it)('updates activeViewMode between kanban, gantt, and capacity', () => {
        const store = index_1.useWorkspaceStore.getState();
        store.setActiveViewMode('gantt');
        (0, vitest_1.expect)(index_1.useWorkspaceStore.getState().activeViewMode).toBe('gantt');
        store.setActiveViewMode('capacity');
        (0, vitest_1.expect)(index_1.useWorkspaceStore.getState().activeViewMode).toBe('capacity');
    });
    (0, vitest_1.it)('toggles sidebarCollapsed correctly', () => {
        const store = index_1.useWorkspaceStore.getState();
        (0, vitest_1.expect)(store.sidebarCollapsed).toBe(false);
        store.toggleSidebar();
        (0, vitest_1.expect)(index_1.useWorkspaceStore.getState().sidebarCollapsed).toBe(true);
        store.toggleSidebar();
        (0, vitest_1.expect)(index_1.useWorkspaceStore.getState().sidebarCollapsed).toBe(false);
    });
    (0, vitest_1.it)('updates active workspace and organization contexts', () => {
        const store = index_1.useWorkspaceStore.getState();
        store.setActiveWorkspace('ws-new-888');
        store.setActiveOrganization('org-new-777');
        (0, vitest_1.expect)(index_1.useWorkspaceStore.getState().activeWorkspaceId).toBe('ws-new-888');
        (0, vitest_1.expect)(index_1.useWorkspaceStore.getState().activeOrganizationId).toBe('org-new-777');
    });
});
//# sourceMappingURL=workspace-store.test.js.map