import { QueryClient } from '@tanstack/react-query';
import { projectKeys, taskKeys, deliverableKeys, billingKeys, automationKeys } from '../query-keys';

export interface RealtimeEvent<T = unknown> {
  eventId: string;
  eventType: string;
  organizationId: string;
  workspaceId?: string;
  entityType: string;
  entityId: string;
  actorId?: string;
  timestamp: string;
  version?: number;
  payload: T;
}

/**
 * Routes incoming realtime WebSocket events to targeted TanStack Query cache invalidations (TVQ-FE-008 Section 9.5)
 */
export function handleRealtimeEvent(event: RealtimeEvent, queryClient: QueryClient) {
  if (!event || !event.entityType) return;

  switch (event.entityType.toLowerCase()) {
    case 'task':
      // Invalidate project board and task details
      if (event.payload && (event.payload as any).projectId) {
        queryClient.invalidateQueries({
          queryKey: projectKeys.board((event.payload as any).projectId),
        });
      }
      queryClient.invalidateQueries({
        queryKey: taskKeys.detail(event.entityId),
      });
      break;

    case 'project':
      queryClient.invalidateQueries({ queryKey: projectKeys.all });
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(event.entityId) });
      break;

    case 'deliverable':
      queryClient.invalidateQueries({ queryKey: deliverableKeys.all });
      queryClient.invalidateQueries({ queryKey: deliverableKeys.detail(event.entityId) });
      break;

    case 'automation':
      queryClient.invalidateQueries({ queryKey: automationKeys.all });
      break;

    case 'billing':
      queryClient.invalidateQueries({ queryKey: billingKeys.all });
      break;

    default:
      console.debug('Unhandled realtime event type:', event.eventType);
      break;
  }
}
