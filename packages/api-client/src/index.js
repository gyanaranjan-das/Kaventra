"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApiClient = exports.KaventraClient = exports.KaventraApiError = void 0;
class KaventraApiError extends Error {
    problem;
    constructor(problem) {
        super(problem.detail || problem.title);
        this.problem = problem;
        this.name = 'KaventraApiError';
    }
}
exports.KaventraApiError = KaventraApiError;
class KaventraClient {
    baseUrl;
    config;
    constructor(config) {
        this.baseUrl = config.baseUrl.replace(/\/$/, '');
        this.config = config;
    }
    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
        const headers = new Headers(options.headers || {});
        if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
            headers.set('Content-Type', 'application/json');
        }
        // Attach request correlation
        if (!headers.has('x-correlation-id') && typeof crypto !== 'undefined' && crypto.randomUUID) {
            headers.set('x-correlation-id', crypto.randomUUID());
        }
        // Attach multi-tenant & principal context headers
        const workspaceId = this.config.getWorkspaceId?.();
        if (workspaceId && !headers.has('x-workspace-id')) {
            headers.set('x-workspace-id', workspaceId);
        }
        const orgId = this.config.getOrganizationId?.();
        if (orgId && !headers.has('x-organization-id')) {
            headers.set('x-organization-id', orgId);
        }
        const userId = this.config.getUserId?.();
        if (userId && !headers.has('x-user-id')) {
            headers.set('x-user-id', userId);
        }
        const clientContactId = this.config.getClientContactId?.();
        if (clientContactId && !headers.has('x-client-contact-id')) {
            headers.set('x-client-contact-id', clientContactId);
        }
        const operatorUserId = this.config.getOperatorUserId?.();
        if (operatorUserId && !headers.has('x-operator-user-id')) {
            headers.set('x-operator-user-id', operatorUserId);
        }
        const response = await fetch(url, {
            ...options,
            headers,
            credentials: 'include',
        });
        if (!response.ok) {
            let problem;
            try {
                problem = await response.json();
            }
            catch {
                problem = {
                    type: 'https://errors.tavryqo.com/internal-error',
                    title: response.statusText,
                    status: response.status,
                    detail: 'An unexpected API error occurred',
                };
            }
            throw new KaventraApiError(problem);
        }
        if (response.status === 204) {
            return {};
        }
        return response.json();
    }
    // --- 1. Identity & Auth ---
    auth = {
        register: (dto) => this.request('/api/v1/auth/register', { method: 'POST', body: JSON.stringify(dto) }),
        login: (dto) => this.request('/api/v1/auth/login', { method: 'POST', body: JSON.stringify(dto) }),
        logout: () => this.request('/api/v1/auth/logout', { method: 'POST' }),
        getSession: () => this.request('/api/v1/auth/session', { method: 'GET' }),
        getPasskeyRegisterOptions: (userId) => this.request('/api/v1/auth/passkeys/register-options', { method: 'POST', body: JSON.stringify({ userId }) }),
        verifyPasskeyRegistration: (userId, credential) => this.request('/api/v1/auth/passkeys/verify-registration', { method: 'POST', body: JSON.stringify({ userId, credential }) }),
        getPasskeyLoginOptions: (email) => this.request('/api/v1/auth/passkeys/login-options', { method: 'POST', body: JSON.stringify({ email }) }),
        verifyPasskeyLogin: (userId, assertionResponse) => this.request('/api/v1/auth/passkeys/verify-login', { method: 'POST', body: JSON.stringify({ userId, assertionResponse }) }),
    };
    // --- 2. Organizations & Workspaces ---
    organizations = {
        list: () => this.request('/api/v1/organizations', { method: 'GET' }),
        create: (dto) => this.request('/api/v1/organizations', { method: 'POST', body: JSON.stringify(dto) }),
        get: (orgId) => this.request(`/api/v1/organizations/${orgId}`, { method: 'GET' }),
        getWorkspaces: () => this.request('/api/v1/organizations/workspaces', { method: 'GET' }),
        inviteMember: (orgId, dto) => this.request(`/api/v1/organizations/${orgId}/invitations`, { method: 'POST', body: JSON.stringify(dto) }),
    };
    // --- 3. Authorization & Roles ---
    authorization = {
        getRoles: () => this.request('/api/v1/authorization/roles', { method: 'GET' }),
        assignRole: (dto) => this.request('/api/v1/authorization/assignments', { method: 'POST', body: JSON.stringify(dto) }),
        evaluate: (dto) => this.request('/api/v1/authorization/evaluate', { method: 'POST', body: JSON.stringify(dto) }),
    };
    // --- 4. Projects & Tasks ---
    projects = {
        list: () => this.request('/api/v1/projects', { method: 'GET' }),
        create: (dto) => this.request('/api/v1/projects', { method: 'POST', body: JSON.stringify(dto) }),
        getBoard: (projectId) => this.request(`/api/v1/projects/${projectId}/board`, { method: 'GET' }),
        createTask: (projectId, dto) => this.request(`/api/v1/projects/${projectId}/tasks`, { method: 'POST', body: JSON.stringify(dto) }),
        reorderTask: (taskId, dto) => this.request(`/api/v1/projects/tasks/${taskId}/reorder`, { method: 'PUT', body: JSON.stringify(dto) }),
    };
    // --- 5. Collaboration & Channels ---
    collaboration = {
        getChannels: () => this.request('/api/v1/collaboration/channels', { method: 'GET' }),
        createChannel: (dto) => this.request('/api/v1/collaboration/channels', { method: 'POST', body: JSON.stringify(dto) }),
        getMessages: (channelId) => this.request(`/api/v1/collaboration/channels/${channelId}/messages`, { method: 'GET' }),
        sendMessage: (channelId, content) => this.request(`/api/v1/collaboration/channels/${channelId}/messages`, { method: 'POST', body: JSON.stringify({ content }) }),
    };
    // --- 6. Client Portal & Deliverables ---
    client = {
        validateInvite: (contactId) => this.request(`/api/v1/client/contacts/validate-invite?contactId=${contactId}`, { method: 'GET' }),
        acceptInvite: (dto) => this.request('/api/v1/client/contacts/accept-invite', { method: 'POST', body: JSON.stringify(dto) }),
        inviteContact: (dto) => this.request('/api/v1/client/contacts/invite', { method: 'POST', body: JSON.stringify(dto) }),
        getPortalProjects: () => this.request('/api/v1/client/portal/projects', { method: 'GET' }),
        getDeliverable: (deliverableId) => this.request(`/api/v1/client/deliverables/${deliverableId}`, { method: 'GET' }),
        submitDeliverable: (dto) => this.request('/api/v1/client/deliverables/submit-version', { method: 'POST', body: JSON.stringify(dto) }),
        recordReviewDecision: (dto) => this.request('/api/v1/client/reviews/decision', { method: 'POST', body: JSON.stringify(dto) }),
    };
    // --- 7. Resources, Vault & Timers ---
    resources = {
        startTimer: (dto) => this.request('/api/v1/resources/timers/start', { method: 'POST', body: JSON.stringify(dto) }),
        stopTimer: (timerId) => this.request(timerId ? `/api/v1/resources/timers/${timerId}/stop` : '/api/v1/resources/timers/stop', { method: 'POST' }),
        initUpload: (dto) => this.request('/api/v1/resources/files/upload-init', { method: 'POST', body: JSON.stringify(dto) }),
        completeUpload: (dto) => this.request('/api/v1/resources/files/complete', { method: 'POST', body: JSON.stringify(dto) }),
        listFiles: () => this.request('/api/v1/resources/files', { method: 'GET' }),
        getFile: (fileId) => this.request(`/api/v1/resources/files/${fileId}`, { method: 'GET' }),
        getDownloadUrl: (fileId) => this.request(`/api/v1/resources/files/${fileId}/download-requests`, { method: 'POST' }),
        deleteFile: (fileId) => this.request(`/api/v1/resources/files/${fileId}`, { method: 'DELETE' }),
    };
    // --- 8. Analytics & Dashboards ---
    analytics = {
        getOverview: () => this.request('/api/v1/analytics/overview', { method: 'GET' }),
        getDashboards: () => this.request('/api/v1/analytics/dashboards', { method: 'GET' }),
        recordMetric: (dto) => this.request('/api/v1/analytics/metrics', { method: 'POST', body: JSON.stringify(dto) }),
    };
    // --- 9. Integrations & Webhooks ---
    integrations = {
        getDefinitions: () => this.request('/api/v1/integrations/definitions', { method: 'GET' }),
        getConnections: () => this.request('/api/v1/integrations/connections', { method: 'GET' }),
        connect: (dto) => this.request('/api/v1/integrations/connect', { method: 'POST', body: JSON.stringify(dto) }),
    };
    // --- 10. Automation & Rules ---
    automation = {
        getRules: () => this.request('/api/v1/automation/rules', { method: 'GET' }),
        createRule: (dto) => this.request('/api/v1/automation/rules', { method: 'POST', body: JSON.stringify(dto) }),
        toggleRule: (ruleId, isEnabled) => this.request(`/api/v1/automation/rules/${ruleId}/toggle`, { method: 'PATCH', body: JSON.stringify({ isEnabled }) }),
        deleteRule: (ruleId) => this.request(`/api/v1/automation/rules/${ruleId}`, { method: 'DELETE' }),
        testTrigger: (dto) => this.request('/api/v1/automation/test-trigger', { method: 'POST', body: JSON.stringify(dto) }),
    };
    // --- 11. Commercial & Billing ---
    billing = {
        getEntitlements: () => this.request('/api/v1/billing/entitlements', { method: 'GET' }),
        createCheckout: (dto) => this.request('/api/v1/billing/checkout', { method: 'POST', body: JSON.stringify(dto) }),
        getPortal: () => this.request('/api/v1/billing/portal', { method: 'POST' }),
    };
    // --- 12. Platform Super Admin ---
    platform = {
        getMetrics: () => this.request('/api/v1/platform/metrics', { method: 'GET' }),
        getOrganizations: () => this.request('/api/v1/platform/organizations', { method: 'GET' }),
        getAuditLogs: () => this.request('/api/v1/platform/audit-logs', { method: 'GET' }),
        requestSupportGrant: (dto) => this.request('/api/v1/platform/support-grants', { method: 'POST', body: JSON.stringify(dto) }),
        revokeSupportGrant: (grantId, reason) => this.request(`/api/v1/platform/support-grants/${grantId}/revoke`, { method: 'POST', body: JSON.stringify({ reason }) }),
        triggerBackup: () => this.request('/api/v1/platform/database/backup', { method: 'POST' }),
        getBackups: () => this.request('/api/v1/platform/database/backups', { method: 'GET' }),
    };
    // --- 13. Audit & Compliance ---
    audit = {
        getRecords: (params) => {
            const q = params ? '?' + new URLSearchParams(params).toString() : '';
            return this.request(`/api/v1/audit/records${q}`, { method: 'GET' });
        },
        getRecord: (id) => this.request(`/api/v1/audit/records/${id}`, { method: 'GET' }),
        getSecurityEvents: () => this.request('/api/v1/audit/security-events', { method: 'GET' }),
        getEventDeliveries: () => this.request('/api/v1/audit/event-deliveries', { method: 'GET' }),
        createReplayRequest: (dto) => this.request('/api/v1/audit/event-replay-requests', { method: 'POST', body: JSON.stringify(dto) }),
    };
}
exports.KaventraClient = KaventraClient;
const createApiClient = (config) => new KaventraClient(config);
exports.createApiClient = createApiClient;
