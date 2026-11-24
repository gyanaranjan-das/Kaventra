import { Controller, Post, Body, Headers, BadRequestException } from '@nestjs/common';
import { BillingService } from './billing.service';

@Controller('api/v1/billing')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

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
