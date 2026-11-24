import { Injectable, BadRequestException, NotFoundException, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { OutboxDispatcherService } from '../audit/outbox-dispatcher.service';

export interface PlanLimits {
  maxMembers: number;
  maxProjects: number;
  storageBytes: number;
  clientPortalEnabled: boolean;
  automationsEnabled: boolean;
}

export const PLAN_CONFIG: Record<string, PlanLimits> = {
  FREE: {
    maxMembers: 5,
    maxProjects: 3,
    storageBytes: 1024 * 1024 * 1024 * 2, // 2GB
    clientPortalEnabled: false,
    automationsEnabled: false,
  },
  PRO: {
    maxMembers: 25,
    maxProjects: 50,
    storageBytes: 1024 * 1024 * 1024 * 100, // 100GB
    clientPortalEnabled: true,
    automationsEnabled: true,
  },
  ENTERPRISE: {
    maxMembers: 10000,
    maxProjects: 100000,
    storageBytes: 1024 * 1024 * 1024 * 1024 * 5, // 5TB
    clientPortalEnabled: true,
    automationsEnabled: true,
  },
};

@Injectable()
export class BillingService {
  private readonly logger = new Logger(BillingService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly outbox: OutboxDispatcherService,
  ) {}

  /**
   * Entitlement check for organization feature gates
   */
  async checkEntitlement(organizationId: string, featureKey: keyof PlanLimits): Promise<boolean> {
    const subscription = await this.prisma.subscription.findFirst({
      where: { organizationId, status: { in: ['ACTIVE', 'TRIALING'] } },
      orderBy: { createdAt: 'desc' },
    });

    const tier = subscription?.planTier || 'FREE';
    const limits = PLAN_CONFIG[tier] || PLAN_CONFIG.FREE;

    return !!limits[featureKey];
  }

  /**
   * Asserts entitlement or throws RFC 7807 compatible ForbiddenException
   */
  async assertEntitlement(organizationId: string, featureKey: keyof PlanLimits): Promise<void> {
    const isAllowed = await this.checkEntitlement(organizationId, featureKey);
    if (!isAllowed) {
      throw new ForbiddenException(`Your current plan does not include '${String(featureKey)}'. Please upgrade to unlock.`);
    }
  }

  /**
   * Idempotent Stripe Webhook processor
   */
  async handleStripeWebhook(eventPayload: any, signature: string) {
    const eventId = eventPayload.id;
    const eventType = eventPayload.type;

    this.logger.log(`Received Stripe webhook: ${eventType} (${eventId})`);

    return this.prisma.$transaction(async (tx) => {
      // 1. Check idempotency table to prevent duplicate billing processing
      const existing = await tx.stripeWebhookEvent.findUnique({
        where: { stripeEventId: eventId },
      });
      if (existing) {
        this.logger.warn(`Stripe event ${eventId} already processed at ${existing.processedAt}`);
        return { status: 'ALREADY_PROCESSED' };
      }

      // Record webhook receipt
      await tx.stripeWebhookEvent.create({
        data: {
          stripeEventId: eventId,
          eventType,
          payload: eventPayload,
          processedAt: new Date(),
        },
      });

      // 2. Handle specific subscription lifecycle events
      if (eventType === 'customer.subscription.created' || eventType === 'customer.subscription.updated') {
        const subData = eventPayload.data.object;
        const orgId = subData.metadata?.organizationId;
        if (orgId) {
          const statusMap: Record<string, string> = {
            active: 'ACTIVE',
            trialing: 'TRIALING',
            past_due: 'PAST_DUE',
            canceled: 'CANCELED',
          };

          await tx.subscription.upsert({
            where: { stripeSubscriptionId: subData.id },
            update: {
              status: statusMap[subData.status] || 'ACTIVE',
              currentPeriodStart: new Date(subData.current_period_start * 1000),
              currentPeriodEnd: new Date(subData.current_period_end * 1000),
              updatedAt: new Date(),
            },
            create: {
              organizationId: orgId,
              stripeSubscriptionId: subData.id,
              stripeCustomerId: subData.customer,
              planTier: subData.metadata?.tier || 'PRO',
              status: statusMap[subData.status] || 'ACTIVE',
              currentPeriodStart: new Date(subData.current_period_start * 1000),
              currentPeriodEnd: new Date(subData.current_period_end * 1000),
            },
          });
        }
      }

      return { status: 'PROCESSED', eventId };
    });
  }

  /**
   * Record periodic metered usage
   */
  async recordUsage(organizationId: string, metricType: string, quantity: number) {
    return this.prisma.usageRecord.create({
      data: {
        organizationId,
        metricType,
        quantity,
        recordedAt: new Date(),
      },
    });
  }
}
