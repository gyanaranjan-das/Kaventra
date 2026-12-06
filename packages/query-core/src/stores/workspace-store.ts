import { create } from 'zustand';

export type TaskViewMode = 'kanban' | 'gantt' | 'capacity';
export type WorkspaceTab =
  | 'dashboard'
  | 'projects'
  | 'tasks'
  | 'my-tasks'
  | 'time-tracking'
  | 'resources'
  | 'inbox'
  | 'team'
  | 'clients'
  | 'chat'
  | 'meetings'
  | 'knowledge'
  | 'activity'
  | 'vault'
  | 'reports'
  | 'automations'
  | 'billing'
  | 'security'
  | 'settings'
  | 'profile';

export interface WorkspaceClientState {
  // Active Context IDs (Frontend Selection Only - Backend authoritatively resolves data)
  activeOrganizationId: string;
  activeWorkspaceId: string;
  activeTab: WorkspaceTab;
  activeViewMode: TaskViewMode;
  sidebarCollapsed: boolean;

  // Actions
  setActiveOrganization: (orgId: string) => void;
  setActiveWorkspace: (wsId: string) => void;
  setActiveTab: (tab: WorkspaceTab) => void;
  setActiveViewMode: (mode: TaskViewMode) => void;
  toggleSidebar: () => void;
  resetContext: () => void;
}

export const useWorkspaceStore = create<WorkspaceClientState>((set) => ({
  activeOrganizationId: 'c6366f14-8af8-4f52-9606-4bb4eb414d98',
  activeWorkspaceId: '9339a4f0-34b0-4fd6-9e36-2bf5215efa26',
  activeTab: 'dashboard',
  activeViewMode: 'kanban',
  sidebarCollapsed: false,

  setActiveOrganization: (orgId: string) => set({ activeOrganizationId: orgId }),
  setActiveWorkspace: (wsId: string) => set({ activeWorkspaceId: wsId }),
  setActiveTab: (tab: WorkspaceTab) => set({ activeTab: tab }),
  setActiveViewMode: (mode: TaskViewMode) => set({ activeViewMode: mode }),
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  resetContext: () =>
    set({
      activeOrganizationId: '',
      activeWorkspaceId: '',
      activeTab: 'dashboard',
      activeViewMode: 'kanban',
    }),
}));
