import { Controller, Post, Get, Body, Req, UseGuards, UnauthorizedException } from '@nestjs/common';
import { OrganizationService } from './organization.service';
import { AuthenticatedTenantRequest } from '../common/tenant-context.middleware';

@Controller('organizations')
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  @Post()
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
  async getMyWorkspaces(@Req() req: AuthenticatedTenantRequest) {
    const userId = req.tenantContext?.userId;
    if (!userId) {
      throw new UnauthorizedException('Authentication required.');
    }
    return this.organizationService.getUserWorkspaces(userId);
  }

  @Post(':id/invitations')
  async invite(
    @Body() body: { organizationId: string; email: string },
    @Req() req: AuthenticatedTenantRequest
  ) {
    const userId = req.tenantContext?.userId;
    if (!userId) {
      throw new UnauthorizedException('Authentication required.');
    }
    return this.organizationService.inviteMember(userId, body.organizationId, body.email);
  }
}
