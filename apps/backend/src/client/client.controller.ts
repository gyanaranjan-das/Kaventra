import { Controller, Post, Get, Body, Param, Headers, BadRequestException } from '@nestjs/common';
import { ClientService, CreateClientContactDto, SubmitDeliverableVersionDto, ReviewDecisionDto } from './client.service';

@Controller('api/v1/client')
export class ClientController {
  constructor(private readonly clientService: ClientService) {}

  @Post('contacts/invite')
  async inviteClientContact(
    @Headers('x-workspace-id') workspaceId: string,
    @Headers('x-user-id') actorUserId: string,
    @Body() dto: CreateClientContactDto,
  ) {
    if (!workspaceId) throw new BadRequestException('x-workspace-id header is required');
    return this.clientService.inviteClientContact(workspaceId, actorUserId || '00000000-0000-0000-0000-000000000000', dto);
  }

  @Get('portal/projects')
  async getClientPortalProjects(@Headers('x-client-contact-id') clientContactId: string) {
    if (!clientContactId) throw new BadRequestException('x-client-contact-id header is required');
    return this.clientService.getClientPortalProjects(clientContactId);
  }

  @Post('deliverables')
  async createDeliverable(
    @Headers('x-workspace-id') workspaceId: string,
    @Body() body: { projectId: string; title: string; description?: string },
  ) {
    if (!workspaceId) throw new BadRequestException('x-workspace-id header is required');
    return this.clientService.createDeliverable(workspaceId, body.projectId, body.title, body.description);
  }

  @Get('deliverables/:id')
  async getDeliverableDetails(@Param('id') deliverableId: string) {
    return this.clientService.getDeliverableDetails(deliverableId);
  }

  @Post('deliverables/submit-version')
  async submitDeliverableVersion(
    @Headers('x-workspace-id') workspaceId: string,
    @Headers('x-user-id') actorUserId: string,
    @Body() dto: SubmitDeliverableVersionDto,
  ) {
    if (!workspaceId) throw new BadRequestException('x-workspace-id header is required');
    return this.clientService.submitDeliverableVersion(workspaceId, actorUserId || '00000000-0000-0000-0000-000000000000', dto);
  }

  @Post('reviews/decision')
  async recordReviewDecision(
    @Headers('x-client-contact-id') clientContactId: string,
    @Body() dto: ReviewDecisionDto,
  ) {
    if (!clientContactId) throw new BadRequestException('x-client-contact-id header is required');
    return this.clientService.recordReviewDecision(clientContactId, dto);
  }
}
