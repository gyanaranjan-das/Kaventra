import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { WorkerModule } from './worker.module';

async function bootstrap() {
  const logger = new Logger('KAVENTRA-Worker');
  logger.log('Bootstrapping KAVENTRA Background Worker Runtime...');

  const app = await NestFactory.createApplicationContext(WorkerModule);

  logger.log('KAVENTRA Worker Runtime successfully started. Listening for background jobs and events...');

  // Handle graceful shutdown
  const signals: NodeJS.Signals[] = ['SIGINT', 'SIGTERM'];
  for (const signal of signals) {
    process.on(signal, async () => {
      logger.log(`Received ${signal}, shutting down worker gracefully...`);
      await app.close();
      process.exit(0);
    });
  }
}

bootstrap();
