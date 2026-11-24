import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('TAVRYQO-Bootstrap');
  const app = await NestFactory.create(AppModule);

  // Global prefixes and CORS
  app.setGlobalPrefix('api/v1');
  app.enableCors({
    origin: [
      'http://localhost:3000', // Organization Workspace
      'http://localhost:3001', // Client Portal
      'http://localhost:3002', // Platform Super Admin
    ],
    credentials: true,
  });

  const port = process.env.PORT || 4000;
  await app.listen(port);
  logger.log(`TAVRYQO Modular Monolith API running on http://localhost:${port}/api/v1`);
}

bootstrap();
