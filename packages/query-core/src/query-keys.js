"use strict";
/**
 * Hierarchical, deterministic TanStack Query Keys (TVQ-FE-008 Section 6)
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.automationKeys = exports.capabilityKeys = exports.billingKeys = exports.deliverableKeys = exports.fileKeys = exports.taskKeys = exports.projectKeys = void 0;
exports.projectKeys = {
    all: ['projects'],
    organization: (organizationId) => [...exports.projectKeys.all, 'org', organizationId],
    workspace: (organizationId, workspaceId) => [...exports.projectKeys.organization(organizationId), 'workspace', workspaceId],
    lists: (organizationId, workspaceId) => [...exports.projectKeys.workspace(organizationId, workspaceId), 'list'],
    detail: (projectId) => [...exports.projectKeys.all, 'detail', projectId],
    board: (projectId) => [...exports.projectKeys.detail(projectId), 'board'],
};
exports.taskKeys = {
    all: ['tasks'],
    project: (projectId) => [...exports.taskKeys.all, 'project', projectId],
    detail: (taskId) => [...exports.taskKeys.all, 'detail', taskId],
};
exports.fileKeys = {
    all: ['files'],
    workspace: (workspaceId) => [...exports.fileKeys.all, 'workspace', workspaceId],
    detail: (fileId) => [...exports.fileKeys.all, 'detail', fileId],
};
exports.deliverableKeys = {
    all: ['deliverables'],
    project: (projectId) => [...exports.deliverableKeys.all, 'project', projectId],
    detail: (deliverableId) => [...exports.deliverableKeys.all, 'detail', deliverableId],
    clientReview: (deliverableId) => [...exports.deliverableKeys.detail(deliverableId), 'client-review'],
};
exports.billingKeys = {
    all: ['billing'],
    organization: (organizationId) => [...exports.billingKeys.all, 'org', organizationId],
    entitlements: (organizationId) => [...exports.billingKeys.organization(organizationId), 'entitlements'],
    usage: (organizationId) => [...exports.billingKeys.organization(organizationId), 'usage'],
};
exports.capabilityKeys = {
    all: ['capabilities'],
    context: (actorId, scopeType, scopeId) => [...exports.capabilityKeys.all, actorId, scopeType, scopeId],
};
exports.automationKeys = {
    all: ['automations'],
    workspace: (workspaceId) => [...exports.automationKeys.all, 'workspace', workspaceId],
    detail: (ruleId) => [...exports.automationKeys.all, 'detail', ruleId],
};
//# sourceMappingURL=query-keys.js.map