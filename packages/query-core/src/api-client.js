"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NormalizedApiError = void 0;
exports.createTavryqoApiClient = createTavryqoApiClient;
class NormalizedApiError extends Error {
    status;
    code;
    correlationId;
    constructor(message, status, code = 'API_ERROR', correlationId) {
        super(message);
        this.name = 'NormalizedApiError';
        this.status = status;
        this.code = code;
        this.correlationId = correlationId;
    }
}
exports.NormalizedApiError = NormalizedApiError;
function buildQueryString(params) {
    if (!params)
        return '';
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== null && v !== '') {
            sp.set(k, String(v));
        }
    }
    const qs = sp.toString();
    return qs ? `?${qs}` : '';
}
function createTavryqoApiClient(config) {
    const request = async (path, init = {}) => {
        const correlationId = typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
        const headers = {
            'Content-Type': 'application/json',
            'X-Correlation-Id': correlationId,
            ...(config.getWorkspaceId?.() ? { 'x-workspace-id': config.getWorkspaceId() } : {}),
            ...(config.getOrganizationId?.() ? { 'x-organization-id': config.getOrganizationId() } : {}),
            ...(init.headers || {}),
        };
        const url = `${config.baseUrl}${path}${buildQueryString(init.params)}`;
        const res = await fetch(url, {
            ...init,
            credentials: 'include',
            headers,
        });
        if (!res.ok) {
            const errBody = await res.json().catch(() => ({}));
            throw new NormalizedApiError(errBody?.detail || errBody?.message || `Request failed (${res.status})`, res.status, errBody?.code || 'HTTP_ERROR', errBody?.correlationId || correlationId);
        }
        return res.json();
    };
    return {
        request,
        auth: {
            session: () => request('/api/v1/auth/session'),
            refresh: () => request('/api/v1/auth/refresh', { method: 'POST' }),
        },
        projects: {
            list: (params) => request('/api/v1/projects', { params }),
        },
        analytics: {
            intelligence: (role) => request('/api/v1/analytics/intelligence', { params: { role } }),
            aiQuery: (question) => request('/api/v1/analytics/ai-query', {
                method: 'POST',
                body: JSON.stringify({ question }),
            }),
        },
        automation: {
            listRules: () => request('/api/v1/automation/rules'),
            aiDraft: (prompt) => request('/api/v1/automation/ai-draft', {
                method: 'POST',
                body: JSON.stringify({ prompt }),
            }),
        },
        platform: {
            securityPosture: () => request('/api/v1/platform/security-posture'),
            featureFlags: () => request('/api/v1/platform/feature-flags'),
        },
    };
}
//# sourceMappingURL=api-client.js.map