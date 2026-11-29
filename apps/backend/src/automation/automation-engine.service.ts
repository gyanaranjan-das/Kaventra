import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import * as crypto from 'crypto';

export interface AutomationRule {
  id: string;
  workspaceId: string;
  triggerEvent: string;
  conditions: Array<{
    field: string;
    operator: 'equals' | 'not_equals' | 'contains' | 'in';
    value: any;
  }>;
  actions: Array<{
    type: 'WEBHOOK_DISPATCH' | 'POST_COMMENT' | 'UPDATE_FIELD';
    config: Record<string, any>;
  }>;
}

export interface WebhookDeliveryPayload {
  eventId: string;
  event: string;
  timestamp: string;
  data: Record<string, any>;
}

@Injectable()
export class AutomationEngineService {
  private readonly logger = new Logger(AutomationEngineService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Create an automation rule for workspace
   */
  async createRule(workspaceId: string, data: { triggerEvent: string; conditions?: any; actions: any }) {
    return this.prisma.automationRule.create({
      data: {
        workspaceId,
        triggerEvent: data.triggerEvent,
        status: 'ACTIVE',
        conditions: data.conditions || [],
        actions: data.actions || [],
      },
    });
  }

  /**
   * List automation rules in workspace
   */
  async listRules(workspaceId: string) {
    return this.prisma.automationRule.findMany({
      where: { workspaceId },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Toggle rule between ACTIVE and PAUSED
   */
  async toggleRuleStatus(ruleId: string) {
    const rule = await this.prisma.automationRule.findUnique({
      where: { id: ruleId },
    });
    if (!rule) throw new Error('Automation rule not found');

    const nextStatus = rule.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    return this.prisma.automationRule.update({
      where: { id: ruleId },
      data: { status: nextStatus },
    });
  }

  /**
   * Delete automation rule
   */
  async deleteRule(ruleId: string) {
    return this.prisma.automationRule.delete({
      where: { id: ruleId },
    });
  }

  /**
   * Evaluate automation rules against an emitted domain event
   */
  async evaluateEvent(workspaceId: string, eventName: string, eventData: Record<string, any>) {
    this.logger.debug(`Evaluating event '${eventName}' for workspace: ${workspaceId}`);

    try {
      // Find active automation rules matching the trigger event
      const rules = await this.prisma.automationRule.findMany({
        where: {
          workspaceId,
          triggerEvent: eventName,
          status: 'ACTIVE',
        },
      });

      for (const rule of rules) {
        const matches = this.evaluateConditions(rule.conditions as any, eventData);
        if (matches) {
          this.logger.log(`Automation Rule [${rule.id}] triggered for event '${eventName}'`);
          await this.executeActions(workspaceId, rule.actions as any, eventData);
        }
      }
    } catch (error: any) {
      this.logger.warn(`Automation evaluation error: ${error.message}`);
    }
  }

  private evaluateConditions(
    conditions: Array<{ field: string; operator: string; value: any }>,
    data: Record<string, any>,
  ): boolean {
    if (!conditions || conditions.length === 0) return true;

    return conditions.every((cond) => {
      const val = data[cond.field];
      switch (cond.operator) {
        case 'equals':
          return val === cond.value;
        case 'not_equals':
          return val !== cond.value;
        case 'contains':
          return typeof val === 'string' && val.includes(cond.value);
        case 'in':
          return Array.isArray(cond.value) && cond.value.includes(val);
        default:
          return false;
      }
    });
  }

  private async executeActions(
    workspaceId: string,
    actions: Array<{ type: string; config: Record<string, any> }>,
    eventData: Record<string, any>,
  ) {
    for (const action of actions) {
      if (action.type === 'WEBHOOK_DISPATCH') {
        await this.dispatchWebhook(workspaceId, action.config.targetUrl, action.config.secretKey, eventData);
      }
    }
  }

  /**
   * Delivers webhook payload with HMAC-SHA256 signature verification
   */
  async dispatchWebhook(
    workspaceId: string,
    targetUrl: string,
    secretKey: string,
    payloadData: Record<string, any>,
  ) {
    const payload: WebhookDeliveryPayload = {
      eventId: crypto.randomUUID(),
      event: payloadData.event || 'automation.triggered',
      timestamp: new Date().toISOString(),
      data: payloadData,
    };

    const rawBody = JSON.stringify(payload);
    const signature = crypto
      .createHmac('sha256', secretKey || 'tavryqo_default_secret')
      .update(rawBody)
      .digest('hex');

    this.logger.log(`Dispatching webhook to: ${targetUrl} [Event: ${payload.event}]`);

    try {
      const res = await fetch(targetUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Kaventra-Signature-256': `sha256=${signature}`,
          'X-Kaventra-Event-Id': payload.eventId,
          'X-Kaventra-Workspace-Id': workspaceId,
        },
        body: rawBody,
      });

      this.logger.log(`Webhook delivery to ${targetUrl} completed with status: ${res.status}`);

      return {
        success: res.ok,
        statusCode: res.status,
        eventId: payload.eventId,
      };
    } catch (err: any) {
      this.logger.error(`Webhook delivery to ${targetUrl} failed: ${err.message}`);
      return {
        success: false,
        statusCode: 0,
        error: err.message,
        eventId: payload.eventId,
      };
    }
  }
}
