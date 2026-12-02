import { Controller, Post, Get, Patch, Delete, Body, Param, Headers, BadRequestException } from '@nestjs/common';
import { AutomationEngineService } from './automation-engine.service';

@Controller('api/v1/automation')
export class AutomationController {
  constructor(private readonly automationService: AutomationEngineService) {}

  @Get('rules')
  async listRules(@Headers('x-workspace-id') workspaceId: string) {
    if (!workspaceId) throw new BadRequestException('x-workspace-id header required');
    return this.automationService.listRules(workspaceId);
  }

  @Post('rules')
  async createRule(
    @Headers('x-workspace-id') workspaceId: string,
    @Body() body: { triggerEvent: string; conditions?: any; actions: any },
  ) {
    if (!workspaceId) throw new BadRequestException('x-workspace-id header required');
    if (!body.triggerEvent || !body.actions) {
      throw new BadRequestException('triggerEvent and actions are required');
    }
    return this.automationService.createRule(workspaceId, body);
  }

  @Get('logs')
  async listLogs(@Headers('x-workspace-id') workspaceId: string) {
    if (!workspaceId) throw new BadRequestException('x-workspace-id header required');
    return this.automationService.listLogs(workspaceId);
  }

  @Patch('rules/:id')
  async updateRule(
    @Param('id') ruleId: string,
    @Body() body: { triggerEvent?: string; conditions?: any; actions?: any; status?: string },
  ) {
    return this.automationService.updateRule(ruleId, body);
  }

  @Patch('rules/:id/toggle')
  async toggleRule(@Param('id') ruleId: string) {
    return this.automationService.toggleRuleStatus(ruleId);
  }

  @Delete('rules/:id')
  async deleteRule(@Param('id') ruleId: string) {
    return this.automationService.deleteRule(ruleId);
  }

  @Post('test-trigger')
  async triggerTestEvent(
    @Headers('x-workspace-id') workspaceId: string,
    @Body() body: { eventName: string; payload?: Record<string, any> },
  ) {
    if (!workspaceId) throw new BadRequestException('x-workspace-id header required');
    const logs = await this.automationService.evaluateEvent(workspaceId, body.eventName, body.payload || {});
    return { status: 'EVALUATED', event: body.eventName, matchedCount: logs.length, logs };
  }
}
