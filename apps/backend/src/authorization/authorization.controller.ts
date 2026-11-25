import { Controller, Get, Post, Body, Query, Headers, BadRequestException } from '@nestjs/common';
import { AuthorizationService } from './authorization.service';

@Controller('api/v1/authorization')
export class AuthorizationController {
  constructor(private readonly authzService: AuthorizationService) {}

  @Get('roles')
  async getRoles(@Query('scopeType') scopeType?: string) {
    return this.authzService.listRoles(scopeType);
  }

  @Post('assignments')
  async assignRole(
    @Headers('x-actor-user-id') actorUserId: string,
    @Body() body: { actorId: string; roleId: string; scopeType: string; scopeId: string },
  ) {
    if (!body.actorId || !body.roleId || !body.scopeType || !body.scopeId) {
      throw new BadRequestException('actorId, roleId, scopeType, and scopeId are required');
    }
    return this.authzService.assignRole({
      ...body,
      grantedBy: actorUserId || body.actorId,
    });
  }

  @Post('evaluate')
  async evaluatePermission(
    @Body() body: { actorId: string; action: string; resource: string; scopeType: string; scopeId: string },
  ) {
    if (!body.actorId || !body.action || !body.resource || !body.scopeType || !body.scopeId) {
      throw new BadRequestException('actorId, action, resource, scopeType, and scopeId are required');
    }
    return this.authzService.evaluatePermission(body);
  }

  @Get('capabilities')
  async getCapabilities(
    @Query('actorId') actorId?: string,
    @Query('scopeType') scopeType?: string,
    @Query('scopeId') scopeId?: string,
    @Headers('x-actor-user-id') headerActorId?: string,
  ) {
    const effectiveActorId = actorId || headerActorId || '810dac41-488b-4168-9909-d5326672a839';
    return this.authzService.getCapabilities({
      actorId: effectiveActorId,
      scopeType: scopeType || 'WORKSPACE',
      scopeId: scopeId || '9339a4f0-34b0-4fd6-9e36-2bf5215efa26',
    });
  }

  @Post('capabilities')
  async resolveCapabilitiesPost(
    @Body() body: { actorId: string; scopeType: string; scopeId: string },
  ) {
    if (!body.actorId || !body.scopeType || !body.scopeId) {
      throw new BadRequestException('actorId, scopeType, and scopeId are required');
    }
    return this.authzService.getCapabilities(body);
  }
}
