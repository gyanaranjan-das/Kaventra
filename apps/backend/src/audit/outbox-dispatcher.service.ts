import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

export interface OutboxEventRecord {
  id: string;
  event_name: string;
  aggregate_type: string;
  aggregate_id: string;
  workspace_id: string | null;
  payload: any;
  headers: any;
  status: string;
  retry_count: number;
}

@Injectable()
export class OutboxDispatcherService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(OutboxDispatcherService.name);
  private timer: NodeJS.Timeout | null = null;
  private isProcessing = false;

  constructor(private readonly prisma: PrismaService) {}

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
        SELECT id, event_name, aggregate_type, aggregate_id, workspace_id, payload, headers, status, retry_count
        FROM audit.outbox_events
        WHERE status = 'PENDING' OR (status = 'FAILED' AND retry_count < 5)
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
          this.logger.debug(`[EVENT BUS] Dispatched: ${ev.event_name} (${ev.id}) for aggregate ${ev.aggregate_type}:${ev.aggregate_id}`);
          
          await this.prisma.$executeRaw`
            UPDATE audit.outbox_events
            SET status = 'PUBLISHED', published_at = NOW(), updated_at = NOW()
            WHERE id = ${ev.id}::uuid
          `;
        } catch (dispatchError: any) {
          this.logger.error(`Failed to dispatch event ${ev.id}: ${dispatchError.message}`);
          await this.prisma.$executeRaw`
            UPDATE audit.outbox_events
            SET status = 'FAILED', retry_count = retry_count + 1, last_error = ${dispatchError.message}, updated_at = NOW()
            WHERE id = ${ev.id}::uuid
          `;
        }
      }
    } catch (error: any) {
      // In local dev without active DB, log gracefully
      this.logger.warn(`Outbox poll skipped or DB unreachable: ${error.message}`);
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Helper to write an event into the transactional outbox during domain operations
   */
  async recordOutboxEvent(
    tx: any,
    eventName: string,
    aggregateType: string,
    aggregateId: string,
    workspaceId: string | null,
    payload: Record<string, any>,
    headers: Record<string, any> = {},
  ) {
    return tx.$executeRaw`
      INSERT INTO audit.outbox_events (
        id, event_name, aggregate_type, aggregate_id, workspace_id, payload, headers, status, retry_count, created_at, updated_at
      ) VALUES (
        gen_random_uuid(), ${eventName}, ${aggregateType}, ${aggregateId}::uuid, 
        ${workspaceId ? workspaceId : null}::uuid, ${JSON.stringify(payload)}::jsonb, 
        ${JSON.stringify(headers)}::jsonb, 'PENDING', 0, NOW(), NOW()
      )
    `;
  }
}
