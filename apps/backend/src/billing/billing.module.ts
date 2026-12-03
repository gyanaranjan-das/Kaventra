import { Module } from '@nestjs/common';
import { BillingService } from './billing.service';
import { BillingController } from './billing.controller';
import { PrismaService } from '../common/prisma.service';
import { AuthorizationService } from '../authorization/authorization.service';

@Module({
  controllers: [BillingController],
  providers: [BillingService, PrismaService, AuthorizationService],
  exports: [BillingService],
})
export class BillingModule {}
