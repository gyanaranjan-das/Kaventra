import { Controller, Post, Get, Patch, Delete, Body, Req, Res, Param, UseGuards, UnauthorizedException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { OrganizationService } from './organization.service';
import { AuthenticatedTenantRequest } from '../common/tenant-context.middleware';
import { SessionAuthGuard } from '../common/guards/session-auth.guard';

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

  @UseGuards(SessionAuthGuard)
  @Post()
  @ApiOperation({ summary: 'Create an organization and primary workspace' })
  @ApiResponse({ status: 201, description: 'Organization created' })
  async createOrganization(
    @Body() body: { name: string; slug?: string; workspaceName?: string; description?: string },
    @Req() req: AuthenticatedTenantRequest & { user?: { id: string } }
  ) {
    const userId = req.user?.id || req.tenantContext?.userId;
    if (!userId) {
      throw new UnauthorizedException('Authentication required.');
    }
    return this.organizationService.createOrganization(
      userId,
      body.name,
      body.slug,
      body.description,
      body.workspaceName,
    );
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

  @Patch(':id')
  @ApiOperation({ summary: 'Update organization details' })
  async updateOrganization(
    @Param('id') id: string,
    @Body() body: { name?: string; description?: string; organizationStatus?: string },
  ) {
    return this.organizationService.updateOrganization(id, body);
  }

  @Post(':id/transfer-ownership')
  @ApiOperation({ summary: 'Transfer organization ownership to another active member' })
  async transferOwnership(
    @Param('id') id: string,
    @Req() req: AuthenticatedTenantRequest,
    @Body() body: { newOwnerUserId: string },
  ) {
    const actorUserId = req.tenantContext?.userId || '810dac41-488b-4168-9909-d5326672a839';
    return this.organizationService.transferOwnership(id, actorUserId, body?.newOwnerUserId);
  }

  @Post(':id/workspaces')
  @ApiOperation({ summary: 'Create a new workspace inside an organization' })
  async createWorkspace(
    @Param('id') id: string,
    @Req() req: AuthenticatedTenantRequest,
    @Body() body: { name: string },
  ) {
    const userId = req.tenantContext?.userId || '810dac41-488b-4168-9909-d5326672a839';
    return this.organizationService.createWorkspaceInOrganization(id, userId, body?.name);
  }

  @Patch(':id/workspaces/:workspaceId')
  @ApiOperation({ summary: 'Update workspace details' })
  async updateWorkspace(
    @Param('id') id: string,
    @Param('workspaceId') workspaceId: string,
    @Body() body: { name?: string; workspaceStatus?: string },
  ) {
    return this.organizationService.updateWorkspace(id, workspaceId, body);
  }

  @Get(':id/export')
  @ApiOperation({ summary: 'Export organization data as JSON' })
  async exportOrganization(@Param('id') id: string, @Res() res: any) {
    const payload = await this.organizationService.exportOrganizationData(id);
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="kaventra-org-${id.slice(0, 8)}-export.json"`);
    res.send(JSON.stringify(payload, null, 2));
  }

  @Get(':id/members')
  @ApiOperation({ summary: 'List organization members' })
  async listMembers(@Param('id') id: string) {
    return this.organizationService.listOrganizationMembers(id);
  }

  @Patch(':id/members/:membershipId')
  @ApiOperation({ summary: 'Update member status or role' })
  async updateMember(
    @Param('id') id: string,
    @Param('membershipId') membershipId: string,
    @Body() body: { status?: 'Active' | 'Suspended'; role?: string },
  ) {
    return this.organizationService.updateMember(id, membershipId, body);
  }

  @Delete(':id/members/:membershipId')
  @ApiOperation({ summary: 'Remove member from organization' })
  async removeMember(
    @Param('id') id: string,
    @Param('membershipId') membershipId: string,
  ) {
    return this.organizationService.removeMember(id, membershipId);
  }

  @Get(':id/invitations')
  @ApiOperation({ summary: 'List pending invitations for organization' })
  async listInvitations(@Param('id') id: string) {
    return this.organizationService.listInvitations(id);
  }

  @Post(':id/invitations')
  @ApiOperation({ summary: 'Invite a member to organization' })
  @ApiResponse({ status: 201, description: 'Invitation queued' })
  async invite(
    @Param('id') id: string,
    @Body() body: { organizationId?: string; email: string; role?: string },
    @Req() req: AuthenticatedTenantRequest
  ) {
    const userId = req.tenantContext?.userId || '810dac41-488b-4168-9909-d5326672a839';
    return this.organizationService.inviteMember(userId, id || body.organizationId || '', body.email, body.role);
  }

  @Delete(':id/invitations/:invId')
  @ApiOperation({ summary: 'Revoke a pending invitation' })
  async revokeInvitation(@Param('id') id: string, @Param('invId') invId: string) {
    return this.organizationService.revokeInvitation(id, invId);
  }
}
