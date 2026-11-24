import { Module, Global } from '@nestjs/common';
import { RealtimeGateway } from './realtime.gateway';
import { CollaborationService } from './collaboration.service';
import { CollaborationController } from './collaboration.controller';
import { PrismaService } from '../common/prisma.service';

@Global()
@Module({
  controllers: [CollaborationController],
  providers: [RealtimeGateway, CollaborationService, PrismaService],
  exports: [RealtimeGateway, CollaborationService],
})
export class CollaborationModule { }
