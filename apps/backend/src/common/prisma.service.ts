import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@tavryqo/database';
import { ExecutionContext } from './execution-context';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log('Connected to PostgreSQL successfully.');
    } catch (err) {
      this.logger.warn(`PostgreSQL deferred connection: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.log('Disconnected from PostgreSQL.');
  }

  /**
   * Establishes transaction-scoped PostgreSQL RLS context (SLD Ch.06 §6.6).
   */
  async withTenantContext<T>(
    contextOrWorkspaceId: string | Partial<ExecutionContext>,
    fn: (tx: any) => Promise<T>,
  ): Promise<T> {
    const ctx: Partial<ExecutionContext> =
      typeof contextOrWorkspaceId === 'string'
        ? { workspaceId: contextOrWorkspaceId }
        : contextOrWorkspaceId;

    return this.$transaction(async (tx: any) => {
      if (ctx.workspaceId) {
        await tx.$executeRawUnsafe(`SELECT set_config('app.workspace_id', $1, TRUE);`, ctx.workspaceId);
      }
      if (ctx.organizationId) {
        await tx.$executeRawUnsafe(`SELECT set_config('app.organization_id', $1, TRUE);`, ctx.organizationId);
      }
      if (ctx.userId) {
        await tx.$executeRawUnsafe(`SELECT set_config('app.user_id', $1, TRUE);`, ctx.userId);
      }
      return fn(tx);
    });
  }
}
