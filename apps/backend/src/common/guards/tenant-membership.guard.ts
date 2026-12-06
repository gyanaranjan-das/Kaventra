import {
  CanActivate,
  ExecutionContext as NestExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { ExecutionContext } from '../execution-context';
import * as crypto from 'crypto';

/**
 * SLD Chapter 06 (§6.4 & §6.3): Verifies client-supplied x-workspace-id / x-organization-id
 * against server-side membership records and binds a trusted ExecutionContext.
 */
@Injectable()
export class TenantMembershipGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: NestExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const userId: string | undefined = req.user?.id;
    if (!userId) {
      return false;
    }

    const workspaceId = (req.headers['x-workspace-id'] as string) || undefined;
    const organizationId = (req.headers['x-organization-id'] as string) || undefined;
    const correlationId = (req.headers['x-correlation-id'] as string) || crypto.randomUUID();

    let membershipId: string | undefined;
    let resolvedOrgId = organizationId;

    if (workspaceId) {
      const wsMember = await this.prisma.workspaceMembership.findFirst({
        where: { workspaceId, userId, membershipStatus: 'ACTIVE' },
        include: { workspace: { select: { organizationId: true, ownerUserId: true, workspaceType: true } } },
      });
      if (!wsMember) {
        const ownedPersonal = await this.prisma.workspace.findFirst({
          where: { id: workspaceId, ownerUserId: userId, workspaceType: 'PERSONAL' },
        });
        if (!ownedPersonal) {
          throw new ForbiddenException('You do not have active membership in the requested workspace.');
        }
      } else {
        membershipId = wsMember.id;
        resolvedOrgId = resolvedOrgId || wsMember.workspace?.organizationId || undefined;
      }
    }

    if (resolvedOrgId) {
      const orgMember = await this.prisma.organizationMembership.findFirst({
        where: { organizationId: resolvedOrgId, userId, membershipStatus: 'ACTIVE' },
        select: { id: true },
      });
      if (!orgMember) {
        throw new ForbiddenException('You do not have active membership in the requested organization.');
      }
      membershipId = membershipId || orgMember.id;
    }

    const execCtx: ExecutionContext = {
      userId,
      organizationId: resolvedOrgId,
      workspaceId,
      membershipId,
      correlationId,
      accessMode: 'user',
    };
    req.executionContext = execCtx;
    return true;
  }
}
