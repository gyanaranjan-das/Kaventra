import { Controller, Post, Get, Body, Param, Headers, Query, BadRequestException, UseGuards } from '@nestjs/common';
import { PlatformService, RequestSupportGrantDto } from './platform.service';
import { SessionAuthGuard } from '../common/guards/session-auth.guard';
import { PlatformAdminGuard } from '../common/guards/platform-admin.guard';

@Controller('api/v1/platform')
@UseGuards(SessionAuthGuard, PlatformAdminGuard)
export class PlatformController {
  constructor(private readonly platformService: PlatformService) { }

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

  @Get('slo-register')
  async getSloRegister() {
    return this.platformService.getSloRegister();
  }

  @Get('quality-gates')
  async getQualityGates() {
    return this.platformService.getQualityGates();
  }

  @Get('roadmap-register')
  async getRoadmapRegister() {
    return this.platformService.getRoadmapRegister();
  }

  @Get('organizations')
  async listOrganizations(@Query('limit') limit?: number) {
    return this.platformService.listOrganizations(limit ? Number(limit) : 50);
  }

  @Post('organizations/:id/partner-entitlement')
  async grantPartnerEntitlement(
    @Param('id') organizationId: string,
    @Body() body: { planTier?: 'ENTERPRISE' | 'PRO'; label?: string },
  ) {
    return this.platformService.grantPartnerEntitlement(
      organizationId,
      body?.planTier || 'ENTERPRISE',
      body?.label || 'EDYREX_PARTNER',
    );
  }

  @Get('audit-logs')
  async listAuditLogs(
    @Query('category') category?: string,
    @Query('limit') limit?: number,
  ) {
    return this.platformService.listAuditLogs(category, limit ? Number(limit) : 50);
  }

  @Post('database/backup')
  async triggerDatabaseBackup(@Headers('x-operator-user-id') operatorUserId: string) {
    if (!operatorUserId) throw new BadRequestException('x-operator-user-id header required');
    return this.platformService.triggerDatabaseBackup(operatorUserId);
  }

  @Get('database/backups')
  async listBackups() {
    return this.platformService.listBackups();
  }
}
