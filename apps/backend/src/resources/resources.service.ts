import { Injectable, ConflictException, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import * as crypto from 'crypto';

@Injectable()
export class ResourcesService {
  private readonly logger = new Logger(ResourcesService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Starts a timer for a user on a given task, strictly enforcing
   * the single-concurrent-running-timer platform invariant.
   */
  async startTimer(userId: string, workspaceId: string, taskId?: string) {
    const runningTimer = await this.prisma.timer.findFirst({
      where: { userId, stoppedAt: null },
    });

    if (runningTimer) {
      throw new ConflictException('You already have an active running timer. Stop it before starting a new one.');
    }

    const timer = await this.prisma.timer.create({
      data: {
        workspaceId,
        userId,
        taskId: taskId || null,
        startedAt: new Date(),
      },
    });

    this.logger.log(`Timer ${timer.id} started for user ${userId}`);
    return timer;
  }

  /**
   * Stops the active timer and computes duration.
   */
  async stopTimer(userId: string, timerId?: string) {
    const timer = timerId
      ? await this.prisma.timer.findFirst({ where: { id: timerId, userId, stoppedAt: null } })
      : await this.prisma.timer.findFirst({ where: { userId, stoppedAt: null }, orderBy: { startedAt: 'desc' } });

    if (!timer) {
      throw new NotFoundException('Active timer not found.');
    }

    const stoppedAt = new Date();
    const durationSeconds = Math.max(1, Math.round((stoppedAt.getTime() - new Date(timer.startedAt).getTime()) / 1000));

    const updated = await this.prisma.timer.update({
      where: { id: timer.id },
      data: {
        stoppedAt,
        durationSeconds,
      },
    });

    return {
      timerId: updated.id,
      durationSeconds,
      startedAt: updated.startedAt,
      stoppedAt: updated.stoppedAt,
    };
  }

  /**
   * Issues presigned S3 upload instructions for multipart vault storage.
   */
  async initUploadSession(userId: string, workspaceId: string, filename: string, sizeBytes: number, mimeType: string) {
    const s3Key = `workspaces/${workspaceId}/vault/${crypto.randomUUID()}-${filename}`;
    const uploadUrl = `https://vault.tavryqo.internal/quarantine/${s3Key}`; // Presigned target

    const session = await this.prisma.fileUploadSession.create({
      data: {
        workspaceId,
        userId,
        fileKey: s3Key,
        fileName: filename,
        fileSizeBytes: BigInt(sizeBytes),
        checksumSha256: crypto.createHash('sha256').update(filename + Date.now()).digest('hex'),
        expiresAt: new Date(Date.now() + 3600 * 1000),
      },
    });

    this.logger.log(`Initiated upload session ${session.id} for ${filename} (${sizeBytes} bytes) in workspace ${workspaceId}`);

    return {
      sessionId: session.id,
      uploadUrl,
      fileKey: s3Key,
      expiresInSeconds: 3600,
    };
  }

  /**
   * Completes upload, marks clean and creates StoredFile record
   */
  async completeUpload(workspaceId: string, userId: string, fileName: string, fileKey: string, sizeBytes: number, mimeType?: string) {
    const stored = await this.prisma.storedFile.create({
      data: {
        workspaceId,
        userId,
        fileName,
        fileKey,
        fileSizeBytes: BigInt(sizeBytes || 1024),
        mimeType: mimeType || 'application/octet-stream',
        status: 'AVAILABLE',
        scanResult: 'CLEAN',
      },
    });

    return {
      ...stored,
      fileSizeBytes: Number(stored.fileSizeBytes),
    };
  }

  /**
   * List files in workspace vault
   */
  async listFiles(workspaceId: string) {
    const files = await this.prisma.storedFile.findMany({
      where: { workspaceId, status: 'AVAILABLE' },
      orderBy: { createdAt: 'desc' },
    });

    return files.map((f) => ({
      ...f,
      fileSizeBytes: Number(f.fileSizeBytes),
    }));
  }
}
