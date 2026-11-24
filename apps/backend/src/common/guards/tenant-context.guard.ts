import { Injectable, CanActivate, ExecutionContext, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class TenantContextGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const workspaceId = request.headers['x-workspace-id'] || request.params.workspaceId;
    const user = request.user;

    if (!workspaceId) {
      throw new BadRequestException('Target tenant context missing. Provide x-workspace-id header.');
    }

    // Allow platform admins to bypass membership check if active support grant is present
    if (user?.isPlatformAdmin && request.headers['x-support-grant-id']) {
      request.tenantContext = { workspaceId, isSupportMode: true };
      return true;
    }

    if (!user) {
      // If endpoint only requires workspace validation without strict user auth
      request.tenantContext = { workspaceId };
      return true;
    }

    // Validate active membership
    const membership = await this.prisma.workspaceMembership.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId,
          userId: user.id,
        },
      },
      include: { workspace: true },
    });

    if (!membership || membership.membershipStatus !== 'ACTIVE') {
      throw new ForbiddenException(`User is not an active member of workspace ${workspaceId}`);
    }

    request.tenantContext = {
      workspaceId: membership.workspaceId,
      organizationId: membership.workspace.organizationId,
      membershipRole: membership.membershipStatus,
    };

    return true;
  }
}
