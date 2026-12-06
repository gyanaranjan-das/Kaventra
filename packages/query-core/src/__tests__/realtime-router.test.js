"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const index_1 = require("../index");
(0, vitest_1.describe)('Realtime Event Router (TVQ-FE-008 & TVQ-TEST-001 Section 9)', () => {
    (0, vitest_1.it)('invalidates task query caches on task event', () => {
        const mockInvalidateQueries = vitest_1.vi.fn();
        const mockQueryClient = {
            invalidateQueries: mockInvalidateQueries,
        };
        (0, index_1.handleRealtimeEvent)({
            eventId: 'evt-1',
            eventType: 'task:created',
            organizationId: 'org-1',
            workspaceId: 'ws-1',
            entityType: 'task',
            entityId: 'task-100',
            timestamp: new Date().toISOString(),
            payload: { projectId: 'proj-500' },
        }, mockQueryClient);
        (0, vitest_1.expect)(mockInvalidateQueries).toHaveBeenCalledWith({
            queryKey: index_1.projectKeys.board('proj-500'),
        });
        (0, vitest_1.expect)(mockInvalidateQueries).toHaveBeenCalledWith({
            queryKey: index_1.taskKeys.detail('task-100'),
        });
    });
    (0, vitest_1.it)('invalidates project query caches on project event', () => {
        const mockInvalidateQueries = vitest_1.vi.fn();
        const mockQueryClient = {
            invalidateQueries: mockInvalidateQueries,
        };
        (0, index_1.handleRealtimeEvent)({
            eventId: 'evt-2',
            eventType: 'project:updated',
            organizationId: 'org-1',
            entityType: 'project',
            entityId: 'proj-500',
            timestamp: new Date().toISOString(),
            payload: { title: 'Updated Apollo' },
        }, mockQueryClient);
        (0, vitest_1.expect)(mockInvalidateQueries).toHaveBeenCalledWith({
            queryKey: index_1.projectKeys.all,
        });
        (0, vitest_1.expect)(mockInvalidateQueries).toHaveBeenCalledWith({
            queryKey: index_1.projectKeys.detail('proj-500'),
        });
    });
    (0, vitest_1.it)('invalidates deliverable review cycles on deliverable event', () => {
        const mockInvalidateQueries = vitest_1.vi.fn();
        const mockQueryClient = {
            invalidateQueries: mockInvalidateQueries,
        };
        (0, index_1.handleRealtimeEvent)({
            eventId: 'evt-3',
            eventType: 'deliverable:reviewed',
            organizationId: 'org-1',
            entityType: 'deliverable',
            entityId: 'deliv-200',
            timestamp: new Date().toISOString(),
            payload: { cycleId: 'cycle-1' },
        }, mockQueryClient);
        (0, vitest_1.expect)(mockInvalidateQueries).toHaveBeenCalledWith({
            queryKey: index_1.deliverableKeys.all,
        });
        (0, vitest_1.expect)(mockInvalidateQueries).toHaveBeenCalledWith({
            queryKey: index_1.deliverableKeys.detail('deliv-200'),
        });
    });
    (0, vitest_1.it)('invalidates billing info on billing event', () => {
        const mockInvalidateQueries = vitest_1.vi.fn();
        const mockQueryClient = {
            invalidateQueries: mockInvalidateQueries,
        };
        (0, index_1.handleRealtimeEvent)({
            eventId: 'evt-4',
            eventType: 'billing:tier_updated',
            organizationId: 'org-1',
            entityType: 'billing',
            entityId: 'org-1',
            timestamp: new Date().toISOString(),
            payload: {},
        }, mockQueryClient);
        (0, vitest_1.expect)(mockInvalidateQueries).toHaveBeenCalledWith({
            queryKey: index_1.billingKeys.all,
        });
    });
});
//# sourceMappingURL=realtime-router.test.js.map