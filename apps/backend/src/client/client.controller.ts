import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  Query,
  Headers,
  Req,
  Res,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import {
  ClientService,
  CreateClientContactDto,
  SubmitDeliverableVersionDto,
  ReviewDecisionDto,
} from './client.service';
import { SessionAuthGuard } from '../common/guards/session-auth.guard';

@Controller('api/v1/client')
export class ClientController {
  constructor(private readonly clientService: ClientService) {}

  @Get('contacts/validate-invite')
  async validateInvite(@Query('contactId') contactId: string) {
    if (!contactId) throw new BadRequestException('contactId query parameter is required');
    return this.clientService.validateInvite(contactId);
  }

  @Post('contacts/accept-invite')
  async acceptInvite(@Body() body: { contactId: string }) {
    if (!body?.contactId) throw new BadRequestException('contactId is required');
    return this.clientService.acceptInvite(body.contactId);
  }

  @UseGuards(SessionAuthGuard)
  @Post('contacts/invite')
  async inviteClientContact(
    @Headers('x-workspace-id') workspaceId: string,
    @Req() req: any,
    @Body() dto: CreateClientContactDto,
  ) {
    if (!workspaceId) throw new BadRequestException('x-workspace-id header is required');
    return this.clientService.inviteClientContact(workspaceId, req.user.id, dto);
  }

  @UseGuards(SessionAuthGuard)
  @Get('workspace-clients')
  async getWorkspaceClients(@Headers('x-workspace-id') workspaceId: string) {
    if (!workspaceId) throw new BadRequestException('x-workspace-id header is required');
    return this.clientService.getWorkspaceClients(workspaceId);
  }

  @UseGuards(SessionAuthGuard)
  @Patch('projects/:clientProjectId/visibility')
  async updateClientProjectVisibility(
    @Param('clientProjectId') clientProjectId: string,
    @Body()
    body: {
      preset?: 'STANDARD_PORTAL' | 'DESIGN_REVIEW_ONLY' | 'MILESTONES_ONLY' | 'INTERNAL_HIDDEN';
      isMilestonesVisible?: boolean;
      isTasksVisible?: boolean;
      isDeliverablesVisible?: boolean;
    },
  ) {
    return this.clientService.updateClientProjectVisibility(clientProjectId, body);
  }

  @UseGuards(SessionAuthGuard)
  @Patch('contacts/:contactId/status')
  async updateClientContactStatus(
    @Headers('x-workspace-id') workspaceId: string,
    @Param('contactId') contactId: string,
    @Req() req: any,
    @Body() body: { status: 'ACCEPTED' | 'SUSPENDED' | 'REVOKED' },
  ) {
    if (!workspaceId) throw new BadRequestException('x-workspace-id header is required');
    return this.clientService.updateClientContactStatus(workspaceId, contactId, req.user.id, body.status);
  }

  @UseGuards(SessionAuthGuard)
  @Patch('projects/:clientProjectId/access')
  async updateClientProjectAccess(
    @Headers('x-workspace-id') workspaceId: string,
    @Param('clientProjectId') clientProjectId: string,
    @Req() req: any,
    @Body() body: { accessStatus: 'ACTIVE' | 'REVOKED' },
  ) {
    if (!workspaceId) throw new BadRequestException('x-workspace-id header is required');
    return this.clientService.updateClientProjectAccess(
      workspaceId,
      clientProjectId,
      req.user.id,
      body.accessStatus,
    );
  }

  @UseGuards(SessionAuthGuard)
  @Get('portal/bootstrap')
  async getPortalBootstrap(@Req() req: any) {
    return this.clientService.getAuthenticatedPortalBootstrap(req.user.id);
  }

  @UseGuards(SessionAuthGuard)
  @Get('portal/projects')
  async getClientPortalProjects(@Headers('x-client-contact-id') clientContactId: string) {
    if (!clientContactId) throw new BadRequestException('x-client-contact-id header is required');
    return this.clientService.getClientPortalProjects(clientContactId);
  }

  @UseGuards(SessionAuthGuard)
  @Post('portal/discussions/:channelId/messages')
  async postDiscussionMessage(
    @Req() req: any,
    @Param('channelId') channelId: string,
    @Body() body: { content: string },
  ) {
    if (!body?.content?.trim()) throw new BadRequestException('Message content is required');
    return this.clientService.postClientDiscussionMessage(req.user.id, channelId, body.content);
  }

  @UseGuards(SessionAuthGuard)
  @Post('deliverables')
  async createDeliverable(
    @Headers('x-workspace-id') workspaceId: string,
    @Body() body: { projectId: string; title: string; description?: string },
  ) {
    if (!workspaceId) throw new BadRequestException('x-workspace-id header is required');
    return this.clientService.createDeliverable(workspaceId, body.projectId, body.title, body.description);
  }

  @UseGuards(SessionAuthGuard)
  @Get('deliverables/:id')
  async getDeliverableDetails(@Param('id') deliverableId: string, @Req() req: any) {
    return this.clientService.getDeliverableDetails(deliverableId, req.user.id);
  }

  @UseGuards(SessionAuthGuard)
  @Get('deliverables/:id/download')
  async downloadDeliverable(
    @Param('id') deliverableId: string,
    @Req() req: any,
    @Res() res: any,
  ) {
    const file = await this.clientService.getDeliverableDownload(deliverableId, req.user.id);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${file.fileName}"`);
    res.send(file.content);
  }

  @UseGuards(SessionAuthGuard)
  @Post('deliverables/submit-version')
  async submitDeliverableVersion(
    @Headers('x-workspace-id') workspaceId: string,
    @Req() req: any,
    @Body() dto: SubmitDeliverableVersionDto,
  ) {
    if (!workspaceId) throw new BadRequestException('x-workspace-id header is required');
    return this.clientService.submitDeliverableVersion(workspaceId, req.user.id, dto);
  }

  @UseGuards(SessionAuthGuard)
  @Post('reviews/decision')
  async recordReviewDecision(
    @Req() req: any,
    @Headers('x-client-contact-id') clientContactId: string,
    @Body() dto: ReviewDecisionDto,
  ) {
    if (req.user?.id) {
      return this.clientService.recordAuthenticatedReviewDecision(req.user.id, dto);
    }
    if (!clientContactId) throw new BadRequestException('Client session required');
    return this.clientService.recordReviewDecision(clientContactId, dto);
  }
}
