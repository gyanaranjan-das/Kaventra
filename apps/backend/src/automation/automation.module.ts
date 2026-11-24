import { Module, Global } from '@nestjs/common';
import { AutomationEngineService } from './automation-engine.service';
import { AutomationController } from './automation.controller';
import { PrismaService } from '../common/prisma.service';

@Global()
@Module({
  controllers: [AutomationController],
  providers: [AutomationEngineService, PrismaService],
  exports: [AutomationEngineService],
})
export class AutomationModule {}
