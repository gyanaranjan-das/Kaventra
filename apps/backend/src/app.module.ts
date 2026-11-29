import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaService } from './common/prisma.service';
import { TenantContextMiddleware } from './common/tenant-context.middleware';
import { CommonModule } from './common/common.module';
import { IdentityModule } from './identity/identity.module';
import { OrganizationModule } from './organization/organization.module';
import { ProjectsModule } from './projects/projects.module';
import { ResourcesModule } from './resources/resources.module';
import { AuditModule } from './audit/audit.module';
import { ClientModule } from './client/client.module';
import { BillingModule } from './billing/billing.module';
import { PlatformModule } from './platform/platform.module';
import { CollaborationModule } from './collaboration/collaboration.module';
import { AutomationModule } from './automation/automation.module';
import { AuthorizationModule } from './authorization/authorization.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { IntegrationsModule } from './integrations/integrations.module';
import { PrivacyModule } from './privacy/privacy.module';
import { HealthModule } from './health/health.module';
import { ObservabilityModule } from './observability/observability.module';
import { PublicModule } from './public/public.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    CommonModule,
    ObservabilityModule,
    HealthModule,
    IdentityModule,
    OrganizationModule,
    AuthorizationModule,
    ProjectsModule,
    ResourcesModule,
    AuditModule,
    ClientModule,
    BillingModule,
    PlatformModule,
    CollaborationModule,
    AutomationModule,
    AnalyticsModule,
    IntegrationsModule,
    PrivacyModule,
    PublicModule,
  ],
  controllers: [],
  providers: [PrismaService],
  exports: [PrismaService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TenantContextMiddleware).forRoutes('*');
  }
}
