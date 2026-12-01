export type JourneyStageId = 'plan' | 'execute' | 'review' | 'deliver';
export type PerspectiveMode = 'team' | 'client';

export interface JourneyStageMeta {
  id: JourneyStageId;
  num: '01' | '02' | '03' | '04';
  label: string;
  description: string;
}

export const HERO_JOURNEY_STAGES: JourneyStageMeta[] = [
  {
    id: 'plan',
    num: '01',
    label: 'Plan',
    description: 'Project planning and scope architecture',
  },
  {
    id: 'execute',
    num: '02',
    label: 'Execute',
    description: 'Internal team sprint execution',
  },
  {
    id: 'review',
    num: '03',
    label: 'Review',
    description: 'Client review and milestone approval',
  },
  {
    id: 'deliver',
    num: '04',
    label: 'Deliver',
    description: 'Final project handoff and sign-off',
  },
];

export const HERO_PROJECT_BRIEF = {
  contextLabel: 'PROJECT JOURNEY · KAVENTRA',
  title: 'Workspace Delivery & Client Portal Flow',
  dueDate: 'Active Workflow',
  scope:
    'Align internal team execution with controlled milestone deliverables and branded Client Portal sign-off.',
  checklist: [
    { id: 'c1', label: 'Define scope & objectives', defaultChecked: true },
    { id: 'c2', label: 'Set milestones & timeline', defaultChecked: true },
    { id: 'c3', label: 'Publish client deliverables', defaultChecked: false },
  ],
  milestones: [
    { id: 'm1', title: 'M1 · Scope & Architecture', date: 'Stage 01', status: 'Completed', stage: 'plan' as JourneyStageId },
    { id: 'm2', title: 'M2 · Workspace Execution', date: 'Stage 02', status: 'In Progress', stage: 'execute' as JourneyStageId },
    { id: 'm3', title: 'M3 · Client Handoff', date: 'Stage 04', status: 'Ready', stage: 'deliver' as JourneyStageId },
  ],
};

export const TEAM_KANBAN_PREVIEW = {
  columns: [
    {
      title: 'To Do',
      count: 3,
      accent: 'neutral' as const,
      tasks: [
        { title: 'Define API contracts', owner: 'ENG', priority: 'High', width: 'w-4/5' },
        { title: 'Configure vault access', owner: 'OPS', priority: 'Med', width: 'w-3/5' },
      ],
    },
    {
      title: 'In Progress',
      count: 2,
      accent: 'violet' as const,
      tasks: [
        { title: 'Build portal review UI', owner: 'FE', priority: 'High', width: 'w-full' },
        { title: 'Wire webhook retries', owner: 'BE', priority: 'Med', width: 'w-2/3' },
      ],
    },
    {
      title: 'In Review',
      count: 1,
      accent: 'amber' as const,
      tasks: [{ title: 'QA milestone sign-off', owner: 'QA', priority: 'Urgent', width: 'w-3/4' }],
    },
  ],
};

export const CLIENT_PORTAL_PREVIEW = {
  headerLabel: 'CLIENT PORTAL OVERVIEW',
  projectName: 'Client Workspace',
  progressPercent: 80,
  upcomingMilestones: [
    { name: 'Milestone Review', status: 'Scheduled', date: 'Next Stage' },
  ],
  deliverables: [
    { name: 'Deliverable Package', status: 'Published', format: 'Verified Vault' },
  ],
  clientAction: {
    name: 'Final Review',
    status: 'Awaiting Approval',
  },
};

export const DELIVERY_HANDOFF_PREVIEW = {
  fileName: 'Final_Deliverable_Package.pdf',
  publishedAt: 'Verified in Client Portal Vault',
  status: 'Handoff Complete',
  verified: 'Client Portal Sign-Off Verified',
};
