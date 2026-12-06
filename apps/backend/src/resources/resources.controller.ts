import { Controller, Post, Get, Patch, Put, Delete, Body, Req, Res, Headers, Param, Query } from '@nestjs/common';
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

  @Get('folders')
  @ApiOperation({ summary: 'List workspace vault folders with file counts' })
  async listFolders(
    @Headers('x-user-id') headerUserId: string,
    @Headers('x-workspace-id') headerWorkspaceId: string,
    @Req() req: AuthenticatedTenantRequest,
  ) {
    const userId = req.tenantContext?.userId || headerUserId || '810dac41-488b-4168-9909-d5326672a839';
    const workspaceId = req.tenantContext?.workspaceId || headerWorkspaceId || '9339a4f0-34b0-4fd6-9e36-2bf5215efa26';
    return this.resourcesService.listFolders(workspaceId, userId);
  }

  @Post('folders')
  @ApiOperation({ summary: 'Create a custom folder in workspace vault' })
  async createFolder(
    @Headers('x-user-id') headerUserId: string,
    @Headers('x-workspace-id') headerWorkspaceId: string,
    @Body() body: { name: string; parentId?: string },
    @Req() req: AuthenticatedTenantRequest,
  ) {
    const userId = req.tenantContext?.userId || headerUserId || '810dac41-488b-4168-9909-d5326672a839';
    const workspaceId = req.tenantContext?.workspaceId || headerWorkspaceId || '9339a4f0-34b0-4fd6-9e36-2bf5215efa26';
    return this.resourcesService.createFolder(workspaceId, userId, body.name, body.parentId);
  }

  @Put('files/upload-content/:sessionId')
  @ApiOperation({ summary: 'Upload raw file bytes for an upload session' })
  async uploadContent(
    @Param('sessionId') sessionId: string,
    @Req() req: any,
  ) {
    const chunks: Buffer[] = [];
    await new Promise<void>((resolve, reject) => {
      req.on('data', (chunk: Buffer) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
      req.on('end', () => resolve());
      req.on('error', (err: Error) => reject(err));
    });
    const buffer = Buffer.concat(chunks);
    return this.resourcesService.saveUploadContent(sessionId, buffer);
  }

  @Post(['files/complete', 'files/upload-sessions/:sessionId/completion'])
  @ApiOperation({ summary: 'Complete/verify an upload and create stored file version' })
  @ApiResponse({ status: 201, description: 'File finalized and verified' })
  async completeUpload(
    @Headers('x-user-id') headerUserId: string,
    @Headers('x-workspace-id') headerWorkspaceId: string,
    @Param('sessionId') pathSessionId: string,
    @Body() body: { fileName: string; fileKey: string; sizeBytes: number; mimeType?: string; folderId?: string; sessionId?: string },
    @Req() req: AuthenticatedTenantRequest,
  ) {
    const userId = req.tenantContext?.userId || headerUserId || '810dac41-488b-4168-9909-d5326672a839';
    const workspaceId = req.tenantContext?.workspaceId || headerWorkspaceId || '9339a4f0-34b0-4fd6-9e36-2bf5215efa26';
    return this.resourcesService.completeUpload(
      workspaceId,
      userId,
      body.fileName,
      body.fileKey,
      body.sizeBytes,
      body.mimeType,
      body.folderId,
      body.sessionId || pathSessionId,
    );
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

  @Get('files/recycle-bin')
  async listArchivedFiles(
    @Headers('x-workspace-id') headerWorkspaceId: string,
    @Req() req: AuthenticatedTenantRequest,
  ) {
    const workspaceId = req.tenantContext?.workspaceId || headerWorkspaceId || '11111111-1111-1111-1111-111111111111';
    return this.resourcesService.listArchivedFiles(workspaceId);
  }

  @Get('files/:id')
  @ApiOperation({ summary: 'Read file metadata, versions, and processing state' })
  @ApiResponse({ status: 200, description: 'File retrieved' })
  async getFile(@Param('id') fileId: string) {
    return this.resourcesService.getFile(fileId);
  }

  @Patch('files/:id')
  @ApiOperation({ summary: 'Update file folder, name, access level, or client portal visibility' })
  async updateFile(
    @Param('id') fileId: string,
    @Headers('x-user-id') headerUserId: string,
    @Headers('x-workspace-id') headerWorkspaceId: string,
    @Body()
    body: {
      fileName?: string;
      folderId?: string | null;
      accessLevel?: 'Workspace Team' | 'Project Members' | 'Restricted';
      clientPortalVisible?: boolean;
    },
    @Req() req: AuthenticatedTenantRequest,
  ) {
    const userId = req.tenantContext?.userId || headerUserId || '810dac41-488b-4168-9909-d5326672a839';
    const workspaceId = req.tenantContext?.workspaceId || headerWorkspaceId || '9339a4f0-34b0-4fd6-9e36-2bf5215efa26';
    return this.resourcesService.updateFile(fileId, userId, workspaceId, body);
  }

  @Get('files/:id/content')
  @ApiOperation({ summary: 'Download or preview stored file content' })
  async getFileContent(
    @Param('id') fileId: string,
    @Query('download') download: string,
    @Res() res: any,
  ) {
    const { buffer, fileName, mimeType } = await this.resourcesService.getFileContent(fileId);
    const disposition = download === '1' ? 'attachment' : 'inline';
    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Disposition', `${disposition}; filename="${encodeURIComponent(fileName)}"`);
    res.send(buffer);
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

  // ---- Domain 7: Timers, Resource Profiles, Capacity, Allocations & Assets ----

  @Get('timers')
  async listTimers(
    @Headers('x-workspace-id') headerWorkspaceId: string,
    @Req() req: AuthenticatedTenantRequest,
  ) {
    const workspaceId = req.tenantContext?.workspaceId || headerWorkspaceId || '11111111-1111-1111-1111-111111111111';
    return this.resourcesService.listTimers(workspaceId);
  }

  @Post('timers/manual')
  async createManualTimer(
    @Headers('x-user-id') headerUserId: string,
    @Headers('x-workspace-id') headerWorkspaceId: string,
    @Req() req: AuthenticatedTenantRequest,
    @Body()
    body: {
      projectId?: string;
      taskId?: string;
      description?: string;
      durationSeconds: number;
      billable?: boolean;
    },
  ) {
    const userId = req.tenantContext?.userId || headerUserId || '810dac41-488b-4168-9909-d5326672a839';
    const workspaceId = req.tenantContext?.workspaceId || headerWorkspaceId || '11111111-1111-1111-1111-111111111111';
    return this.resourcesService.createManualTimeEntry(userId, workspaceId, body);
  }

  @Patch('timers/:id/timesheet')
  async updateTimesheetStatus(
    @Param('id') timerId: string,
    @Headers('x-user-id') headerUserId: string,
    @Req() req: AuthenticatedTenantRequest,
    @Body() body: { status: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED' },
  ) {
    const userId = req.tenantContext?.userId || headerUserId || '810dac41-488b-4168-9909-d5326672a839';
    return this.resourcesService.updateTimesheetStatus(timerId, userId, body.status);
  }

  @Get('profiles')
  async listResourceProfiles(
    @Headers('x-workspace-id') headerWorkspaceId: string,
    @Req() req: AuthenticatedTenantRequest,
  ) {
    const workspaceId = req.tenantContext?.workspaceId || headerWorkspaceId || '11111111-1111-1111-1111-111111111111';
    return this.resourcesService.listResourceProfiles(workspaceId);
  }

  @Post('profiles')
  async createResourceProfile(
    @Headers('x-workspace-id') headerWorkspaceId: string,
    @Req() req: AuthenticatedTenantRequest,
    @Body()
    body: {
      name: string;
      userId?: string;
      resourceType?: string;
      roleTitle?: string;
      department?: string;
      skills?: string[];
      weeklyCapacityHours?: number;
      availabilityStatus?: 'AVAILABLE' | 'LIMITED' | 'UNAVAILABLE';
    },
  ) {
    const workspaceId = req.tenantContext?.workspaceId || headerWorkspaceId || '11111111-1111-1111-1111-111111111111';
    return this.resourcesService.createResourceProfile(workspaceId, body);
  }

  @Patch('profiles/:id')
  async updateResourceProfile(@Param('id') id: string, @Body() body: any) {
    return this.resourcesService.updateResourceProfile(id, body);
  }

  @Delete('profiles/:id')
  async deleteResourceProfile(@Param('id') id: string) {
    return this.resourcesService.deleteResourceProfile(id);
  }

  @Get('allocations')
  async listResourceAllocations(
    @Headers('x-workspace-id') headerWorkspaceId: string,
    @Req() req: AuthenticatedTenantRequest,
  ) {
    const workspaceId = req.tenantContext?.workspaceId || headerWorkspaceId || '11111111-1111-1111-1111-111111111111';
    return this.resourcesService.listResourceAllocations(workspaceId);
  }

  @Post('allocations')
  async createResourceAllocation(
    @Headers('x-user-id') headerUserId: string,
    @Headers('x-workspace-id') headerWorkspaceId: string,
    @Req() req: AuthenticatedTenantRequest,
    @Body()
    body: {
      resourceId: string;
      projectId: string;
      taskId?: string;
      allocatedHoursPerWeek: number;
      startDate: string;
      endDate: string;
      overrideConflict?: boolean;
      overrideReason?: string;
    },
  ) {
    const userId = req.tenantContext?.userId || headerUserId || '810dac41-488b-4168-9909-d5326672a839';
    const workspaceId = req.tenantContext?.workspaceId || headerWorkspaceId || '11111111-1111-1111-1111-111111111111';
    return this.resourcesService.createResourceAllocation(workspaceId, userId, body);
  }

  @Delete('allocations/:id')
  async deleteResourceAllocation(@Param('id') id: string) {
    return this.resourcesService.deleteResourceAllocation(id);
  }

  @Get('assets')
  async listAssets(
    @Headers('x-workspace-id') headerWorkspaceId: string,
    @Req() req: AuthenticatedTenantRequest,
  ) {
    const workspaceId = req.tenantContext?.workspaceId || headerWorkspaceId || '11111111-1111-1111-1111-111111111111';
    return this.resourcesService.listAssets(workspaceId);
  }

  @Post('assets')
  async createAsset(
    @Headers('x-workspace-id') headerWorkspaceId: string,
    @Req() req: AuthenticatedTenantRequest,
    @Body()
    body: {
      name: string;
      category?: string;
      fileUrl?: string;
      tags?: string[];
      ownerName?: string;
      versionLabel?: string;
    },
  ) {
    const workspaceId = req.tenantContext?.workspaceId || headerWorkspaceId || '11111111-1111-1111-1111-111111111111';
    return this.resourcesService.createAsset(workspaceId, body);
  }

  @Patch('assets/:id')
  async updateAsset(
    @Param('id') id: string,
    @Body() body: { status?: 'ACTIVE' | 'ARCHIVED'; versionLabel?: string; name?: string },
  ) {
    return this.resourcesService.updateAsset(id, body);
  }

  @Post('files/:id/restore')
  async restoreFile(@Param('id') fileId: string) {
    return this.resourcesService.restoreFile(fileId);
  }

  @Get('allocations/suggestions')
  async getAllocationSuggestions(
    @Headers('x-workspace-id') headerWorkspaceId: string,
    @Req() req: AuthenticatedTenantRequest,
    @Query('hours') hours?: string,
  ) {
    const workspaceId = req.tenantContext?.workspaceId || headerWorkspaceId || '11111111-1111-1111-1111-111111111111';
    return this.resourcesService.getAllocationSuggestions(workspaceId, hours ? Number(hours) : 8);
  }
}
