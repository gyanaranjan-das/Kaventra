import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { OutboxDispatcherService } from '../audit/outbox-dispatcher.service';
import { sendResendEmail } from '../common/resend-email.util';

export interface CreateClientContactDto {
  clientId?: string;
  clientName?: string;
  projectId?: string;
  email: string;
  fullName: string;
  role: 'CLIENT_ADMIN' | 'REVIEWER' | 'VIEWER';
}

export interface SubmitDeliverableVersionDto {
  deliverableId: string;
  versionNumber: number;
  fileKey: string;
  checksumSha256: string;
  title: string;
  notes?: string;
}

export interface ReviewDecisionDto {
  reviewCycleId: string;
  decision: 'APPROVED' | 'REVISION_REQUESTED' | 'REJECTED';
  feedbackComment?: string;
  changeItems?: Array<{ title: string; detail: string; severity?: string }>;
}

@Injectable()
export class ClientService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly outbox: OutboxDispatcherService,
  ) {}

  /**
   * Flow 7: Provider creates & invites a client contact
   */
  async inviteClientContact(workspaceId: string, actorUserId: string, dto: CreateClientContactDto) {
    return this.prisma.withTenantContext(workspaceId, async (tx) => {
      // 1. Resolve or create client organization in this workspace
      let client = dto.clientId
        ? await tx.client.findFirst({ where: { id: dto.clientId, workspaceId } })
        : await tx.client.findFirst({
            where: { workspaceId, name: (dto.clientName || 'Client Organization').trim() },
          });

      if (!client) {
        if (dto.clientId) {
          throw new NotFoundException(`Client organization ${dto.clientId} not found in workspace`);
        }
        client = await tx.client.create({
          data: {
            workspaceId,
            name: (dto.clientName || 'Client Organization').trim(),
          },
        });
      }

      // 2. Find or create contact record
      const normalizedEmail = dto.email.toLowerCase().trim();
      let contact = await tx.clientContact.findFirst({
        where: { clientId: client.id, email: normalizedEmail },
      });

      if (!contact) {
        contact = await tx.clientContact.create({
          data: {
            clientId: client.id,
            email: normalizedEmail,
            fullName: dto.fullName.trim() || normalizedEmail.split('@')[0],
            portalRole: dto.role || 'REVIEWER',
            invitationStatus: 'INVITED',
            invitedAt: new Date(),
            invitedByUserId: actorUserId,
          },
        });
      }

      // 3. Grant project access + portal visibility if projectId is provided
      if (dto.projectId) {
        const existingLink = await tx.clientProject.findUnique({
          where: { clientId_projectId: { clientId: client.id, projectId: dto.projectId } },
        });
        const clientProject = existingLink
          ? await tx.clientProject.update({
              where: { id: existingLink.id },
              data: { accessStatus: 'ACTIVE' },
            })
          : await tx.clientProject.create({
              data: {
                clientId: client.id,
                projectId: dto.projectId,
                accessStatus: 'ACTIVE',
              },
            });

        await tx.clientProjectVisibility.upsert({
          where: { clientProjectId: clientProject.id },
          create: {
            clientProjectId: clientProject.id,
            isMilestonesVisible: true,
            isTasksVisible: true,
            isDeliverablesVisible: true,
          },
          update: {
            isMilestonesVisible: true,
            isTasksVisible: true,
            isDeliverablesVisible: true,
          },
        });
      }

      // 4. Outbox event for invitation email delivery
      await this.outbox.recordOutboxEvent(
        tx,
        'client.contact.invited',
        'ClientContact',
        contact.id,
        workspaceId,
        {
          clientId: client.id,
          contactId: contact.id,
          email: contact.email,
          role: contact.portalRole,
          workspaceId,
        },
        { actorUserId },
      );

      const portalUrl = process.env.CLIENT_PORTAL_URL || process.env.NEXT_PUBLIC_PORTAL_URL || 'http://localhost:3001';
      const inviteLink = `${portalUrl}/accept-invite?contactId=${encodeURIComponent(contact.id)}`;
      void sendResendEmail({
        to: contact.email,
        subject: `You are invited to ${client.name} on Kaventra Client Portal`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #17192B;">
            <h2 style="margin-bottom: 8px;">Client Portal Invitation</h2>
            <p style="color: #475467; font-size: 14px;">
              Hi ${contact.fullName}, you have been invited to collaborate with <strong>${client.name}</strong> on Kaventra.
            </p>
            <p style="margin: 24px 0;">
              <a href="${inviteLink}" style="background: #7042F5; color: #ffffff; padding: 12px 20px; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 14px;">
                Accept Invitation & Enter Portal
              </a>
            </p>
            <p style="color: #667085; font-size: 12px;">Invitation ID: ${contact.id}</p>
          </div>
        `,
      });

      return { ...contact, clientId: client.id, clientName: client.name };
    });
  }

  async getWorkspaceClients(workspaceId: string) {
    const clients = await this.prisma.client.findMany({
      where: { workspaceId },
      include: {
        contacts: {
          orderBy: { invitedAt: 'desc' },
        },
        clientProjects: {
          include: {
            project: {
              select: {
                id: true,
                name: true,
                status: true,
              },
            },
            visibility: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const projectIds = Array.from(
      new Set(clients.flatMap((c) => c.clientProjects.map((cp) => cp.project?.id).filter(Boolean) as string[]))
    );
    const deliverables = projectIds.length
      ? await this.prisma.deliverable.findMany({
          where: { projectId: { in: projectIds } },
          orderBy: { createdAt: 'desc' },
          include: {
            versions: { orderBy: { versionNumber: 'desc' }, take: 3 },
          },
        })
      : [];

    const delivsByProject = new Map<string, typeof deliverables>();
    for (const d of deliverables) {
      const list = delivsByProject.get(d.projectId) || [];
      list.push(d);
      delivsByProject.set(d.projectId, list);
    }

    return clients.map((c) => ({
      ...c,
      clientProjects: c.clientProjects.map((cp) => ({
        ...cp,
        project: cp.project
          ? {
              ...cp.project,
              deliverables: delivsByProject.get(cp.project.id) || [],
            }
          : cp.project,
      })),
    }));
  }

  async updateClientProjectVisibility(
    clientProjectId: string,
    visibility: {
      preset?: 'STANDARD_PORTAL' | 'DESIGN_REVIEW_ONLY' | 'MILESTONES_ONLY' | 'INTERNAL_HIDDEN';
      isMilestonesVisible?: boolean;
      isTasksVisible?: boolean;
      isDeliverablesVisible?: boolean;
    },
  ) {
    const existing = await this.prisma.clientProject.findUnique({
      where: { id: clientProjectId },
    });
    if (!existing) throw new NotFoundException('Client project link not found');

    const presetMap = {
      STANDARD_PORTAL: {
        isMilestonesVisible: true,
        isTasksVisible: true,
        isDeliverablesVisible: true,
      },
      DESIGN_REVIEW_ONLY: {
        isMilestonesVisible: false,
        isTasksVisible: false,
        isDeliverablesVisible: true,
      },
      MILESTONES_ONLY: {
        isMilestonesVisible: true,
        isTasksVisible: false,
        isDeliverablesVisible: false,
      },
      INTERNAL_HIDDEN: {
        isMilestonesVisible: false,
        isTasksVisible: false,
        isDeliverablesVisible: false,
      },
    } as const;

    const resolved = visibility.preset ? presetMap[visibility.preset] : visibility;

    return this.prisma.clientProjectVisibility.upsert({
      where: { clientProjectId },
      create: {
        clientProjectId,
        isMilestonesVisible: resolved.isMilestonesVisible ?? true,
        isTasksVisible: resolved.isTasksVisible ?? true,
        isDeliverablesVisible: resolved.isDeliverablesVisible ?? true,
      },
      update: {
        ...(resolved.isMilestonesVisible !== undefined
          ? { isMilestonesVisible: resolved.isMilestonesVisible }
          : {}),
        ...(resolved.isTasksVisible !== undefined
          ? { isTasksVisible: resolved.isTasksVisible }
          : {}),
        ...(resolved.isDeliverablesVisible !== undefined
          ? { isDeliverablesVisible: resolved.isDeliverablesVisible }
          : {}),
      },
    });
  }

  async updateClientContactStatus(
    workspaceId: string,
    contactId: string,
    actorUserId: string,
    status: 'ACCEPTED' | 'SUSPENDED' | 'REVOKED',
  ) {
    const contact = await this.prisma.clientContact.findUnique({
      where: { id: contactId },
      include: { client: true },
    });
    if (!contact || contact.client.workspaceId !== workspaceId) {
      throw new NotFoundException('Client contact not found in this workspace');
    }

    const updated = await this.prisma.clientContact.update({
      where: { id: contactId },
      data: { invitationStatus: status },
    });

    await this.prisma.auditRecord.create({
      data: {
        eventCategory: 'CLIENT_ACCESS',
        actionKey: `client_contact.status_${status.toLowerCase()}`,
        outcome: 'SUCCESS',
        actorType: 'USER',
        actorUserId,
        workspaceId,
        targetType: 'ClientContact',
        targetId: contactId,
        metadata: { email: contact.email, status },
      },
    });

    return updated;
  }

  async updateClientProjectAccess(
    workspaceId: string,
    clientProjectId: string,
    actorUserId: string,
    accessStatus: 'ACTIVE' | 'REVOKED',
  ) {
    const link = await this.prisma.clientProject.findUnique({
      where: { id: clientProjectId },
      include: { client: true },
    });
    if (!link || link.client.workspaceId !== workspaceId) {
      throw new NotFoundException('Client project link not found in this workspace');
    }

    const updated = await this.prisma.clientProject.update({
      where: { id: clientProjectId },
      data: { accessStatus },
    });

    await this.prisma.auditRecord.create({
      data: {
        eventCategory: 'CLIENT_ACCESS',
        actionKey: `client_project.access_${accessStatus.toLowerCase()}`,
        outcome: 'SUCCESS',
        actorType: 'USER',
        actorUserId,
        workspaceId,
        targetType: 'ClientProject',
        targetId: clientProjectId,
        metadata: { projectId: link.projectId, accessStatus },
      },
    });

    return updated;
  }

  /**
   * Flow 7: Client Portal project resolver - ensures strict boundary isolation
   */
  async getClientPortalProjects(clientContactId: string) {
    const contact = await this.prisma.clientContact.findUnique({
      where: { id: clientContactId },
      include: {
        client: {
          include: {
            clientProjects: {
              where: { accessStatus: 'ACTIVE' },
              include: {
                project: {
                  select: {
                    id: true,
                    name: true,
                    status: true,
                    createdAt: true,
                    description: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!contact) {
      throw new NotFoundException('Client contact context not found');
    }

    return {
      client: {
        id: contact.client.id,
        name: contact.client.name,
      },
      contact: {
        id: contact.id,
        email: contact.email,
        fullName: contact.fullName,
        role: contact.portalRole,
      },
      sharedProjects: contact.client.clientProjects.map((cp) => cp.project),
    };
  }

  /**
   * Flow 8: Submit deliverable version for client review
   */
  async submitDeliverableVersion(workspaceId: string, actorUserId: string, dto: SubmitDeliverableVersionDto) {
    return this.prisma.withTenantContext(workspaceId, async (tx) => {
      const deliverable = await tx.deliverable.findFirst({
        where: { id: dto.deliverableId, workspaceId },
      });
      if (!deliverable) {
        throw new NotFoundException('Deliverable not found');
      }

      // Create new deliverable version
      const version = await tx.deliverableVersion.create({
        data: {
          deliverableId: deliverable.id,
          versionNumber: dto.versionNumber,
          fileKey: dto.fileKey,
          checksumSha256: dto.checksumSha256,
          title: dto.title,
          notes: dto.notes,
          status: 'PENDING_REVIEW',
          submittedAt: new Date(),
          submittedByUserId: actorUserId,
        },
      });

      // Initiate active review cycle
      const reviewCycle = await tx.reviewCycle.create({
        data: {
          deliverableVersionId: version.id,
          cycleNumber: dto.versionNumber,
          status: 'IN_REVIEW',
          openedAt: new Date(),
        },
      });

      // Transactional outbox event to alert client reviewers
      await this.outbox.recordOutboxEvent(
        tx,
        'deliverable.version.submitted_for_review',
        'DeliverableVersion',
        version.id,
        workspaceId,
        {
          deliverableId: deliverable.id,
          versionId: version.id,
          reviewCycleId: reviewCycle.id,
          versionNumber: version.versionNumber,
        },
        { actorUserId },
      );

      return { version, reviewCycle };
    });
  }

  /**
   * Flow 8: Client records review decision (Approve / Request Revision / Reject)
   */
  async recordReviewDecision(clientContactId: string, dto: ReviewDecisionDto) {
    const contact = await this.prisma.clientContact.findUnique({
      where: { id: clientContactId },
    });
    if (!contact || contact.portalRole === 'VIEWER') {
      throw new ForbiddenException('You do not have reviewer permissions in the client portal');
    }

    return this.prisma.$transaction(async (tx) => {
      const cycle = await tx.reviewCycle.findUnique({
        where: { id: dto.reviewCycleId },
        include: { deliverableVersion: true },
      });
      if (!cycle || cycle.status !== 'IN_REVIEW') {
        throw new BadRequestException('Review cycle is not open for decision');
      }

      // Record formal decision
      const decisionRecord = await tx.reviewDecision.create({
        data: {
          reviewCycleId: cycle.id,
          clientContactId: contact.id,
          decision: dto.decision,
          comment: dto.feedbackComment,
          decidedAt: new Date(),
        },
      });

      // Update cycle & version status based on decision
      const nextStatus =
        dto.decision === 'APPROVED'
          ? 'APPROVED'
          : dto.decision === 'REVISION_REQUESTED'
          ? 'REVISION_REQUESTED'
          : 'REJECTED';

      await tx.reviewCycle.update({
        where: { id: cycle.id },
        data: { status: nextStatus, closedAt: new Date() },
      });

      await tx.deliverableVersion.update({
        where: { id: cycle.deliverableVersionId },
        data: { status: nextStatus },
      });

      // Outbox notification to internal workspace team
      await this.outbox.recordOutboxEvent(
        tx,
        `deliverable.review.${dto.decision.toLowerCase()}`,
        'ReviewDecision',
        decisionRecord.id,
        null,
        {
          deliverableVersionId: cycle.deliverableVersionId,
          decision: dto.decision,
          clientContactId: contact.id,
          cycleId: cycle.id,
        },
        { clientContactId: contact.id },
      );

      return decisionRecord;
    });
  }

  /**
   * Provider creates deliverable container under project
   */
  async createDeliverable(workspaceId: string, projectId: string, title: string, description?: string) {
    return this.prisma.withTenantContext(workspaceId, async (tx) => {
      const project = await tx.project.findFirst({
        where: { id: projectId, workspaceId },
      });
      if (!project) throw new NotFoundException('Project not found in workspace');

      return tx.deliverable.create({
        data: {
          workspaceId,
          projectId,
          title,
          description,
        },
      });
    });
  }

  private async assertProjectAccessForUser(userId: string, projectId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { emails: true },
    });
    if (!user) throw new NotFoundException('User not found');

    const normalizedEmails = user.emails.map((e) => e.normalizedEmail.toLowerCase());
    if (normalizedEmails.length > 0) {
      const contact = await this.prisma.clientContact.findFirst({
        where: {
          email: { in: normalizedEmails },
          client: {
            clientProjects: {
              some: { projectId, accessStatus: 'ACTIVE' },
            },
          },
        },
      });
      if (contact) return contact;
    }

    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      select: { workspaceId: true },
    });
    if (project) {
      const wsMember = await this.prisma.workspaceMembership.findFirst({
        where: { workspaceId: project.workspaceId, userId, membershipStatus: 'ACTIVE' },
      });
      if (wsMember) return null;
    }

    throw new ForbiddenException('You do not have access to this project in the Client Portal');
  }

  /**
   * Retrieves deliverable with complete version history and review decisions
   */
  async getDeliverableDetails(deliverableId: string, userId?: string) {
    const deliverable = await this.prisma.deliverable.findUnique({
      where: { id: deliverableId },
      include: {
        versions: {
          orderBy: { versionNumber: 'desc' },
          include: {
            reviewCycles: {
              include: {
                decisions: {
                  include: { clientContact: true },
                },
              },
            },
          },
        },
      },
    });

    if (!deliverable) throw new NotFoundException('Deliverable not found');
    if (userId) {
      await this.assertProjectAccessForUser(userId, deliverable.projectId);
    }
    return deliverable;
  }

  async getDeliverableDownload(deliverableId: string, userId: string) {
    const deliverable = await this.getDeliverableDetails(deliverableId, userId);
    const latestVersion = deliverable.versions[0];
    const summaryLines = [
      `KAVENTRA CLIENT DELIVERABLE`,
      `===========================`,
      `Title       : ${deliverable.title}`,
      `Status      : ${latestVersion?.reviewCycles?.[0]?.status || 'PUBLISHED'}`,
      `Version     : v${latestVersion?.versionNumber || 1}`,
      `Description : ${deliverable.description || 'N/A'}`,
      `Release Note: ${latestVersion?.notes || 'Published to Client Portal'}`,
      `Exported At : ${new Date().toISOString()}`,
    ].join('\n');

    return {
      fileName: `${deliverable.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-v${latestVersion?.versionNumber || 1}.txt`,
      content: summaryLines,
    };
  }

  private assertInviteValid(contact: { invitationStatus: string; invitedAt: Date }) {
    if (contact.invitationStatus === 'REVOKED' || contact.invitationStatus === 'EXPIRED') {
      throw new ForbiddenException('This invitation has been revoked or expired.');
    }
    if (contact.invitationStatus !== 'ACCEPTED' && contact.invitedAt) {
      const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
      if (Date.now() - new Date(contact.invitedAt).getTime() > sevenDaysMs) {
        throw new ForbiddenException('This invitation link has expired. Please request a new invitation.');
      }
    }
  }

  /**
   * Flow 6: Validate an invitation for a client contact
   */
  async validateInvite(contactIdOrEmail: string) {
    const trimmed = (contactIdOrEmail || '').trim();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmed);
    const contact = trimmed.includes('@')
      ? await this.prisma.clientContact.findFirst({
          where: { email: trimmed.toLowerCase() },
          include: { client: true },
          orderBy: { invitedAt: 'desc' },
        })
      : isUuid
        ? await this.prisma.clientContact.findUnique({
            where: { id: trimmed },
            include: { client: true },
          })
        : null;

    if (!contact) {
      throw new NotFoundException('Invitation not found for that email or invitation ID');
    }
    this.assertInviteValid(contact);

    const existingUserEmail = await this.prisma.userEmail.findFirst({
      where: { normalizedEmail: contact.email.toLowerCase() },
      select: { userId: true },
    });

    return {
      contactId: contact.id,
      fullName: contact.fullName,
      email: contact.email,
      portalRole: contact.portalRole,
      invitationStatus: contact.invitationStatus,
      invitedAt: contact.invitedAt,
      clientId: contact.clientId,
      clientName: contact.client.name,
      workspaceId: contact.client.workspaceId,
      hasAccount: Boolean(existingUserEmail),
    };
  }

  /**
   * Flow 6: Accept an invitation and activate client portal access
   */
  async acceptInvite(contactId: string) {
    const contact = await this.prisma.clientContact.findUnique({
      where: { id: contactId },
      include: { client: true },
    });
    if (!contact) {
      throw new NotFoundException('Invitation not found or invalid');
    }
    this.assertInviteValid(contact);

    const updated = await this.prisma.clientContact.update({
      where: { id: contactId },
      data: {
        invitationStatus: 'ACCEPTED',
      },
    });

    await this.outbox.recordOutboxEvent(
      this.prisma,
      'client.contact.accepted',
      'ClientContact',
      contact.id,
      contact.client.workspaceId,
      {
        contactId: contact.id,
        clientId: contact.clientId,
        email: contact.email,
        workspaceId: contact.client.workspaceId,
      },
      { clientContactId: contact.id },
    );

    return {
      success: true,
      contactId: updated.id,
      invitationStatus: updated.invitationStatus,
      clientName: contact.client.name,
      email: updated.email,
      fullName: updated.fullName,
    };
  }

  /**
   * Resolve authenticated user's client portal bootstrap payload across all org memberships.
   */
  async getAuthenticatedPortalBootstrap(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { emails: true },
    });
    if (!user) {
      throw new NotFoundException('Authenticated user not found');
    }

    const normalizedEmails = user.emails.map((e) => e.normalizedEmail.toLowerCase());

    const contacts = normalizedEmails.length
      ? await this.prisma.clientContact.findMany({
          where: {
            email: { in: normalizedEmails },
            invitationStatus: { notIn: ['REVOKED', 'SUSPENDED'] },
            client: { status: 'ACTIVE' },
          },
          include: {
            client: {
              include: {
                clientProjects: {
                  where: { accessStatus: 'ACTIVE' },
                  include: {
                    visibility: true,
                    project: {
                      select: {
                        id: true,
                        workspaceId: true,
                        name: true,
                        description: true,
                        status: true,
                        startDate: true,
                        targetDate: true,
                        createdAt: true,
                        updatedAt: true,
                      },
                    },
                  },
                },
              },
            },
          },
        })
      : [];

    const workspaceIds = Array.from(new Set(contacts.map((c) => c.client.workspaceId)));
    const workspaces = workspaceIds.length
      ? await this.prisma.workspace.findMany({
          where: { id: { in: workspaceIds } },
          include: { organization: true },
        })
      : [];

    const workspaceMap = new Map(workspaces.map((w) => [w.id, w]));

    const organizationsMap = new Map<string, any>();
    const projects: any[] = [];
    const milestoneProjectIds = new Set<string>();
    const deliverableProjectIds = new Set<string>();
    const discussionProjectIds = new Set<string>();
    const projectOrgSlugMap = new Map<string, string>();

    for (const contact of contacts) {
      const ws = workspaceMap.get(contact.client.workspaceId);
      const org = ws?.organization;
      const orgSlug = org?.slug || ws?.slug || contact.client.id;
      const orgName = org?.name || ws?.name || contact.client.name;
      const orgId = org?.id || ws?.id || contact.client.id;

      if (!organizationsMap.has(orgSlug)) {
        const initials = orgName
          .split(/\s+/)
          .map((p) => p[0])
          .join('')
          .slice(0, 2)
          .toUpperCase();

        organizationsMap.set(orgSlug, {
          organizationId: orgId,
          organizationSlug: orgSlug,
          organizationName: orgName,
          shortDescription: org?.description || 'Client Delivery Portal',
          clientAccountName: contact.client.name,
          contactId: contact.id,
          portalRole: contact.portalRole,
          activeProjectsCount: 0,
          lastUpdatedLabel: 'Live workspace sync',
          branding: {
            organizationId: orgId,
            organizationName: orgName,
            organizationSlug: orgSlug,
            shortDescription: org?.description || 'Client Delivery Portal',
            accentColor: '#7042F5',
            logoInitials: initials || 'KV',
            supportEmail: `portal@${orgSlug}.kaventra.com`,
          },
        });
      }

      const orgEntry = organizationsMap.get(orgSlug);

      for (const cp of contact.client.clientProjects) {
        const proj = cp.project;
        orgEntry.activeProjectsCount += 1;
        projectOrgSlugMap.set(proj.id, orgSlug);
        discussionProjectIds.add(proj.id);

        if (!cp.visibility || cp.visibility.isMilestonesVisible) {
          milestoneProjectIds.add(proj.id);
        }
        if (!cp.visibility || cp.visibility.isDeliverablesVisible) {
          deliverableProjectIds.add(proj.id);
        }

        projects.push({
          id: proj.id,
          organizationSlug: orgSlug,
          name: proj.name,
          description: proj.description || '',
          status:
            proj.status === 'COMPLETED'
              ? 'Completed'
              : proj.status === 'IN_REVIEW'
                ? 'In Review'
                : 'In Progress',
          progress: proj.status === 'COMPLETED' ? 100 : 50,
          startDate: proj.startDate ? proj.startDate.toISOString().slice(0, 10) : 'Not set',
          dueDate: proj.targetDate ? proj.targetDate.toISOString().slice(0, 10) : 'Not set',
          nextMilestone: 'Active Milestone',
          nextMilestoneDue: proj.targetDate ? proj.targetDate.toISOString().slice(0, 10) : 'TBD',
          lastUpdated: proj.updatedAt.toISOString(),
          projectContact: orgName,
        });
      }
    }

    const projectMap = new Map(projects.map((p) => [p.id, p]));

    const milestoneTasks = milestoneProjectIds.size
      ? await this.prisma.task.findMany({
          where: {
            projectId: { in: Array.from(milestoneProjectIds) },
            taskType: 'MILESTONE',
            deletedAt: null,
          },
          orderBy: { dueDate: 'asc' },
        })
      : [];

    const milestones = milestoneTasks.map((t) => ({
      id: t.id,
      organizationSlug: projectOrgSlugMap.get(t.projectId) || '',
      projectId: t.projectId,
      projectName: projectMap.get(t.projectId)?.name || 'Project',
      title: t.title,
      dueDate: t.dueDate ? t.dueDate.toISOString().slice(0, 10) : 'TBD',
      status: t.completedAt
        ? 'Completed'
        : t.dueDate && t.dueDate < new Date()
          ? 'Delayed'
          : 'Upcoming',
      description: t.description || '',
    }));

    const rawDeliverables = deliverableProjectIds.size
      ? await this.prisma.deliverable.findMany({
          where: { projectId: { in: Array.from(deliverableProjectIds) } },
          include: {
            versions: {
              orderBy: { versionNumber: 'desc' },
              take: 1,
              include: {
                reviewCycles: {
                  orderBy: { cycleNumber: 'desc' },
                  take: 1,
                },
              },
            },
          },
          orderBy: { updatedAt: 'desc' },
        })
      : [];

    const deliverables = rawDeliverables.map((d) => {
      const latest = d.versions[0];
      const cycle = latest?.reviewCycles[0];
      const rawStatus = latest?.status || 'PENDING_REVIEW';
      const mappedStatus =
        rawStatus === 'APPROVED'
          ? 'Approved'
          : rawStatus === 'REVISION_REQUESTED' || rawStatus === 'REJECTED'
            ? 'Changes Requested'
            : 'Awaiting Review';

      return {
        id: d.id,
        organizationSlug: projectOrgSlugMap.get(d.projectId) || '',
        projectId: d.projectId,
        projectName: projectMap.get(d.projectId)?.name || 'Project',
        title: d.title,
        fileType: latest?.fileKey?.split('.').pop()?.toUpperCase() || 'FILE',
        fileSize: 'Vault',
        version: latest ? `v${latest.versionNumber}.0` : 'v1.0',
        submittedAt: latest ? latest.submittedAt.toISOString().slice(0, 10) : d.createdAt.toISOString().slice(0, 10),
        status: mappedStatus,
        notes: latest?.notes || d.description || '',
        reviewCycleId: cycle?.id,
      };
    });

    const rawChannels = discussionProjectIds.size
      ? await this.prisma.channel.findMany({
          where: {
            projectId: { in: Array.from(discussionProjectIds) },
            isPrivate: false,
          },
          include: {
            messages: {
              where: { deletedAt: null },
              orderBy: { createdAt: 'asc' },
              take: 30,
            },
          },
        })
      : [];

    const discussions = rawChannels.map((ch) => ({
      id: ch.id,
      organizationSlug: ch.projectId ? projectOrgSlugMap.get(ch.projectId) || '' : '',
      projectId: ch.projectId || '',
      projectName: ch.projectId ? projectMap.get(ch.projectId)?.name || ch.name : ch.name,
      unreadCount: 0,
      participants: ['Delivery Team', user.displayName],
      messages: ch.messages.map((m) => ({
        id: m.id,
        sender: m.senderUserId === user.id ? user.displayName : 'Delivery Team',
        role: m.senderUserId === user.id ? 'Client Reviewer' : 'Team',
        time: m.createdAt.toISOString(),
        text: m.content,
        isClient: m.senderUserId === user.id,
      })),
    }));

    const activities = [
      ...deliverables.map((d) => ({
        id: `act-del-${d.id}`,
        organizationSlug: d.organizationSlug,
        projectId: d.projectId,
        projectName: d.projectName,
        category: 'Deliverable',
        title: `Deliverable "${d.title}" (${d.version})`,
        description: `Status: ${d.status}`,
        occurredAt: d.submittedAt,
      })),
      ...milestones.map((m) => ({
        id: `act-ms-${m.id}`,
        organizationSlug: m.organizationSlug,
        projectId: m.projectId,
        projectName: m.projectName,
        category: 'Milestone',
        title: `Milestone "${m.title}"`,
        description: `Status: ${m.status}`,
        occurredAt: m.dueDate,
      })),
    ];

    return {
      user: {
        id: user.id,
        fullName: user.displayName,
        email: normalizedEmails[0] || '',
        role: contacts[0]?.portalRole || 'REVIEWER',
        clientAccount: contacts[0]?.client.name || user.displayName,
      },
      organizations: Array.from(organizationsMap.values()),
      projects,
      milestones,
      deliverables,
      discussions,
      activities,
      notifications: [],
    };
  }

  /**
   * Post a message into a non-private project discussion channel from the Client Portal.
   */
  async postClientDiscussionMessage(userId: string, channelId: string, content: string) {
    const channel = await this.prisma.channel.findUnique({ where: { id: channelId } });
    if (!channel || channel.isPrivate) {
      throw new ForbiddenException('Channel is not accessible from the Client Portal');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { emails: true },
    });
    if (!user) throw new NotFoundException('User not found');

    const normalizedEmails = user.emails.map((e) => e.normalizedEmail.toLowerCase());
    const [authorizedContact, wsMember] = await Promise.all([
      normalizedEmails.length
        ? this.prisma.clientContact.findFirst({
            where: {
              email: { in: normalizedEmails },
              client: { workspaceId: channel.workspaceId },
            },
          })
        : Promise.resolve(null),
      this.prisma.workspaceMembership.findFirst({
        where: { workspaceId: channel.workspaceId, userId, membershipStatus: 'ACTIVE' },
      }),
    ]);

    if (!authorizedContact && !wsMember) {
      throw new ForbiddenException('You are not authorized to post in this workspace discussion');
    }

    return this.prisma.message.create({
      data: {
        channelId,
        senderUserId: userId,
        content: content.trim(),
      },
    });
  }

  /**
   * Record review decision using the authenticated user's ClientContact record scoped to the deliverable's project.
   */
  async recordAuthenticatedReviewDecision(userId: string, dto: ReviewDecisionDto) {
    const cycle = await this.prisma.reviewCycle.findUnique({
      where: { id: dto.reviewCycleId },
      include: {
        deliverableVersion: {
          include: { deliverable: { select: { projectId: true } } },
        },
      },
    });
    if (!cycle) {
      throw new NotFoundException('Review cycle not found');
    }

    const projectId = cycle.deliverableVersion.deliverable.projectId;
    const contact = await this.assertProjectAccessForUser(userId, projectId);
    if (!contact) {
      throw new ForbiddenException('No active client portal contact found for this project');
    }

    return this.recordReviewDecision(contact.id, dto);
  }
}
