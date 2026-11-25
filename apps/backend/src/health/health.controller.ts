import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { HealthService } from './health.service';

@ApiTags('Observability & Health')
@Controller(['health', 'api/v1/health'])
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: 'Comprehensive health status & dependency diagnostics' })
  @ApiResponse({ status: 200, description: 'Service and dependencies are operational' })
  @ApiResponse({ status: 503, description: 'Critical dependency failure' })
  async getComprehensiveHealth() {
    const result = await this.healthService.checkComprehensiveHealth();
    if (result.status === 'unhealthy') {
      throw new ServiceUnavailableException(result);
    }
    return result;
  }

  @Get('live')
  @ApiOperation({ summary: 'Kubernetes/Container liveness probe' })
  @ApiResponse({ status: 200, description: 'Process is alive' })
  getLiveness() {
    return this.healthService.checkLiveness();
  }

  @Get('ready')
  @ApiOperation({ summary: 'Kubernetes/Container readiness probe' })
  @ApiResponse({ status: 200, description: 'Service is ready to accept client traffic' })
  @ApiResponse({ status: 503, description: 'Downstream dependency unavailable' })
  async getReadiness() {
    const result = await this.healthService.checkReadiness();
    if (result.status === 'not_ready') {
      throw new ServiceUnavailableException(result);
    }
    return result;
  }

  @Get('metrics')
  @ApiOperation({ summary: 'Four Golden Signals operational metrics snapshot' })
  @ApiResponse({ status: 200, description: 'Realtime telemetry metrics' })
  getMetrics() {
    return this.healthService.getFourGoldenSignalsMetrics();
  }
}
