export interface ApiClientConfig {
  baseUrl: string;
  getWorkspaceId?: () => string | null;
  getUserId?: () => string | null;
  getClientContactId?: () => string | null;
  getOperatorUserId?: () => string | null;
}

export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance?: string;
  code?: string;
  errors?: Record<string, string[]>;
}

export class TavryqoApiError extends Error {
  constructor(public readonly problem: ProblemDetails) {
    super(problem.detail || problem.title);
    this.name = 'TavryqoApiError';
  }
}

export class TavryqoClient {
  private baseUrl: string;
  private config: ApiClientConfig;

  constructor(config: ApiClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/$/, '');
    this.config = config;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
    const headers = new Headers(options.headers || {});

    if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }

    // Attach multi-tenant & principal context headers
    const workspaceId = this.config.getWorkspaceId?.();
    if (workspaceId && !headers.has('x-workspace-id')) {
      headers.set('x-workspace-id', workspaceId);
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
      let problem: ProblemDetails;
      try {
        problem = await response.json();
      } catch {
        problem = {
          type: 'https://errors.tavryqo.com/internal-error',
          title: response.statusText,
          status: response.status,
          detail: 'An unexpected API error occurred',
        };
      }
      throw new TavryqoApiError(problem);
    }

    if (response.status === 204) {
      return {} as T;
    }

    return response.json();
  }

  // --- Auth & Identity ---
  auth = {
    register: (dto: any) => this.request<any>('/api/v1/auth/register', { method: 'POST', body: JSON.stringify(dto) }),
    login: (dto: any) => this.request<any>('/api/v1/auth/login', { method: 'POST', body: JSON.stringify(dto) }),
    logout: () => this.request<any>('/api/v1/auth/logout', { method: 'POST' }),
  };

  // --- Organizations & Workspaces ---
  organizations = {
    create: (dto: any) => this.request<any>('/api/v1/organizations', { method: 'POST', body: JSON.stringify(dto) }),
    createWorkspace: (orgId: string, dto: any) => this.request<any>(`/api/v1/organizations/${orgId}/workspaces`, { method: 'POST', body: JSON.stringify(dto) }),
    inviteMember: (orgId: string, dto: any) => this.request<any>(`/api/v1/organizations/${orgId}/invitations`, { method: 'POST', body: JSON.stringify(dto) }),
  };

  // --- Projects & Tasks ---
  projects = {
    create: (dto: any) => this.request<any>('/api/v1/projects', { method: 'POST', body: JSON.stringify(dto) }),
    getBoard: (projectId: string) => this.request<any>(`/api/v1/projects/${projectId}/board`, { method: 'GET' }),
    createTask: (projectId: string, dto: any) => this.request<any>(`/api/v1/projects/${projectId}/tasks`, { method: 'POST', body: JSON.stringify(dto) }),
  };

  // --- Resources & Timers ---
  resources = {
    startTimer: (dto: { taskId?: string; description?: string }) =>
      this.request<any>('/api/v1/resources/timers/start', { method: 'POST', body: JSON.stringify(dto) }),
    stopTimer: (timerId: string) =>
      this.request<any>(`/api/v1/resources/timers/${timerId}/stop`, { method: 'POST' }),
    initUpload: (dto: any) =>
      this.request<any>('/api/v1/resources/files/upload-init', { method: 'POST', body: JSON.stringify(dto) }),
  };

  // --- Client Portal & Deliverables ---
  client = {
    inviteContact: (dto: any) => this.request<any>('/api/v1/client/contacts/invite', { method: 'POST', body: JSON.stringify(dto) }),
    getPortalProjects: () => this.request<any>('/api/v1/client/portal/projects', { method: 'GET' }),
    submitDeliverable: (dto: any) => this.request<any>('/api/v1/client/deliverables/submit-version', { method: 'POST', body: JSON.stringify(dto) }),
    recordReviewDecision: (dto: any) => this.request<any>('/api/v1/client/reviews/decision', { method: 'POST', body: JSON.stringify(dto) }),
  };

  // --- Platform Super Admin ---
  platform = {
    requestSupportGrant: (dto: any) => this.request<any>('/api/v1/platform/support-grants', { method: 'POST', body: JSON.stringify(dto) }),
    revokeSupportGrant: (grantId: string, reason: string) =>
      this.request<any>(`/api/v1/platform/support-grants/${grantId}/revoke`, { method: 'POST', body: JSON.stringify({ reason }) }),
    getMetrics: () => this.request<any>('/api/v1/platform/metrics', { method: 'GET' }),
  };
}

export const createApiClient = (config: ApiClientConfig) => new TavryqoClient(config);
