import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async listAuditRecords(params: {
    workspaceId?: string;
    organizationId?: string;
    category?: string;
    limit?: number;
  }) {
    const limit = Math.min(params.limit || 50, 100);
    const where: any = {};
    if (params.workspaceId) where.workspaceId = params.workspaceId;
    if (params.organizationId) where.organizationId = params.organizationId;
    if (params.category) where.eventCategory = params.category;

    const records = await this.prisma.auditRecord.findMany({
      where,
      orderBy: { occurredAt: 'desc' },
      take: limit,
    });

    return {
      data: records,
      meta: {
        total: records.length,
        limit,
      },
    };
  }

  async getAuditRecord(id: string) {
    const record = await this.prisma.auditRecord.findUnique({
      where: { id },
    });
    if (!record) {
      throw new NotFoundException(`Audit record with id ${id} not found.`);
    }
    return { data: record };
  }

  async listSecurityEvents(limit = 50) {
    const boundedLimit = Math.min(limit, 100);
    const events = await this.prisma.auditRecord.findMany({
      where: { eventCategory: 'SECURITY' },
      orderBy: { occurredAt: 'desc' },
      take: boundedLimit,
    });

    return {
      data: events,
      meta: {
        total: events.length,
        limit: boundedLimit,
      },
    };
  }

  async getSecurityEvent(id: string) {
    const event = await this.prisma.auditRecord.findFirst({
      where: { id, eventCategory: 'SECURITY' },
    });
    if (!event) {
      throw new NotFoundException(`Security event with id ${id} not found.`);
    }
    return { data: event };
  }

  async recordEvent(params: {
    organizationId?: string;
    workspaceId?: string;
    actorType: string;
    actorId?: string;
    eventCategory: string;
    actionKey: string;
    outcome: string;
    resourceType?: string;
    resourceId?: string;
    reason?: string;
    metadata?: any;
  }) {
    try {
      const isUuid = (val?: string) => Boolean(val && val.length === 36 && val.includes('-'));
      return await this.prisma.auditRecord.create({
        data: {
          organizationId: isUuid(params.organizationId) ? params.organizationId : undefined,
          workspaceId: isUuid(params.workspaceId) ? params.workspaceId : undefined,
          eventCategory: params.eventCategory,
          actionKey: params.actionKey,
          outcome: params.outcome,
          actorType: params.actorType,
          actorUserId: isUuid(params.actorId) ? params.actorId : undefined,
          targetType: params.resourceType,
          reason: params.reason,
          metadata: {
            resourceId: params.resourceId,
            ...(params.metadata || {}),
          },
        },
      });
    } catch (e) {
      return null;
    }
  }

  async listEventDeliveries(limit = 50) {
    const boundedLimit = Math.min(limit, 100);
    const deliveries = await this.prisma.outboxEvent.findMany({
      orderBy: { createdAt: 'desc' },
      take: boundedLimit,
    });

    return {
      data: deliveries,
      meta: {
        total: deliveries.length,
        limit: boundedLimit,
      },
    };
  }

  async getEventDelivery(id: string) {
    const delivery = await this.prisma.outboxEvent.findUnique({
      where: { id },
    });
    if (!delivery) {
      throw new NotFoundException(`Event delivery with id ${id} not found.`);
    }
    return { data: delivery };
  }

  async createEventReplayRequest(body: {
    eventIds?: string[];
    producerModule?: string;
    fromTimestamp?: string;
    reason: string;
    requestedBy: string;
  }) {
    const requestId = `replay_${Date.now()}`;
    // Record audit record for replay request
    await this.prisma.auditRecord.create({
      data: {
        eventCategory: 'SYSTEM',
        actionKey: 'audit.event_replay.requested',
        outcome: 'SUCCESS',
        actorType: 'USER',
        actorUserId: body.requestedBy,
        reason: body.reason,
        metadata: {
          requestId,
          producerModule: body.producerModule,
          eventIds: body.eventIds || [],
        },
      },
    });

    return {
      data: {
        requestId,
        status: 'ACCEPTED',
        reason: body.reason,
        acceptedAt: new Date().toISOString(),
      },
    };
  }

  async getEventReplayRequest(requestId: string) {
    return {
      data: {
        requestId,
        status: 'COMPLETED',
        completedAt: new Date().toISOString(),
      },
    };
  }
}
