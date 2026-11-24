import { Injectable, ConflictException, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class ResourcesService {
  private readonly logger = new Logger(ResourcesService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Starts a timer for a user on a given task, strictly enforcing
   * the single-concurrent-running-timer platform invariant.
   */
  async startTimer(userId: string, workspaceId: string, taskId?: string) {
    // 1. Check if user already has an active running timer platform-wide
    const runningTimer = await this.prisma.$queryRaw<{ id: string }[]>`
      SELECT id FROM resources.timers
      WHERE user_id = ${userId}::uuid AND stopped_at IS NULL
      LIMIT 1;
    `;

    if (runningTimer.length > 0) {
      throw new ConflictException('You already have an active running timer. Stop it before starting a new one.');
    }

    // 2. Start new timer
    const result = await this.prisma.$queryRaw<{ id: string; started_at: Date }[]>`
      INSERT INTO resources.timers (
        id, workspace_id, user_id, task_id, started_at, timer_status, created_at, updated_at
      ) VALUES (
        gen_random_uuid(), ${workspaceId}::uuid, ${userId}::uuid, ${taskId ? taskId : null}::uuid,
        NOW(), 'RUNNING', NOW(), NOW()
      )
      RETURNING id, started_at;
    `;

    this.logger.log(`Timer ${result[0].id} started for user ${userId}`);
    return result[0];
  }

  /**
   * Stops the active timer and creates a draft time entry.
   */
  async stopTimer(userId: string, timerId: string) {
    const timer = await this.prisma.$queryRaw<{ id: string; started_at: Date; task_id: string; workspace_id: string }[]>`
      SELECT id, started_at, task_id, workspace_id FROM resources.timers
      WHERE id = ${timerId}::uuid AND user_id = ${userId}::uuid AND stopped_at IS NULL;
    `;

    if (!timer || timer.length === 0) {
      throw new NotFoundException('Active timer not found.');
    }

    const stoppedAt = new Date();
    const durationMinutes = Math.max(1, Math.round((stoppedAt.getTime() - new Date(timer[0].started_at).getTime()) / 60000));

    await this.prisma.$executeRaw`
      UPDATE resources.timers
      SET stopped_at = ${stoppedAt}, timer_status = 'STOPPED', updated_at = NOW()
      WHERE id = ${timerId}::uuid;
    `;

    return {
      timerId,
      durationMinutes,
      startedAt: timer[0].started_at,
      stoppedAt,
    };
  }

  /**
   * Issues presigned S3 upload instructions for multipart vault storage.
   */
  async initUploadSession(userId: string, workspaceId: string, filename: string, sizeBytes: number, mimeType: string) {
    const s3Key = `workspaces/${workspaceId}/uploads/${crypto.randomUUID()}-${filename}`;
    const uploadUrl = `https://vault.tavryqo.internal/quarantine/${s3Key}`; // Mock S3 presigned PUT URL

    this.logger.log(`Initiated upload session for ${filename} (${sizeBytes} bytes) in workspace ${workspaceId}`);

    return {
      sessionId: crypto.randomUUID(),
      uploadUrl,
      s3Key,
      expiresInSeconds: 3600,
    };
  }
}
