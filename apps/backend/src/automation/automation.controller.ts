import { Controller, Post, Body, Headers, BadRequestException } from '@nestjs/common';
import { AutomationEngineService } from './automation-engine.service';

@Controller('api/v1/automation')
export class AutomationController {
  constructor(private readonly automationService: AutomationEngineService) {}

  @Post('test-trigger')
  async triggerTestEvent(
    @Headers('x-workspace-id') workspaceId: string,
    @Body() body: { eventName: string; payload: Record<string, any> },
  ) {
    if (!workspaceId) throw new BadRequestException('x-workspace-id header required');
    await this.automationService.evaluateEvent(workspaceId, body.eventName, body.payload);
    return { status: 'EVALUATED', event: body.eventName };
  }
}
