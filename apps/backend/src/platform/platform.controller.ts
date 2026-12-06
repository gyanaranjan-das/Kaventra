import { Controller, Post, Get, Patch, Body, Param, Headers, Query, Req, BadRequestException, UseGuards } from '@nestjs/common';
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

  @Patch('organizations/:id/status')
  async updateOrganizationStatus(
    @Param('id') organizationId: string,
    @Req() req: any,
    @Body() body: { status: 'ACTIVE' | 'RESTRICTED' | 'SUSPENDED' | 'DEACTIVATED'; reason?: string },
  ) {
    return this.platformService.updateOrganizationStatus(
      organizationId,
      req.user.id,
      body.status,
      body.reason,
    );
  }

  @Get('organizations/:id/export')
  async exportTenantMetadata(@Param('id') organizationId: string, @Req() req: any) {
    return this.platformService.exportTenantMetadata(organizationId, req.user.id);
  }

  @Get('feature-flags')
  async listFeatureFlags() {
    return this.platformService.listFeatureFlags();
  }

  @Post('feature-flags')
  async upsertFeatureFlag(
    @Req() req: any,
    @Body()
    body: {
      key: string;
      name?: string;
      enabledGlobally?: boolean;
      rolloutPct?: number;
      orgId?: string;
      orgEnabled?: boolean;
    },
  ) {
    if (!body?.key?.trim()) throw new BadRequestException('flag key is required');
    return this.platformService.upsertFeatureFlag(req.user.id, body);
  }

  @Get('staff')
  async listPlatformStaff() {
    return this.platformService.listPlatformStaff();
  }

  @Get('security-posture')
  async getSecurityPosture() {
    return this.platformService.getSecurityPosture();
  }

  @Get('organizations/:id/entitlements')
  async getOrganizationEntitlements(@Param('id') organizationId: string) {
    return this.platformService.getOrganizationEntitlements(organizationId);
  }
}
