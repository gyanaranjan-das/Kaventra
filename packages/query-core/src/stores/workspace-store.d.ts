export type TaskViewMode = 'kanban' | 'gantt' | 'capacity';
export type WorkspaceTab = 'dashboard' | 'projects' | 'tasks' | 'my-tasks' | 'team' | 'chat' | 'vault' | 'automations' | 'billing' | 'security' | 'settings' | 'profile';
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