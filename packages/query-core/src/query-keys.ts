/**
 * Hierarchical, deterministic TanStack Query Keys (TVQ-FE-008 Section 6)
 */

export const projectKeys = {
  all: ['projects'] as const,
  organization: (organizationId: string) => [...projectKeys.all, 'org', organizationId] as const,
  workspace: (organizationId: string, workspaceId: string) =>
    [...projectKeys.organization(organizationId), 'workspace', workspaceId] as const,
  lists: (organizationId: string, workspaceId: string) =>
    [...projectKeys.workspace(organizationId, workspaceId), 'list'] as const,
  detail: (projectId: string) => [...projectKeys.all, 'detail', projectId] as const,
  board: (projectId: string) => [...projectKeys.detail(projectId), 'board'] as const,
};

export const taskKeys = {
  all: ['tasks'] as const,
  project: (projectId: string) => [...taskKeys.all, 'project', projectId] as const,
  detail: (taskId: string) => [...taskKeys.all, 'detail', taskId] as const,
};

export const fileKeys = {
  all: ['files'] as const,
  workspace: (workspaceId: string) => [...fileKeys.all, 'workspace', workspaceId] as const,
  detail: (fileId: string) => [...fileKeys.all, 'detail', fileId] as const,
};

export const deliverableKeys = {
  all: ['deliverables'] as const,
  project: (projectId: string) => [...deliverableKeys.all, 'project', projectId] as const,
  detail: (deliverableId: string) => [...deliverableKeys.all, 'detail', deliverableId] as const,
  clientReview: (deliverableId: string) => [...deliverableKeys.detail(deliverableId), 'client-review'] as const,
};

export const billingKeys = {
  all: ['billing'] as const,
  organization: (organizationId: string) => [...billingKeys.all, 'org', organizationId] as const,
  entitlements: (organizationId: string) => [...billingKeys.organization(organizationId), 'entitlements'] as const,
  usage: (organizationId: string) => [...billingKeys.organization(organizationId), 'usage'] as const,
};

export const capabilityKeys = {
  all: ['capabilities'] as const,
  context: (actorId: string, scopeType: string, scopeId: string) =>
    [...capabilityKeys.all, actorId, scopeType, scopeId] as const,
};

export const automationKeys = {
  all: ['automations'] as const,
  workspace: (workspaceId: string) => [...automationKeys.all, 'workspace', workspaceId] as const,
  detail: (ruleId: string) => [...automationKeys.all, 'detail', ruleId] as const,
};
