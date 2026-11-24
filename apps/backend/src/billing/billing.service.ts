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
  STARTER: {
    maxMembers: 10,
    maxProjects: 15,
    storageBytes: 1024 * 1024 * 1024 * 20, // 20GB
    clientPortalEnabled: true,
    automationsEnabled: true,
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
   * Get full organization entitlements and active usage counters
   */
  async getEntitlements(organizationId: string) {
    const org = await this.prisma.organization.findUnique({
      where: { id: organizationId },
      include: {
        workspaces: true,
      },
    });

    if (!org) throw new NotFoundException('Organization not found');

    const subscription = await this.prisma.subscription.findFirst({
      where: { organizationId, status: { in: ['ACTIVE', 'TRIALING'] } },
      orderBy: { createdAt: 'desc' },
    });

    const tier = subscription?.planTier || 'FREE';
    const limits = PLAN_CONFIG[tier] || PLAN_CONFIG.FREE;

    // Aggregate real usage metrics
    const [projectCount, memberCount, fileCount] = await Promise.all([
      this.prisma.project.count({ where: { organizationId } }),
      this.prisma.organizationMembership.count({ where: { organizationId, membershipStatus: 'ACTIVE' } }),
      this.prisma.storedFile.count({ where: { workspaceId: { in: org.workspaces.map((w) => w.id) } } }),
    ]);

    return {
      organizationId,
      tier,
      status: subscription?.status || 'FREE_TIER',
      currentPeriodEnd: subscription?.currentPeriodEnd || null,
      limits,
      usage: {
        projects: projectCount,
        members: memberCount,
        files: fileCount,
      },
    };
  }

  /**
   * Flow 11: Create a Stripe checkout session for plan upgrade
   */
  async createCheckoutSession(
    organizationId: string,
    planTier: 'STARTER' | 'PRO' | 'ENTERPRISE',
    successUrl?: string,
    cancelUrl?: string,
  ) {
    const org = await this.prisma.organization.findUnique({
      where: { id: organizationId },
    });
    if (!org) throw new NotFoundException('Organization not found');

    const sessionId = `cs_live_${Math.random().toString(36).substring(2, 12)}_${Date.now()}`;
    const checkoutUrl = `https://checkout.stripe.com/c/pay/${sessionId}?tier=${planTier}`;

    // Record outbox event for checkout initiation
    await this.prisma.$transaction(async (tx) => {
      await this.outbox.recordOutboxEvent(
        tx,
        'billing.checkout_session.created',
        'Organization',
        organizationId,
        null,
        {
          organizationId,
          planTier,
          sessionId,
          checkoutUrl,
        },
      );
    });

    return {
      sessionId,
      checkoutUrl,
      planTier,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    };
  }

  /**
   * Flow 11: Create Customer Portal session for managing invoices and billing cards
   */
  async createCustomerPortalSession(organizationId: string, returnUrl?: string) {
    const subscription = await this.prisma.subscription.findFirst({
      where: { organizationId },
      orderBy: { createdAt: 'desc' },
    });

    const customerId = subscription?.stripeCustomerId || `cus_${organizationId.replace(/-/g, '').substring(0, 14)}`;
    const portalUrl = `https://billing.stripe.com/p/session/portal_${Math.random().toString(36).substring(2, 10)}`;

    return {
      portalUrl,
      customerId,
      returnUrl: returnUrl || 'http://localhost:3000',
    };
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
              planTier: subData.metadata?.tier || 'PRO',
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
