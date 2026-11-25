import { describe, it, expect, beforeEach } from 'vitest';
import { useWorkspaceStore } from '../index';

describe('useWorkspaceStore (TVQ-FE-008 & TVQ-TEST-001 Section 8)', () => {
  beforeEach(() => {
    const store = useWorkspaceStore.getState();
    store.setActiveTab('dashboard');
    store.setActiveViewMode('kanban');
    store.setActiveWorkspace('9339a4f0-34b0-4fd6-9e36-2bf5215efa26');
    store.setActiveOrganization('c6366f14-8af8-4f52-9606-4bb4eb414d98');
    if (store.sidebarCollapsed) {
      store.toggleSidebar();
    }
  });

  it('initializes with default operational workspace state', () => {
    const state = useWorkspaceStore.getState();
    expect(state.activeTab).toBe('dashboard');
    expect(state.activeViewMode).toBe('kanban');
    expect(state.sidebarCollapsed).toBe(false);
    expect(state.activeWorkspaceId).toBe('9339a4f0-34b0-4fd6-9e36-2bf5215efa26');
    expect(state.activeOrganizationId).toBe('c6366f14-8af8-4f52-9606-4bb4eb414d98');
  });

  it('updates activeTab correctly without modifying other state', () => {
    const store = useWorkspaceStore.getState();
    store.setActiveTab('vault');
    expect(useWorkspaceStore.getState().activeTab).toBe('vault');
    expect(useWorkspaceStore.getState().activeViewMode).toBe('kanban');
  });

  it('updates activeViewMode between kanban, gantt, and capacity', () => {
    const store = useWorkspaceStore.getState();
    store.setActiveViewMode('gantt');
    expect(useWorkspaceStore.getState().activeViewMode).toBe('gantt');

    store.setActiveViewMode('capacity');
    expect(useWorkspaceStore.getState().activeViewMode).toBe('capacity');
  });

  it('toggles sidebarCollapsed correctly', () => {
    const store = useWorkspaceStore.getState();
    expect(store.sidebarCollapsed).toBe(false);
    store.toggleSidebar();
    expect(useWorkspaceStore.getState().sidebarCollapsed).toBe(true);
    store.toggleSidebar();
    expect(useWorkspaceStore.getState().sidebarCollapsed).toBe(false);
  });

  it('updates active workspace and organization contexts', () => {
    const store = useWorkspaceStore.getState();
    store.setActiveWorkspace('ws-new-888');
    store.setActiveOrganization('org-new-777');
    expect(useWorkspaceStore.getState().activeWorkspaceId).toBe('ws-new-888');
    expect(useWorkspaceStore.getState().activeOrganizationId).toBe('org-new-777');
  });
});
