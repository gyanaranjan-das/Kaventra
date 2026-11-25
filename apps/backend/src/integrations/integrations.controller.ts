import { Controller, Get, Post, Body, Headers, BadRequestException } from '@nestjs/common';
import { IntegrationsService } from './integrations.service';

@Controller('api/v1/integrations')
export class IntegrationsController {
  constructor(private readonly integrationsService: IntegrationsService) {}

  @Get('definitions')
  async listDefinitions() {
    return this.integrationsService.listDefinitions();
  }

  @Get('connections')
  async listConnections(@Headers('x-organization-id') organizationId: string) {
    if (!organizationId) {
      throw new BadRequestException('x-organization-id header required');
    }
    return this.integrationsService.listConnections(organizationId);
  }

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
}
