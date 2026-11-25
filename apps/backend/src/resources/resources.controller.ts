import { Controller, Post, Get, Delete, Body, Req, Headers, Param, BadRequestException } from '@nestjs/common';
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

  @Post(['files/upload-init', 'files/upload-sessions'])
  @ApiOperation({ summary: 'Create a durable upload session and scoped presigned instructions' })
  @ApiResponse({ status: 201, description: 'Upload session initialized' })
  async initUpload(
    @Headers('x-user-id') headerUserId: string,
    @Headers('x-workspace-id') headerWorkspaceId: string,
    @Body() body: { filename?: string; fileName?: string; sizeBytes?: number; expectedSizeBytes?: number; mimeType?: string; folderId?: string },
    @Req() req: AuthenticatedTenantRequest,
  ) {
    const userId = req.tenantContext?.userId || headerUserId || '810dac41-488b-4168-9909-d5326672a839';
    const workspaceId = req.tenantContext?.workspaceId || headerWorkspaceId || '9339a4f0-34b0-4fd6-9e36-2bf5215efa26';
    const filename = body.filename || body.fileName || 'upload.bin';
    const sizeBytes = body.sizeBytes || body.expectedSizeBytes || 1024;
    return this.resourcesService.initUploadSession(userId, workspaceId, filename, sizeBytes, body.mimeType, body.folderId);
  }

  @Post(['files/complete', 'files/upload-sessions/:sessionId/completion'])
  @ApiOperation({ summary: 'Complete/verify an upload and create stored file version' })
  @ApiResponse({ status: 201, description: 'File finalized and verified' })
  async completeUpload(
    @Headers('x-user-id') headerUserId: string,
    @Headers('x-workspace-id') headerWorkspaceId: string,
    @Param('sessionId') pathSessionId: string,
    @Body() body: { fileName: string; fileKey: string; sizeBytes: number; mimeType?: string; folderId?: string },
    @Req() req: AuthenticatedTenantRequest,
  ) {
    const userId = req.tenantContext?.userId || headerUserId || '810dac41-488b-4168-9909-d5326672a839';
    const workspaceId = req.tenantContext?.workspaceId || headerWorkspaceId || '9339a4f0-34b0-4fd6-9e36-2bf5215efa26';
    return this.resourcesService.completeUpload(workspaceId, userId, body.fileName, body.fileKey, body.sizeBytes, body.mimeType, body.folderId);
  }

  @Post('files/upload-sessions/:sessionId/abort')
  @ApiOperation({ summary: 'Abort an incomplete upload session' })
  @ApiResponse({ status: 200, description: 'Upload session aborted' })
  async abortUploadSession(@Param('sessionId') sessionId: string) {
    return this.resourcesService.abortUploadSession(sessionId);
  }

  @Get('files')
  @ApiOperation({ summary: 'List authorized files in workspace vault' })
  @ApiResponse({ status: 200, description: 'Files retrieved' })
  async listFiles(
    @Headers('x-workspace-id') headerWorkspaceId: string,
    @Req() req: AuthenticatedTenantRequest,
  ) {
    const workspaceId = req.tenantContext?.workspaceId || headerWorkspaceId || '9339a4f0-34b0-4fd6-9e36-2bf5215efa26';
    return this.resourcesService.listFiles(workspaceId);
  }

  @Get('files/:id')
  @ApiOperation({ summary: 'Read file metadata, versions, and processing state' })
  @ApiResponse({ status: 200, description: 'File retrieved' })
  async getFile(@Param('id') fileId: string) {
    return this.resourcesService.getFile(fileId);
  }

  @Post(['files/:id/download-requests', 'files/:id/download-url'])
  @ApiOperation({ summary: 'Request a short-lived authorized download instruction' })
  @ApiResponse({ status: 201, description: 'Download instruction generated' })
  async createFileDownloadRequest(
    @Param('id') fileId: string,
    @Headers('x-user-id') headerUserId: string,
    @Req() req: AuthenticatedTenantRequest,
  ) {
    const userId = req.tenantContext?.userId || headerUserId || '810dac41-488b-4168-9909-d5326672a839';
    return this.resourcesService.createFileDownloadRequest(fileId, userId);
  }

  @Delete('files/:id')
  @ApiOperation({ summary: 'Soft delete / archive a stored file' })
  @ApiResponse({ status: 200, description: 'File archived' })
  async deleteFile(@Param('id') fileId: string) {
    return this.resourcesService.deleteFile(fileId);
  }
}
