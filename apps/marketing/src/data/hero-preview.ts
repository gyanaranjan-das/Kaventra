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
    description: 'Define scope, objectives, and target milestones.',
  },
  {
    id: 'execute',
    num: '02',
    label: 'Execute',
    description: 'Track internal Kanban tasks and team delivery.',
  },
  {
    id: 'review',
    num: '03',
    label: 'Review',
    description: 'Publish approved progress for client review.',
  },
  {
    id: 'deliver',
    num: '04',
    label: 'Deliver',
    description: 'Complete final handoff and deliverable archive.',
  },
];

export const HERO_PROJECT_BRIEF = {
  contextLabel: 'PROJECT JOURNEY · PROJECT APOLLO',
  title: 'Project Apollo — Q4 Brand & Portal Launch',
  deadline: 'Due Dec 18',
  scope:
    'Align internal engineering sprints with client-ready milestone deliverables and branded Client Portal sign-off.',
  checklist: [
    { id: 'c1', label: 'Define scope & objectives', defaultChecked: true },
    { id: 'c2', label: 'Set milestones & timeline', defaultChecked: true },
    { id: 'c3', label: 'Finalize deliverables', defaultChecked: false },
  ],
  milestones: [
    { id: 'm1', title: 'M1 · Architecture Spec', date: 'Nov 28', status: 'Completed', stage: 'plan' as JourneyStageId },
    { id: 'm2', title: 'M2 · Workspace Build', date: 'Dec 08', status: 'Scheduled', stage: 'execute' as JourneyStageId },
    { id: 'm3', title: 'M3 · Client Handoff', date: 'Dec 18', status: 'Planned', stage: 'deliver' as JourneyStageId },
  ],
};

export const TEAM_KANBAN_PREVIEW = {
  columns: [
    {
      title: 'To Do',
      count: 3,
      accent: 'neutral' as const,
      tasks: [
        { title: 'Finalize API contracts', owner: 'GD', priority: 'High', width: 'w-4/5' },
        { title: 'Audit vault permissions', owner: 'KM', priority: 'Med', width: 'w-3/5' },
      ],
    },
    {
      title: 'In Progress',
      count: 2,
      accent: 'violet' as const,
      tasks: [
        { title: 'Build portal review UI', owner: 'EH', priority: 'High', width: 'w-full' },
        { title: 'Wire webhook retries', owner: 'GD', priority: 'Med', width: 'w-2/3' },
      ],
    },
    {
      title: 'In Review',
      count: 1,
      accent: 'amber' as const,
      tasks: [{ title: 'QA milestone sign-off', owner: 'KM', priority: 'Urgent', width: 'w-3/4' }],
    },
  ],
};

export const CLIENT_PORTAL_PREVIEW = {
  headerLabel: 'Client Portal · Approved View',
  milestones: [
    { id: 'del-1', title: 'Q4 Brand System & UI Kit', initialStatus: 'Ready for Approval' },
    { id: 'del-2', title: 'Portal Architecture Spec', initialStatus: 'Approved by Client' },
  ],
  deliverable: 'Q4_Deliverables_Review_v2.pdf',
};

export const DELIVERY_HANDOFF_PREVIEW = {
  fileName: 'Q4_Final_Handoff_Package.pdf',
  publishedAt: 'Dec 18, 2026 · 16:30 UTC',
  status: 'Handoff Complete',
};
