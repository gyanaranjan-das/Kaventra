import { Controller, Get, Post, Param, Query, Body, Headers } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuditService } from './audit.service';

@ApiTags('Audit & Compliance')
@Controller('api/v1/audit')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get('records')
  @ApiOperation({ summary: 'List and filter immutable audit records' })
  @ApiResponse({ status: 200, description: 'Audit records retrieved successfully' })
  async listAuditRecords(
    @Query('workspaceId') workspaceId?: string,
    @Query('organizationId') organizationId?: string,
    @Query('category') category?: string,
    @Query('limit') limit?: string,
  ) {
    return this.auditService.listAuditRecords({
      workspaceId,
      organizationId,
      category,
      limit: limit ? parseInt(limit, 10) : undefined,
    });
  }

  @Get('records/:id')
  @ApiOperation({ summary: 'Get single audit record detail' })
  @ApiResponse({ status: 200, description: 'Audit record retrieved successfully' })
  async getAuditRecord(@Param('id') id: string) {
    return this.auditService.getAuditRecord(id);
  }

  @Get('security-events')
  @ApiOperation({ summary: 'List platform security events' })
  @ApiResponse({ status: 200, description: 'Security events retrieved' })
  async listSecurityEvents(@Query('limit') limit?: string) {
    return this.auditService.listSecurityEvents(limit ? parseInt(limit, 10) : undefined);
  }

  @Get('security-events/:id')
  @ApiOperation({ summary: 'Get single security event detail' })
  @ApiResponse({ status: 200, description: 'Security event retrieved' })
  async getSecurityEvent(@Param('id') id: string) {
    return this.auditService.getSecurityEvent(id);
  }

  @Get('event-deliveries')
  @ApiOperation({ summary: 'List transactional outbox event deliveries' })
  @ApiResponse({ status: 200, description: 'Event deliveries retrieved' })
  async listEventDeliveries(@Query('limit') limit?: string) {
    return this.auditService.listEventDeliveries(limit ? parseInt(limit, 10) : undefined);
  }

  @Get('event-deliveries/:id')
  @ApiOperation({ summary: 'Get single outbox delivery status' })
  @ApiResponse({ status: 200, description: 'Delivery details retrieved' })
  async getEventDelivery(@Param('id') id: string) {
    return this.auditService.getEventDelivery(id);
  }

  @Post('event-replay-requests')
  @ApiOperation({ summary: 'Request authorized outbox event replay' })
  @ApiResponse({ status: 201, description: 'Replay request accepted' })
  async createEventReplayRequest(
    @Headers('x-user-id') userId: string,
    @Body() body: { eventIds?: string[]; producerModule?: string; fromTimestamp?: string; reason: string },
  ) {
    return this.auditService.createEventReplayRequest({
      ...body,
      requestedBy: userId || 'system',
    });
  }

  @Get('event-replay-requests/:id')
  @ApiOperation({ summary: 'Get event replay request status' })
  @ApiResponse({ status: 200, description: 'Replay request status retrieved' })
  async getEventReplayRequest(@Param('id') id: string) {
    return this.auditService.getEventReplayRequest(id);
  }
}
