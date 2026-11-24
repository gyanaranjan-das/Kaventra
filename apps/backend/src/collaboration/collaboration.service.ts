import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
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

    // Real-time broadcast to room
    if (this.realtime.server) {
      this.realtime.server.to(`channel:${channelId}`).emit('chat:message', message);
      this.realtime.server.to(`workspace:${channel.workspaceId}`).emit('chat:activity', {
        channelId,
        messageId: message.id,
        senderUserId,
      });
    }

    return message;
  }

  /**
   * List messages in channel
   */
  async listMessages(channelId: string, limit = 50) {
    return this.prisma.message.findMany({
      where: { channelId },
      orderBy: { createdAt: 'asc' },
      take: limit,
    });
  }
}
