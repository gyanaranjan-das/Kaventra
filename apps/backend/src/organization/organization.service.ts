import { Injectable, NotFoundException, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class OrganizationService {
  private readonly logger = new Logger(OrganizationService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Creates a new multi-user Organization along with its primary Organization Workspace.
   */
  async createOrganization(userId: string, name: string, slug: string, description?: string) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Create Organization
      const org = await tx.organization.create({
        data: {
          name,
          slug: slug.toLowerCase().trim(),
          description,
          createdByUserId: userId,
          organizationStatus: 'ACTIVE',
        },
      });

      // 2. Add creator as Owner/Admin Member
      await tx.organizationMembership.create({
        data: {
          organizationId: org.id,
          userId,
          membershipStatus: 'ACTIVE',
        },
      });

      // 3. Create default primary Workspace for the organization
      const workspace = await tx.workspace.create({
        data: {
          organizationId: org.id,
          name: `${name} General`,
          workspaceType: 'ORGANIZATION',
          createdByUserId: userId,
          workspaceStatus: 'ACTIVE',
        },
      });

      // 4. Add workspace membership
      await tx.workspaceMembership.create({
        data: {
          workspaceId: workspace.id,
          userId,
          membershipStatus: 'ACTIVE',
        },
      });

      this.logger.log(`Created Organization ${org.id} and initial Workspace ${workspace.id} for user ${userId}`);

      return {
        organization: org,
        defaultWorkspace: workspace,
      };
    });
  }

  /**
   * Retrieves all workspaces accessible to the user (Personal + Organizations).
   */
  async getUserWorkspaces(userId: string) {
    return this.prisma.workspace.findMany({
      where: {
        OR: [
          { ownerUserId: userId, workspaceType: 'PERSONAL', workspaceStatus: 'ACTIVE' },
          {
            memberships: {
              some: {
                userId,
                membershipStatus: 'ACTIVE',
              },
            },
            workspaceStatus: 'ACTIVE',
          },
        ],
      },
      include: {
        organization: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  /**
   * Invites an external user to join an organization.
   */
  async inviteMember(inviterUserId: string, organizationId: string, email: string) {
    // Verify inviter is an active member
    const membership = await this.prisma.organizationMembership.findUnique({
      where: {
        organizationId_userId: {
          organizationId,
          userId: inviterUserId,
        },
      },
    });

    if (!membership || membership.membershipStatus !== 'ACTIVE') {
      throw new ForbiddenException('You do not have permission to invite members to this organization.');
    }

    // Return invitation dispatch intent (Outbox event triggers email)
    return {
      organizationId,
      invitedEmail: email.toLowerCase().trim(),
      status: 'INVITATION_QUEUED',
    };
  }

  async getOrganization(organizationId: string) {
    const org = await this.prisma.organization.findUnique({
      where: { id: organizationId },
      include: {
        workspaces: true,
        memberships: {
          select: {
            id: true,
            userId: true,
            membershipStatus: true,
            joinedAt: true,
          },
        },
      },
    });
    if (!org) {
      throw new NotFoundException(`Organization ${organizationId} not found.`);
    }
    return { data: org };
  }

  async listUserOrganizations(userId: string) {
    const orgs = await this.prisma.organization.findMany({
      where: {
        memberships: {
          some: {
            userId,
            membershipStatus: 'ACTIVE',
          },
        },
      },
      include: {
        workspaces: true,
      },
    });
    return { data: orgs };
  }

  async updateOrganization(
    organizationId: string,
    data: { name?: string; description?: string; organizationStatus?: string },
  ) {
    const existing = await this.prisma.organization.findUnique({ where: { id: organizationId } });
    if (!existing) throw new NotFoundException(`Organization ${organizationId} not found.`);

    const updated = await this.prisma.organization.update({
      where: { id: organizationId },
      data: {
        ...(data.name !== undefined && data.name.trim() ? { name: data.name.trim() } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.organizationStatus !== undefined ? { organizationStatus: data.organizationStatus } : {}),
      },
    });
    return { data: updated };
  }

  async updateWorkspace(
    organizationId: string,
    workspaceId: string,
    data: { name?: string; workspaceStatus?: string },
  ) {
    const existing = await this.prisma.workspace.findFirst({
      where: { id: workspaceId, organizationId },
    });
    if (!existing) throw new NotFoundException(`Workspace ${workspaceId} not found.`);

    const updated = await this.prisma.workspace.update({
      where: { id: workspaceId },
      data: {
        ...(data.name !== undefined && data.name.trim() ? { name: data.name.trim() } : {}),
        ...(data.workspaceStatus !== undefined ? { workspaceStatus: data.workspaceStatus } : {}),
      },
    });
    return { data: updated };
  }

  async exportOrganizationData(organizationId: string) {
    const org = await this.prisma.organization.findUnique({
      where: { id: organizationId },
      include: {
        workspaces: true,
        memberships: true,
      },
    });
    if (!org) throw new NotFoundException(`Organization ${organizationId} not found.`);

    const projects = await this.prisma.project.findMany({
      where: { organizationId },
    });

    return {
      exportedAt: new Date().toISOString(),
      organization: org,
      projects,
    };
  }
}
