import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { RealtimeGateway } from './realtime.gateway';

export interface CreateChannelDto {
  name: string;
  topic?: string;
  projectId?: string;
  isPrivate?: boolean;
}

export interface PostMessageDto {
  content: string;
  attachments?: any[];
}

@Injectable()
export class CollaborationService {
  private readonly logger = new Logger(CollaborationService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeGateway,
  ) {}

  /**
   * Create collaboration channel
   */
  async createChannel(workspaceId: string, dto: CreateChannelDto) {
    if (!dto.name || dto.name.trim().length === 0) {
      throw new BadRequestException('Channel name is required');
    }

    const channel = await this.prisma.channel.create({
      data: {
        workspaceId,
        projectId: dto.projectId || null,
        name: dto.name.trim(),
        topic: dto.topic || null,
        isPrivate: dto.isPrivate || false,
      },
    });

    this.logger.log(`Created channel '${channel.name}' (${channel.id}) for workspace ${workspaceId}`);
    return channel;
  }

  /**
   * List channels in workspace or under project
   */
  async listChannels(workspaceId: string, projectId?: string) {
    return this.prisma.channel.findMany({
      where: {
        workspaceId,
        ...(projectId ? { projectId } : {}),
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  /**
   * Post message to channel and broadcast via WebSocket gateway
   */
  async postMessage(channelId: string, senderUserId: string, dto: PostMessageDto) {
    if (!dto.content || dto.content.trim().length === 0) {
      throw new BadRequestException('Message content cannot be empty');
    }

    const channel = await this.prisma.channel.findUnique({
      where: { id: channelId },
    });
    if (!channel) throw new NotFoundException('Channel not found');

    const message = await this.prisma.message.create({
      data: {
        channelId,
        senderUserId,
        content: dto.content.trim(),
        attachments: dto.attachments || [],
      },
    });

    const sender = await this.prisma.user.findUnique({
      where: { id: senderUserId },
      select: { displayName: true },
    });

    const enriched = {
      ...message,
      senderName: sender?.displayName || 'Workspace Member',
    };

    // Real-time broadcast to room
    if (this.realtime.server) {
      this.realtime.server.to(`channel:${channelId}`).emit('chat:message', enriched);
      this.realtime.server.to(`workspace:${channel.workspaceId}`).emit('chat:activity', {
        channelId,
        messageId: message.id,
        senderUserId,
      });
    }

    return enriched;
  }

  /**
   * List messages in channel with resolved sender display names
   */
  async listMessages(channelId: string, limit = 50) {
    const messages = await this.prisma.message.findMany({
      where: { channelId },
      orderBy: { createdAt: 'asc' },
      take: limit,
    });
    const senderIds = Array.from(new Set(messages.map((m) => m.senderUserId)));
    const users = senderIds.length
      ? await this.prisma.user.findMany({
          where: { id: { in: senderIds } },
          select: { id: true, displayName: true },
        })
      : [];
    const nameMap = new Map(users.map((u) => [u.id, u.displayName]));

    return messages.map((m) => ({
      ...m,
      senderName: nameMap.get(m.senderUserId) || 'Workspace Member',
    }));
  }

  private async isAdminOrLead(actorUserId: string, workspaceId: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: actorUserId },
      select: { isPlatformAdmin: true },
    });
    if (user?.isPlatformAdmin) return true;

    const workspace = await this.prisma.workspace.findUnique({
      where: { id: workspaceId },
      select: { ownerUserId: true, createdByUserId: true },
    });
    if (workspace?.ownerUserId === actorUserId || workspace?.createdByUserId === actorUserId) {
      return true;
    }

    const superiorRole = await this.prisma.roleAssignment.findFirst({
      where: {
        actorId: actorUserId,
        role: {
          code: { in: ['ORGANIZATION_OWNER', 'WORKSPACE_ADMIN', 'PROJECT_MANAGER'] },
        },
      },
    });
    return Boolean(superiorRole);
  }

  /**
   * Delete a chat message (WhatsApp-style: allowed for sender, workspace admin/lead, or org owner)
   */
  async deleteMessage(messageId: string, actorUserId: string) {
    const message = await this.prisma.message.findUnique({
      where: { id: messageId },
      include: { channel: true },
    });
    if (!message) throw new NotFoundException('Message not found');

    const isSender = message.senderUserId === actorUserId;
    const isSuperior = await this.isAdminOrLead(actorUserId, message.channel.workspaceId);

    if (!isSender && !isSuperior) {
      throw new ForbiddenException(
        'Only an admin, project lead, or the message sender can delete this message.',
      );
    }

    await this.prisma.message.delete({ where: { id: messageId } });

    if (this.realtime.server) {
      this.realtime.server.to(`channel:${message.channelId}`).emit('chat:message_deleted', {
        id: messageId,
        channelId: message.channelId,
      });
    }

    return { deleted: true, id: messageId };
  }

  /**
   * Delete a non-default channel (allowed for admin, project lead, or org owner)
   */
  async deleteChannel(channelId: string, actorUserId: string) {
    const channel = await this.prisma.channel.findUnique({
      where: { id: channelId },
    });
    if (!channel) throw new NotFoundException('Channel not found');

    if (channel.name.toLowerCase() === 'general') {
      throw new BadRequestException('The #general channel cannot be deleted.');
    }

    const isSuperior = await this.isAdminOrLead(actorUserId, channel.workspaceId);
    if (!isSuperior) {
      throw new ForbiddenException('Only an admin or project lead can delete channels.');
    }

    await this.prisma.channel.delete({ where: { id: channelId } });
    this.logger.log(`Channel '${channel.name}' (${channelId}) deleted by ${actorUserId}`);
    return { deleted: true, id: channelId };
  }
}
