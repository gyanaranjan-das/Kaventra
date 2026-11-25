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
}
