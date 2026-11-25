import { QueryClient } from '@tanstack/react-query';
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
export declare function handleRealtimeEvent(event: RealtimeEvent, queryClient: QueryClient): void;
//# sourceMappingURL=event-router.d.ts.map