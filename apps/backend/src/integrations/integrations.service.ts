import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import * as crypto from 'crypto';

@Injectable()
export class IntegrationsService {
  constructor(private readonly prisma: PrismaService) {}

  async listDefinitions() {
    const definitions = await this.prisma.integrationDefinition.findMany({
      where: { isEnabled: true },
      orderBy: { name: 'asc' },
    });

    if (definitions.length === 0) {
      return [
        { providerKey: 'slack', name: 'Slack', category: 'COMMUNICATION', authType: 'OAUTH2' },
        { providerKey: 'github', name: 'GitHub', category: 'DEVELOPER', authType: 'GITHUB_APP' },
        { providerKey: 'google_workspace', name: 'Google Workspace', category: 'PRODUCTIVITY', authType: 'OAUTH2' },
        { providerKey: 'microsoft_365', name: 'Microsoft 365', category: 'PRODUCTIVITY', authType: 'OAUTH2' },
        { providerKey: 'figma', name: 'Figma', category: 'DESIGN', authType: 'OAUTH2' },
        { providerKey: 'zoom', name: 'Zoom', category: 'MEETINGS', authType: 'OAUTH2' },
      ];
    }
    return definitions;
  }

  async listConnections(organizationId: string) {
    return this.prisma.integrationConnection.findMany({
      where: { organizationId },
      include: {
        definition: true,
        syncStates: true,
      },
      orderBy: { connectedAt: 'desc' },
    });
  }

  async connectProvider(data: {
    organizationId: string;
    workspaceId?: string;
    providerKey: string;
    accountIdentifier?: string;
    connectedBy: string;
  }) {
    await this.prisma.integrationDefinition.upsert({
      where: { providerKey: data.providerKey },
      update: {},
      create: {
        providerKey: data.providerKey,
        name: data.providerKey.toUpperCase(),
        category: 'CUSTOM',
        authType: 'OAUTH2',
      },
    });

    return this.prisma.integrationConnection.create({
      data: {
        organizationId: data.organizationId,
        workspaceId: data.workspaceId,
        providerKey: data.providerKey,
        accountIdentifier: data.accountIdentifier || 'connected-account',
        connectedBy: data.connectedBy,
        status: 'CONNECTED',
      },
      include: { definition: true },
    });
  }

  async disconnectProvider(organizationId: string, connectionId: string) {
    const conn = await this.prisma.integrationConnection.findUnique({ where: { id: connectionId } });
    if (!conn || conn.organizationId !== organizationId) {
      throw new NotFoundException('Integration connection not found');
    }
    return this.prisma.integrationConnection.update({
      where: { id: connectionId },
      data: { status: 'DISCONNECTED' },
    });
  }

  async listWebhooks(organizationId: string) {
    return this.prisma.webhookSubscription.findMany({
      where: { organizationId },
      include: {
        deliveries: { orderBy: { createdAt: 'desc' }, take: 5 },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async registerWebhook(
    organizationId: string,
    dto: { endpointUrl: string; subscribedEvents?: string[]; secret?: string },
  ) {
    const rawSecret = dto.secret?.trim() || `whsec_${crypto.randomBytes(16).toString('hex')}`;
    const secretHash = crypto.createHash('sha256').update(rawSecret).digest('hex');
    const created = await this.prisma.webhookSubscription.create({
      data: {
        ownerType: 'ORGANIZATION',
        organizationId,
        endpointUrl: dto.endpointUrl.trim(),
        secretHash,
        subscribedEvents: Array.isArray(dto.subscribedEvents) && dto.subscribedEvents.length > 0
          ? dto.subscribedEvents
          : ['*'],
        isActive: true,
      },
    });
    return { ...created, signingSecret: rawSecret };
  }

  async deleteWebhook(organizationId: string, id: string) {
    const sub = await this.prisma.webhookSubscription.findUnique({ where: { id } });
    if (!sub || sub.organizationId !== organizationId) {
      throw new NotFoundException('Webhook subscription not found');
    }
    await this.prisma.webhookSubscription.delete({ where: { id } });
    return { deleted: true, id };
  }

  async recordIncomingWebhook(providerKey: string, eventType: string, payload: any) {
    const eventId = payload?.eventId || payload?.id || crypto.randomUUID();
    return this.prisma.webhookIncomingEvent.upsert({
      where: { providerKey_eventId: { providerKey, eventId: String(eventId) } },
      update: { payload: payload || {}, eventType },
      create: {
        providerKey,
        eventId: String(eventId),
        eventType: eventType || 'external.event',
        payload: payload || {},
        isProcessed: true,
        processedAt: new Date(),
      },
    });
  }
}
