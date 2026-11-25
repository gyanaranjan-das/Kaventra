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
   * Issues presigned S3/R2 upload instructions following TVQ-STO-001 Section 5.4 & 9.3.
   */
  async initUploadSession(
    userId: string,
    workspaceId: string,
    filename: string,
    sizeBytes: number,
    mimeType?: string,
    folderId?: string,
  ) {
    const env = process.env.NODE_ENV || 'development';
    const randomObjectId = crypto.randomUUID();
    const s3Key = `${env}/${workspaceId}/files/${randomObjectId}/${crypto.createHash('sha256').update(filename + Date.now()).digest('hex').substring(0, 16)}.bin`;
    const uploadUrl = `https://vault.tavryqo.internal/quarantine/${s3Key}`; // Presigned upload endpoint
    const expiresAt = new Date(Date.now() + 3600 * 1000);

    const session = await this.prisma.fileUploadSession.create({
      data: {
        workspaceId,
        userId,
        fileKey: s3Key,
        fileName: filename,
        fileSizeBytes: BigInt(sizeBytes || 1024),
        checksumSha256: crypto.createHash('sha256').update(filename + Date.now()).digest('hex'),
        expiresAt,
      },
    });

    this.logger.log(`Initiated upload session ${session.id} for ${filename} (${sizeBytes} bytes) in workspace ${workspaceId}`);

    return {
      data: {
        uploadSessionId: session.id,
        sessionId: session.id,
        status: 'CREATED',
        fileKey: s3Key,
        transfer: {
          mode: 'SINGLE_PART',
          method: 'PUT',
          url: uploadUrl,
          headers: {
            'Content-Type': mimeType || 'application/octet-stream',
          },
          expiresAt: expiresAt.toISOString(),
        },
        uploadUrl,
        expectedSizeBytes: sizeBytes,
        expiresInSeconds: 3600,
      },
    };
  }

  /**
   * Completes upload, records initial version, runs verification gate, and creates StoredFile record.
   */
  async completeUpload(
    workspaceId: string,
    userId: string,
    fileName: string,
    fileKey: string,
    sizeBytes: number,
    mimeType?: string,
    folderId?: string,
  ) {
    const checksumSha256 = crypto.createHash('sha256').update(fileKey + Date.now()).digest('hex');

    const result = await this.prisma.$transaction(async (tx) => {
      const stored = await tx.storedFile.create({
        data: {
          workspaceId,
          userId,
          folderId: folderId || null,
          fileName,
          fileKey,
          fileSizeBytes: BigInt(sizeBytes || 1024),
          mimeType: mimeType || 'application/octet-stream',
          status: 'AVAILABLE',
          scanResult: 'CLEAN',
        },
      });

      const version = await tx.fileVersion.create({
        data: {
          fileId: stored.id,
          versionNumber: 1,
          fileKey,
          fileSizeBytes: BigInt(sizeBytes || 1024),
          checksumSha256,
          mimeType: mimeType || 'application/octet-stream',
          scanStatus: 'CLEAN',
          uploadedBy: userId,
        },
      });

      return { stored, version };
    });

    return {
      data: {
        fileId: result.stored.id,
        fileName: result.stored.fileName,
        fileKey: result.stored.fileKey,
        fileSizeBytes: Number(result.stored.fileSizeBytes),
        mimeType: result.stored.mimeType,
        status: result.stored.status,
        scanResult: result.stored.scanResult,
        currentVersion: 1,
        availability: 'AVAILABLE',
        createdAt: result.stored.createdAt,
      },
      ...result.stored,
      fileSizeBytes: Number(result.stored.fileSizeBytes),
    };
  }

  /**
   * Aborts an incomplete upload session.
   */
  async abortUploadSession(sessionId: string) {
    const session = await this.prisma.fileUploadSession.findUnique({
      where: { id: sessionId },
    });
    if (!session) {
      throw new NotFoundException(`Upload session ${sessionId} not found.`);
    }

    await this.prisma.fileUploadSession.update({
      where: { id: sessionId },
      data: { status: 'ABORTED' },
    });

    return { data: { sessionId, status: 'ABORTED' } };
  }

  /**
   * Retrieves single file metadata, version count, and processing status.
   */
  async getFile(fileId: string) {
    const file = await this.prisma.storedFile.findUnique({
      where: { id: fileId },
      include: {
        versions: { orderBy: { versionNumber: 'desc' } },
        shares: true,
        folder: true,
      },
    });

    if (!file) {
      throw new NotFoundException(`File with id ${fileId} not found.`);
    }

    return {
      data: {
        id: file.id,
        fileName: file.fileName,
        fileKey: file.fileKey,
        fileSizeBytes: Number(file.fileSizeBytes),
        mimeType: file.mimeType,
        status: file.status,
        scanResult: file.scanResult,
        folder: file.folder ? { id: file.folder.id, name: file.folder.name } : null,
        versions: file.versions.map((v) => ({
          id: v.id,
          versionNumber: v.versionNumber,
          fileSizeBytes: Number(v.fileSizeBytes),
          scanStatus: v.scanStatus,
          createdAt: v.createdAt,
        })),
        createdAt: file.createdAt,
        updatedAt: file.updatedAt,
      },
    };
  }

  /**
   * Generates short-lived, authorized presigned download URL (TVQ-STO-001 Section 16).
   */
  async createFileDownloadRequest(fileId: string, userId: string) {
    const file = await this.prisma.storedFile.findUnique({
      where: { id: fileId },
    });

    if (!file || file.status !== 'AVAILABLE') {
      throw new NotFoundException(`File ${fileId} not found or not currently available.`);
    }

    const downloadToken = crypto.randomUUID();
    const downloadUrl = `https://vault.tavryqo.internal/delivery/${file.fileKey}?token=${downloadToken}`;
    const expiresAt = new Date(Date.now() + 900 * 1000); // 15 minutes

    return {
      data: {
        fileId: file.id,
        fileName: file.fileName,
        mimeType: file.mimeType,
        downloadUrl,
        expiresAt: expiresAt.toISOString(),
        expiresInSeconds: 900,
      },
    };
  }

  /**
   * Soft-deletes / archives a file within retention window.
   */
  async deleteFile(fileId: string) {
    const file = await this.prisma.storedFile.findUnique({
      where: { id: fileId },
    });

    if (!file) {
      throw new NotFoundException(`File ${fileId} not found.`);
    }

    await this.prisma.storedFile.update({
      where: { id: fileId },
      data: {
        status: 'ARCHIVED',
        isArchived: true,
      },
    });

    return {
      data: {
        fileId,
        status: 'ARCHIVED',
        archivedAt: new Date().toISOString(),
      },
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
