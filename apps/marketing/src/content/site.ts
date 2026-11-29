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
  primary: [
    { label: 'Features', href: '/features' },
    { label: 'Solutions', href: '/solutions' },
    { label: 'Guides', href: '/guides' },
    { label: 'Templates', href: '/templates' },
    { label: 'Pricing', href: '/pricing' },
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

export const SOLUTIONS_CATALOG = [
  {
    slug: 'agencies',
    title: 'Agencies',
    audience: 'Multi-client service organizations',
    excerpt: 'Coordinate internal delivery across client accounts while sharing approved milestones through a branded Client Portal.',
    challenges: ['Scattered client feedback across email threads', 'Unclear deliverable approval status', 'No separation between internal drafts and client-facing work'],
    howWeHelp: 'Run internal sprints in Organization Workspaces and expose only approved milestones and deliverables in the Client Portal.',
    workflow: ['Create client workspace', 'Plan deliverables & milestones', 'Submit for Client Portal sign-off'],
  },
  {
    slug: 'software-development',
    title: 'Software Development Teams',
    audience: 'Product and engineering groups',
    excerpt: 'Plan sprints, track pull-request linked tasks, and balance engineering capacity from one unified workspace.',
    challenges: ['Disconnected issue trackers and roadmaps', 'No visibility into team workload across sprints', 'Manual release status reporting'],
    howWeHelp: 'Combine Kanban execution, Gantt timelines, Capacity Heatmaps, and GitHub integration.',
    workflow: ['Triage backlog', 'Execute sprint board', 'Track release milestones'],
  },
  {
    slug: 'creative-studios',
    title: 'Creative Studios',
    audience: 'Brand, design, and production teams',
    excerpt: 'Centralize creative assets, review stages, and structured client feedback cycles.',
    challenges: ['Version confusion on shared deliverables', 'Slow approval turnaround', 'Missing audit trail on client sign-offs'],
    howWeHelp: 'Use Files & Vault for structured deliverables and Client Portal review cycles for clear approvals.',
    workflow: ['Draft in studio workspace', 'Upload deliverable to Vault', 'Capture client approval'],
  },
  {
    slug: 'startups',
    title: 'Startups',
    audience: 'Fast-moving product and operations teams',
    excerpt: 'Start with a single workspace and scale into multi-workspace governance as your team grows.',
    challenges: ['Outgrowing ad-hoc spreadsheets', 'Needing repeatable project templates', 'Onboarding new teammates quickly'],
    howWeHelp: 'Use Project Defaults and reusable templates to standardize execution without heavy overhead.',
    workflow: ['Launch from template', 'Assign owners & due dates', 'Track weekly milestones'],
  },
  {
    slug: 'consulting-teams',
    title: 'Consulting Teams',
    audience: 'Advisory and implementation practices',
    excerpt: 'Keep client engagements structured with clear timelines, working calendars, and deliverable governance.',
    challenges: ['Inconsistent engagement tracking across consultants', 'Client visibility gaps on multi-month rollouts', 'Manual status summaries'],
    howWeHelp: 'Standardize project templates and provide clients with real-time milestone visibility.',
    workflow: ['Configure engagement calendar', 'Track consulting workstreams', 'Publish executive milestones'],
  },
  {
    slug: 'business-operations',
    title: 'Business Operations Teams',
    audience: 'Cross-functional internal departments',
    excerpt: 'Coordinate recurring operational initiatives with organization-wide governance and isolated workspaces.',
    challenges: ['Cross-department handoffs falling through cracks', 'No unified view of operational capacity', 'Unclear ownership'],
    howWeHelp: 'Separate department workspaces under one organization with shared branding and retention policies.',
    workflow: ['Define workspace workflows', 'Automate recurring rules', 'Monitor operational analytics'],
  },
];

export const GUIDES_CATALOG = [
  {
    slug: 'getting-started-with-kaventra',
    category: 'Getting Started',
    title: 'Getting Started with KAVENTRA Workspaces',
    excerpt: 'How to set up your organization, create your first workspace, and configure team permissions.',
    readingTime: 4,
    publishedAt: 'November 2026',
    featured: true,
    sections: [
      { heading: '1. Establish Organization Identity', body: 'Configure your organization name, branding, and governance settings in Organization Settings.' },
      { heading: '2. Create Your First Workspace', body: 'Set working days, business hours, project defaults, and workflow stages scoped to your team.' },
      { heading: '3. Invite Teammates & Clients', body: 'Assign internal roles in Team and issue controlled Client Portal invitations for external stakeholders.' },
    ],
  },
  {
    slug: 'multi-workspace-governance',
    category: 'Project Management',
    title: 'Structuring Multi-Workspace Delivery for Growing Organizations',
    excerpt: 'Separate organization-wide branding and governance from workspace-specific schedules and workflows.',
    readingTime: 5,
    publishedAt: 'November 2026',
    featured: false,
    sections: [
      { heading: 'Organization vs. Workspace Scope', body: 'Organization settings apply across all workspaces, while Workspace Details and Working Preferences remain isolated.' },
      { heading: 'Custom Workflow Stages', body: 'Tailor Kanban and review rules per workspace without disrupting other teams.' },
    ],
  },
  {
    slug: 'client-portal-approvals',
    category: 'Client Collaboration',
    title: 'Sharing Approved Deliverables Through the Client Portal',
    excerpt: 'A practical guide to deliverable visibility rules, milestone reviews, and external client invitations.',
    readingTime: 5,
    publishedAt: 'November 2026',
    featured: false,
    sections: [
      { heading: 'Controlled Visibility', body: 'Only deliverables and milestones marked for client visibility appear in the Client Portal.' },
      { heading: 'Approval Workflows', body: 'Clients can review deliverables, leave feedback, and record explicit approvals.' },
    ],
  },
  {
    slug: 'workflow-automation-rules',
    category: 'Workflow Management',
    title: 'Automating Status Transitions and Milestone Alerts',
    excerpt: 'Reduce manual follow-ups by configuring event-driven automation rules inside your workspace.',
    readingTime: 4,
    publishedAt: 'November 2026',
    featured: false,
    sections: [
      { heading: 'Trigger & Action Model', body: 'Configure rules that react to task status changes and milestone updates reliably.' },
      { heading: 'Completion Policies', body: 'Enforce review stages before tasks move to Done.' },
    ],
  },
];

export const TEMPLATES_CATALOG = [
  {
    slug: 'software-sprint-delivery',
    category: 'Software Development',
    title: 'Software Sprint Delivery',
    description: 'Structured two-week engineering sprint with backlog triage, code review, and release milestones.',
    complexity: 'Intermediate',
    duration: '2 Weeks',
    featured: true,
    tags: ['Engineering', 'Kanban', 'Sprints'],
    stages: ['Backlog', 'In Progress', 'In Review', 'Done'],
    milestones: ['Sprint Planning Complete', 'Code Freeze & QA', 'Release Sign-off'],
    tasks: ['Define sprint scope and story points', 'Implement core API & UI tickets', 'Complete peer review & automated tests'],
  },
  {
    slug: 'website-redesign-launch',
    category: 'Website Development',
    title: 'Website Redesign & Launch',
    description: 'End-to-end website delivery covering discovery, wireframes, content, QA, and client approval.',
    complexity: 'Intermediate',
    duration: '6 Weeks',
    featured: true,
    tags: ['Web', 'Client Portal', 'Design'],
    stages: ['Discovery', 'Design', 'Development', 'Client Review', 'Launched'],
    milestones: ['Information Architecture Approved', 'Staging Preview Ready', 'Production Launch'],
    tasks: ['Audit existing pages and IA', 'Deliver visual design system', 'Run responsive & SEO checks'],
  },
  {
    slug: 'client-onboarding-playbook',
    category: 'Client Onboarding',
    title: 'Client Onboarding Playbook',
    description: 'Standardize new client kickoff, portal invitations, and initial deliverable scheduling.',
    complexity: 'Starter',
    duration: '1 Week',
    featured: false,
    tags: ['Client Portal', 'Agencies', 'Onboarding'],
    stages: ['To Do', 'In Progress', 'Shared with Client', 'Done'],
    milestones: ['Kickoff Call Completed', 'Client Portal Access Verified'],
    tasks: ['Create client project & visibility rules', 'Send Client Portal invitation', 'Upload kickoff brief to Vault'],
  },
  {
    slug: 'product-launch-gtm',
    category: 'Product Launch',
    title: 'Product Launch & GTM',
    description: 'Coordinate engineering readiness, marketing assets, documentation, and launch-day checklist.',
    complexity: 'Advanced',
    duration: '4 Weeks',
    featured: false,
    tags: ['Launch', 'Cross-functional', 'Marketing'],
    stages: ['Planning', 'In Progress', 'Review', 'Ready'],
    milestones: ['Feature Freeze', 'Launch Assets Approved', 'Public Release'],
    tasks: ['Finalize release notes & guides', 'Verify pricing & signup flows', 'Publish announcement & monitor health'],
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
