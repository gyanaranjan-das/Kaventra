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
      bars: [
        { width: 'w-4/5', tone: 'bg-[#E6E8EF]' },
        { width: 'w-3/5', tone: 'bg-[#E6E8EF]' },
      ],
    },
    {
      title: 'In Progress',
      count: 2,
      accent: 'violet' as const,
      bars: [
        { width: 'w-11/12', tone: 'bg-[#7042F5]/30', dot: 'bg-[#7042F5]' },
        { width: 'w-4/6', tone: 'bg-[#7042F5]/20', dot: 'bg-[#7042F5]' },
      ],
    },
    {
      title: 'In Review',
      count: 1,
      accent: 'amber' as const,
      bars: [{ width: 'w-5/6', tone: 'bg-[#E9A23B]/35', dot: 'bg-[#E9A23B]' }],
    },
  ],
};

export const CLIENT_PORTAL_PREVIEW = {
  headerLabel: 'Client Portal · Approved View',
  milestones: [
    { title: 'Q4 Brand System & UI Kit', status: 'Ready for Approval', state: 'review' as const },
    { title: 'Portal Architecture Spec', status: 'Approved by Client', state: 'approved' as const },
  ],
  deliverable: 'Q4_Deliverables_Review_v2.pdf',
};

export const DELIVERY_HANDOFF_PREVIEW = {
  fileName: 'Q4_Final_Handoff_Package.pdf',
  publishedAt: 'Dec 18, 2026 · 16:30 UTC',
  status: 'Handoff Complete',
};
