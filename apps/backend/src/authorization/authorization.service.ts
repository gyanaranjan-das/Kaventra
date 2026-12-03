import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class AuthorizationService {
  constructor(private readonly prisma: PrismaService) {}

  async listRoles(scopeType?: string) {
    return this.prisma.role.findMany({
      where: scopeType ? { scopeType } : undefined,
      include: {
        permissions: {
          include: { permission: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async assignRole(data: {
    actorId: string;
    roleId: string;
    scopeType: string;
    scopeId: string;
    grantedBy: string;
  }) {
    return this.prisma.roleAssignment.create({
      data: {
        actorId: data.actorId,
        roleId: data.roleId,
        scopeType: data.scopeType,
        scopeId: data.scopeId,
        grantedBy: data.grantedBy,
      },
      include: { role: true },
    });
  }

  async evaluatePermission(params: {
    actorId: string;
    action: string;
    resource: string;
    scopeType: string;
    scopeId: string;
  }): Promise<{ allowed: boolean; reason: string }> {
    // 1. Check direct role assignments
    const assignments = await this.prisma.roleAssignment.findMany({
      where: {
        actorId: params.actorId,
        scopeType: params.scopeType,
        scopeId: params.scopeId,
      },
      include: {
        role: {
          include: {
            permissions: {
              include: { permission: true },
            },
          },
        },
      },
    });

    for (const assignment of assignments) {
      const hasPerm = assignment.role.permissions.some(
        (rp) =>
          (rp.permission.action === '*' || rp.permission.action === params.action) &&
          (rp.permission.resource === '*' || rp.permission.resource === params.resource),
      );
      if (hasPerm) {
        return { allowed: true, reason: `Granted via role ${assignment.role.code}` };
      }
    }

    // 2. Check resource grants
    const grant = await this.prisma.resourceGrant.findFirst({
      where: {
        granteeId: params.actorId,
        resourceType: params.resource,
        resourceId: params.scopeId,
        permission: { in: ['*', params.action] },
        OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      },
    });

    if (grant) {
      return { allowed: true, reason: `Granted via direct resource grant` };
    }

    return { allowed: false, reason: 'Explicit deny: no matching policy or role assignment' };
  }

  async getCapabilities(params: {
    actorId: string;
    scopeType: string;
    scopeId: string;
  }): Promise<{
    actorId: string;
    scopeType: string;
    scopeId: string;
    roles: string[];
    capabilities: Record<string, boolean>;
    timestamp: string;
  }> {
    // 1. Resolve user profile
    const user = await this.prisma.user.findUnique({
      where: { id: params.actorId },
      select: { isPlatformAdmin: true },
    });

    // 2. Fetch scoped role assignments
    const assignments = await this.prisma.roleAssignment.findMany({
      where: {
        actorId: params.actorId,
        OR: [
          { scopeType: params.scopeType, scopeId: params.scopeId },
          { scopeType: 'PLATFORM' },
          { scopeType: 'ORGANIZATION' },
        ],
      },
      include: {
        role: {
          include: {
            permissions: {
              include: { permission: true },
            },
          },
        },
      },
    });

    const roles = assignments.map((a) => a.role.code);
    if (user?.isPlatformAdmin && !roles.includes('PLATFORM_ADMIN')) {
      roles.push('PLATFORM_ADMIN');
    }

    // 2b. Resolve implicit owner / membership roles from workspace or organization ownership
    let isActiveMember = false;
    if (params.scopeType === 'WORKSPACE' && params.scopeId) {
      const workspace = await this.prisma.workspace.findUnique({
        where: { id: params.scopeId },
        select: {
          createdByUserId: true,
          organizationId: true,
          organization: { select: { createdByUserId: true } },
        },
      });
      if (
        workspace &&
        (workspace.createdByUserId === params.actorId ||
          workspace.organization?.createdByUserId === params.actorId)
      ) {
        if (!roles.includes('ORGANIZATION_OWNER')) roles.push('ORGANIZATION_OWNER');
        if (!roles.includes('WORKSPACE_ADMIN')) roles.push('WORKSPACE_ADMIN');
      } else if (workspace) {
        const [wsMember, orgMember] = await Promise.all([
          this.prisma.workspaceMembership.findUnique({
            where: {
              workspaceId_userId: { workspaceId: params.scopeId, userId: params.actorId },
            },
            select: { membershipStatus: true },
          }),
          this.prisma.organizationMembership.findUnique({
            where: {
              organizationId_userId: {
                organizationId: workspace.organizationId,
                userId: params.actorId,
              },
            },
            select: { membershipStatus: true },
          }),
        ]);
        isActiveMember =
          wsMember?.membershipStatus === 'ACTIVE' || orgMember?.membershipStatus === 'ACTIVE';
      }
    } else if (params.scopeType === 'ORGANIZATION' && params.scopeId) {
      const org = await this.prisma.organization.findUnique({
        where: { id: params.scopeId },
        select: { createdByUserId: true },
      });
      if (org?.createdByUserId === params.actorId) {
        if (!roles.includes('ORGANIZATION_OWNER')) roles.push('ORGANIZATION_OWNER');
      } else if (org) {
        const orgMember = await this.prisma.organizationMembership.findUnique({
          where: {
            organizationId_userId: { organizationId: params.scopeId, userId: params.actorId },
          },
          select: { membershipStatus: true },
        });
        isActiveMember = orgMember?.membershipStatus === 'ACTIVE';
      }
    }

    // Default baseline capability set
    const capabilities: Record<string, boolean> = {
      'projects.read': true,
      'projects.create': false,
      'projects.update': false,
      'tasks.create': false,
      'tasks.transition': false,
      'tasks.assign': false,
      'files.upload': false,
      'files.share': false,
      'automations.create': false,
      'automations.publish': false,
      'billing.manage': false,
      'members.invite': false,
      'client.review': false,
      'client.approve': false,
      'support.grant.create': false,
    };

    // If platform admin, org owner/admin, or workspace admin => grant all capabilities in context
    const isElevated =
      user?.isPlatformAdmin ||
      roles.some((r) =>
        ['PLATFORM_ADMIN', 'ORGANIZATION_OWNER', 'ORGANIZATION_ADMIN', 'WORKSPACE_ADMIN'].includes(r),
      );

    if (isElevated) {
      Object.keys(capabilities).forEach((k) => (capabilities[k] = true));
    } else {
      if (isActiveMember && assignments.length === 0) {
        capabilities['projects.create'] = true;
        capabilities['tasks.create'] = true;
        capabilities['tasks.transition'] = true;
        capabilities['tasks.assign'] = true;
        capabilities['files.upload'] = true;
        capabilities['files.share'] = true;
      }
      for (const assignment of assignments) {
        for (const rp of assignment.role.permissions) {
          const key = `${rp.permission.resource}.${rp.permission.action}`;
          if (capabilities.hasOwnProperty(key)) {
            capabilities[key] = true;
          }
          if (rp.permission.resource === '*' && rp.permission.action === '*') {
            Object.keys(capabilities).forEach((k) => (capabilities[k] = true));
          }
        }
      }
    }

    return {
      actorId: params.actorId,
      scopeType: params.scopeType,
      scopeId: params.scopeId,
      roles,
      capabilities,
      timestamp: new Date().toISOString(),
    };
  }

  async createCustomRole(
    actorUserId: string,
    dto: {
      name: string;
      description?: string;
      scopeType: 'ORGANIZATION' | 'WORKSPACE';
      scopeId: string;
      permissions: string[];
    },
  ) {
    const creatorCaps = await this.getCapabilities({
      actorId: actorUserId,
      scopeType: dto.scopeType,
      scopeId: dto.scopeId,
    });

    const isAdmin =
      creatorCaps.roles.some((r) =>
        ['PLATFORM_ADMIN', 'ORGANIZATION_OWNER', 'ORGANIZATION_ADMIN', 'WORKSPACE_ADMIN'].includes(r),
      ) || Boolean(creatorCaps.capabilities['members.invite']);

    if (!isAdmin) {
      throw new ForbiddenException('Only Organization or Workspace Administrators can create custom roles.');
    }

    const requested = Array.isArray(dto.permissions) ? dto.permissions.filter(Boolean) : [];
    for (const permKey of requested) {
      if (!creatorCaps.capabilities[permKey]) {
        throw new ForbiddenException(
          `Privilege escalation blocked: you cannot grant "${permKey}" because you do not hold that permission.`,
        );
      }
    }

    const slug = dto.name
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 32);
    const code = `CUSTOM_${slug || 'ROLE'}_${Date.now().toString().slice(-5)}`;

    return this.prisma.$transaction(async (tx) => {
      const role = await tx.role.create({
        data: {
          code,
          name: dto.name.trim(),
          description: dto.description?.trim() || `${dto.scopeType} custom role`,
          scopeType: dto.scopeType,
          isSystem: false,
        },
      });

      for (const permKey of requested) {
        const dotIdx = permKey.indexOf('.');
        const resource = dotIdx > 0 ? permKey.slice(0, dotIdx) : permKey;
        const action = dotIdx > 0 ? permKey.slice(dotIdx + 1) : 'manage';

        const perm = await tx.permission.upsert({
          where: { action_resource: { action, resource } },
          create: { action, resource, description: `${resource}.${action}` },
          update: {},
        });

        await tx.rolePermission.create({
          data: { roleId: role.id, permissionId: perm.id },
        });
      }

      return tx.role.findUnique({
        where: { id: role.id },
        include: { permissions: { include: { permission: true } } },
      });
    });
  }

  async deleteCustomRole(actorUserId: string, roleId: string) {
    const role = await this.prisma.role.findUnique({ where: { id: roleId } });
    if (!role) {
      throw new ForbiddenException('Role not found.');
    }
    if (role.isSystem) {
      throw new ForbiddenException('Built-in system roles cannot be deleted.');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.roleAssignment.deleteMany({ where: { roleId } });
      await tx.role.delete({ where: { id: roleId } });
    });

    return { deleted: true, roleId, actorUserId };
  }
}
