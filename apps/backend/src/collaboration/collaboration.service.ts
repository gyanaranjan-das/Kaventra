import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { RealtimeGateway } from './realtime.gateway';

export type ChannelScope =
  | 'ORGANIZATION'
  | 'WORKSPACE'
  | 'TEAM'
  | 'PROJECT'
  | 'PRIVATE'
  | 'ANNOUNCEMENT';

export type HistoryVisibility = 'ALL' | 'FROM_JOIN' | 'DAYS_30';

export interface CreateChannelDto {
  name: string;
  topic?: string;
  projectId?: string;
  isPrivate?: boolean;
  scope?: ChannelScope;
  historyVisibility?: HistoryVisibility;
  clientVisible?: boolean;
}

export interface UpdateChannelSettingsDto {
  scope?: ChannelScope;
  historyVisibility?: HistoryVisibility;
  clientVisible?: boolean;
  topic?: string;
}

export interface PostMessageDto {
  content: string;
  attachments?: any[];
  replyTo?: { id: string; senderName: string; content: string } | null;
  parentMessageId?: string | null;
}

interface MessageMeta {
  __meta: true;
  replyTo?: { id: string; senderName: string; content: string } | null;
  parentMessageId?: string | null;
  editedAt?: string | null;
  pinned?: boolean;
  reactions?: Record<string, string[]>;
}

@Injectable()
export class CollaborationService {
  private readonly logger = new Logger(CollaborationService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeGateway,
  ) {}

  private extractMetaAndFiles(rawAttachments: any): {
    meta: MessageMeta;
    files: any[];
  } {
    const arr = Array.isArray(rawAttachments) ? rawAttachments : [];
    const metaItem = arr.find((a) => a && typeof a === 'object' && a.__meta === true);
    const files = arr.filter((a) => !a || a.__meta !== true);
    return {
      meta: metaItem || { __meta: true, reactions: {}, pinned: false },
      files,
    };
  }

  private packAttachments(files: any[], meta: MessageMeta): any[] {
    return [...files, { ...meta, __meta: true }];
  }

  private formatMessage(m: any, senderName: string) {
    const { meta, files } = this.extractMetaAndFiles(m.attachments);
    return {
      ...m,
      attachments: files,
      senderName,
      replyTo: meta.replyTo || null,
      parentMessageId: meta.parentMessageId || null,
      editedAt: meta.editedAt || null,
      pinned: Boolean(meta.pinned),
      reactions: meta.reactions || {},
    };
  }

  async listChatMembers() {
    const users = await this.prisma.user.findMany({
      where: { accountStatus: 'ACTIVE', deactivatedAt: null },
      include: { emails: { where: { isPrimary: true }, take: 1 } },
      orderBy: { displayName: 'asc' },
    });
    return users.map((u) => ({
      id: u.id,
      displayName: u.displayName,
      email: u.emails[0]?.email || '',
    }));
  }

  async createChannel(workspaceId: string, dto: CreateChannelDto) {
    if (!dto.name || dto.name.trim().length === 0) {
      throw new BadRequestException('Channel name is required');
    }

    const allowedScopes: ChannelScope[] = [
      'ORGANIZATION',
      'WORKSPACE',
      'TEAM',
      'PROJECT',
      'PRIVATE',
      'ANNOUNCEMENT',
    ];
    const allowedHistory: HistoryVisibility[] = ['ALL', 'FROM_JOIN', 'DAYS_30'];

    const scope: ChannelScope =
      dto.scope && allowedScopes.includes(dto.scope)
        ? dto.scope
        : dto.isPrivate
          ? 'PRIVATE'
          : dto.projectId
            ? 'PROJECT'
            : 'WORKSPACE';

    const historyVisibility: HistoryVisibility =
      dto.historyVisibility && allowedHistory.includes(dto.historyVisibility)
        ? dto.historyVisibility
        : 'ALL';

    const channel = await this.prisma.channel.create({
      data: {
        workspaceId,
        projectId: dto.projectId || null,
        name: dto.name.trim(),
        topic: dto.topic || null,
        isPrivate: Boolean(dto.isPrivate || scope === 'PRIVATE'),
        scope,
        historyVisibility,
        clientVisible: Boolean(dto.clientVisible),
      },
    });

    this.logger.log(`Created ${scope} channel '${channel.name}' (${channel.id}) for workspace ${workspaceId}`);
    return channel;
  }

  async updateChannelSettings(
    channelId: string,
    actorUserId: string,
    dto: UpdateChannelSettingsDto,
  ) {
    const channel = await this.prisma.channel.findUnique({ where: { id: channelId } });
    if (!channel) throw new NotFoundException('Channel not found');

    const isSuperior = await this.isAdminOrLead(actorUserId, channel.workspaceId);
    if (!isSuperior) {
      throw new ForbiddenException('Only an admin or project lead can update channel policies.');
    }

    const updated = await this.prisma.channel.update({
      where: { id: channelId },
      data: {
        ...(dto.scope !== undefined ? { scope: dto.scope, isPrivate: dto.scope === 'PRIVATE' ? true : channel.isPrivate } : {}),
        ...(dto.historyVisibility !== undefined ? { historyVisibility: dto.historyVisibility } : {}),
        ...(dto.clientVisible !== undefined ? { clientVisible: Boolean(dto.clientVisible) } : {}),
        ...(dto.topic !== undefined ? { topic: dto.topic } : {}),
      },
    });

    await this.prisma.auditRecord.create({
      data: {
        eventCategory: 'COLLABORATION',
        actionKey: 'channel.settings_updated',
        outcome: 'SUCCESS',
        actorType: 'USER',
        actorUserId,
        workspaceId: channel.workspaceId,
        targetType: 'Channel',
        targetId: channelId,
        metadata: {
          scope: updated.scope,
          historyVisibility: updated.historyVisibility,
          clientVisible: updated.clientVisible,
        },
      },
    });

    if (this.realtime.server) {
      this.realtime.server.to(`workspace:${channel.workspaceId}`).emit('chat:channel_updated', updated);
    }

    return updated;
  }

  async createOrGetDmChannel(workspaceId: string, actorUserId: string, targetUserId: string) {
    if (!targetUserId) throw new BadRequestException('targetUserId is required');
    if (targetUserId === actorUserId) {
      throw new BadRequestException('Cannot start a direct message with yourself');
    }
    const pair = [actorUserId, targetUserId].sort();
    const dmKey = `dm:${pair[0]}:${pair[1]}`;

    const existing = await this.prisma.channel.findFirst({
      where: { workspaceId, name: dmKey },
    });
    if (existing) return existing;

    const targetUser = await this.prisma.user.findUnique({
      where: { id: targetUserId },
      select: { displayName: true },
    });
    const actorUser = await this.prisma.user.findUnique({
      where: { id: actorUserId },
      select: { displayName: true },
    });

    return this.prisma.channel.create({
      data: {
        workspaceId,
        name: dmKey,
        topic: `${actorUser?.displayName || 'User'} & ${targetUser?.displayName || 'User'}`,
        isPrivate: true,
      },
    });
  }

  async listChannels(workspaceId: string, projectId?: string) {
    return this.prisma.channel.findMany({
      where: {
        workspaceId,
        ...(projectId ? { projectId } : {}),
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async postMessage(channelId: string, senderUserId: string, dto: PostMessageDto) {
    if (!dto.content || dto.content.trim().length === 0) {
      throw new BadRequestException('Message content cannot be empty');
    }

    const channel = await this.prisma.channel.findUnique({
      where: { id: channelId },
    });
    if (!channel) throw new NotFoundException('Channel not found');

    if (channel.scope === 'ANNOUNCEMENT') {
      const canAnnounce = await this.isAdminOrLead(senderUserId, channel.workspaceId);
      if (!canAnnounce) {
        throw new ForbiddenException(
          'Only workspace admins or project leads can post in announcement channels.',
        );
      }
    }

    const files = Array.isArray(dto.attachments) ? dto.attachments : [];
    const packed = this.packAttachments(files, {
      __meta: true,
      replyTo: dto.replyTo || null,
      parentMessageId: dto.parentMessageId || null,
      editedAt: null,
      pinned: false,
      reactions: {},
    });

    const message = await this.prisma.message.create({
      data: {
        channelId,
        senderUserId,
        content: dto.content.trim(),
        attachments: packed,
      },
    });

    const sender = await this.prisma.user.findUnique({
      where: { id: senderUserId },
      select: { displayName: true },
    });

    const enriched = this.formatMessage(message, sender?.displayName || 'Workspace Member');

    if (this.realtime.server) {
      this.realtime.server.to(`channel:${channelId}`).emit('chat:message', enriched);
      this.realtime.server.to(`workspace:${channel.workspaceId}`).emit('chat:activity', {
        channelId,
        channelName: channel.name,
        messageId: message.id,
        senderUserId,
        senderName: enriched.senderName,
        content: enriched.content,
      });
    }

    return enriched;
  }

  async listMessages(channelId: string, limit = 100, actorUserId?: string) {
    const channel = await this.prisma.channel.findUnique({ where: { id: channelId } });
    let minCreatedAt: Date | undefined;

    if (channel?.historyVisibility === 'DAYS_30') {
      minCreatedAt = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    } else if (channel?.historyVisibility === 'FROM_JOIN' && actorUserId) {
      const isSuperior = await this.isAdminOrLead(actorUserId, channel.workspaceId);
      if (!isSuperior) {
        const membership = await this.prisma.workspaceMembership.findFirst({
          where: { workspaceId: channel.workspaceId, userId: actorUserId },
          select: { joinedAt: true, createdAt: true },
        });
        if (membership) {
          minCreatedAt = membership.joinedAt || membership.createdAt;
        }
      }
    }

    const messages = await this.prisma.message.findMany({
      where: {
        channelId,
        deletedAt: null,
        ...(minCreatedAt ? { createdAt: { gte: minCreatedAt } } : {}),
      },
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

    return messages.map((m) =>
      this.formatMessage(m, nameMap.get(m.senderUserId) || 'Workspace Member'),
    );
  }

  async editMessage(messageId: string, actorUserId: string, content: string) {
    if (!content || !content.trim()) {
      throw new BadRequestException('Edited content cannot be empty');
    }
    const message = await this.prisma.message.findUnique({ where: { id: messageId } });
    if (!message) throw new NotFoundException('Message not found');
    if (message.senderUserId !== actorUserId) {
      throw new ForbiddenException('You can only edit your own messages.');
    }

    const { meta, files } = this.extractMetaAndFiles(message.attachments);
    meta.editedAt = new Date().toISOString();

    const updated = await this.prisma.message.update({
      where: { id: messageId },
      data: {
        content: content.trim(),
        attachments: this.packAttachments(files, meta),
      },
    });

    const sender = await this.prisma.user.findUnique({
      where: { id: updated.senderUserId },
      select: { displayName: true },
    });
    const enriched = this.formatMessage(updated, sender?.displayName || 'Workspace Member');

    if (this.realtime.server) {
      this.realtime.server.to(`channel:${updated.channelId}`).emit('chat:message_updated', enriched);
    }

    return enriched;
  }

  async toggleReaction(messageId: string, actorUserId: string, emoji: string) {
    const message = await this.prisma.message.findUnique({ where: { id: messageId } });
    if (!message) throw new NotFoundException('Message not found');

    const { meta, files } = this.extractMetaAndFiles(message.attachments);
    const reactions = { ...(meta.reactions || {}) };
    const existingUsers = new Set(reactions[emoji] || []);
    if (existingUsers.has(actorUserId)) {
      existingUsers.delete(actorUserId);
    } else {
      existingUsers.add(actorUserId);
    }
    if (existingUsers.size === 0) {
      delete reactions[emoji];
    } else {
      reactions[emoji] = Array.from(existingUsers);
    }
    meta.reactions = reactions;

    const updated = await this.prisma.message.update({
      where: { id: messageId },
      data: { attachments: this.packAttachments(files, meta) },
    });

    const sender = await this.prisma.user.findUnique({
      where: { id: updated.senderUserId },
      select: { displayName: true },
    });
    const enriched = this.formatMessage(updated, sender?.displayName || 'Workspace Member');

    if (this.realtime.server) {
      this.realtime.server.to(`channel:${updated.channelId}`).emit('chat:message_updated', enriched);
    }

    return enriched;
  }

  async togglePinMessage(messageId: string, actorUserId: string) {
    const message = await this.prisma.message.findUnique({
      where: { id: messageId },
      include: { channel: true },
    });
    if (!message) throw new NotFoundException('Message not found');

    const isSender = message.senderUserId === actorUserId;
    const isSuperior = await this.isAdminOrLead(actorUserId, message.channel.workspaceId);
    if (!isSender && !isSuperior) {
      throw new ForbiddenException('Only admins, leads, or the sender can pin messages.');
    }

    const { meta, files } = this.extractMetaAndFiles(message.attachments);
    meta.pinned = !meta.pinned;

    const updated = await this.prisma.message.update({
      where: { id: messageId },
      data: { attachments: this.packAttachments(files, meta) },
    });

    const sender = await this.prisma.user.findUnique({
      where: { id: updated.senderUserId },
      select: { displayName: true },
    });
    const enriched = this.formatMessage(updated, sender?.displayName || 'Workspace Member');

    if (this.realtime.server) {
      this.realtime.server.to(`channel:${updated.channelId}`).emit('chat:message_updated', enriched);
    }

    return enriched;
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

    const retentionUntil = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);

    await this.prisma.message.update({
      where: { id: messageId },
      data: {
        deletedAt: new Date(),
        deletedByUserId: actorUserId,
        retentionUntil,
      },
    });

    await this.prisma.auditRecord.create({
      data: {
        eventCategory: 'COLLABORATION',
        actionKey: 'message.soft_deleted',
        outcome: 'SUCCESS',
        actorType: 'USER',
        actorUserId,
        workspaceId: message.channel.workspaceId,
        targetType: 'Message',
        targetId: messageId,
        metadata: {
          channelId: message.channelId,
          originalSenderId: message.senderUserId,
          retentionUntil: retentionUntil.toISOString(),
        },
      },
    });

    if (this.realtime.server) {
      this.realtime.server.to(`channel:${message.channelId}`).emit('chat:message_deleted', {
        id: messageId,
        channelId: message.channelId,
      });
    }

    return { deleted: true, softDeleted: true, retentionUntil: retentionUntil.toISOString(), id: messageId };
  }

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
