import { describe, it, expect, vi } from 'vitest';
import { handleRealtimeEvent, projectKeys, taskKeys, deliverableKeys, billingKeys } from '../index';
import type { QueryClient } from '@tanstack/react-query';

describe('Realtime Event Router (TVQ-FE-008 & TVQ-TEST-001 Section 9)', () => {
  it('invalidates task query caches on task:created event', () => {
    const mockInvalidateQueries = vi.fn();
    const mockQueryClient = {
      invalidateQueries: mockInvalidateQueries,
    } as unknown as QueryClient;

    const wsId = 'ws-test-123';
    handleRealtimeEvent(mockQueryClient, wsId, {
      type: 'task:created',
      payload: { id: 'task-1', projectId: 'proj-1' },
    });

    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: taskKeys.all(wsId),
    });
  });

  it('invalidates project query caches on project:updated event', () => {
    const mockInvalidateQueries = vi.fn();
    const mockQueryClient = {
      invalidateQueries: mockInvalidateQueries,
    } as unknown as QueryClient;

    const wsId = 'ws-test-123';
    handleRealtimeEvent(mockQueryClient, wsId, {
      type: 'project:updated',
      payload: { id: 'proj-1', title: 'Updated Apollo' },
    });

    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: projectKeys.all(wsId),
    });
  });

  it('invalidates deliverable review cycles on deliverable:reviewed event', () => {
    const mockInvalidateQueries = vi.fn();
    const mockQueryClient = {
      invalidateQueries: mockInvalidateQueries,
    } as unknown as QueryClient;

    const wsId = 'ws-test-123';
    handleRealtimeEvent(mockQueryClient, wsId, {
      type: 'deliverable:reviewed',
      payload: { deliverableId: 'deliv-1', cycleId: 'cycle-1' },
    });

    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: deliverableKeys.reviewCycle('deliv-1', 'cycle-1'),
    });
  });

  it('invalidates billing info on billing:tier_updated event', () => {
    const mockInvalidateQueries = vi.fn();
    const mockQueryClient = {
      invalidateQueries: mockInvalidateQueries,
    } as unknown as QueryClient;

    const wsId = 'ws-test-123';
    handleRealtimeEvent(mockQueryClient, wsId, {
      type: 'billing:tier_updated',
      payload: { organizationId: 'org-456' },
    });

    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: billingKeys.organization('org-456'),
    });
  });
});
