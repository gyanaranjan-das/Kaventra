import { Module, Global } from '@nestjs/common';
import { AuthorizationService } from './authorization.service';
import { AuthorizationController } from './authorization.controller';
import { PrismaService } from '../common/prisma.service';

@Global()
@Module({
  controllers: [AuthorizationController],
  providers: [AuthorizationService, PrismaService],
  exports: [AuthorizationService],
})
export class AuthorizationModule {}
