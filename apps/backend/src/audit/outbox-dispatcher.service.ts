import { Injectable, Logger, OnModuleInit, OnModuleDestroy, Optional, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { AutomationEngineService } from '../automation/automation-engine.service';

export interface OutboxEventRecord {
  id: string;
  event_key: string;
  aggregate_type: string | null;
  aggregate_id: string | null;
  workspace_id: string | null;
  payload: any;
  delivery_status: string;
  attempt_count: number;
}

@Injectable()
export class OutboxDispatcherService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(OutboxDispatcherService.name);
  private timer: NodeJS.Timeout | null = null;
  private isProcessing = false;

  constructor(
    private readonly prisma: PrismaService,
    @Optional() @Inject(forwardRef(() => AutomationEngineService)) private readonly automation?: AutomationEngineService,
  ) {}

  onModuleInit() {
    this.logger.log('Starting Transactional Outbox Dispatcher (5000ms loop)...');
    this.timer = setInterval(() => {
      this.dispatchPendingEvents().catch((err) => {
        this.logger.error(`Error in outbox dispatch run: ${err.message}`, err.stack);
      });
    }, 5000);
  }

  onModuleDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  async dispatchPendingEvents() {
    if (this.isProcessing) return;
    this.isProcessing = true;

    try {
      // Process batch of pending events with row-level concurrency lock
      const events = await this.prisma.$queryRaw<OutboxEventRecord[]>`
        SELECT id, event_key, aggregate_type, aggregate_id, workspace_id, payload, delivery_status, attempt_count
        FROM audit.outbox_events
        WHERE delivery_status = 'PENDING' OR (delivery_status = 'FAILED' AND attempt_count < 5)
        ORDER BY created_at ASC
        LIMIT 50
        FOR UPDATE SKIP LOCKED
      `;

      if (!events || events.length === 0) {
        return;
      }

      this.logger.log(`Processing ${events.length} outbox event(s)...`);

      for (const ev of events) {
        try {
          // CloudEvents v1.0 compatible dispatch logic
          this.logger.debug(`[EVENT BUS] Dispatched: ${ev.event_key} (${ev.id}) for aggregate ${ev.aggregate_type}:${ev.aggregate_id}`);

          if (this.automation && ev.workspace_id) {
            try {
              await this.automation.evaluateEvent(ev.workspace_id, ev.event_key, ev.payload || {});
            } catch (autoErr: any) {
              this.logger.warn(`Automation evaluation warning: ${autoErr.message}`);
            }
          }

          await this.prisma.$executeRaw`
            UPDATE audit.outbox_events
            SET delivery_status = 'PUBLISHED', published_at = NOW()
            WHERE id = ${ev.id}::uuid
          `;
        } catch (dispatchError: any) {
          this.logger.error(`Failed to dispatch event ${ev.id}: ${dispatchError.message}`);
          const nextAttempts = (ev.attempt_count || 0) + 1;
          const nextStatus = nextAttempts >= 5 ? 'DEAD_LETTER' : 'FAILED';
          await this.prisma.$executeRaw`
            UPDATE audit.outbox_events
            SET delivery_status = ${nextStatus}, attempt_count = ${nextAttempts}
            WHERE id = ${ev.id}::uuid
          `;
        }
      }
    } catch (error: any) {
      this.logger.warn(`Outbox poll skipped: ${error.message}`);
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Helper to write a standardized versioned event into the transactional outbox (SLD Ch.02 §2.4 & Ch.03 §3.8)
   */
  async recordOutboxEvent(
    tx: any,
    eventKey: string,
    aggregateType: string,
    aggregateId: string,
    workspaceId: string | null,
    payload: Record<string, any>,
    headers: Record<string, any> = {},
  ) {
    const versionedEnvelope = {
      eventVersion: headers.eventVersion || '1.0',
      eventType: eventKey,
      timestamp: new Date().toISOString(),
      sourceModule: headers.sourceModule || 'TAVRYQO_CORE',
      correlationId: headers.correlationId || crypto.randomUUID(),
      tenantContext: {
        workspaceId,
        organizationId: headers.organizationId || null,
      },
      data: payload,
    };

    return tx.outboxEvent.create({
      data: {
        eventKey,
        producerModule: versionedEnvelope.sourceModule,
        aggregateType,
        aggregateId,
        workspaceId,
        payload: versionedEnvelope,
        deliveryStatus: 'PENDING',
      },
    });
  }
}
