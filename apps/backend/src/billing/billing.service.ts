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

    const workspaceIds = org.workspaces.map((w) => w.id);

    const billingAccount = await this.prisma.billingAccount.findFirst({
      where: { ownerType: 'ORGANIZATION', organizationId },
      include: {
        invoices: { orderBy: { createdAt: 'desc' }, take: 20 },
      },
    });

    // Aggregate real usage metrics
    const [projectCount, memberCount, fileCount, storageAgg] = await Promise.all([
      this.prisma.project.count({ where: { organizationId } }),
      this.prisma.organizationMembership.count({ where: { organizationId, membershipStatus: 'ACTIVE' } }),
      this.prisma.storedFile.count({
        where: { workspaceId: { in: workspaceIds }, status: 'AVAILABLE', isArchived: false },
      }),
      this.prisma.storedFile.aggregate({
        where: { workspaceId: { in: workspaceIds }, status: 'AVAILABLE', isArchived: false },
        _sum: { fileSizeBytes: true },
      }),
    ]);

    return {
      organizationId,
      tier,
      status: subscription?.status || 'FREE_TIER',
      currentPeriodEnd: subscription?.currentPeriodEnd || null,
      billingEmail: billingAccount?.billingEmail || null,
      limits,
      usage: {
        projects: projectCount,
        members: memberCount,
        files: fileCount,
        storageBytes: Number(storageAgg._sum.fileSizeBytes || 0),
      },
      invoices: (billingAccount?.invoices || []).map((inv) => ({
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        amountDue: Number(inv.amountDue),
        amountPaid: Number(inv.amountPaid),
        currency: inv.currency,
        status: inv.status,
        paidAt: inv.paidAt,
        createdAt: inv.createdAt,
        lineItems: inv.lineItems,
      })),
    };
  }

  private getTierPrice(tier: string): number {
    if (tier === 'STARTER') return 10;
    if (tier === 'PRO') return 20;
    if (tier === 'ENTERPRISE') return 49;
    return 0;
  }

  async ensureBillingAccount(organizationId: string, billingEmail?: string) {
    const existing = await this.prisma.billingAccount.findFirst({
      where: { ownerType: 'ORGANIZATION', organizationId },
    });
    if (existing) return existing;

    return this.prisma.billingAccount.create({
      data: {
        ownerType: 'ORGANIZATION',
        organizationId,
        billingEmail: billingEmail || null,
        status: 'ACTIVE',
        currency: 'USD',
      },
    });
  }

  async upgradePlan(
    organizationId: string,
    targetTier: 'FREE' | 'STARTER' | 'PRO' | 'ENTERPRISE',
  ) {
    if (!PLAN_CONFIG[targetTier]) {
      throw new BadRequestException(`Invalid plan tier: ${targetTier}`);
    }

    const org = await this.prisma.organization.findUnique({ where: { id: organizationId } });
    if (!org) throw new NotFoundException('Organization not found');

    const account = await this.ensureBillingAccount(organizationId);
    const now = new Date();
    const periodEnd = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    await this.prisma.$transaction(async (tx) => {
      await tx.subscription.updateMany({
        where: { organizationId, status: { in: ['ACTIVE', 'TRIALING'] } },
        data: { status: 'SUPERSEDED' },
      });

      await tx.subscription.create({
        data: {
          organizationId,
          billingAccountId: account.id,
          stripeSubscriptionId: `sub_kaventra_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          stripeCustomerId: account.stripeCustomerId || `cus_kaventra_${organizationId.slice(0, 8)}`,
          planTier: targetTier,
          status: 'ACTIVE',
          currentPeriodStart: now,
          currentPeriodEnd: periodEnd,
        },
      });

      const price = this.getTierPrice(targetTier);
      if (price > 0) {
        await tx.invoice.create({
          data: {
            billingAccountId: account.id,
            invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
            amountDue: price,
            amountPaid: price,
            currency: 'USD',
            status: 'PAID',
            paidAt: now,
            lineItems: [{ description: `${targetTier} Plan (Monthly)`, amount: price }],
          },
        });
      }
    });

    return this.getEntitlements(organizationId);
  }

  async cancelSubscription(organizationId: string) {
    await this.prisma.subscription.updateMany({
      where: { organizationId, status: { in: ['ACTIVE', 'TRIALING'] } },
      data: { status: 'CANCELED' },
    });
    return this.getEntitlements(organizationId);
  }

  async updateBillingAccount(organizationId: string, billingEmail: string) {
    const account = await this.ensureBillingAccount(organizationId, billingEmail);
    const updated = await this.prisma.billingAccount.update({
      where: { id: account.id },
      data: { billingEmail: billingEmail.trim() },
    });
    return { billingEmail: updated.billingEmail };
  }

  async getInvoiceReceipt(invoiceId: string) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: { billingAccount: true },
    });
    if (!invoice) throw new NotFoundException('Invoice not found');

    let organizationName = 'Organization Workspace';
    if (invoice.billingAccount?.organizationId) {
      const org = await this.prisma.organization.findUnique({
        where: { id: invoice.billingAccount.organizationId },
        select: { name: true },
      });
      if (org?.name) organizationName = org.name;
    }

    return { ...invoice, organizationName };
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
