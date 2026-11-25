import { describe, it, expect } from 'vitest';
import {
  projectKeys,
  taskKeys,
  fileKeys,
  deliverableKeys,
  capabilityKeys,
  billingKeys,
  automationKeys,
} from '../index';

describe('Query Key Factories (TVQ-FE-008 & TVQ-TEST-001 Section 8)', () => {
  const orgId = 'org-test-999';
  const wsId = 'ws-test-123';
  const projId = 'proj-test-456';

  it('generates consistent project keys scoped to organization and workspace', () => {
    expect(projectKeys.all).toEqual(['projects']);
    expect(projectKeys.organization(orgId)).toEqual(['projects', 'org', orgId]);
    expect(projectKeys.workspace(orgId, wsId)).toEqual([
      'projects',
      'org',
      orgId,
      'workspace',
      wsId,
    ]);
    expect(projectKeys.lists(orgId, wsId)).toEqual([
      'projects',
      'org',
      orgId,
      'workspace',
      wsId,
      'list',
    ]);
    expect(projectKeys.detail(projId)).toEqual(['projects', 'detail', projId]);
    expect(projectKeys.board(projId)).toEqual(['projects', 'detail', projId, 'board']);
  });

  it('generates consistent task keys scoped to project and detail', () => {
    expect(taskKeys.all).toEqual(['tasks']);
    expect(taskKeys.project(projId)).toEqual(['tasks', 'project', projId]);
    expect(taskKeys.detail('task-789')).toEqual(['tasks', 'detail', 'task-789']);
  });

  it('generates consistent deliverable keys scoped to project or client review', () => {
    expect(deliverableKeys.all).toEqual(['deliverables']);
    expect(deliverableKeys.project(projId)).toEqual(['deliverables', 'project', projId]);
    expect(deliverableKeys.detail('deliv-111')).toEqual(['deliverables', 'detail', 'deliv-111']);
    expect(deliverableKeys.clientReview('deliv-111')).toEqual([
      'deliverables',
      'detail',
      'deliv-111',
      'client-review',
    ]);
  });

  it('generates consistent capability and permission keys', () => {
    expect(capabilityKeys.all).toEqual(['capabilities']);
    expect(capabilityKeys.context('user-1', 'WORKSPACE', wsId)).toEqual([
      'capabilities',
      'user-1',
      'WORKSPACE',
      wsId,
    ]);
  });

  it('generates consistent file, billing, and automation keys', () => {
    expect(fileKeys.all).toEqual(['files']);
    expect(fileKeys.workspace(wsId)).toEqual(['files', 'workspace', wsId]);
    expect(billingKeys.all).toEqual(['billing']);
    expect(billingKeys.organization(orgId)).toEqual(['billing', 'org', orgId]);
    expect(billingKeys.entitlements(orgId)).toEqual(['billing', 'org', orgId, 'entitlements']);
    expect(billingKeys.usage(orgId)).toEqual(['billing', 'org', orgId, 'usage']);
    expect(automationKeys.all).toEqual(['automations']);
    expect(automationKeys.workspace(wsId)).toEqual(['automations', 'workspace', wsId]);
  });
});
