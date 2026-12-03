import { Controller, Post, Get, Patch, Body, Param, Res, Headers, BadRequestException } from '@nestjs/common';
import { BillingService } from './billing.service';
import { buildInvoicePdf } from './invoice-pdf.util';

@Controller('api/v1/billing')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Get('entitlements')
  async getEntitlements(@Headers('x-organization-id') organizationId: string) {
    if (!organizationId) throw new BadRequestException('x-organization-id header required');
    return this.billingService.getEntitlements(organizationId);
  }

  @Post('upgrade')
  async upgradePlan(
    @Headers('x-organization-id') organizationId: string,
    @Body() body: { targetTier: 'FREE' | 'STARTER' | 'PRO' | 'ENTERPRISE' },
  ) {
    if (!organizationId) throw new BadRequestException('x-organization-id header required');
    return this.billingService.upgradePlan(organizationId, body.targetTier || 'PRO');
  }

  @Post('cancel')
  async cancelSubscription(@Headers('x-organization-id') organizationId: string) {
    if (!organizationId) throw new BadRequestException('x-organization-id header required');
    return this.billingService.cancelSubscription(organizationId);
  }

  @Patch('account')
  async updateAccount(
    @Headers('x-organization-id') organizationId: string,
    @Body() body: { billingEmail: string },
  ) {
    if (!organizationId) throw new BadRequestException('x-organization-id header required');
    if (!body.billingEmail?.trim()) throw new BadRequestException('billingEmail is required');
    return this.billingService.updateBillingAccount(organizationId, body.billingEmail);
  }

  @Get('invoices/:id/receipt')
  async downloadInvoiceReceipt(@Param('id') invoiceId: string, @Res() res: any) {
    const inv = await this.billingService.getInvoiceReceipt(invoiceId);
    const rawItems = Array.isArray(inv.lineItems) ? (inv.lineItems as Array<any>) : [];
    const lineItems = rawItems.map((item) => ({
      description: String(item?.description || 'Kaventra Workspace Subscription'),
      quantity: Number(item?.quantity || 1),
      amount: Number(item?.amount ?? inv.amountPaid),
    }));

    const pdfBuffer = buildInvoicePdf({
      invoiceNumber: inv.invoiceNumber,
      status: inv.status,
      currency: inv.currency || 'USD',
      amountDue: Number(inv.amountDue || inv.amountPaid),
      amountPaid: Number(inv.amountPaid || 0),
      issuedAt: inv.createdAt,
      paidAt: inv.paidAt,
      organizationName: inv.organizationName,
      billingEmail: inv.billingAccount?.billingEmail,
      lineItems,
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${inv.invoiceNumber}.pdf"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    res.send(pdfBuffer);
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
