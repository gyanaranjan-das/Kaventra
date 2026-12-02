import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Headers,
  Query,
  Req,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import { CollaborationService, CreateChannelDto, PostMessageDto } from './collaboration.service';
import { SessionAuthGuard } from '../common/guards/session-auth.guard';

@Controller('api/v1/collaboration')
@UseGuards(SessionAuthGuard)
export class CollaborationController {
  constructor(private readonly collaborationService: CollaborationService) {}

  @Get('channels')
  async listChannels(
    @Headers('x-workspace-id') workspaceId: string,
    @Query('projectId') projectId?: string,
  ) {
    if (!workspaceId) throw new BadRequestException('x-workspace-id header required');
    return this.collaborationService.listChannels(workspaceId, projectId);
  }

  @Post('channels')
  async createChannel(
    @Headers('x-workspace-id') workspaceId: string,
    @Body() dto: CreateChannelDto,
  ) {
    if (!workspaceId) throw new BadRequestException('x-workspace-id header required');
    return this.collaborationService.createChannel(workspaceId, dto);
  }

  @Get('channels/:id/messages')
  async listMessages(
    @Param('id') channelId: string,
    @Query('limit') limit?: number,
  ) {
    return this.collaborationService.listMessages(channelId, limit ? Number(limit) : 50);
  }

  @Post('channels/:id/messages')
  async postMessage(
    @Param('id') channelId: string,
    @Req() req: any,
    @Body() dto: PostMessageDto,
  ) {
    return this.collaborationService.postMessage(channelId, req.user.id, dto);
  }

  @Delete('messages/:messageId')
  async deleteMessage(@Param('messageId') messageId: string, @Req() req: any) {
    return this.collaborationService.deleteMessage(messageId, req.user.id);
  }

  @Delete('channels/:channelId')
  async deleteChannel(@Param('channelId') channelId: string, @Req() req: any) {
    return this.collaborationService.deleteChannel(channelId, req.user.id);
  }
}
