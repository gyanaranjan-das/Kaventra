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
}
