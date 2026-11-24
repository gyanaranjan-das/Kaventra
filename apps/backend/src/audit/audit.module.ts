import { Module, Global } from '@nestjs/common';
import { OutboxDispatcherService } from './outbox-dispatcher.service';

@Global()
@Module({
  providers: [OutboxDispatcherService],
  exports: [OutboxDispatcherService],
})
export class AuditModule {}
