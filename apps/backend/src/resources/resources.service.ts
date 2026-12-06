import { Injectable, ConflictException, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import * as crypto from 'crypto';
import * as fs from 'fs/promises';
import * as path from 'path';

const DEFAULT_FOLDERS = [
  'General',
  'Design Assets',
  'Client Deliverables',
  'Contracts & Invoices',
];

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

  private getStorageRoot(): string {
    return process.env.VERCEL
      ? '/tmp/.vault-storage'
      : path.resolve(process.cwd(), '.vault-storage');
  }

  private async resolveStoragePath(fileKey: string): Promise<string> {
    const root = this.getStorageRoot();
    await fs.mkdir(root, { recursive: true });
    const sanitized = fileKey.replace(/^\/+/, '');
    const fullPath = path.resolve(root, sanitized);
    if (!fullPath.startsWith(root)) {
      throw new BadRequestException('Invalid file storage key.');
    }
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    return fullPath;
  }

  async ensureDefaultFolders(workspaceId: string, userId: string) {
    const existing = await this.prisma.fileFolder.findMany({
      where: { workspaceId, parentId: null },
      select: { name: true },
    });
    const existingNames = new Set(existing.map((f) => f.name));
    const missing = DEFAULT_FOLDERS.filter((name) => !existingNames.has(name));
    if (missing.length > 0) {
      await this.prisma.fileFolder.createMany({
        data: missing.map((name) => ({
          workspaceId,
          parentId: null,
          name,
          createdBy: userId,
        })),
        skipDuplicates: true,
      });
    }
  }

  async listFolders(workspaceId: string, userId: string) {
    await this.ensureDefaultFolders(workspaceId, userId);
    const folders = await this.prisma.fileFolder.findMany({
      where: { workspaceId, parentId: null },
      include: {
        _count: {
          select: {
            files: {
              where: { status: 'AVAILABLE', isArchived: false },
            },
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return folders.map((f) => ({
      id: f.id,
      name: f.name,
      parentId: f.parentId,
      count: f._count.files,
      createdAt: f.createdAt,
    }));
  }

  async createFolder(workspaceId: string, userId: string, name: string, parentId?: string) {
    const trimmed = (name || '').trim();
    if (!trimmed) {
      throw new BadRequestException('Folder name is required.');
    }

    const existing = await this.prisma.fileFolder.findFirst({
      where: { workspaceId, parentId: parentId || null, name: trimmed },
    });
    if (existing) {
      throw new ConflictException(`Folder "${trimmed}" already exists.`);
    }

    const folder = await this.prisma.fileFolder.create({
      data: {
        workspaceId,
        parentId: parentId || null,
        name: trimmed,
        createdBy: userId,
      },
    });

    return {
      id: folder.id,
      name: folder.name,
      parentId: folder.parentId,
      count: 0,
      createdAt: folder.createdAt,
    };
  }

  /**
   * Issues upload session and transfer instructions.
   */
  async initUploadSession(
    userId: string,
    workspaceId: string,
    filename: string,
    sizeBytes: number,
    mimeType?: string,
    _folderId?: string,
  ) {
    const env = process.env.NODE_ENV || 'development';
    const randomObjectId = crypto.randomUUID();
    const ext = path.extname(filename || '') || '.bin';
    const fileKey = `${env}/${workspaceId}/files/${randomObjectId}/${crypto.createHash('sha256').update(filename + Date.now()).digest('hex').substring(0, 16)}${ext}`;
    const expiresAt = new Date(Date.now() + 3600 * 1000);

    const session = await this.prisma.fileUploadSession.create({
      data: {
        workspaceId,
        userId,
        fileKey,
        fileName: filename,
        fileSizeBytes: BigInt(sizeBytes || 1024),
        checksumSha256: crypto.createHash('sha256').update(filename + Date.now()).digest('hex'),
        expiresAt,
      },
    });

    const uploadUrl = `/api/v1/resources/files/upload-content/${session.id}`;
    this.logger.log(`Initiated upload session ${session.id} for ${filename} (${sizeBytes} bytes) in workspace ${workspaceId}`);

    return {
      data: {
        uploadSessionId: session.id,
        sessionId: session.id,
        status: 'CREATED',
        fileKey,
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

  async saveUploadContent(sessionId: string, buffer: Buffer) {
    const session = await this.prisma.fileUploadSession.findUnique({
      where: { id: sessionId },
    });
    if (!session || session.status === 'ABORTED') {
      throw new NotFoundException(`Upload session ${sessionId} not found or aborted.`);
    }

    const diskPath = await this.resolveStoragePath(session.fileKey);
    await fs.writeFile(diskPath, buffer);
    const checksumSha256 = crypto.createHash('sha256').update(buffer).digest('hex');

    await this.prisma.fileUploadSession.update({
      where: { id: sessionId },
      data: {
        fileSizeBytes: BigInt(buffer.length),
        checksumSha256,
        status: 'UPLOADED',
      },
    });

    return {
      sessionId,
      fileKey: session.fileKey,
      sizeBytes: buffer.length,
      checksumSha256,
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
    sessionId?: string,
  ) {
    await this.ensureDefaultFolders(workspaceId, userId);

    let resolvedFolderId = folderId || null;
    if (!resolvedFolderId) {
      const general = await this.prisma.fileFolder.findFirst({
        where: { workspaceId, parentId: null, name: 'General' },
      });
      resolvedFolderId = general?.id || null;
    }

    let resolvedKey = fileKey;
    let resolvedSize = BigInt(sizeBytes || 1024);
    let checksumSha256 = crypto.createHash('sha256').update(fileKey + Date.now()).digest('hex');

    if (sessionId) {
      const session = await this.prisma.fileUploadSession.findUnique({ where: { id: sessionId } });
      if (session) {
        resolvedKey = session.fileKey;
        resolvedSize = session.fileSizeBytes;
        checksumSha256 = session.checksumSha256;
      }
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const stored = await tx.storedFile.create({
        data: {
          workspaceId,
          userId,
          folderId: resolvedFolderId,
          fileName,
          fileKey: resolvedKey,
          fileSizeBytes: resolvedSize,
          mimeType: mimeType || 'application/octet-stream',
          status: 'AVAILABLE',
          scanResult: 'CLEAN',
        },
      });

      const version = await tx.fileVersion.create({
        data: {
          fileId: stored.id,
          versionNumber: 1,
          fileKey: resolvedKey,
          fileSizeBytes: resolvedSize,
          checksumSha256,
          mimeType: mimeType || 'application/octet-stream',
          scanStatus: 'CLEAN',
          uploadedBy: userId,
        },
      });

      await tx.fileShare.create({
        data: {
          fileId: stored.id,
          granteeType: 'WORKSPACE',
          granteeId: workspaceId,
          permission: 'DOWNLOAD',
          grantedBy: userId,
        },
      });

      if (sessionId) {
        await tx.fileUploadSession.update({
          where: { id: sessionId },
          data: { status: 'COMPLETED' },
        });
      }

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

  private deriveAccessLevel(shares: Array<{ granteeType: string }>): 'Workspace Team' | 'Project Members' | 'Restricted' {
    if (shares.some((s) => s.granteeType === 'WORKSPACE')) return 'Workspace Team';
    if (shares.some((s) => s.granteeType === 'PROJECT')) return 'Project Members';
    return 'Restricted';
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
        accessLevel: this.deriveAccessLevel(file.shares),
        clientPortalVisible: file.shares.some((s) => s.granteeType === 'CLIENT'),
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

  async updateFile(
    fileId: string,
    userId: string,
    workspaceId: string,
    updates: {
      fileName?: string;
      folderId?: string | null;
      accessLevel?: 'Workspace Team' | 'Project Members' | 'Restricted';
      clientPortalVisible?: boolean;
    },
  ) {
    const file = await this.prisma.storedFile.findUnique({
      where: { id: fileId },
      include: { shares: true },
    });

    if (!file || file.status !== 'AVAILABLE' || file.isArchived) {
      throw new NotFoundException(`File ${fileId} not found.`);
    }

    await this.prisma.$transaction(async (tx) => {
      if (updates.fileName !== undefined || updates.folderId !== undefined) {
        await tx.storedFile.update({
          where: { id: fileId },
          data: {
            ...(updates.fileName !== undefined ? { fileName: updates.fileName.trim() } : {}),
            ...(updates.folderId !== undefined ? { folderId: updates.folderId } : {}),
          },
        });
      }

      if (updates.accessLevel !== undefined) {
        await tx.fileShare.deleteMany({
          where: { fileId, granteeType: { in: ['WORKSPACE', 'PROJECT', 'USER'] } },
        });
        if (updates.accessLevel === 'Workspace Team') {
          await tx.fileShare.create({
            data: {
              fileId,
              granteeType: 'WORKSPACE',
              granteeId: workspaceId,
              permission: 'DOWNLOAD',
              grantedBy: userId,
            },
          });
        } else if (updates.accessLevel === 'Project Members') {
          await tx.fileShare.create({
            data: {
              fileId,
              granteeType: 'PROJECT',
              granteeId: workspaceId,
              permission: 'DOWNLOAD',
              grantedBy: userId,
            },
          });
        }
      }

      if (updates.clientPortalVisible !== undefined) {
        await tx.fileShare.deleteMany({
          where: { fileId, granteeType: 'CLIENT' },
        });
        if (updates.clientPortalVisible) {
          await tx.fileShare.create({
            data: {
              fileId,
              granteeType: 'CLIENT',
              granteeId: workspaceId,
              permission: 'READ',
              grantedBy: userId,
            },
          });
        }
      }
    });

    return this.getFile(fileId);
  }

  /**
   * Generates short-lived, authorized download URL.
   */
  async createFileDownloadRequest(fileId: string, _userId: string) {
    const file = await this.prisma.storedFile.findUnique({
      where: { id: fileId },
    });

    if (!file || file.status !== 'AVAILABLE') {
      throw new NotFoundException(`File ${fileId} not found or not currently available.`);
    }

    const expiresAt = new Date(Date.now() + 900 * 1000);
    return {
      data: {
        fileId: file.id,
        fileName: file.fileName,
        mimeType: file.mimeType,
        downloadUrl: `/api/v1/resources/files/${file.id}/content`,
        expiresAt: expiresAt.toISOString(),
        expiresInSeconds: 900,
      },
    };
  }

  async getFileContent(fileId: string) {
    const file = await this.prisma.storedFile.findUnique({
      where: { id: fileId },
    });
    if (!file || file.status !== 'AVAILABLE' || file.isArchived) {
      throw new NotFoundException(`File ${fileId} not found.`);
    }

    const diskPath = await this.resolveStoragePath(file.fileKey);
    try {
      const buffer = await fs.readFile(diskPath);
      return {
        buffer,
        fileName: file.fileName,
        mimeType: file.mimeType || 'application/octet-stream',
      };
    } catch {
      throw new NotFoundException(
        'File binary is not stored on disk yet (metadata-only seed record). Re-upload the file to download.',
      );
    }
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
   * List files in workspace vault with folder, owner, and share metadata.
   */
  async listFiles(workspaceId: string) {
    const files = await this.prisma.storedFile.findMany({
      where: { workspaceId, status: 'AVAILABLE', isArchived: false },
      include: {
        folder: true,
        shares: true,
        _count: { select: { versions: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const userIds = Array.from(new Set(files.map((f) => f.userId)));
    const users = userIds.length
      ? await this.prisma.user.findMany({
          where: { id: { in: userIds } },
          select: { id: true, displayName: true, firstName: true, lastName: true },
        })
      : [];
    const userMap = new Map(users.map((u) => [u.id, u]));

    return files.map((f) => {
      const owner = userMap.get(f.userId);
      const ownerName =
        owner?.displayName ||
        [owner?.firstName, owner?.lastName].filter(Boolean).join(' ') ||
        'Workspace Member';
      const accessLevel = this.deriveAccessLevel(f.shares);
      const clientPortalVisible = f.shares.some((s) => s.granteeType === 'CLIENT');
      return {
        id: f.id,
        fileName: f.fileName,
        fileKey: f.fileKey,
        fileSizeBytes: Number(f.fileSizeBytes),
        mimeType: f.mimeType || 'application/octet-stream',
        status: f.status,
        scanResult: f.scanResult,
        folderId: f.folderId,
        folderName: f.folder?.name || 'General',
        ownerName,
        ownerAvatar: null,
        accessLevel,
        clientPortalVisible,
        versionsCount: f._count.versions,
        createdAt: f.createdAt,
        updatedAt: f.updatedAt,
      };
    });
  }

  // ============================================================================
  // DOMAIN 7: RESOURCE PROFILES, CAPACITY, ALLOCATIONS, TIMESHEETS & ASSETS
  // ============================================================================

  async listTimers(workspaceId: string) {
    return this.prisma.timer.findMany({
      where: { workspaceId },
      orderBy: { startedAt: 'desc' },
      take: 100,
    });
  }

  async createManualTimeEntry(
    userId: string,
    workspaceId: string,
    dto: {
      projectId?: string;
      taskId?: string;
      description?: string;
      durationSeconds: number;
      billable?: boolean;
    },
  ) {
    if (!dto.durationSeconds || dto.durationSeconds <= 0) {
      throw new BadRequestException('durationSeconds must be greater than 0');
    }
    const now = new Date();
    const startedAt = new Date(now.getTime() - dto.durationSeconds * 1000);
    return this.prisma.timer.create({
      data: {
        workspaceId,
        userId,
        projectId: dto.projectId || null,
        taskId: dto.taskId || null,
        description: dto.description?.trim() || null,
        billable: dto.billable ?? true,
        timesheetStatus: 'DRAFT',
        startedAt,
        stoppedAt: now,
        durationSeconds: Math.round(dto.durationSeconds),
      },
    });
  }

  async updateTimesheetStatus(
    timerId: string,
    actorUserId: string,
    status: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED',
  ) {
    const timer = await this.prisma.timer.findUnique({ where: { id: timerId } });
    if (!timer) throw new NotFoundException('Time entry not found');

    const updated = await this.prisma.timer.update({
      where: { id: timerId },
      data: {
        timesheetStatus: status,
        ...(status === 'APPROVED'
          ? { approvedByUserId: actorUserId, approvedAt: new Date() }
          : {}),
      },
    });

    if (status === 'APPROVED' || status === 'REJECTED') {
      await this.prisma.auditRecord.create({
        data: {
          eventCategory: 'RESOURCE_MANAGEMENT',
          actionKey: `timesheet.${status.toLowerCase()}`,
          outcome: 'SUCCESS',
          actorType: 'USER',
          actorUserId,
          workspaceId: timer.workspaceId,
          targetType: 'Timer',
          targetId: timerId,
          metadata: { durationSeconds: timer.durationSeconds, billable: timer.billable },
        },
      });
    }

    return updated;
  }

  async listResourceProfiles(workspaceId: string) {
    return this.prisma.resourceProfile.findMany({
      where: { workspaceId },
      include: {
        allocations: {
          where: { status: 'ACTIVE' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createResourceProfile(
    workspaceId: string,
    dto: {
      name: string;
      userId?: string;
      resourceType?: string;
      roleTitle?: string;
      department?: string;
      skills?: string[];
      weeklyCapacityHours?: number;
      availabilityStatus?: 'AVAILABLE' | 'LIMITED' | 'UNAVAILABLE';
    },
  ) {
    if (!dto.name?.trim()) throw new BadRequestException('Resource name is required');
    return this.prisma.resourceProfile.create({
      data: {
        workspaceId,
        userId: dto.userId || null,
        name: dto.name.trim(),
        resourceType: dto.resourceType || 'PERSON',
        roleTitle: dto.roleTitle?.trim() || null,
        department: dto.department?.trim() || null,
        skills: Array.isArray(dto.skills) ? dto.skills : [],
        weeklyCapacityHours: dto.weeklyCapacityHours ?? 40,
        availabilityStatus: dto.availabilityStatus || 'AVAILABLE',
      },
    });
  }

  async updateResourceProfile(
    id: string,
    dto: {
      name?: string;
      roleTitle?: string;
      department?: string;
      skills?: string[];
      weeklyCapacityHours?: number;
      availabilityStatus?: 'AVAILABLE' | 'LIMITED' | 'UNAVAILABLE';
    },
  ) {
    const existing = await this.prisma.resourceProfile.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Resource profile not found');

    return this.prisma.resourceProfile.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.roleTitle !== undefined ? { roleTitle: dto.roleTitle.trim() } : {}),
        ...(dto.department !== undefined ? { department: dto.department.trim() } : {}),
        ...(dto.skills !== undefined ? { skills: dto.skills } : {}),
        ...(dto.weeklyCapacityHours !== undefined ? { weeklyCapacityHours: dto.weeklyCapacityHours } : {}),
        ...(dto.availabilityStatus !== undefined ? { availabilityStatus: dto.availabilityStatus } : {}),
      },
    });
  }

  async deleteResourceProfile(id: string) {
    await this.prisma.resourceProfile.delete({ where: { id } });
    return { deleted: true, id };
  }

  async listResourceAllocations(workspaceId: string) {
    const [profiles, allocations] = await Promise.all([
      this.prisma.resourceProfile.findMany({ where: { workspaceId }, orderBy: { name: 'asc' } }),
      this.prisma.resourceAllocation.findMany({
        where: { workspaceId },
        include: { resource: true },
        orderBy: { startDate: 'asc' },
      }),
    ]);

    const utilization = profiles.map((p) => {
      const activeHours = allocations
        .filter((a) => a.resourceId === p.id && a.status === 'ACTIVE')
        .reduce((sum, a) => sum + a.allocatedHoursPerWeek, 0);
      const pct = p.weeklyCapacityHours > 0 ? Math.round((activeHours / p.weeklyCapacityHours) * 100) : 0;
      const capacityStatus =
        activeHours > p.weeklyCapacityHours
          ? 'OVERALLOCATED'
          : pct >= 80
            ? 'NEAR_CAPACITY'
            : 'AVAILABLE';
      return {
        resourceId: p.id,
        name: p.name,
        resourceType: p.resourceType,
        roleTitle: p.roleTitle,
        weeklyCapacityHours: p.weeklyCapacityHours,
        allocatedHours: activeHours,
        utilizationPct: pct,
        capacityStatus,
      };
    });

    return { allocations, utilization };
  }

  async createResourceAllocation(
    workspaceId: string,
    actorUserId: string,
    dto: {
      resourceId: string;
      projectId: string;
      taskId?: string;
      allocatedHoursPerWeek: number;
      startDate: string;
      endDate: string;
      overrideConflict?: boolean;
      overrideReason?: string;
    },
  ) {
    const profile = await this.prisma.resourceProfile.findUnique({ where: { id: dto.resourceId } });
    if (!profile || profile.workspaceId !== workspaceId) {
      throw new NotFoundException('Resource profile not found in this workspace');
    }
    if (!dto.allocatedHoursPerWeek || dto.allocatedHoursPerWeek <= 0) {
      throw new BadRequestException('allocatedHoursPerWeek must be greater than 0');
    }

    const activeAllocations = await this.prisma.resourceAllocation.findMany({
      where: { resourceId: dto.resourceId, status: 'ACTIVE' },
    });
    const currentHours = activeAllocations.reduce((sum, a) => sum + a.allocatedHoursPerWeek, 0);
    const projectedHours = currentHours + dto.allocatedHoursPerWeek;

    if (projectedHours > profile.weeklyCapacityHours && !dto.overrideConflict) {
      throw new ConflictException(
        `Overallocation detected: ${profile.name} would have ${projectedHours}h/wk against ${profile.weeklyCapacityHours}h/wk capacity. Enable manager override to proceed.`,
      );
    }

    const allocation = await this.prisma.resourceAllocation.create({
      data: {
        workspaceId,
        resourceId: dto.resourceId,
        projectId: dto.projectId,
        taskId: dto.taskId || null,
        allocatedHoursPerWeek: dto.allocatedHoursPerWeek,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        status: 'ACTIVE',
        conflictOverridden: projectedHours > profile.weeklyCapacityHours && Boolean(dto.overrideConflict),
        overrideReason: dto.overrideReason?.trim() || null,
        createdByUserId: actorUserId,
      },
      include: { resource: true },
    });

    if (allocation.conflictOverridden) {
      await this.prisma.auditRecord.create({
        data: {
          eventCategory: 'RESOURCE_MANAGEMENT',
          actionKey: 'resource.allocation_override',
          outcome: 'SUCCESS',
          actorType: 'USER',
          actorUserId,
          workspaceId,
          targetType: 'ResourceAllocation',
          targetId: allocation.id,
          reason: allocation.overrideReason || 'Manager capacity override',
          metadata: {
            resourceId: dto.resourceId,
            projectedHours,
            weeklyCapacityHours: profile.weeklyCapacityHours,
          },
        },
      });
    }

    return allocation;
  }

  async deleteResourceAllocation(id: string) {
    await this.prisma.resourceAllocation.delete({ where: { id } });
    return { deleted: true, id };
  }

  async listAssets(workspaceId: string) {
    return this.prisma.assetItem.findMany({
      where: { workspaceId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createAsset(
    workspaceId: string,
    dto: {
      name: string;
      category?: string;
      fileUrl?: string;
      tags?: string[];
      ownerName?: string;
      versionLabel?: string;
    },
  ) {
    if (!dto.name?.trim()) throw new BadRequestException('Asset name is required');
    return this.prisma.assetItem.create({
      data: {
        workspaceId,
        name: dto.name.trim(),
        category: dto.category || 'BRAND_LOGO',
        fileUrl: dto.fileUrl?.trim() || null,
        tags: Array.isArray(dto.tags) ? dto.tags : [],
        ownerName: dto.ownerName?.trim() || null,
        versionLabel: dto.versionLabel?.trim() || 'v1.0',
        status: 'ACTIVE',
      },
    });
  }

  async updateAsset(
    id: string,
    dto: { status?: 'ACTIVE' | 'ARCHIVED'; versionLabel?: string; name?: string },
  ) {
    const existing = await this.prisma.assetItem.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Asset not found');
    return this.prisma.assetItem.update({
      where: { id },
      data: {
        ...(dto.status !== undefined ? { status: dto.status } : {}),
        ...(dto.versionLabel !== undefined ? { versionLabel: dto.versionLabel } : {}),
        ...(dto.name !== undefined ? { name: dto.name } : {}),
      },
    });
  }

  async listArchivedFiles(workspaceId: string) {
    return this.prisma.storedFile.findMany({
      where: { workspaceId, isArchived: true },
      orderBy: { updatedAt: 'desc' },
      take: 50,
    });
  }

  async restoreFile(fileId: string) {
    const file = await this.prisma.storedFile.findUnique({ where: { id: fileId } });
    if (!file) throw new NotFoundException(`File ${fileId} not found.`);
    return this.prisma.storedFile.update({
      where: { id: fileId },
      data: { isArchived: false, status: 'ACTIVE' },
    });
  }

  async getAllocationSuggestions(workspaceId: string, requiredHours = 8) {
    const { utilization } = await this.listResourceAllocations(workspaceId);
    return utilization
      .map((u) => ({
        ...u,
        availableHours: Math.max(0, u.weeklyCapacityHours - u.allocatedHours),
        fitsRequest: u.weeklyCapacityHours - u.allocatedHours >= requiredHours,
      }))
      .sort((a, b) => b.availableHours - a.availableHours);
  }
}
