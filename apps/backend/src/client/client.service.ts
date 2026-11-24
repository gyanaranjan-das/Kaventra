import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { OutboxDispatcherService } from '../audit/outbox-dispatcher.service';

export interface CreateClientContactDto {
  clientId: string;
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
      // 1. Verify client exists in this workspace
      const client = await tx.client.findFirst({
        where: { id: dto.clientId, workspaceId },
      });
      if (!client) {
        throw new NotFoundException(`Client organization ${dto.clientId} not found in workspace`);
      }

      // 2. Check if contact email already exists for this client
      const existing = await tx.clientContact.findFirst({
        where: { clientId: dto.clientId, email: dto.email.toLowerCase().trim() },
      });
      if (existing) {
        throw new BadRequestException(`Client contact with email ${dto.email} already exists for this client`);
      }

      // 3. Create client contact record
      const contact = await tx.clientContact.create({
        data: {
          clientId: dto.clientId,
          email: dto.email.toLowerCase().trim(),
          fullName: dto.fullName,
          portalRole: dto.role,
          invitationStatus: 'INVITED',
          invitedAt: new Date(),
          invitedByUserId: actorUserId,
        },
      });

      // 4. Outbox event for invitation email delivery
      await this.outbox.recordOutboxEvent(
        tx,
        'client.contact.invited',
        'ClientContact',
        contact.id,
        workspaceId,
        {
          clientId: dto.clientId,
          contactId: contact.id,
          email: contact.email,
          role: contact.portalRole,
          workspaceId,
        },
        { actorUserId },
      );

      return contact;
    });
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

  /**
   * Retrieves deliverable with complete version history and review decisions
   */
  async getDeliverableDetails(deliverableId: string) {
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
    return deliverable;
  }

  /**
   * Flow 6: Validate an invitation for a client contact
   */
  async validateInvite(contactId: string) {
    const contact = await this.prisma.clientContact.findUnique({
      where: { id: contactId },
      include: {
        client: true,
      },
    });
    if (!contact) {
      throw new NotFoundException('Invitation not found or invalid');
    }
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
}
