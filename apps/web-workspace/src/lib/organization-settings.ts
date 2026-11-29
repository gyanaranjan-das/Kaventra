import { IANA_TIMEZONES } from './personal-preferences';

export type OrgSettingsScope = 'organization' | 'workspace' | 'scoped';

export type OrgSettingsCategoryId =
  | 'general'
  | 'branding'
  | 'integrations'
  | 'data-governance'
  | 'workspace-details'
  | 'working-preferences'
  | 'project-defaults'
  | 'workflow-configuration';

export type WorkflowStageStatus = {
  id: string;
  name: string;
  category: 'backlog' | 'active' | 'review' | 'completed';
  color: string;
  isDefault?: boolean;
};

export type IntegrationItem = {
  id: string;
  name: string;
  category: 'Storage' | 'Communication' | 'Calendar' | 'Collaboration' | 'Developer Tools' | 'Webhooks' | 'API';
  description: string;
  scope: 'organization' | 'workspace';
  connected: boolean;
  lastSyncedAt: string | null;
  endpointHint?: string;
};

export interface OrganizationSettingsState {
  general: {
    name: string;
    logoUrl: string | null;
    description: string;
    website: string;
    industry: string;
    companySize: string;
    contactEmail: string;
    contactPhone: string;
    country: string;
    state: string;
    city: string;
    address: string;
    organizationId: string;
    createdAt: string;
    status: 'Active' | 'Trial' | 'Suspended';
  };
  branding: {
    lightLogoUrl: string | null;
    darkLogoUrl: string | null;
    avatarUrl: string | null;
    accentColor: string;
    secondaryColor: string;
    typographyPreset: 'Inter Editorial' | 'Plus Jakarta Sans' | 'System Geometric';
    tagline: string;
    showLogoInClientPortal: boolean;
  };
  workspaces: Record<
    string,
    {
      details: {
        id: string;
        name: string;
        description: string;
        icon: string;
        primaryAdmin: string;
        status: 'Active' | 'Archived';
        createdAt: string;
      };
      workingPreferences: {
        workingDays: string[];
        workingHoursStart: string;
        workingHoursEnd: string;
        timezone: string;
        weekendDefinition: 'Saturday and Sunday' | 'Friday and Saturday' | 'Sunday only';
        defaultCalendar: 'Organization Calendar' | 'Regional Standard Calendar';
        holidays: Array<{ id: string; date: string; name: string }>;
      };
      projectDefaults: {
        defaultProjectStatus: 'Planned' | 'Active' | 'On Hold';
        defaultProjectTemplate: 'Standard Delivery' | 'Software Sprint' | 'Client Retainer' | 'Marketing Campaign';
        defaultTaskPriority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
        defaultTaskView: 'overview' | 'kanban' | 'gantt' | 'capacity';
        defaultProjectVisibility: 'Workspace Team' | 'Organization Wide' | 'Private';
        autoCreateMilestones: boolean;
        autoAssignCreator: boolean;
      };
      workflowConfiguration: {
        workflowTemplate: 'Default Task Workflow' | 'Engineering Kanban' | 'Client Review Pipeline';
        taskStatuses: WorkflowStageStatus[];
        projectStatuses: string[];
        priorityLevels: string[];
        requireReviewBeforeDone: boolean;
        allowReopenFromDone: boolean;
      };
    }
  >;
  integrations: IntegrationItem[];
  dataGovernance: {
    retentionPeriod: '90 days' | '180 days' | '365 days' | '7 years';
    exportFormat: 'JSON + CSV Archive' | 'JSON Bundle' | 'CSV Only';
    autoArchiveCompletedDays: number;
    auditLogExportEnabled: boolean;
    deletionRequestStatus: 'None' | 'Pending Review';
    complianceStandard: 'SOC 2 Type II & GDPR' | 'Standard SaaS Retention';
  };
}

export const ORG_TIMEZONES = IANA_TIMEZONES;

export function createDefaultWorkspaceConfig(workspaceId: string, workspaceName: string) {
  return {
    details: {
      id: workspaceId,
      name: workspaceName,
      description: 'Core engineering, client delivery, and operational execution workspace.',
      icon: 'AC',
      primaryAdmin: 'Gyanaranjan Das',
      status: 'Active' as const,
      createdAt: '2025-02-14',
    },
    workingPreferences: {
      workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      workingHoursStart: '09:00',
      workingHoursEnd: '18:00',
      timezone: 'Asia/Kolkata',
      weekendDefinition: 'Saturday and Sunday' as const,
      defaultCalendar: 'Organization Calendar' as const,
      holidays: [
        { id: 'hol-1', date: '2026-01-26', name: 'Republic Day' },
        { id: 'hol-2', date: '2026-08-15', name: 'Independence Day' },
        { id: 'hol-3', date: '2026-12-25', name: 'Christmas Day' },
      ],
    },
    projectDefaults: {
      defaultProjectStatus: 'Active' as const,
      defaultProjectTemplate: 'Standard Delivery' as const,
      defaultTaskPriority: 'MEDIUM' as const,
      defaultTaskView: 'kanban' as const,
      defaultProjectVisibility: 'Workspace Team' as const,
      autoCreateMilestones: true,
      autoAssignCreator: false,
    },
    workflowConfiguration: {
      workflowTemplate: 'Default Task Workflow' as const,
      taskStatuses: [
        { id: 'st-todo', name: 'To Do', category: 'backlog' as const, color: '#64748b', isDefault: true },
        { id: 'st-prog', name: 'In Progress', category: 'active' as const, color: '#4f46e5' },
        { id: 'st-rev', name: 'In Review', category: 'review' as const, color: '#d97706' },
        { id: 'st-done', name: 'Done', category: 'completed' as const, color: '#059669' },
      ],
      projectStatuses: ['Planned', 'Active', 'At Risk', 'On Hold', 'Completed'],
      priorityLevels: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
      requireReviewBeforeDone: true,
      allowReopenFromDone: true,
    },
  };
}

export const DEFAULT_ORGANIZATION_SETTINGS: OrganizationSettingsState = {
  general: {
    name: 'EDYREX',
    logoUrl: null,
    description: 'Enterprise product engineering and multi-tenant project delivery organization.',
    website: 'https://edyrex.com',
    industry: 'Technology',
    companySize: '51-200 employees',
    contactEmail: 'ops@edyrex.com',
    contactPhone: '+91 80 4123 9800',
    country: 'India',
    state: 'Karnataka',
    city: 'Bengaluru',
    address: '100 Feet Road, Indiranagar, Bengaluru 560038',
    organizationId: 'org_edyrex_01J9X',
    createdAt: '2025-01-10',
    status: 'Active',
  },
  branding: {
    lightLogoUrl: null,
    darkLogoUrl: null,
    avatarUrl: null,
    accentColor: '#345CF5',
    secondaryColor: '#0F172A',
    typographyPreset: 'Inter Editorial',
    tagline: 'Modern project delivery and client collaboration',
    showLogoInClientPortal: true,
  },
  workspaces: {
    'ws-acme-core': createDefaultWorkspaceConfig('ws-acme-core', 'Acme Core Studio'),
  },
  integrations: [
    {
      id: 's3',
      name: 'Amazon S3',
      category: 'Storage',
      description: 'Store Vault deliverables and compliance archives in your organization bucket.',
      scope: 'organization',
      connected: true,
      lastSyncedAt: '2026-11-29 14:20 UTC',
      endpointHint: 's3://edyrex-tavryqo-vault-prod',
    },
    {
      id: 'email',
      name: 'Transactional Email (SMTP / SES)',
      category: 'Communication',
      description: 'Send organization-branded client invites and deliverable review alerts.',
      scope: 'organization',
      connected: true,
      lastSyncedAt: '2026-11-29 16:05 UTC',
      endpointHint: 'notifications@edyrex.com',
    },
    {
      id: 'gcal',
      name: 'Google Calendar',
      category: 'Calendar',
      description: 'Sync workspace milestones and sprint deadlines with team calendars.',
      scope: 'workspace',
      connected: false,
      lastSyncedAt: null,
    },
    {
      id: 'slack',
      name: 'Slack',
      category: 'Collaboration',
      description: 'Post workspace task updates and approval alerts to Slack channels.',
      scope: 'workspace',
      connected: true,
      lastSyncedAt: '2026-11-29 16:40 UTC',
      endpointHint: '#acme-core-delivery',
    },
    {
      id: 'github',
      name: 'GitHub',
      category: 'Developer Tools',
      description: 'Link pull requests, branches, and commits directly to workspace tasks.',
      scope: 'workspace',
      connected: true,
      lastSyncedAt: '2026-11-29 16:45 UTC',
      endpointHint: 'edyrex/tavryqo-core',
    },
    {
      id: 'webhooks',
      name: 'Outbound Webhooks',
      category: 'Webhooks',
      description: 'Deliver signed event payloads to external automation endpoints.',
      scope: 'organization',
      connected: false,
      lastSyncedAt: null,
    },
    {
      id: 'api',
      name: 'Organization API Keys',
      category: 'API',
      description: 'Manage scoped REST API tokens for organization-wide integrations.',
      scope: 'organization',
      connected: true,
      lastSyncedAt: '2026-11-28 09:12 UTC',
      endpointHint: 'tvq_live_••••••••8f2a',
    },
  ],
  dataGovernance: {
    retentionPeriod: '365 days',
    exportFormat: 'JSON + CSV Archive',
    autoArchiveCompletedDays: 90,
    auditLogExportEnabled: true,
    deletionRequestStatus: 'None',
    complianceStandard: 'SOC 2 Type II & GDPR',
  },
};

const STORAGE_KEY = 'tavryqo_organization_settings_v1';

export function loadOrganizationSettings(
  workspaceId = 'ws-acme-core',
  workspaceName = 'Acme Core Studio'
): OrganizationSettingsState {
  if (typeof window === 'undefined') {
    return DEFAULT_ORGANIZATION_SETTINGS;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        ...DEFAULT_ORGANIZATION_SETTINGS,
        workspaces: {
          ...DEFAULT_ORGANIZATION_SETTINGS.workspaces,
          [workspaceId]: createDefaultWorkspaceConfig(workspaceId, workspaceName),
        },
      };
    }
    const parsed = JSON.parse(raw) as Partial<OrganizationSettingsState>;
    const mergedWorkspaces = {
      ...DEFAULT_ORGANIZATION_SETTINGS.workspaces,
      ...(parsed.workspaces || {}),
    };
    if (!mergedWorkspaces[workspaceId]) {
      mergedWorkspaces[workspaceId] = createDefaultWorkspaceConfig(workspaceId, workspaceName);
    }
    return {
      general: { ...DEFAULT_ORGANIZATION_SETTINGS.general, ...(parsed.general || {}) },
      branding: { ...DEFAULT_ORGANIZATION_SETTINGS.branding, ...(parsed.branding || {}) },
      workspaces: mergedWorkspaces,
      integrations: Array.isArray(parsed.integrations)
        ? parsed.integrations
        : DEFAULT_ORGANIZATION_SETTINGS.integrations,
      dataGovernance: {
        ...DEFAULT_ORGANIZATION_SETTINGS.dataGovernance,
        ...(parsed.dataGovernance || {}),
      },
    };
  } catch {
    return DEFAULT_ORGANIZATION_SETTINGS;
  }
}

export function saveOrganizationSettings(state: OrganizationSettingsState): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
