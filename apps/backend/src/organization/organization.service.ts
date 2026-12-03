import { Injectable, NotFoundException, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

export interface PendingInvitationRecord {
  id: string;
  organizationId: string;
  email: string;
  role: string;
  invitedBy: string;
  sentAt: string;
  expiresIn: string;
}

@Injectable()
export class OrganizationService {
  private readonly logger = new Logger(OrganizationService.name);
  private readonly pendingInvitations = new Map<string, PendingInvitationRecord[]>();

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Creates a new multi-user Organization along with its primary Organization Workspace.
   */
  async createOrganization(
    userId: string,
    name: string,
    slug?: string,
    description?: string,
    workspaceName?: string,
  ) {
    const baseSlug = (slug || name)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'org';
    const existingSlug = await this.prisma.organization.findUnique({ where: { slug: baseSlug } });
    const finalSlug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    return this.prisma.$transaction(async (tx) => {
      // 1. Create Organization
      const org = await tx.organization.create({
        data: {
          name: name.trim(),
          slug: finalSlug,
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
          name: (workspaceName || `${name.trim()} Workspace`).trim(),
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
  async inviteMember(inviterUserId: string, organizationId: string, email: string, role = 'WORKSPACE_MEMBER') {
    await this.assertOrganizationActive(organizationId);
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

    const inviter = await this.prisma.user.findUnique({
      where: { id: inviterUserId },
      select: { displayName: true },
    });

    const record: PendingInvitationRecord = {
      id: `inv-${Date.now()}`,
      organizationId,
      email: email.toLowerCase().trim(),
      role,
      invitedBy: inviter?.displayName || 'Workspace Admin',
      sentAt: new Date().toLocaleDateString(),
      expiresIn: '7 days',
    };
    const current = this.pendingInvitations.get(organizationId) || [];
    this.pendingInvitations.set(organizationId, [record, ...current]);

    return {
      ...record,
      invitedEmail: record.email,
      status: 'INVITATION_QUEUED',
    };
  }

  async listInvitations(organizationId: string) {
    return this.pendingInvitations.get(organizationId) || [];
  }

  async revokeInvitation(organizationId: string, invitationId: string) {
    const current = this.pendingInvitations.get(organizationId) || [];
    this.pendingInvitations.set(
      organizationId,
      current.filter((i) => i.id !== invitationId),
    );
    return { revoked: true, invitationId };
  }

  async listOrganizationMembers(organizationId: string) {
    const memberships = await this.prisma.organizationMembership.findMany({
      where: {
        organizationId,
        membershipStatus: { in: ['ACTIVE', 'SUSPENDED'] },
      },
      orderBy: { joinedAt: 'asc' },
    });

    const userIds = memberships.map((m) => m.userId);
    const [users, assignments, projectCount] = await Promise.all([
      userIds.length
        ? this.prisma.user.findMany({
            where: { id: { in: userIds } },
            include: { emails: { orderBy: { isPrimary: 'desc' }, take: 1 } },
          })
        : Promise.resolve([]),
      userIds.length
        ? this.prisma.roleAssignment.findMany({
            where: { actorId: { in: userIds }, scopeId: organizationId },
            include: { role: true },
          })
        : Promise.resolve([]),
      this.prisma.project.count({ where: { organizationId } }),
    ]);

    const userMap = new Map(users.map((u) => [u.id, u]));
    const roleMap = new Map(assignments.map((a) => [a.actorId, a.role.code]));

    return memberships.map((m, idx) => {
      const user = userMap.get(m.userId);
      const roleCode = roleMap.get(m.userId) || (idx === 0 ? 'ORGANIZATION_OWNER' : 'WORKSPACE_MEMBER');
      return {
        id: m.id,
        userId: m.userId,
        name: user?.displayName || 'Workspace Member',
        email: user?.emails?.[0]?.email || '',
        role: roleCode,
        status: m.membershipStatus === 'SUSPENDED' ? 'Suspended' : 'Active',
        joined: new Date(m.joinedAt).toISOString().split('T')[0],
        department: roleCode.replace(/_/g, ' '),
        projectsCount: projectCount,
      };
    });
  }

  async updateMember(
    organizationId: string,
    membershipId: string,
    data: { status?: 'Active' | 'Suspended'; role?: string },
  ) {
    const membership = await this.prisma.organizationMembership.findFirst({
      where: { id: membershipId, organizationId },
    });
    if (!membership) throw new NotFoundException('Membership not found.');

    if (data.status) {
      await this.prisma.organizationMembership.update({
        where: { id: membershipId },
        data: { membershipStatus: data.status === 'Suspended' ? 'SUSPENDED' : 'ACTIVE' },
      });
    }

    if (data.role) {
      const role = await this.prisma.role.findUnique({ where: { code: data.role } });
      if (role) {
        await this.prisma.roleAssignment.deleteMany({
          where: { actorId: membership.userId, scopeId: organizationId },
        });
        await this.prisma.roleAssignment.create({
          data: {
            actorId: membership.userId,
            roleId: role.id,
            scopeType: 'ORGANIZATION',
            scopeId: organizationId,
            grantedBy: membership.userId,
          },
        });
      }
    }

    const all = await this.listOrganizationMembers(organizationId);
    return all.find((m) => m.id === membershipId);
  }

  async removeMember(organizationId: string, membershipId: string) {
    const membership = await this.prisma.organizationMembership.findFirst({
      where: { id: membershipId, organizationId },
    });
    if (!membership) throw new NotFoundException('Membership not found.');

    await this.prisma.organizationMembership.update({
      where: { id: membershipId },
      data: { membershipStatus: 'REMOVED', removedAt: new Date() },
    });
    return { removed: true, membershipId };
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

  private async assertOrganizationActive(organizationId: string) {
    const org = await this.prisma.organization.findUnique({
      where: { id: organizationId },
      select: { organizationStatus: true },
    });
    if (!org) throw new NotFoundException(`Organization ${organizationId} not found.`);
    if (org.organizationStatus === 'SUSPENDED') {
      throw new ForbiddenException('This organization is currently suspended.');
    }
    return org;
  }

  async updateOrganization(
    organizationId: string,
    data: { name?: string; description?: string; organizationStatus?: string },
  ) {
    const existing = await this.prisma.organization.findUnique({ where: { id: organizationId } });
    if (!existing) throw new NotFoundException(`Organization ${organizationId} not found.`);
    if (existing.organizationStatus === 'SUSPENDED' && data.organizationStatus !== 'ACTIVE') {
      throw new ForbiddenException('This organization is currently suspended.');
    }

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
    await this.assertOrganizationActive(organizationId);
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

  async createWorkspaceInOrganization(organizationId: string, userId: string, name: string) {
    if (!name?.trim()) {
      throw new NotFoundException('Workspace name is required.');
    }
    await this.assertOrganizationActive(organizationId);
    const org = await this.prisma.organization.findUnique({ where: { id: organizationId } });
    if (!org) throw new NotFoundException(`Organization ${organizationId} not found.`);

    return this.prisma.$transaction(async (tx) => {
      const workspace = await tx.workspace.create({
        data: {
          organizationId,
          name: name.trim(),
          workspaceType: 'ORGANIZATION',
          createdByUserId: userId,
          workspaceStatus: 'ACTIVE',
        },
      });
      await tx.workspaceMembership.create({
        data: {
          workspaceId: workspace.id,
          userId,
          membershipStatus: 'ACTIVE',
        },
      });
      return workspace;
    });
  }

  async transferOwnership(organizationId: string, actorUserId: string, newOwnerUserId: string) {
    if (!newOwnerUserId) throw new ForbiddenException('Target owner user ID is required.');
    const org = await this.prisma.organization.findUnique({ where: { id: organizationId } });
    if (!org) throw new NotFoundException(`Organization ${organizationId} not found.`);
    if (org.createdByUserId !== actorUserId) {
      throw new ForbiddenException('Only the current organization owner can transfer ownership.');
    }
    const targetMember = await this.prisma.organizationMembership.findUnique({
      where: { organizationId_userId: { organizationId, userId: newOwnerUserId } },
    });
    if (!targetMember || targetMember.membershipStatus !== 'ACTIVE') {
      throw new ForbiddenException('Target user must be an active member of this organization.');
    }

    const updated = await this.prisma.organization.update({
      where: { id: organizationId },
      data: { createdByUserId: newOwnerUserId },
    });
    return { transferred: true, organization: updated };
  }
}
