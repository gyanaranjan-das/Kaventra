import { Module, Global } from '@nestjs/common';
import { OutboxDispatcherService } from './outbox-dispatcher.service';
import { AuditService } from './audit.service';
import { AuditController } from './audit.controller';
import { PrismaService } from '../common/prisma.service';

@Global()
@Module({
  controllers: [AuditController],
  providers: [OutboxDispatcherService, AuditService, PrismaService],
  exports: [OutboxDispatcherService, AuditService],
})
export class AuditModule {}
