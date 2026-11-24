import { Controller, Post, Body, Req, UnauthorizedException, Param } from '@nestjs/common';
import { ResourcesService } from './resources.service';
import { AuthenticatedTenantRequest } from '../common/tenant-context.middleware';

@Controller('resources')
export class ResourcesController {
  constructor(private readonly resourcesService: ResourcesService) {}

  @Post('timers/start')
  async startTimer(
    @Body() body: { taskId?: string },
    @Req() req: AuthenticatedTenantRequest
  ) {
    const userId = req.tenantContext?.userId;
    const workspaceId = req.tenantContext?.workspaceId;
    if (!userId || !workspaceId) {
      throw new UnauthorizedException('Authentication and workspace context required.');
    }
    return this.resourcesService.startTimer(userId, workspaceId, body.taskId);
  }

  @Post('timers/:id/stop')
  async stopTimer(
    @Param('id') timerId: string,
    @Req() req: AuthenticatedTenantRequest
  ) {
    const userId = req.tenantContext?.userId;
    if (!userId) {
      throw new UnauthorizedException('Authentication required.');
    }
    return this.resourcesService.stopTimer(userId, timerId);
  }

  @Post('files/upload-init')
  async initUpload(
    @Body() body: { filename: string; sizeBytes: number; mimeType: string },
    @Req() req: AuthenticatedTenantRequest
  ) {
    const userId = req.tenantContext?.userId;
    const workspaceId = req.tenantContext?.workspaceId;
    if (!userId || !workspaceId) {
      throw new UnauthorizedException('Authentication and workspace context required.');
    }
    return this.resourcesService.initUploadSession(userId, workspaceId, body.filename, body.sizeBytes, body.mimeType);
  }
}
