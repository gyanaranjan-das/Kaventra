import { Controller, Post, Get, Body, Param, Headers, BadRequestException } from '@nestjs/common';
import { PlatformService, RequestSupportGrantDto } from './platform.service';

@Controller('api/v1/platform')
export class PlatformController {
  constructor(private readonly platformService: PlatformService) {}

  @Post('support-grants')
  async requestSupportGrant(
    @Headers('x-operator-user-id') operatorUserId: string,
    @Body() dto: RequestSupportGrantDto,
  ) {
    if (!operatorUserId) throw new BadRequestException('x-operator-user-id header required');
    return this.platformService.requestSupportGrant(operatorUserId, dto);
  }

  @Post('support-grants/:id/revoke')
  async revokeSupportGrant(
    @Headers('x-operator-user-id') operatorUserId: string,
    @Param('id') grantId: string,
    @Body('reason') reason: string,
  ) {
    if (!operatorUserId) throw new BadRequestException('x-operator-user-id header required');
    return this.platformService.revokeSupportGrant(operatorUserId, grantId, reason);
  }

  @Get('metrics')
  async getPlatformMetrics() {
    return this.platformService.getPlatformMetrics();
  }
}
