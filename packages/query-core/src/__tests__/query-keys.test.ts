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
  const wsId = 'ws-test-123';
  const projId = 'proj-test-456';

  it('generates consistent project keys scoped to workspace', () => {
    expect(projectKeys.all(wsId)).toEqual(['workspace', wsId, 'projects']);
    expect(projectKeys.lists(wsId)).toEqual(['workspace', wsId, 'projects', 'list']);
    expect(projectKeys.list(wsId, { status: 'ACTIVE' })).toEqual([
      'workspace',
      wsId,
      'projects',
      'list',
      { status: 'ACTIVE' },
    ]);
    expect(projectKeys.details(wsId)).toEqual(['workspace', wsId, 'projects', 'detail']);
    expect(projectKeys.detail(wsId, projId)).toEqual([
      'workspace',
      wsId,
      'projects',
      'detail',
      projId,
    ]);
  });

  it('generates consistent task keys scoped to workspace and project', () => {
    expect(taskKeys.all(wsId)).toEqual(['workspace', wsId, 'tasks']);
    expect(taskKeys.lists(wsId)).toEqual(['workspace', wsId, 'tasks', 'list']);
    expect(taskKeys.list(wsId, projId)).toEqual([
      'workspace',
      wsId,
      'tasks',
      'list',
      { projectId: projId },
    ]);
    expect(taskKeys.detail(wsId, 'task-789')).toEqual([
      'workspace',
      wsId,
      'tasks',
      'detail',
      'task-789',
    ]);
  });

  it('generates consistent deliverable keys scoped to project or deliverable ID', () => {
    expect(deliverableKeys.all(projId)).toEqual(['project', projId, 'deliverables']);
    expect(deliverableKeys.reviewCycle('deliv-111', 'cycle-222')).toEqual([
      'deliverable',
      'deliv-111',
      'cycle',
      'cycle-222',
    ]);
  });

  it('generates consistent capability and permission keys', () => {
    expect(capabilityKeys.all('user-1', 'WORKSPACE', wsId)).toEqual([
      'authorization',
      'capabilities',
      'user-1',
      'WORKSPACE',
      wsId,
    ]);
  });

  it('generates consistent file and billing keys', () => {
    expect(fileKeys.all(wsId)).toEqual(['workspace', wsId, 'files']);
    expect(billingKeys.organization('org-999')).toEqual(['organization', 'org-999', 'billing']);
    expect(automationKeys.all(wsId)).toEqual(['workspace', wsId, 'automations']);
  });
});
