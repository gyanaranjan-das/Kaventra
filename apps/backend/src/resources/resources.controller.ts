import { Controller, Post, Get, Body, Req, Headers, Param, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ResourcesService } from './resources.service';
import { AuthenticatedTenantRequest } from '../common/tenant-context.middleware';

@ApiTags('Resources & Storage')
@Controller(['api/v1/resources', 'resources'])
export class ResourcesController {
  constructor(private readonly resourcesService: ResourcesService) {}

  @Post('timers/start')
  async startTimer(
    @Headers('x-user-id') headerUserId: string,
    @Headers('x-workspace-id') headerWorkspaceId: string,
    @Body() body: { taskId?: string },
    @Req() req: AuthenticatedTenantRequest,
  ) {
    const userId = req.tenantContext?.userId || headerUserId || '810dac41-488b-4168-9909-d5326672a839';
    const workspaceId = req.tenantContext?.workspaceId || headerWorkspaceId || '9339a4f0-34b0-4fd6-9e36-2bf5215efa26';
    return this.resourcesService.startTimer(userId, workspaceId, body.taskId);
  }

  @Post('timers/stop')
  async stopDefaultTimer(
    @Headers('x-user-id') headerUserId: string,
    @Req() req: AuthenticatedTenantRequest,
  ) {
    const userId = req.tenantContext?.userId || headerUserId || '810dac41-488b-4168-9909-d5326672a839';
    return this.resourcesService.stopTimer(userId);
  }

  @Post('timers/:id/stop')
  async stopTimer(
    @Param('id') timerId: string,
    @Headers('x-user-id') headerUserId: string,
    @Req() req: AuthenticatedTenantRequest,
  ) {
    const userId = req.tenantContext?.userId || headerUserId || '810dac41-488b-4168-9909-d5326672a839';
    return this.resourcesService.stopTimer(userId, timerId);
  }

  @Post('files/upload-init')
  async initUpload(
    @Headers('x-user-id') headerUserId: string,
    @Headers('x-workspace-id') headerWorkspaceId: string,
    @Body() body: { filename: string; sizeBytes: number; mimeType: string },
    @Req() req: AuthenticatedTenantRequest,
  ) {
    const userId = req.tenantContext?.userId || headerUserId || '810dac41-488b-4168-9909-d5326672a839';
    const workspaceId = req.tenantContext?.workspaceId || headerWorkspaceId || '9339a4f0-34b0-4fd6-9e36-2bf5215efa26';
    return this.resourcesService.initUploadSession(userId, workspaceId, body.filename, body.sizeBytes, body.mimeType);
  }

  @Post('files/complete')
  async completeUpload(
    @Headers('x-user-id') headerUserId: string,
    @Headers('x-workspace-id') headerWorkspaceId: string,
    @Body() body: { fileName: string; fileKey: string; sizeBytes: number; mimeType?: string },
    @Req() req: AuthenticatedTenantRequest,
  ) {
    const userId = req.tenantContext?.userId || headerUserId || '810dac41-488b-4168-9909-d5326672a839';
    const workspaceId = req.tenantContext?.workspaceId || headerWorkspaceId || '9339a4f0-34b0-4fd6-9e36-2bf5215efa26';
    return this.resourcesService.completeUpload(workspaceId, userId, body.fileName, body.fileKey, body.sizeBytes, body.mimeType);
  }

  @Get('files')
  async listFiles(
    @Headers('x-workspace-id') headerWorkspaceId: string,
    @Req() req: AuthenticatedTenantRequest,
  ) {
    const workspaceId = req.tenantContext?.workspaceId || headerWorkspaceId || '9339a4f0-34b0-4fd6-9e36-2bf5215efa26';
    return this.resourcesService.listFiles(workspaceId);
  }
}
