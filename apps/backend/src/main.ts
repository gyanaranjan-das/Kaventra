import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { CorrelationInterceptor } from './common/interceptors/correlation.interceptor';
import { ProblemDetailsFilter } from './common/filters/problem-details.filter';

async function bootstrap() {
  const logger = new Logger('KAVENTRA-Bootstrap');
  const app = await NestFactory.create(AppModule);

  // Global correlation interceptor and RFC 7807 problem details filter
  app.useGlobalInterceptors(new CorrelationInterceptor());
  app.useGlobalFilters(new ProblemDetailsFilter());

  // Security Headers Middleware (TVQ-SEC-001 Section 10.5)
  app.use((req: any, res: any, next: any) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; img-src 'self' data: https:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self' http://localhost:* ws://localhost:* https:;"
    );
    next();
  });

  // Environment-driven CORS configuration
  const allowedOrigins = process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean)
    : [
        'http://localhost:3000', // KAVENTRA Web (Landing + Auth + Organization Workspace)
        'http://localhost:3001', // Client Portal
        'http://localhost:3002', // Platform Super Admin
      ];

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
  });

  // OpenAPI 3.1 Swagger Documentation Setup
  const config = new DocumentBuilder()
    .setTitle('KAVENTRA Modular Monolith API')
    .setDescription('Enterprise multi-tenant project management, resource scheduling and collaboration SaaS API.')
    .setVersion('1.0.0')
    .addTag('Identity & Auth', 'Registration, login, sessions, and passkeys')
    .addTag('Organizations & Workspaces', 'Multi-tenant hierarchy and invitations')
    .addTag('Authorization & Policies', 'RBAC, scoped assignments, resource grants')
    .addTag('Projects & Tasks', 'Kanban board, fluid reordering, workflows')
    .addTag('Resources & Storage', 'Timers, timesheets, and S3 upload sessions')
    .addTag('Client Collaboration', 'Portal review cycles and deliverable approvals')
    .addTag('Analytics & Intelligence', 'Dashboards, metric snapshots, aggregates')
    .addTag('Integrations & Webhooks', 'Provider catalogue, OAuth connections, sync state')
    .addTag('Commercial & Billing', 'Plan entitlements, Stripe webhooks, and usage')
    .addTag('Platform Administration', 'Operator consoles, 120m support grants')
    .addTag('Automation & Execution', 'Event evaluation and HMAC-SHA256 delivery')
    .addTag('Audit & Compliance', 'Immutable audit trail, security events, event replay, and outbox delivery')
    .addTag('Realtime Collaboration', 'Channels, real-time messaging, and review decisions')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 4000;
  await app.listen(port);
  logger.log(`KAVENTRA Modular Monolith API running on http://localhost:${port}/api/v1`);
  logger.log(`OpenAPI Swagger Documentation available at http://localhost:${port}/api/docs`);
}

bootstrap();
