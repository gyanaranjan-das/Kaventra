/**
 * Hierarchical, deterministic TanStack Query Keys (TVQ-FE-008 Section 6)
 */
export declare const projectKeys: {
    all: readonly ["projects"];
    organization: (organizationId: string) => readonly ["projects", "org", string];
    workspace: (organizationId: string, workspaceId: string) => readonly ["projects", "org", string, "workspace", string];
    lists: (organizationId: string, workspaceId: string) => readonly ["projects", "org", string, "workspace", string, "list"];
    detail: (projectId: string) => readonly ["projects", "detail", string];
    board: (projectId: string) => readonly ["projects", "detail", string, "board"];
};
export declare const taskKeys: {
    all: readonly ["tasks"];
    project: (projectId: string) => readonly ["tasks", "project", string];
    detail: (taskId: string) => readonly ["tasks", "detail", string];
};
export declare const fileKeys: {
    all: readonly ["files"];
    workspace: (workspaceId: string) => readonly ["files", "workspace", string];
    detail: (fileId: string) => readonly ["files", "detail", string];
};
export declare const deliverableKeys: {
    all: readonly ["deliverables"];
    project: (projectId: string) => readonly ["deliverables", "project", string];
    detail: (deliverableId: string) => readonly ["deliverables", "detail", string];
    clientReview: (deliverableId: string) => readonly ["deliverables", "detail", string, "client-review"];
};
export declare const billingKeys: {
    all: readonly ["billing"];
    organization: (organizationId: string) => readonly ["billing", "org", string];
    entitlements: (organizationId: string) => readonly ["billing", "org", string, "entitlements"];
    usage: (organizationId: string) => readonly ["billing", "org", string, "usage"];
};
export declare const capabilityKeys: {
    all: readonly ["capabilities"];
    context: (actorId: string, scopeType: string, scopeId: string) => readonly ["capabilities", string, string, string];
};
export declare const automationKeys: {
    all: readonly ["automations"];
    workspace: (workspaceId: string) => readonly ["automations", "workspace", string];
    detail: (ruleId: string) => readonly ["automations", "detail", string];
};
//# sourceMappingURL=query-keys.d.ts.map