export type TaskViewMode = 'kanban' | 'gantt' | 'capacity';
export type WorkspaceTab = 'tasks' | 'chat' | 'vault' | 'automations' | 'billing' | 'security';
export interface WorkspaceClientState {
    activeOrganizationId: string;
    activeWorkspaceId: string;
    activeTab: WorkspaceTab;
    activeViewMode: TaskViewMode;
    sidebarCollapsed: boolean;
    setActiveOrganization: (orgId: string) => void;
    setActiveWorkspace: (wsId: string) => void;
    setActiveTab: (tab: WorkspaceTab) => void;
    setActiveViewMode: (mode: TaskViewMode) => void;
    toggleSidebar: () => void;
    resetContext: () => void;
}
export declare const useWorkspaceStore: import("zustand").UseBoundStore<import("zustand").StoreApi<WorkspaceClientState>>;
//# sourceMappingURL=workspace-store.d.ts.map