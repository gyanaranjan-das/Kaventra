export interface ClientPortalBranding {
  organizationId: string;
  organizationName: string;
  organizationSlug: string;
  shortDescription: string;
  accentColor: string;
  logoInitials: string;
  supportEmail: string;
}

export interface ClientOrganizationMembership {
  organizationId: string;
  organizationSlug: string;
  organizationName: string;
  shortDescription: string;
  clientAccountName: string;
  activeProjectsCount: number;
  lastUpdatedLabel: string;
  branding: ClientPortalBranding;
}

export interface ClientProject {
  id: string;
  organizationSlug: string;
  name: string;
  description: string;
  status: 'In Progress' | 'In Review' | 'Completed';
  progress: number;
  startDate: string;
  dueDate: string;
  nextMilestone: string;
  nextMilestoneDue: string;
  lastUpdated: string;
  projectContact: string;
}

export interface ClientMilestone {
  id: string;
  organizationSlug: string;
  projectId: string;
  projectName: string;
  title: string;
  dueDate: string;
  status: 'Completed' | 'Upcoming' | 'Awaiting Approval' | 'Delayed';
  description: string;
}

export interface ClientDeliverable {
  id: string;
  organizationSlug: string;
  projectId: string;
  projectName: string;
  title: string;
  fileType: string;
  fileSize: string;
  version: string;
  submittedAt: string;
  status: 'Awaiting Review' | 'Approved' | 'Changes Requested' | 'Published';
  notes: string;
  reviewCycleId?: string;
}

export interface ClientDiscussion {
  id: string;
  organizationSlug: string;
  projectId: string;
  projectName: string;
  unreadCount: number;
  participants: string[];
  messages: Array<{
    id: string;
    sender: string;
    role: string;
    time: string;
    text: string;
    isClient?: boolean;
  }>;
}

export interface ClientNotification {
  id: string;
  organizationSlug: string;
  category: 'Project Update' | 'Milestone' | 'Deliverable' | 'Discussion';
  title: string;
  description: string;
  projectName: string;
  projectId: string;
  time: string;
  read: boolean;
  href: string;
}

export const CLIENT_USER = {
  id: 'd876363b-33e1-4006-aa6c-eb8bae7eac7c',
  fullName: 'Sarah Jenkins',
  email: 'sarah.jenkins@abctech.com',
  role: 'External Reviewer',
  clientAccount: 'ABC Technologies',
};

export const CLIENT_ORGANIZATIONS: ClientOrganizationMembership[] = [
  {
    organizationId: 'org-edyrex',
    organizationSlug: 'edyrex',
    organizationName: 'EDYREX',
    shortDescription: 'Creative & Technology Studio',
    clientAccountName: 'ABC Technologies',
    activeProjectsCount: 3,
    lastUpdatedLabel: 'Updated 2 hours ago',
    branding: {
      organizationId: 'org-edyrex',
      organizationName: 'EDYREX',
      organizationSlug: 'edyrex',
      shortDescription: 'Creative & Technology Studio',
      accentColor: '#345CF5',
      logoInitials: 'ED',
      supportEmail: 'portal@edyrex.com',
    },
  },
  {
    organizationId: 'org-acme-digital',
    organizationSlug: 'acme-digital',
    organizationName: 'ACME DIGITAL',
    shortDescription: 'Digital Product Agency',
    clientAccountName: 'ABC Technologies',
    activeProjectsCount: 2,
    lastUpdatedLabel: 'Updated Yesterday',
    branding: {
      organizationId: 'org-acme-digital',
      organizationSlug: 'acme-digital',
      organizationName: 'ACME DIGITAL',
      shortDescription: 'Digital Product Agency',
      accentColor: '#0F766E',
      logoInitials: 'AD',
      supportEmail: 'clients@acmedigital.io',
    },
  },
];

export const CLIENT_PROJECTS: ClientProject[] = [
  {
    id: 'website-redesign',
    organizationSlug: 'edyrex',
    name: 'Website Redesign',
    description: 'Complete redesign of the company website, information architecture, and customer onboarding experience.',
    status: 'In Progress',
    progress: 65,
    startDate: 'Oct 01, 2026',
    dueDate: 'Dec 20, 2026',
    nextMilestone: 'Design Approval',
    nextMilestoneDue: 'Dec 04, 2026',
    lastUpdated: '2 hours ago',
    projectContact: 'Gyanaranjan Das',
  },
  {
    id: 'mobile-application',
    organizationSlug: 'edyrex',
    name: 'Mobile Application',
    description: 'Cross-platform iOS and Android customer companion app with biometric sign-in and push alerts.',
    status: 'In Review',
    progress: 85,
    startDate: 'Sep 15, 2026',
    dueDate: 'Dec 15, 2026',
    nextMilestone: 'Final Delivery',
    nextMilestoneDue: 'Dec 10, 2026',
    lastUpdated: 'Yesterday',
    projectContact: 'Leslie Alexander',
  },
  {
    id: 'brand-architecture',
    organizationSlug: 'edyrex',
    name: 'Brand Architecture & Design Kit',
    description: 'Unified brand guidelines, typography system, and reusable component tokens.',
    status: 'Completed',
    progress: 100,
    startDate: 'Aug 10, 2026',
    dueDate: 'Nov 15, 2026',
    nextMilestone: 'Completed',
    nextMilestoneDue: 'Nov 15, 2026',
    lastUpdated: 'Nov 15, 2026',
    projectContact: 'Jane Cooper',
  },
  {
    id: 'analytics-portal',
    organizationSlug: 'acme-digital',
    name: 'Executive Analytics Portal',
    description: 'Interactive executive reporting dashboard with scheduled PDF exports.',
    status: 'In Progress',
    progress: 52,
    startDate: 'Oct 18, 2026',
    dueDate: 'Jan 12, 2027',
    nextMilestone: 'Beta Preview',
    nextMilestoneDue: 'Dec 08, 2026',
    lastUpdated: 'Yesterday',
    projectContact: 'Esther Howard',
  },
  {
    id: 'ecommerce-checkout',
    organizationSlug: 'acme-digital',
    name: 'Checkout Optimization',
    description: 'Streamlined one-page checkout and localized payment methods.',
    status: 'In Review',
    progress: 90,
    startDate: 'Sep 01, 2026',
    dueDate: 'Dec 05, 2026',
    nextMilestone: 'Production Launch',
    nextMilestoneDue: 'Dec 05, 2026',
    lastUpdated: '3 days ago',
    projectContact: 'Kristin Watson',
  },
];

export const CLIENT_MILESTONES: ClientMilestone[] = [
  {
    id: 'ms-1',
    organizationSlug: 'edyrex',
    projectId: 'website-redesign',
    projectName: 'Website Redesign',
    title: 'Information Architecture & Wireframes',
    dueDate: 'Nov 12, 2026',
    status: 'Completed',
    description: 'Approved site map and responsive wireframe flows.',
  },
  {
    id: 'ms-2',
    organizationSlug: 'edyrex',
    projectId: 'website-redesign',
    projectName: 'Website Redesign',
    title: 'Design Approval',
    dueDate: 'Dec 04, 2026',
    status: 'Awaiting Approval',
    description: 'High-fidelity desktop and mobile UI templates ready for client sign-off.',
  },
  {
    id: 'ms-3',
    organizationSlug: 'edyrex',
    projectId: 'mobile-application',
    projectName: 'Mobile Application',
    title: 'Final Delivery & Store Readiness',
    dueDate: 'Dec 10, 2026',
    status: 'Upcoming',
    description: 'Release candidate build and App Store / Play Store submission package.',
  },
  {
    id: 'ms-4',
    organizationSlug: 'acme-digital',
    projectId: 'analytics-portal',
    projectName: 'Executive Analytics Portal',
    title: 'Beta Preview',
    dueDate: 'Dec 08, 2026',
    status: 'Upcoming',
    description: 'Interactive staging preview for stakeholder validation.',
  },
];

export const CLIENT_DELIVERABLES: ClientDeliverable[] = [
  {
    id: '07981a4c-fdb4-47bc-a4f5-3f0d4b57fce4',
    organizationSlug: 'edyrex',
    projectId: 'website-redesign',
    projectName: 'Website Redesign',
    title: 'Brand Architecture & UI Design Kit',
    fileType: 'PDF',
    fileSize: '24 MB',
    version: 'v2.1',
    submittedAt: 'Nov 24, 2026',
    status: 'Awaiting Review',
    notes: 'Updated typography contrast and responsive navigation layouts based on previous feedback.',
    reviewCycleId: 'f87527c5-352c-44fd-85c4-4039030cf6fe',
  },
  {
    id: 'del-2',
    organizationSlug: 'edyrex',
    projectId: 'mobile-application',
    projectName: 'Mobile Application',
    title: 'iOS & Android Release Candidate Spec',
    fileType: 'PDF',
    fileSize: '8.4 MB',
    version: 'v1.4',
    submittedAt: 'Nov 25, 2026',
    status: 'Awaiting Review',
    notes: 'Complete QA sign-off checklist and release notes for client review.',
  },
  {
    id: 'del-3',
    organizationSlug: 'edyrex',
    projectId: 'brand-architecture',
    projectName: 'Brand Architecture & Design Kit',
    title: 'Final Brand Guidelines Package',
    fileType: 'ZIP',
    fileSize: '42 MB',
    version: 'v3.0',
    submittedAt: 'Nov 15, 2026',
    status: 'Approved',
    notes: 'Approved final brand assets, logos, and color tokens.',
  },
  {
    id: 'del-4',
    organizationSlug: 'acme-digital',
    projectId: 'ecommerce-checkout',
    projectName: 'Checkout Optimization',
    title: 'Checkout UX Audit & Prototype',
    fileType: 'PDF',
    fileSize: '5.2 MB',
    version: 'v1.2',
    submittedAt: 'Nov 23, 2026',
    status: 'Awaiting Review',
    notes: 'Updated mobile checkout flow for final client approval.',
  },
];

export const CLIENT_DISCUSSIONS: ClientDiscussion[] = [
  {
    id: 'disc-1',
    organizationSlug: 'edyrex',
    projectId: 'website-redesign',
    projectName: 'Website Redesign',
    unreadCount: 2,
    participants: ['Sarah Jenkins (ABC Technologies)', 'Gyanaranjan Das (EDYREX)', 'Jane Cooper (EDYREX)'],
    messages: [
      {
        id: 'dm-1',
        sender: 'Gyanaranjan Das',
        role: 'EDYREX Lead',
        time: '10:15 AM',
        text: 'Hi Sarah, we have published v2.1 of the Brand Architecture & UI Design Kit for your review.',
      },
      {
        id: 'dm-2',
        sender: 'Sarah Jenkins',
        role: 'ABC Technologies',
        time: '11:05 AM',
        text: 'Thanks! Reviewing the updated navigation and color contrast now.',
        isClient: true,
      },
    ],
  },
  {
    id: 'disc-2',
    organizationSlug: 'edyrex',
    projectId: 'mobile-application',
    projectName: 'Mobile Application',
    unreadCount: 0,
    participants: ['Sarah Jenkins (ABC Technologies)', 'Leslie Alexander (EDYREX)'],
    messages: [
      {
        id: 'dm-3',
        sender: 'Leslie Alexander',
        role: 'Product Executive',
        time: 'Yesterday',
        text: 'The release candidate is ready for final UAT verification ahead of Dec 10.',
      },
    ],
  },
  {
    id: 'disc-3',
    organizationSlug: 'acme-digital',
    projectId: 'analytics-portal',
    projectName: 'Executive Analytics Portal',
    unreadCount: 1,
    participants: ['Sarah Jenkins (ABC Technologies)', 'Esther Howard (ACME DIGITAL)'],
    messages: [
      {
        id: 'dm-4',
        sender: 'Esther Howard',
        role: 'Data Analyst Lead',
        time: 'Yesterday',
        text: 'Please confirm the KPI definitions for the Q4 executive summary report.',
      },
    ],
  },
];

export const CLIENT_NOTIFICATIONS: ClientNotification[] = [
  {
    id: 'cn-1',
    organizationSlug: 'edyrex',
    category: 'Deliverable',
    title: 'Deliverable ready for review',
    description: 'Brand Architecture & UI Design Kit (v2.1) was published by EDYREX.',
    projectName: 'Website Redesign',
    projectId: 'website-redesign',
    time: '2 hours ago',
    read: false,
    href: '/o/edyrex/deliverables',
  },
  {
    id: 'cn-2',
    organizationSlug: 'edyrex',
    category: 'Milestone',
    title: 'Upcoming milestone approaching',
    description: 'Design Approval is due on December 04, 2026.',
    projectName: 'Website Redesign',
    projectId: 'website-redesign',
    time: '5 hours ago',
    read: false,
    href: '/o/edyrex/milestones',
  },
  {
    id: 'cn-3',
    organizationSlug: 'edyrex',
    category: 'Project Update',
    title: 'Mobile Application moved to In Review',
    description: 'Release candidate testing completed at 85% overall progress.',
    projectName: 'Mobile Application',
    projectId: 'mobile-application',
    time: 'Yesterday',
    read: true,
    href: '/o/edyrex/projects/mobile-application',
  },
  {
    id: 'cn-4',
    organizationSlug: 'acme-digital',
    category: 'Discussion',
    title: 'New message in Executive Analytics Portal',
    description: 'Esther Howard asked for KPI confirmation.',
    projectName: 'Executive Analytics Portal',
    projectId: 'analytics-portal',
    time: 'Yesterday',
    read: false,
    href: '/o/acme-digital/discussions',
  },
];

export function getOrganizationBySlug(slug: string): ClientOrganizationMembership {
  return (
    CLIENT_ORGANIZATIONS.find((o) => o.organizationSlug === slug) ||
    CLIENT_ORGANIZATIONS[0]
  );
}
