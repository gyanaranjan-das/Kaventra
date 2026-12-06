"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const index_1 = require("../index");
(0, vitest_1.describe)('Query Key Factories (TVQ-FE-008 & TVQ-TEST-001 Section 8)', () => {
    const orgId = 'org-test-999';
    const wsId = 'ws-test-123';
    const projId = 'proj-test-456';
    (0, vitest_1.it)('generates consistent project keys scoped to organization and workspace', () => {
        (0, vitest_1.expect)(index_1.projectKeys.all).toEqual(['projects']);
        (0, vitest_1.expect)(index_1.projectKeys.organization(orgId)).toEqual(['projects', 'org', orgId]);
        (0, vitest_1.expect)(index_1.projectKeys.workspace(orgId, wsId)).toEqual([
            'projects',
            'org',
            orgId,
            'workspace',
            wsId,
        ]);
        (0, vitest_1.expect)(index_1.projectKeys.lists(orgId, wsId)).toEqual([
            'projects',
            'org',
            orgId,
            'workspace',
            wsId,
            'list',
        ]);
        (0, vitest_1.expect)(index_1.projectKeys.detail(projId)).toEqual(['projects', 'detail', projId]);
        (0, vitest_1.expect)(index_1.projectKeys.board(projId)).toEqual(['projects', 'detail', projId, 'board']);
    });
    (0, vitest_1.it)('generates consistent task keys scoped to project and detail', () => {
        (0, vitest_1.expect)(index_1.taskKeys.all).toEqual(['tasks']);
        (0, vitest_1.expect)(index_1.taskKeys.project(projId)).toEqual(['tasks', 'project', projId]);
        (0, vitest_1.expect)(index_1.taskKeys.detail('task-789')).toEqual(['tasks', 'detail', 'task-789']);
    });
    (0, vitest_1.it)('generates consistent deliverable keys scoped to project or client review', () => {
        (0, vitest_1.expect)(index_1.deliverableKeys.all).toEqual(['deliverables']);
        (0, vitest_1.expect)(index_1.deliverableKeys.project(projId)).toEqual(['deliverables', 'project', projId]);
        (0, vitest_1.expect)(index_1.deliverableKeys.detail('deliv-111')).toEqual(['deliverables', 'detail', 'deliv-111']);
        (0, vitest_1.expect)(index_1.deliverableKeys.clientReview('deliv-111')).toEqual([
            'deliverables',
            'detail',
            'deliv-111',
            'client-review',
        ]);
    });
    (0, vitest_1.it)('generates consistent capability and permission keys', () => {
        (0, vitest_1.expect)(index_1.capabilityKeys.all).toEqual(['capabilities']);
        (0, vitest_1.expect)(index_1.capabilityKeys.context('user-1', 'WORKSPACE', wsId)).toEqual([
            'capabilities',
            'user-1',
            'WORKSPACE',
            wsId,
        ]);
    });
    (0, vitest_1.it)('generates consistent file, billing, and automation keys', () => {
        (0, vitest_1.expect)(index_1.fileKeys.all).toEqual(['files']);
        (0, vitest_1.expect)(index_1.fileKeys.workspace(wsId)).toEqual(['files', 'workspace', wsId]);
        (0, vitest_1.expect)(index_1.billingKeys.all).toEqual(['billing']);
        (0, vitest_1.expect)(index_1.billingKeys.organization(orgId)).toEqual(['billing', 'org', orgId]);
        (0, vitest_1.expect)(index_1.billingKeys.entitlements(orgId)).toEqual(['billing', 'org', orgId, 'entitlements']);
        (0, vitest_1.expect)(index_1.billingKeys.usage(orgId)).toEqual(['billing', 'org', orgId, 'usage']);
        (0, vitest_1.expect)(index_1.automationKeys.all).toEqual(['automations']);
        (0, vitest_1.expect)(index_1.automationKeys.workspace(wsId)).toEqual(['automations', 'workspace', wsId]);
    });
});
//# sourceMappingURL=query-keys.test.js.map