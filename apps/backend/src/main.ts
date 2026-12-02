import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from './app.module';
import { configureNestApp } from './app-bootstrap';

async function bootstrap() {
  const logger = new Logger('KAVENTRA-Bootstrap');
  const app = await NestFactory.create(AppModule);
  configureNestApp(app);

  const port = process.env.PORT || 4000;
  await app.listen(port);
  logger.log(`KAVENTRA Modular Monolith API running on http://localhost:${port}/api/v1`);
  logger.log(`OpenAPI Swagger Documentation available at http://localhost:${port}/api/docs`);
}

bootstrap();
