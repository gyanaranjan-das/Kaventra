'use client';

import { useQuery } from '@tanstack/react-query';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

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

export interface ClientPortalUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
  clientAccount: string;
}

export interface ClientActivityItem {
  id: string;
  organizationSlug: string;
  projectId: string;
  projectName: string;
  category: string;
  title: string;
  description: string;
  occurredAt: string;
}

export interface PortalBootstrapPayload {
  user: ClientPortalUser;
  organizations: ClientOrganizationMembership[];
  projects: ClientProject[];
  milestones: ClientMilestone[];
  deliverables: ClientDeliverable[];
  discussions: ClientDiscussion[];
  activities?: ClientActivityItem[];
  notifications: ClientNotification[];
}

export class UnauthorizedPortalError extends Error {
  constructor() {
    super('Unauthorized');
    this.name = 'UnauthorizedPortalError';
  }
}

export async function fetchPortalBootstrap(): Promise<PortalBootstrapPayload> {
  const res = await fetch(`${API_BASE_URL}/api/v1/client/portal/bootstrap`, {
    credentials: 'include',
  });
  if (res.status === 401) {
    throw new UnauthorizedPortalError();
  }
  if (!res.ok) {
    throw new Error(`Failed to load client portal (${res.status})`);
  }
  return res.json();
}

export function usePortalBootstrap() {
  return useQuery({
    queryKey: ['client-portal-bootstrap'],
    queryFn: fetchPortalBootstrap,
    retry: (failureCount, error) => {
      if (error instanceof UnauthorizedPortalError) return false;
      return failureCount < 1;
    },
  });
}

export async function submitClientReviewDecision(input: {
  reviewCycleId: string;
  decision: 'APPROVED' | 'REVISION_REQUESTED' | 'REJECTED';
  feedbackComment?: string;
}) {
  const res = await fetch(`${API_BASE_URL}/api/v1/client/reviews/decision`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message || 'Failed to record review decision');
  }
  return res.json();
}

export async function postClientDiscussionMessage(channelId: string, content: string) {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/client/portal/discussions/${encodeURIComponent(channelId)}/messages`,
    {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    },
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message || 'Failed to send message');
  }
  return res.json();
}

export function resolvePortalOrg(
  organizations: ClientOrganizationMembership[] | undefined,
  slug: string,
): ClientOrganizationMembership {
  const match = organizations?.find((o) => o.organizationSlug === slug);
  if (match) return match;
  if (organizations && organizations.length > 0) return organizations[0];
  const label = slug ? slug.replace(/-/g, ' ').toUpperCase() : 'KAVENTRA';
  return {
    organizationId: slug || 'default',
    organizationSlug: slug || 'default',
    organizationName: label,
    shortDescription: 'Client Delivery Portal',
    clientAccountName: 'Client Reviewer',
    activeProjectsCount: 0,
    lastUpdatedLabel: 'Live',
    branding: {
      organizationId: slug || 'default',
      organizationName: label,
      organizationSlug: slug || 'default',
      shortDescription: 'Client Delivery Portal',
      accentColor: '#7042F5',
      logoInitials: label.slice(0, 2) || 'KV',
      supportEmail: 'support@kaventra.com',
    },
  };
}
