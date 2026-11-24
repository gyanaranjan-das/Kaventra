import { Injectable, BadRequestException, NotFoundException, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { OutboxDispatcherService } from '../audit/outbox-dispatcher.service';

export interface RequestSupportGrantDto {
  targetOrganizationId: string;
  targetWorkspaceId?: string;
  reason: string;
  ticketReference: string;
  durationMinutes: number; // Max 120 minutes
}

@Injectable()
export class PlatformService {
  private readonly logger = new Logger(PlatformService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly outbox: OutboxDispatcherService,
  ) { }

  /**
   * Flow 14: Platform support access grant creation
   * Hard limits: Duration capped at 120 minutes. Requires ticket ref and operator authorization.
   */
  async requestSupportGrant(operatorUserId: string, dto: RequestSupportGrantDto) {
    if (dto.durationMinutes <= 0 || dto.durationMinutes > 120) {
      throw new BadRequestException('Support grant duration must be between 1 and 120 minutes');
    }
    if (!dto.reason || dto.reason.trim().length < 10) {
      throw new BadRequestException('A valid reason (min 10 characters) and ticket reference are required');
    }

    // 1. Check operator platform privileges
    const operator = await this.prisma.user.findUnique({
      where: { id: operatorUserId },
    });
    if (!operator || !operator.isPlatformAdmin) {
      this.logger.warn(`Unauthorized support grant attempt by user ${operatorUserId}`);
      throw new ForbiddenException('Actor is not authorized as a TAVRYQO Platform Operator');
    }

    const expiresAt = new Date(Date.now() + dto.durationMinutes * 60 * 1000);

    return this.prisma.$transaction(async (tx) => {
      // 2. Persist active grant
      const grant = await tx.supportAccessGrant.create({
        data: {
          operatorUserId,
          targetOrganizationId: dto.targetOrganizationId,
          targetWorkspaceId: dto.targetWorkspaceId,
          reason: dto.reason,
          ticketReference: dto.ticketReference,
          status: 'ACTIVE',
          expiresAt,
          activatedAt: new Date(),
        },
      });

      // 3. Record high-severity security audit log entry
      await tx.auditRecord.create({
        data: {
          eventCategory: 'SECURITY',
          actionKey: 'PLATFORM_SUPPORT_GRANT_ACTIVATED',
          outcome: 'SUCCESS',
          actorType: 'PLATFORM_OPERATOR',
          actorUserId: operatorUserId,
          organizationId: dto.targetOrganizationId,
          workspaceId: dto.targetWorkspaceId,
          targetType: 'SupportAccessGrant',
          targetId: grant.id,
          reason: dto.reason,
          metadata: {
            ticketReference: dto.ticketReference,
            durationMinutes: dto.durationMinutes,
            expiresAt,
          },
        },
      });

      // 4. Outbox event to alert organization owners
      await this.outbox.recordOutboxEvent(
        tx,
        'platform.support_grant.activated',
        'SupportAccessGrant',
        grant.id,
        dto.targetWorkspaceId || null,
        {
          grantId: grant.id,
          operatorUserId,
          organizationId: dto.targetOrganizationId,
          expiresAt,
        },
        { operatorUserId },
      );

      return grant;
    });
  }

  /**
   * Flow 14: Revoke an active support grant immediately
   */
  async revokeSupportGrant(operatorUserId: string, grantId: string, revocationReason: string) {
    return this.prisma.$transaction(async (tx) => {
      const grant = await tx.supportAccessGrant.findUnique({
        where: { id: grantId },
      });
      if (!grant) {
        throw new NotFoundException('Support grant not found');
      }
      if (grant.status !== 'ACTIVE') {
        throw new BadRequestException('Grant is already inactive');
      }

      const updated = await tx.supportAccessGrant.update({
        where: { id: grantId },
        data: {
          status: 'REVOKED',
          revokedAt: new Date(),
          revocationReason: revocationReason || 'Manually terminated by operator',
        },
      });

      await tx.auditRecord.create({
        data: {
          eventCategory: 'SECURITY',
          actionKey: 'PLATFORM_SUPPORT_GRANT_REVOKED',
          outcome: 'SUCCESS',
          actorType: 'PLATFORM_OPERATOR',
          actorUserId: operatorUserId,
          targetType: 'SupportAccessGrant',
          targetId: grantId,
          reason: revocationReason,
        },
      });

      return updated;
    });
  }

  /**
   * List platform overview & system metrics
   */
  async getPlatformMetrics() {
    const [totalUsers, totalOrganizations, totalWorkspaces, activeSupportGrants] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.organization.count(),
      this.prisma.workspace.count(),
      this.prisma.supportAccessGrant.count({ where: { status: 'ACTIVE', expiresAt: { gt: new Date() } } }),
    ]);

    return {
      totalUsers,
      totalOrganizations,
      totalWorkspaces,
      activeSupportGrants,
      systemStatus: 'HEALTHY',
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Flow 14: List tenant directory with tier & usage summary
   */
  async listOrganizations(limit = 50) {
    const orgs = await this.prisma.organization.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        workspaces: {
          select: { id: true, name: true, slug: true },
        },
        memberships: {
          select: { id: true },
        },
      },
    });

    const orgIds = orgs.map((o) => o.id);
    const subs = await this.prisma.subscription.findMany({
      where: { organizationId: { in: orgIds } },
      orderBy: { createdAt: 'desc' },
    });
    const subMap = new Map(subs.map((s) => [s.organizationId, s.planTier]));

    return orgs.map((o) => ({
      id: o.id,
      name: o.name,
      slug: o.slug,
      status: o.organizationStatus,
      createdAt: o.createdAt,
      planTier: subMap.get(o.id) || 'FREE',
      memberCount: o.memberships.length,
      workspaceCount: o.workspaces.length,
      workspaces: o.workspaces,
    }));
  }

  /**
   * Flow 14: Query platform security audit log explorer
   */
  async listAuditLogs(category?: string, limit = 50) {
    return this.prisma.auditRecord.findMany({
      where: category ? { eventCategory: category } : undefined,
      orderBy: { recordedAt: 'desc' },
      take: limit,
    });
  }
}
