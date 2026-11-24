import { Controller, Post, Get, Body, Headers, BadRequestException } from '@nestjs/common';
import { BillingService } from './billing.service';

@Controller('api/v1/billing')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Get('entitlements')
  async getEntitlements(@Headers('x-organization-id') organizationId: string) {
    if (!organizationId) throw new BadRequestException('x-organization-id header required');
    return this.billingService.getEntitlements(organizationId);
  }

  @Post('checkout')
  async createCheckout(
    @Headers('x-organization-id') organizationId: string,
    @Body() body: { tier: 'STARTER' | 'PRO' | 'ENTERPRISE'; successUrl?: string; cancelUrl?: string },
  ) {
    if (!organizationId) throw new BadRequestException('x-organization-id header required');
    return this.billingService.createCheckoutSession(organizationId, body.tier || 'PRO', body.successUrl, body.cancelUrl);
  }

  @Post('portal')
  async createPortal(
    @Headers('x-organization-id') organizationId: string,
    @Body() body: { returnUrl?: string },
  ) {
    if (!organizationId) throw new BadRequestException('x-organization-id header required');
    return this.billingService.createCustomerPortalSession(organizationId, body.returnUrl);
  }

  @Post('webhooks/stripe')
  async handleWebhook(
    @Body() eventPayload: any,
    @Headers('stripe-signature') signature: string,
  ) {
    if (!eventPayload || !eventPayload.id) {
      throw new BadRequestException('Invalid Stripe webhook payload');
    }
    return this.billingService.handleStripeWebhook(eventPayload, signature || 'test-sig');
  }

  @Post('usage')
  async recordUsage(
    @Headers('x-organization-id') organizationId: string,
    @Body() body: { metricType: string; quantity: number },
  ) {
    if (!organizationId) throw new BadRequestException('x-organization-id header required');
    return this.billingService.recordUsage(organizationId, body.metricType, body.quantity);
  }
}
