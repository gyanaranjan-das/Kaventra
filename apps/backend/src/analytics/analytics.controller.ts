import { Controller, Get, Post, Body, Headers, BadRequestException, Query, Res, UseGuards } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { SessionAuthGuard } from '../common/guards/session-auth.guard';
import { TenantMembershipGuard } from '../common/guards/tenant-membership.guard';

@Controller('api/v1/analytics')
@UseGuards(SessionAuthGuard, TenantMembershipGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('overview')
  async getOverview(@Headers('x-organization-id') organizationId: string) {
    if (!organizationId) {
      throw new BadRequestException('x-organization-id header required');
    }
    return this.analyticsService.getOverview(organizationId);
  }

  @Get('intelligence')
  async getIntelligence(
    @Headers('x-organization-id') organizationId: string,
    @Query('role') role?: string,
  ) {
    if (!organizationId) throw new BadRequestException('x-organization-id header required');
    return this.analyticsService.getDomainIntelligence(organizationId, role || 'OWNER');
  }

  @Get('dashboards')
  async getDashboards(
    @Headers('x-organization-id') organizationId: string,
    @Query('workspaceId') workspaceId?: string,
  ) {
    if (!organizationId) {
      throw new BadRequestException('x-organization-id header required');
    }
    return this.analyticsService.listDashboards(organizationId, workspaceId);
  }

  @Get('reports')
  async listReports(@Headers('x-organization-id') organizationId: string) {
    if (!organizationId) throw new BadRequestException('x-organization-id header required');
    return this.analyticsService.listReports(organizationId);
  }

  @Post('reports')
  async createCustomReport(
    @Headers('x-organization-id') organizationId: string,
    @Body()
    body: {
      title: string;
      reportType: string;
      dataSource: string;
      metric: string;
      groupBy: string;
      visualization: string;
    },
  ) {
    if (!organizationId) throw new BadRequestException('x-organization-id header required');
    if (!body?.title?.trim()) throw new BadRequestException('Report title is required');
    return this.analyticsService.createCustomReport(organizationId, body);
  }

  @Get('reports/export')
  async exportReportCsv(
    @Headers('x-organization-id') organizationId: string,
    @Res() res: any,
  ) {
    if (!organizationId) throw new BadRequestException('x-organization-id header required');
    const csv = await this.analyticsService.exportReportCsv(organizationId);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="tavryqo-analytics-report.csv"');
    res.send(csv);
  }

  @Post('ai-query')
  async aiQuery(
    @Headers('x-organization-id') organizationId: string,
    @Body() body: { question: string },
  ) {
    if (!organizationId) throw new BadRequestException('x-organization-id header required');
    if (!body?.question?.trim()) throw new BadRequestException('question is required');
    return this.analyticsService.answerAiAnalyticsQuery(organizationId, body.question);
  }

  @Post('metrics')
  async recordMetric(
    @Headers('x-organization-id') organizationId: string,
    @Body() body: { workspaceId?: string; metricName: string; dimension?: string; metricValue: number; metadata?: any },
  ) {
    if (!organizationId) throw new BadRequestException('x-organization-id header required');
    if (!body.metricName || body.metricValue === undefined) {
      throw new BadRequestException('metricName and metricValue are required');
    }
    return this.analyticsService.recordMetric({
      organizationId,
      ...body,
    });
  }
}
