import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Headers,
  Query,
  Req,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import {
  CollaborationService,
  CreateChannelDto,
  PostMessageDto,
  UpdateChannelSettingsDto,
} from './collaboration.service';
import { SessionAuthGuard } from '../common/guards/session-auth.guard';

@Controller('api/v1/collaboration')
@UseGuards(SessionAuthGuard)
export class CollaborationController {
  constructor(private readonly collaborationService: CollaborationService) {}

  @Get('members')
  async listMembers() {
    return this.collaborationService.listChatMembers();
  }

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

  @Post('dm')
  async createOrGetDm(
    @Headers('x-workspace-id') workspaceId: string,
    @Req() req: any,
    @Body() body: { targetUserId: string },
  ) {
    if (!workspaceId) throw new BadRequestException('x-workspace-id header required');
    return this.collaborationService.createOrGetDmChannel(
      workspaceId,
      req.user.id,
      body.targetUserId,
    );
  }

  @Get('channels/:id/messages')
  async listMessages(
    @Param('id') channelId: string,
    @Req() req: any,
    @Query('limit') limit?: number,
  ) {
    return this.collaborationService.listMessages(
      channelId,
      limit ? Number(limit) : 100,
      req.user?.id,
    );
  }

  @Patch('channels/:channelId/settings')
  async updateChannelSettings(
    @Param('channelId') channelId: string,
    @Req() req: any,
    @Body() dto: UpdateChannelSettingsDto,
  ) {
    return this.collaborationService.updateChannelSettings(channelId, req.user.id, dto);
  }

  @Post('channels/:id/messages')
  async postMessage(
    @Param('id') channelId: string,
    @Req() req: any,
    @Body() dto: PostMessageDto,
  ) {
    return this.collaborationService.postMessage(channelId, req.user.id, dto);
  }

  @Patch('messages/:messageId')
  async editMessage(
    @Param('messageId') messageId: string,
    @Req() req: any,
    @Body() body: { content: string },
  ) {
    return this.collaborationService.editMessage(messageId, req.user.id, body.content);
  }

  @Post('messages/:messageId/reactions')
  async toggleReaction(
    @Param('messageId') messageId: string,
    @Req() req: any,
    @Body() body: { emoji: string },
  ) {
    if (!body?.emoji) throw new BadRequestException('emoji is required');
    return this.collaborationService.toggleReaction(messageId, req.user.id, body.emoji);
  }

  @Post('messages/:messageId/pin')
  async togglePin(@Param('messageId') messageId: string, @Req() req: any) {
    return this.collaborationService.togglePinMessage(messageId, req.user.id);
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
