import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CommonModule } from '../common/common.module';
import { PrismaService } from '../common/prisma.service';
import { AuditModule } from '../audit/audit.module';
import { AutomationModule } from '../automation/automation.module';
import { AnalyticsModule } from '../analytics/analytics.module';
import { IntegrationsModule } from '../integrations/integrations.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    CommonModule,
    AuditModule,
    AutomationModule,
    AnalyticsModule,
    IntegrationsModule,
  ],
  providers: [PrismaService],
  exports: [PrismaService],
})
export class WorkerModule {}
