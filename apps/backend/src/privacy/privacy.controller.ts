import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PrivacyService, DataPrincipalRequestDto, IncidentReportDto } from './privacy.service';

@ApiTags('Audit & Compliance')
@Controller('api/v1/privacy')
export class PrivacyController {
  constructor(private readonly privacyService: PrivacyService) {}

  @Post('requests')
  @ApiOperation({ summary: 'Submit a Data Principal Request under privacy frameworks' })
  createRequest(@Body() dto: DataPrincipalRequestDto) {
    return this.privacyService.createRequest(dto);
  }

  @Get('requests')
  @ApiOperation({ summary: 'Query active Data Principal Requests' })
  getRequests(@Query('actorId') actorId?: string) {
    return this.privacyService.getRequests(actorId);
  }

  @Get('compliance-register')
  @ApiOperation({ summary: 'Get statutory DPDP, CERT-In, and OWASP compliance register' })
  getComplianceRegister() {
    return this.privacyService.getComplianceRegister();
  }

  @Post('incidents')
  @ApiOperation({ summary: 'Report cyber security incident with CERT-In 6-hour classification' })
  reportIncident(@Body() dto: IncidentReportDto) {
    return this.privacyService.reportIncident(dto);
  }
}
