export interface ApiClientConfig {
  baseUrl: string;
  getWorkspaceId?: () => string | null;
  getOrganizationId?: () => string | null;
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
  correlationId?: string;
  timestamp?: string;
  invalidParams?: Array<{ name: string; reason: string }>;
  errors?: Record<string, string[]>;
}

export class KaventraApiError extends Error {
  constructor(public readonly problem: ProblemDetails) {
    super(problem.detail || problem.title);
    this.name = 'KaventraApiError';
  }
}

export class KaventraClient {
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
      throw new KaventraApiError(problem);
    }

    if (response.status === 204) {
      return {} as T;
    }

    return response.json();
  }

  // --- 1. Identity & Auth ---
  auth = {
    register: (dto: any) => this.request<any>('/api/v1/auth/register', { method: 'POST', body: JSON.stringify(dto) }),
    login: (dto: any) => this.request<any>('/api/v1/auth/login', { method: 'POST', body: JSON.stringify(dto) }),
    logout: () => this.request<any>('/api/v1/auth/logout', { method: 'POST' }),
    getSession: () => this.request<any>('/api/v1/auth/session', { method: 'GET' }),
    getPasskeyRegisterOptions: (userId: string) =>
      this.request<any>('/api/v1/auth/passkeys/register-options', { method: 'POST', body: JSON.stringify({ userId }) }),
    verifyPasskeyRegistration: (userId: string, credential: any) =>
      this.request<any>('/api/v1/auth/passkeys/verify-registration', { method: 'POST', body: JSON.stringify({ userId, credential }) }),
    getPasskeyLoginOptions: (email: string) =>
      this.request<any>('/api/v1/auth/passkeys/login-options', { method: 'POST', body: JSON.stringify({ email }) }),
    verifyPasskeyLogin: (userId: string, assertionResponse?: any) =>
      this.request<any>('/api/v1/auth/passkeys/verify-login', { method: 'POST', body: JSON.stringify({ userId, assertionResponse }) }),
  };

  // --- 2. Organizations & Workspaces ---
  organizations = {
    list: () => this.request<any>('/api/v1/organizations', { method: 'GET' }),
    create: (dto: any) => this.request<any>('/api/v1/organizations', { method: 'POST', body: JSON.stringify(dto) }),
    get: (orgId: string) => this.request<any>(`/api/v1/organizations/${orgId}`, { method: 'GET' }),
    getWorkspaces: () => this.request<any>('/api/v1/organizations/workspaces', { method: 'GET' }),
    inviteMember: (orgId: string, dto: any) => this.request<any>(`/api/v1/organizations/${orgId}/invitations`, { method: 'POST', body: JSON.stringify(dto) }),
  };

  // --- 3. Authorization & Roles ---
  authorization = {
    getRoles: (scopeType?: string) => {
      const q = scopeType ? `?scopeType=${scopeType}` : '';
      return this.request<any>(`/api/v1/authorization/roles${q}`, { method: 'GET' });
    },
    assignRole: (dto: any) => this.request<any>('/api/v1/authorization/assignments', { method: 'POST', body: JSON.stringify(dto) }),
    evaluate: (dto: any) => this.request<any>('/api/v1/authorization/evaluate', { method: 'POST', body: JSON.stringify(dto) }),
    getCapabilities: (params?: { actorId?: string; scopeType?: string; scopeId?: string }) => {
      const q = params ? '?' + new URLSearchParams(params as any).toString() : '';
      return this.request<any>(`/api/v1/authorization/capabilities${q}`, { method: 'GET' });
    },
    resolveCapabilities: (dto: { actorId: string; scopeType: string; scopeId: string }) =>
      this.request<any>('/api/v1/authorization/capabilities', { method: 'POST', body: JSON.stringify(dto) }),
  };

  // --- 4. Projects & Tasks ---
  projects = {
    list: () => this.request<any>('/api/v1/projects', { method: 'GET' }),
    create: (dto: any) => this.request<any>('/api/v1/projects', { method: 'POST', body: JSON.stringify(dto) }),
    getBoard: (projectId: string) => this.request<any>(`/api/v1/projects/${projectId}/board`, { method: 'GET' }),
    createTask: (projectId: string, dto: any) => this.request<any>(`/api/v1/projects/${projectId}/tasks`, { method: 'POST', body: JSON.stringify(dto) }),
    reorderTask: (taskId: string, dto: any) => this.request<any>(`/api/v1/projects/tasks/${taskId}/reorder`, { method: 'PUT', body: JSON.stringify(dto) }),
  };

  // --- 5. Collaboration & Channels ---
  collaboration = {
    getChannels: () => this.request<any>('/api/v1/collaboration/channels', { method: 'GET' }),
    createChannel: (dto: any) => this.request<any>('/api/v1/collaboration/channels', { method: 'POST', body: JSON.stringify(dto) }),
    getMessages: (channelId: string) => this.request<any>(`/api/v1/collaboration/channels/${channelId}/messages`, { method: 'GET' }),
    sendMessage: (channelId: string, content: string) =>
      this.request<any>(`/api/v1/collaboration/channels/${channelId}/messages`, { method: 'POST', body: JSON.stringify({ content }) }),
  };

  // --- 6. Client Portal & Deliverables ---
  client = {
    validateInvite: (contactId: string) => this.request<any>(`/api/v1/client/contacts/validate-invite?contactId=${contactId}`, { method: 'GET' }),
    acceptInvite: (dto: any) => this.request<any>('/api/v1/client/contacts/accept-invite', { method: 'POST', body: JSON.stringify(dto) }),
    inviteContact: (dto: any) => this.request<any>('/api/v1/client/contacts/invite', { method: 'POST', body: JSON.stringify(dto) }),
    getPortalProjects: () => this.request<any>('/api/v1/client/portal/projects', { method: 'GET' }),
    getDeliverable: (deliverableId: string) => this.request<any>(`/api/v1/client/deliverables/${deliverableId}`, { method: 'GET' }),
    submitDeliverable: (dto: any) => this.request<any>('/api/v1/client/deliverables/submit-version', { method: 'POST', body: JSON.stringify(dto) }),
    recordReviewDecision: (dto: any) => this.request<any>('/api/v1/client/reviews/decision', { method: 'POST', body: JSON.stringify(dto) }),
  };

  // --- 7. Resources, Vault & Timers ---
  resources = {
    startTimer: (dto: { taskId?: string; description?: string }) =>
      this.request<any>('/api/v1/resources/timers/start', { method: 'POST', body: JSON.stringify(dto) }),
    stopTimer: (timerId?: string) =>
      this.request<any>(timerId ? `/api/v1/resources/timers/${timerId}/stop` : '/api/v1/resources/timers/stop', { method: 'POST' }),
    initUpload: (dto: { fileName: string; sizeBytes?: number; expectedSizeBytes?: number; mimeType?: string; folderId?: string }) =>
      this.request<any>('/api/v1/resources/files/upload-init', { method: 'POST', body: JSON.stringify(dto) }),
    completeUpload: (dto: { fileName: string; fileKey: string; sizeBytes: number; mimeType?: string }) =>
      this.request<any>('/api/v1/resources/files/complete', { method: 'POST', body: JSON.stringify(dto) }),
    listFiles: () => this.request<any>('/api/v1/resources/files', { method: 'GET' }),
    getFile: (fileId: string) => this.request<any>(`/api/v1/resources/files/${fileId}`, { method: 'GET' }),
    getDownloadUrl: (fileId: string) => this.request<any>(`/api/v1/resources/files/${fileId}/download-requests`, { method: 'POST' }),
    deleteFile: (fileId: string) => this.request<any>(`/api/v1/resources/files/${fileId}`, { method: 'DELETE' }),
  };

  // --- 8. Analytics & Dashboards ---
  analytics = {
    getOverview: () => this.request<any>('/api/v1/analytics/overview', { method: 'GET' }),
    getDashboards: () => this.request<any>('/api/v1/analytics/dashboards', { method: 'GET' }),
    recordMetric: (dto: any) => this.request<any>('/api/v1/analytics/metrics', { method: 'POST', body: JSON.stringify(dto) }),
  };

  // --- 9. Integrations & Webhooks ---
  integrations = {
    getDefinitions: () => this.request<any>('/api/v1/integrations/definitions', { method: 'GET' }),
    getConnections: () => this.request<any>('/api/v1/integrations/connections', { method: 'GET' }),
    connect: (dto: any) => this.request<any>('/api/v1/integrations/connect', { method: 'POST', body: JSON.stringify(dto) }),
  };

  // --- 10. Automation & Rules ---
  automation = {
    getRules: () => this.request<any>('/api/v1/automation/rules', { method: 'GET' }),
    createRule: (dto: any) => this.request<any>('/api/v1/automation/rules', { method: 'POST', body: JSON.stringify(dto) }),
    toggleRule: (ruleId: string, isEnabled?: boolean) =>
      this.request<any>(`/api/v1/automation/rules/${ruleId}/toggle`, { method: 'PATCH', body: JSON.stringify({ isEnabled }) }),
    deleteRule: (ruleId: string) => this.request<any>(`/api/v1/automation/rules/${ruleId}`, { method: 'DELETE' }),
    testTrigger: (dto: any) => this.request<any>('/api/v1/automation/test-trigger', { method: 'POST', body: JSON.stringify(dto) }),
  };

  // --- 11. Commercial & Billing ---
  billing = {
    getEntitlements: () => this.request<any>('/api/v1/billing/entitlements', { method: 'GET' }),
    createCheckout: (dto: any) => this.request<any>('/api/v1/billing/checkout', { method: 'POST', body: JSON.stringify(dto) }),
    getPortal: () => this.request<any>('/api/v1/billing/portal', { method: 'POST' }),
  };

  // --- 12. Platform Super Admin ---
  platform = {
    getMetrics: () => this.request<any>('/api/v1/platform/metrics', { method: 'GET' }),
    getOrganizations: () => this.request<any>('/api/v1/platform/organizations', { method: 'GET' }),
    getAuditLogs: () => this.request<any>('/api/v1/platform/audit-logs', { method: 'GET' }),
    requestSupportGrant: (dto: any) => this.request<any>('/api/v1/platform/support-grants', { method: 'POST', body: JSON.stringify(dto) }),
    revokeSupportGrant: (grantId: string, reason: string) =>
      this.request<any>(`/api/v1/platform/support-grants/${grantId}/revoke`, { method: 'POST', body: JSON.stringify({ reason }) }),
    triggerBackup: () => this.request<any>('/api/v1/platform/database/backup', { method: 'POST' }),
    getBackups: () => this.request<any>('/api/v1/platform/database/backups', { method: 'GET' }),
  };

  // --- 13. Audit & Compliance ---
  audit = {
    getRecords: (params?: { category?: string; limit?: number }) => {
      const q = params ? '?' + new URLSearchParams(params as any).toString() : '';
      return this.request<any>(`/api/v1/audit/records${q}`, { method: 'GET' });
    },
    getRecord: (id: string) => this.request<any>(`/api/v1/audit/records/${id}`, { method: 'GET' }),
    getSecurityEvents: () => this.request<any>('/api/v1/audit/security-events', { method: 'GET' }),
    getEventDeliveries: () => this.request<any>('/api/v1/audit/event-deliveries', { method: 'GET' }),
    createReplayRequest: (dto: any) => this.request<any>('/api/v1/audit/event-replay-requests', { method: 'POST', body: JSON.stringify(dto) }),
  };
}

export const createApiClient = (config: ApiClientConfig) => new KaventraClient(config);

