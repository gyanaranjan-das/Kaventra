import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  Headers,
  Req,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import { AuthorizationService } from './authorization.service';
import { SessionAuthGuard } from '../common/guards/session-auth.guard';

@Controller('api/v1/authorization')
export class AuthorizationController {
  constructor(private readonly authzService: AuthorizationService) {}

  @Get('roles')
  async getRoles(@Query('scopeType') scopeType?: string) {
    return this.authzService.listRoles(scopeType);
  }

  @UseGuards(SessionAuthGuard)
  @Post('roles')
  async createCustomRole(
    @Req() req: any,
    @Body()
    body: {
      name: string;
      description?: string;
      scopeType: 'ORGANIZATION' | 'WORKSPACE';
      scopeId: string;
      permissions: string[];
    },
  ) {
    if (!body?.name?.trim() || !body?.scopeType || !body?.scopeId) {
      throw new BadRequestException('name, scopeType, and scopeId are required');
    }
    return this.authzService.createCustomRole(req.user.id, body);
  }

  @UseGuards(SessionAuthGuard)
  @Delete('roles/:id')
  async deleteCustomRole(@Req() req: any, @Param('id') roleId: string) {
    return this.authzService.deleteCustomRole(req.user.id, roleId);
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
