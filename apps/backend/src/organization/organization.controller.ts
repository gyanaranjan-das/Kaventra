import { Controller, Post, Get, Body, Req, Param, UseGuards, UnauthorizedException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { OrganizationService } from './organization.service';
import { AuthenticatedTenantRequest } from '../common/tenant-context.middleware';

@ApiTags('Organizations & Workspaces')
@Controller(['api/v1/organizations', 'organizations'])
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  @Get()
  @ApiOperation({ summary: 'List organizations accessible to current user' })
  @ApiResponse({ status: 200, description: 'Organizations retrieved' })
  async listMyOrganizations(@Req() req: AuthenticatedTenantRequest) {
    const userId = req.tenantContext?.userId || '810dac41-488b-4168-9909-d5326672a839';
    return this.organizationService.listUserOrganizations(userId);
  }

  @Post()
  @ApiOperation({ summary: 'Create an organization and primary workspace' })
  @ApiResponse({ status: 201, description: 'Organization created' })
  async createOrganization(
    @Body() body: { name: string; slug: string; description?: string },
    @Req() req: AuthenticatedTenantRequest
  ) {
    const userId = req.tenantContext?.userId;
    if (!userId) {
      throw new UnauthorizedException('Authentication required.');
    }
    return this.organizationService.createOrganization(userId, body.name, body.slug, body.description);
  }

  @Get('workspaces')
  @ApiOperation({ summary: 'List workspaces for user' })
  @ApiResponse({ status: 200, description: 'Workspaces retrieved' })
  async getMyWorkspaces(@Req() req: AuthenticatedTenantRequest) {
    const userId = req.tenantContext?.userId || '810dac41-488b-4168-9909-d5326672a839';
    return this.organizationService.getUserWorkspaces(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get organization details' })
  @ApiResponse({ status: 200, description: 'Organization details retrieved' })
  async getOrganization(@Param('id') id: string) {
    return this.organizationService.getOrganization(id);
  }

  @Post(':id/invitations')
  @ApiOperation({ summary: 'Invite a member to organization' })
  @ApiResponse({ status: 201, description: 'Invitation queued' })
  async invite(
    @Param('id') id: string,
    @Body() body: { organizationId?: string; email: string },
    @Req() req: AuthenticatedTenantRequest
  ) {
    const userId = req.tenantContext?.userId || '810dac41-488b-4168-9909-d5326672a839';
    return this.organizationService.inviteMember(userId, id || body.organizationId || '', body.email);
  }
}
