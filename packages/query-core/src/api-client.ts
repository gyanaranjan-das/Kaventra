export interface ApiClientConfig {
  baseUrl: string;
  getWorkspaceId?: () => string | undefined;
  getOrganizationId?: () => string | undefined;
}

export class NormalizedApiError extends Error {
  status: number;
  code: string;
  correlationId?: string;

  constructor(message: string, status: number, code = 'API_ERROR', correlationId?: string) {
    super(message);
    this.name = 'NormalizedApiError';
    this.status = status;
    this.code = code;
    this.correlationId = correlationId;
  }
}

function buildQueryString(params?: Record<string, string | number | boolean | undefined>) {
  if (!params) return '';
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') {
      sp.set(k, String(v));
    }
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : '';
}

export function createTavryqoApiClient(config: ApiClientConfig) {
  const request = async <T>(
    path: string,
    init: RequestInit & { params?: Record<string, string | number | boolean | undefined> } = {},
  ): Promise<T> => {
    const correlationId =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Correlation-Id': correlationId,
      ...(config.getWorkspaceId?.() ? { 'x-workspace-id': config.getWorkspaceId()! } : {}),
      ...(config.getOrganizationId?.() ? { 'x-organization-id': config.getOrganizationId()! } : {}),
      ...((init.headers as Record<string, string>) || {}),
    };

    const url = `${config.baseUrl}${path}${buildQueryString(init.params)}`;
    const res = await fetch(url, {
      ...init,
      credentials: 'include',
      headers,
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new NormalizedApiError(
        errBody?.detail || errBody?.message || `Request failed (${res.status})`,
        res.status,
        errBody?.code || 'HTTP_ERROR',
        errBody?.correlationId || correlationId,
      );
    }

    return res.json() as Promise<T>;
  };

  return {
    request,
    auth: {
      session: () => request<{ authenticated: boolean; user?: any }>('/api/v1/auth/session'),
      refresh: () => request<{ refreshed: boolean; expiresAt: string }>('/api/v1/auth/refresh', { method: 'POST' }),
    },
    projects: {
      list: (params?: { workspaceId?: string; page?: number; limit?: number }) =>
        request<any[]>('/api/v1/projects', { params }),
    },
    analytics: {
      intelligence: (role?: string) =>
        request<any>('/api/v1/analytics/intelligence', { params: { role } }),
      aiQuery: (question: string) =>
        request<any>('/api/v1/analytics/ai-query', {
          method: 'POST',
          body: JSON.stringify({ question }),
        }),
    },
    automation: {
      listRules: () => request<any[]>('/api/v1/automation/rules'),
      aiDraft: (prompt: string) =>
        request<any>('/api/v1/automation/ai-draft', {
          method: 'POST',
          body: JSON.stringify({ prompt }),
        }),
    },
    platform: {
      securityPosture: () => request<any>('/api/v1/platform/security-posture'),
      featureFlags: () => request<any[]>('/api/v1/platform/feature-flags'),
    },
  };
}
