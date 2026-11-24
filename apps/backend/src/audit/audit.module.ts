import { Module, Global } from '@nestjs/common';
import { OutboxDispatcherService } from './outbox-dispatcher.service';
import { PrismaService } from '../common/prisma.service';

@Global()
@Module({
  providers: [OutboxDispatcherService, PrismaService],
  exports: [OutboxDispatcherService],
})
export class AuditModule {}
