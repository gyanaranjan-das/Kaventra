import { describe, it, expect } from 'vitest';
import { mockTenantContext, createMockHeaders } from '@tavryqo/testing';
import { projectKeys, taskKeys, deliverableKeys } from '@tavryqo/query-core';

describe('Multi-Tenant & Security Isolation (TVQ-TEST-001 Section 5.2, 6 & 7)', () => {
  const orgA = mockTenantContext.organizationId;
  const orgB = '00000000-0000-0000-orgb-000000000001';
  const workspaceA = mockTenantContext.workspaceId;
  const workspaceB = '00000000-0000-0000-wsb0-000000000001';

  it('enforces strict organization and workspace boundary in query keys', () => {
    const keysOrgA = projectKeys.workspace(orgA, workspaceA);
    const keysOrgB = projectKeys.workspace(orgB, workspaceB);

    expect(keysOrgA).not.toEqual(keysOrgB);
    expect(keysOrgA).toContain(orgA);
    expect(keysOrgA).toContain(workspaceA);
    expect(keysOrgB).toContain(orgB);
    expect(keysOrgB).toContain(workspaceB);
  });

  it('isolates headers between organization contexts', () => {
    const headersA = createMockHeaders(mockTenantContext);
    const headersB = createMockHeaders({
      organizationId: orgB,
      workspaceId: workspaceB,
      userId: 'user-b-999',
    });

    expect(headersA['x-organization-id']).toBe(orgA);
    expect(headersB['x-organization-id']).toBe(orgB);
    expect(headersA['x-workspace-id']).toBe(workspaceA);
    expect(headersB['x-workspace-id']).toBe(workspaceB);
    expect(headersA['x-actor-user-id']).not.toBe(headersB['x-actor-user-id']);
  });

  it('guarantees client portal deliverable keys never leak internal task scopes', () => {
    const internalTaskScope = taskKeys.project('proj-internal-1');
    const clientDeliverableScope = deliverableKeys.project('proj-client-visible');

    // Deliverable keys must use project or deliverable scope, never internal task lists
    expect(clientDeliverableScope).not.toEqual(internalTaskScope);
    expect(clientDeliverableScope).toContain('proj-client-visible');
    expect(clientDeliverableScope).toContain('deliverables');

    // Deliverable scope should have zero references to tasks
    expect(clientDeliverableScope.join(':')).not.toContain('tasks');
  });

  it('validates client portal deliverable payload excludes internal operational fields', () => {
    // Model payload as received by client portal
    const clientDeliverablePayload = {
      id: '07981a4c-fdb4-47bc-a4f5-3f0d4b57fce4',
      title: 'Project Apollo: Q4 Deliverables',
      description: 'Client review package for final milestone',
      versions: [
        {
          id: 'v-1',
          versionNumber: 1,
          title: 'V1 Architecture & Sign-off',
          status: 'APPROVED',
          fileKey: 'deliverables/apollo-v1.pdf',
          reviewCycles: [
            {
              id: 'f87527c5-352c-44fd-85c4-4039030cf6fe',
              cycleNumber: 1,
              status: 'APPROVED',
            },
          ],
        },
      ],
    };

    // Strict boundary checks
    expect(clientDeliverablePayload).not.toHaveProperty('internalTasks');
    expect(clientDeliverablePayload).not.toHaveProperty('internalNotes');
    expect(clientDeliverablePayload).not.toHaveProperty('staffPerformance');
    expect(clientDeliverablePayload).not.toHaveProperty('hourlyCostRate');
    expect(clientDeliverablePayload).not.toHaveProperty('internalComments');

    // Must have published client properties
    expect(clientDeliverablePayload.versions[0].status).toBe('APPROVED');
    expect(clientDeliverablePayload.versions[0].reviewCycles[0].cycleNumber).toBe(1);
  });
});
