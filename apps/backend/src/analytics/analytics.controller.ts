import { Controller, Get, Post, Body, Headers, BadRequestException, Query } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';

@Controller('api/v1/analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('overview')
  async getOverview(@Headers('x-organization-id') organizationId: string) {
    if (!organizationId) {
      throw new BadRequestException('x-organization-id header required');
    }
    return this.analyticsService.getOverview(organizationId);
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
