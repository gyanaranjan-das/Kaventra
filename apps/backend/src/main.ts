import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('TAVRYQO-Bootstrap');
  const app = await NestFactory.create(AppModule);

  // CORS configuration for three Next.js applications
  app.enableCors({
    origin: [
      'http://localhost:3000', // Organization Workspace
      'http://localhost:3001', // Client Portal
      'http://localhost:3002', // Platform Super Admin
    ],
    credentials: true,
  });

  // OpenAPI 3.1 Swagger Documentation Setup
  const config = new DocumentBuilder()
    .setTitle('TAVRYQO Modular Monolith API')
    .setDescription('Enterprise multi-tenant project management, resource scheduling and collaboration SaaS API.')
    .setVersion('1.0.0')
    .addTag('Identity & Auth', 'Registration, login, sessions, and passkeys')
    .addTag('Organizations & Workspaces', 'Multi-tenant hierarchy and invitations')
    .addTag('Projects & Tasks', 'Kanban board, fluid reordering, workflows')
    .addTag('Resources & Storage', 'Timers, timesheets, and S3 upload sessions')
    .addTag('Client Collaboration', 'Portal review cycles and deliverable approvals')
    .addTag('Commercial & Billing', 'Plan entitlements, Stripe webhooks, and usage')
    .addTag('Platform Administration', 'Operator consoles, 120m support grants')
    .addTag('Automation & Webhooks', 'Event evaluation and HMAC-SHA256 delivery')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 4000;
  await app.listen(port);
  logger.log(`TAVRYQO Modular Monolith API running on http://localhost:${port}/api/v1`);
  logger.log(`OpenAPI Swagger Documentation available at http://localhost:${port}/api/docs`);
}

bootstrap();
