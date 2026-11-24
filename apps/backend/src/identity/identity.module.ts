import { Module } from '@nestjs/common';
import { IdentityService } from './identity.service';
import { IdentityController } from './identity.controller';
import { PrismaService } from '../common/prisma.service';

@Module({
  controllers: [IdentityController],
  providers: [IdentityService, PrismaService],
  exports: [IdentityService],
})
export class IdentityModule {}
