import { Controller, Get, Post, Body, Param, Headers, Query, BadRequestException } from '@nestjs/common';
import { CollaborationService, CreateChannelDto, PostMessageDto } from './collaboration.service';

@Controller('api/v1/collaboration')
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
    @Headers('x-user-id') userId: string,
    @Body() dto: PostMessageDto,
  ) {
    return this.collaborationService.postMessage(channelId, userId || '810dac41-488b-4168-9909-d5326672a839', dto);
  }
}
