export const SITE_CONFIG = {
  name: 'KAVENTRA',
  tagline: 'Every project. Every team. One connected workspace.',
  description:
    'Plan projects, coordinate teams, manage workflows, and keep clients connected through one unified project management platform.',
  apiBaseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000',
  workspaceAppUrl: process.env.NEXT_PUBLIC_WORKSPACE_URL || 'http://localhost:3000',
  clientPortalUrl: process.env.NEXT_PUBLIC_PORTAL_URL || 'http://localhost:3001',
  adminAppUrl: process.env.NEXT_PUBLIC_ADMIN_URL || 'http://localhost:3002',
};

export const HEADER_NAV = {
  product: [
    { label: 'Platform Overview', href: '/product', description: 'Projects, tasks, timelines, and client delivery' },
    { label: 'Organization Workspace', href: '/product#workspace', description: 'Internal operations, Kanban, Gantt & capacity' },
    { label: 'Client Portal', href: '/product#client-portal', description: 'Branded external reviews and deliverable approvals' },
  ],
  solutions: [
    { label: 'Agencies', href: '/solutions#agencies' },
    { label: 'Software Teams', href: '/solutions#software' },
    { label: 'Creative Studios', href: '/solutions#studios' },
    { label: 'Business Teams', href: '/solutions#business' },
  ],
  resources: [
    { label: 'Guides & Articles', href: '/resources', description: 'Structured playbooks and product updates' },
    { label: 'Documentation', href: '/resources#docs', description: 'Architecture and onboarding guides' },
    { label: 'Product Updates', href: '/resources#updates', description: 'Latest releases across KAVENTRA' },
  ],
};

export const CORE_CAPABILITIES = [
  {
    id: 'project-management',
    title: 'Project Management',
    description: 'Organize multi-phase initiatives with structured milestones, ownership, and status visibility.',
  },
  {
    id: 'task-management',
    title: 'Task Management',
    description: 'Track assignments, priorities, subtasks, and due dates without losing context.',
  },
  {
    id: 'team-collaboration',
    title: 'Team Collaboration',
    description: 'Keep discussions, channel messages, and task comments connected to real work.',
  },
  {
    id: 'kanban-gantt',
    title: 'Kanban & Gantt Views',
    description: 'Switch between board execution and timeline planning from the same live project data.',
  },
  {
    id: 'workflow-automation',
    title: 'Workflow Automation',
    description: 'Automate recurring status transitions, milestone alerts, and operational triggers.',
  },
  {
    id: 'capacity-visibility',
    title: 'Capacity & Resource Visibility',
    description: 'Monitor workload distribution across teams and balance delivery schedules early.',
  },
  {
    id: 'document-management',
    title: 'Document & Deliverable Vault',
    description: 'Store project files securely and share approved deliverables with external clients.',
  },
  {
    id: 'project-analytics',
    title: 'Project Analytics',
    description: 'Track completion velocity, milestone health, and workspace KPIs in real time.',
  },
];

export const CONNECTED_APPS = [
  {
    title: 'Organization Workspace',
    badge: 'Internal Operations',
    description:
      'Manage projects, workspaces, teams, tasks, automations, and internal delivery workflows.',
    points: ['Multi-workspace isolation', 'Kanban, Gantt & Capacity Heatmap', 'Role-based permissions'],
  },
  {
    title: 'Client Portal',
    badge: 'External Collaboration',
    description:
      'Give external clients an organization-branded view of approved projects, milestones, and deliverables.',
    points: ['Explicit deliverable visibility', 'Milestone approval cycles', 'Isolated client discussions'],
  },
  {
    title: 'Platform Administration',
    badge: 'SaaS Governance',
    description:
      'Manage tenant organizations, subscription entitlements, audit logs, and platform operations.',
    points: ['Organization directory', 'Subscription & entitlement control', 'Audited support grants'],
  },
];

export const FAQ_ITEMS = [
  {
    q: 'What is KAVENTRA?',
    a: 'KAVENTRA is a multi-tenant SaaS project management platform combining an internal Organization Workspace, an organization-branded Client Portal, and Platform Administration.',
  },
  {
    q: 'Who can use KAVENTRA?',
    a: 'Agencies, software teams, creative studios, consulting firms, and internal operations teams that need structured project delivery and controlled client visibility.',
  },
  {
    q: 'Can I manage multiple workspaces?',
    a: 'Yes. Each organization can operate multiple isolated workspaces with their own projects, working calendars, project defaults, and workflow stages.',
  },
  {
    q: 'Can I invite my team?',
    a: 'Yes. Organization Owners and Workspace Administrators can invite teammates and assign scoped roles from the Team module.',
  },
  {
    q: 'How does the Client Portal work?',
    a: 'External clients sign in to the dedicated Client Portal via authorized invitations and see only the projects, milestones, and deliverables explicitly approved for client visibility.',
  },
  {
    q: 'Can clients access internal projects?',
    a: 'No. Client memberships are strictly isolated from internal workspaces, private tasks, and internal team channels.',
  },
  {
    q: 'How is organization information isolated?',
    a: 'Every organization and workspace is scoped by tenant boundaries enforced at the backend API and database level.',
  },
  {
    q: 'How do subscriptions work?',
    a: 'Organizations operate on structured plan tiers (Starter, Professional, Business, and Enterprise) managed through the Billing & Plan module.',
  },
];

export const RESOURCES_ARTICLES = [
  {
    slug: 'multi-workspace-governance',
    category: 'Guide',
    title: 'Structuring Multi-Workspace Delivery for Growing Organizations',
    summary:
      'How to separate organization-wide branding and governance from workspace-specific schedules and workflows.',
    readTime: '4 min read',
    publishedAt: 'November 2026',
  },
  {
    slug: 'client-portal-approvals',
    category: 'Product Documentation',
    title: 'Sharing Approved Deliverables Through the KAVENTRA Client Portal',
    summary:
      'A practical walkthrough of deliverable visibility rules, milestone reviews, and external client invitations.',
    readTime: '5 min read',
    publishedAt: 'November 2026',
  },
  {
    slug: 'workflow-configuration-update',
    category: 'Product Update',
    title: 'Introducing the Organization & Personal Settings Centers',
    summary:
      'Dedicated configuration scopes for organization administrators alongside personalized theme and regional controls.',
    readTime: '3 min read',
    publishedAt: 'November 2026',
  },
];
