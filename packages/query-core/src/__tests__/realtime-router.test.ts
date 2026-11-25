import { describe, it, expect, vi } from 'vitest';
import { handleRealtimeEvent, projectKeys, taskKeys, deliverableKeys, billingKeys } from '../index';
import type { QueryClient } from '@tanstack/react-query';

describe('Realtime Event Router (TVQ-FE-008 & TVQ-TEST-001 Section 9)', () => {
  it('invalidates task query caches on task event', () => {
    const mockInvalidateQueries = vi.fn();
    const mockQueryClient = {
      invalidateQueries: mockInvalidateQueries,
    } as unknown as QueryClient;

    handleRealtimeEvent(
      {
        eventId: 'evt-1',
        eventType: 'task:created',
        organizationId: 'org-1',
        workspaceId: 'ws-1',
        entityType: 'task',
        entityId: 'task-100',
        timestamp: new Date().toISOString(),
        payload: { projectId: 'proj-500' },
      },
      mockQueryClient
    );

    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: projectKeys.board('proj-500'),
    });
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: taskKeys.detail('task-100'),
    });
  });

  it('invalidates project query caches on project event', () => {
    const mockInvalidateQueries = vi.fn();
    const mockQueryClient = {
      invalidateQueries: mockInvalidateQueries,
    } as unknown as QueryClient;

    handleRealtimeEvent(
      {
        eventId: 'evt-2',
        eventType: 'project:updated',
        organizationId: 'org-1',
        entityType: 'project',
        entityId: 'proj-500',
        timestamp: new Date().toISOString(),
        payload: { title: 'Updated Apollo' },
      },
      mockQueryClient
    );

    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: projectKeys.all,
    });
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: projectKeys.detail('proj-500'),
    });
  });

  it('invalidates deliverable review cycles on deliverable event', () => {
    const mockInvalidateQueries = vi.fn();
    const mockQueryClient = {
      invalidateQueries: mockInvalidateQueries,
    } as unknown as QueryClient;

    handleRealtimeEvent(
      {
        eventId: 'evt-3',
        eventType: 'deliverable:reviewed',
        organizationId: 'org-1',
        entityType: 'deliverable',
        entityId: 'deliv-200',
        timestamp: new Date().toISOString(),
        payload: { cycleId: 'cycle-1' },
      },
      mockQueryClient
    );

    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: deliverableKeys.all,
    });
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: deliverableKeys.detail('deliv-200'),
    });
  });

  it('invalidates billing info on billing event', () => {
    const mockInvalidateQueries = vi.fn();
    const mockQueryClient = {
      invalidateQueries: mockInvalidateQueries,
    } as unknown as QueryClient;

    handleRealtimeEvent(
      {
        eventId: 'evt-4',
        eventType: 'billing:tier_updated',
        organizationId: 'org-1',
        entityType: 'billing',
        entityId: 'org-1',
        timestamp: new Date().toISOString(),
        payload: {},
      },
      mockQueryClient
    );

    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: billingKeys.all,
    });
  });
});
