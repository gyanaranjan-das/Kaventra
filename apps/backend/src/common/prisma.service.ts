import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@tavryqo/database';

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

  async withTenantContext<T>(workspaceId: string, fn: (tx: any) => Promise<T>): Promise<T> {
    return this.$transaction(async (tx: any) => {
      await tx.$executeRawUnsafe(`SELECT set_config('app.workspace_id', $1, TRUE);`, workspaceId);
      return fn(tx);
    });
  }
}
