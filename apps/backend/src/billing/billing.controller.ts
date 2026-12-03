import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  Res,
  Headers,
  Req,
  BadRequestException,
  ForbiddenException,
  UseGuards,
} from '@nestjs/common';
import { BillingService } from './billing.service';
import { buildInvoicePdf } from './invoice-pdf.util';
import { SessionAuthGuard } from '../common/guards/session-auth.guard';
import { AuthorizationService } from '../authorization/authorization.service';

@Controller('api/v1/billing')
export class BillingController {
  constructor(
    private readonly billingService: BillingService,
    private readonly authorizationService: AuthorizationService,
  ) {}

  private async assertCanManageBilling(actorId: string, organizationId: string) {
    const resolved = await this.authorizationService.getCapabilities({
      actorId,
      scopeType: 'ORGANIZATION',
      scopeId: organizationId,
    });
    if (!resolved.capabilities['billing.manage']) {
      throw new ForbiddenException(
        'Billing Administrator or Organization Owner permission (billing.manage) required.',
      );
    }
  }

  @UseGuards(SessionAuthGuard)
  @Get('entitlements')
  async getEntitlements(@Headers('x-organization-id') organizationId: string) {
    if (!organizationId) throw new BadRequestException('x-organization-id header required');
    return this.billingService.getEntitlements(organizationId);
  }

  @UseGuards(SessionAuthGuard)
  @Post('upgrade')
  async upgradePlan(
    @Req() req: any,
    @Headers('x-organization-id') organizationId: string,
    @Body() body: { targetTier: 'FREE' | 'STARTER' | 'PRO' | 'ENTERPRISE' },
  ) {
    if (!organizationId) throw new BadRequestException('x-organization-id header required');
    await this.assertCanManageBilling(req.user.id, organizationId);
    return this.billingService.upgradePlan(organizationId, body.targetTier || 'PRO');
  }

  @UseGuards(SessionAuthGuard)
  @Post('cancel')
  async cancelSubscription(
    @Req() req: any,
    @Headers('x-organization-id') organizationId: string,
  ) {
    if (!organizationId) throw new BadRequestException('x-organization-id header required');
    await this.assertCanManageBilling(req.user.id, organizationId);
    return this.billingService.cancelSubscription(organizationId);
  }

  @UseGuards(SessionAuthGuard)
  @Patch('account')
  async updateAccount(
    @Req() req: any,
    @Headers('x-organization-id') organizationId: string,
    @Body() body: { billingEmail: string },
  ) {
    if (!organizationId) throw new BadRequestException('x-organization-id header required');
    if (!body.billingEmail?.trim()) throw new BadRequestException('billingEmail is required');
    await this.assertCanManageBilling(req.user.id, organizationId);
    return this.billingService.updateBillingAccount(organizationId, body.billingEmail);
  }

  @UseGuards(SessionAuthGuard)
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

  @UseGuards(SessionAuthGuard)
  @Post('checkout')
  async createCheckout(
    @Req() req: any,
    @Headers('x-organization-id') organizationId: string,
    @Body() body: { tier: 'STARTER' | 'PRO' | 'ENTERPRISE'; successUrl?: string; cancelUrl?: string },
  ) {
    if (!organizationId) throw new BadRequestException('x-organization-id header required');
    await this.assertCanManageBilling(req.user.id, organizationId);
    return this.billingService.createCheckoutSession(organizationId, body.tier || 'PRO', body.successUrl, body.cancelUrl);
  }

  @UseGuards(SessionAuthGuard)
  @Post('portal')
  async createPortal(
    @Req() req: any,
    @Headers('x-organization-id') organizationId: string,
    @Body() body: { returnUrl?: string },
  ) {
    if (!organizationId) throw new BadRequestException('x-organization-id header required');
    await this.assertCanManageBilling(req.user.id, organizationId);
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
