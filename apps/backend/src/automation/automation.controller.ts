import { Controller, Post, Get, Patch, Delete, Body, Param, Headers, BadRequestException, Req, UseGuards } from '@nestjs/common';
import { AutomationEngineService } from './automation-engine.service';
import { SessionAuthGuard } from '../common/guards/session-auth.guard';
import { TenantMembershipGuard } from '../common/guards/tenant-membership.guard';

@Controller('api/v1/automation')
@UseGuards(SessionAuthGuard, TenantMembershipGuard)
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

  @Post('rules/:id/run')
  async runRule(
    @Param('id') ruleId: string,
    @Headers('x-workspace-id') workspaceId: string,
    @Req() req: any,
  ) {
    if (!workspaceId) throw new BadRequestException('x-workspace-id header required');
    return this.automationService.runRuleManually(ruleId, workspaceId, req.user?.id);
  }

  @Post('logs/:id/retry')
  async retryLog(
    @Param('id') logId: string,
    @Headers('x-workspace-id') workspaceId: string,
  ) {
    if (!workspaceId) throw new BadRequestException('x-workspace-id header required');
    return this.automationService.retryExecutionLog(workspaceId, logId);
  }

  @Post('ai-draft')
  async aiDraft(@Body() body: { prompt: string }) {
    if (!body?.prompt?.trim()) throw new BadRequestException('prompt is required');
    return this.automationService.generateAiWorkflowDraft(body.prompt);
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
