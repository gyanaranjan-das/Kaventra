"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useWorkspaceStore = void 0;
const zustand_1 = require("zustand");
exports.useWorkspaceStore = (0, zustand_1.create)((set) => ({
    activeOrganizationId: 'c6366f14-8af8-4f52-9606-4bb4eb414d98',
    activeWorkspaceId: '9339a4f0-34b0-4fd6-9e36-2bf5215efa26',
    activeTab: 'dashboard',
    activeViewMode: 'kanban',
    sidebarCollapsed: false,
    setActiveOrganization: (orgId) => set({ activeOrganizationId: orgId }),
    setActiveWorkspace: (wsId) => set({ activeWorkspaceId: wsId }),
    setActiveTab: (tab) => set({ activeTab: tab }),
    setActiveViewMode: (mode) => set({ activeViewMode: mode }),
    toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
    resetContext: () => set({
        activeOrganizationId: '',
        activeWorkspaceId: '',
        activeTab: 'dashboard',
        activeViewMode: 'kanban',
    }),
}));
//# sourceMappingURL=workspace-store.js.map