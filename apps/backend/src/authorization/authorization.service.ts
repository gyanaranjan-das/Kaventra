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
}
