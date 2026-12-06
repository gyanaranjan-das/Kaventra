import { Controller, Get, Post, Delete, Body, Param, Headers, BadRequestException, UseGuards } from '@nestjs/common';
import { IntegrationsService } from './integrations.service';
import { SessionAuthGuard } from '../common/guards/session-auth.guard';

@Controller('api/v1/integrations')
export class IntegrationsController {
  constructor(private readonly integrationsService: IntegrationsService) {}

  @UseGuards(SessionAuthGuard)
  @Get('definitions')
  async listDefinitions() {
    return this.integrationsService.listDefinitions();
  }

  @UseGuards(SessionAuthGuard)
  @Get('connections')
  async listConnections(@Headers('x-organization-id') organizationId: string) {
    if (!organizationId) {
      throw new BadRequestException('x-organization-id header required');
    }
    return this.integrationsService.listConnections(organizationId);
  }

  @UseGuards(SessionAuthGuard)
  @Post('connect')
  async connectProvider(
    @Headers('x-organization-id') organizationId: string,
    @Headers('x-actor-user-id') actorUserId: string,
    @Body() body: { workspaceId?: string; providerKey: string; accountIdentifier?: string },
  ) {
    if (!organizationId) throw new BadRequestException('x-organization-id header required');
    if (!body.providerKey) throw new BadRequestException('providerKey is required');
    return this.integrationsService.connectProvider({
      organizationId,
      workspaceId: body.workspaceId,
      providerKey: body.providerKey,
      accountIdentifier: body.accountIdentifier,
      connectedBy: actorUserId || '00000000-0000-0000-0000-000000000000',
    });
  }

  @UseGuards(SessionAuthGuard)
  @Delete('connections/:id')
  async disconnectProvider(
    @Headers('x-organization-id') organizationId: string,
    @Param('id') connectionId: string,
  ) {
    if (!organizationId) throw new BadRequestException('x-organization-id header required');
    return this.integrationsService.disconnectProvider(organizationId, connectionId);
  }

  @UseGuards(SessionAuthGuard)
  @Get('webhooks')
  async listWebhooks(@Headers('x-organization-id') organizationId: string) {
    if (!organizationId) throw new BadRequestException('x-organization-id header required');
    return this.integrationsService.listWebhooks(organizationId);
  }

  @UseGuards(SessionAuthGuard)
  @Post('webhooks')
  async registerWebhook(
    @Headers('x-organization-id') organizationId: string,
    @Body() body: { endpointUrl: string; subscribedEvents?: string[]; secret?: string },
  ) {
    if (!organizationId) throw new BadRequestException('x-organization-id header required');
    if (!body?.endpointUrl?.trim()) throw new BadRequestException('endpointUrl is required');
    return this.integrationsService.registerWebhook(organizationId, body);
  }

  @UseGuards(SessionAuthGuard)
  @Delete('webhooks/:id')
  async deleteWebhook(
    @Headers('x-organization-id') organizationId: string,
    @Param('id') id: string,
  ) {
    if (!organizationId) throw new BadRequestException('x-organization-id header required');
    return this.integrationsService.deleteWebhook(organizationId, id);
  }

  @Post('webhooks/inbound/:provider')
  async receiveInboundWebhook(
    @Param('provider') provider: string,
    @Headers('x-webhook-event') eventHeader: string,
    @Body() body: any,
  ) {
    return this.integrationsService.recordIncomingWebhook(
      provider,
      eventHeader || body?.event || 'external.webhook',
      body,
    );
  }
}
