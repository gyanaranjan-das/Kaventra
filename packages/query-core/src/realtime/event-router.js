"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleRealtimeEvent = handleRealtimeEvent;
const query_keys_1 = require("../query-keys");
/**
 * Routes incoming realtime WebSocket events to targeted TanStack Query cache invalidations (TVQ-FE-008 Section 9.5)
 */
function handleRealtimeEvent(event, queryClient) {
    if (!event || !event.entityType)
        return;
    switch (event.entityType.toLowerCase()) {
        case 'task':
            // Invalidate project board and task details
            if (event.payload && event.payload.projectId) {
                queryClient.invalidateQueries({
                    queryKey: query_keys_1.projectKeys.board(event.payload.projectId),
                });
            }
            queryClient.invalidateQueries({
                queryKey: query_keys_1.taskKeys.detail(event.entityId),
            });
            break;
        case 'project':
            queryClient.invalidateQueries({ queryKey: query_keys_1.projectKeys.all });
            queryClient.invalidateQueries({ queryKey: query_keys_1.projectKeys.detail(event.entityId) });
            break;
        case 'deliverable':
            queryClient.invalidateQueries({ queryKey: query_keys_1.deliverableKeys.all });
            queryClient.invalidateQueries({ queryKey: query_keys_1.deliverableKeys.detail(event.entityId) });
            break;
        case 'automation':
            queryClient.invalidateQueries({ queryKey: query_keys_1.automationKeys.all });
            break;
        case 'billing':
            queryClient.invalidateQueries({ queryKey: query_keys_1.billingKeys.all });
            break;
        default:
            console.debug('Unhandled realtime event type:', event.eventType);
            break;
    }
}
//# sourceMappingURL=event-router.js.map