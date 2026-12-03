import { Injectable, BadRequestException, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { RealtimeGateway } from '../collaboration/realtime.gateway';
import { CreateProjectDto, CreateTaskDto } from '@tavryqo/contracts';

export interface UpdateTaskDto {
  title?: string;
  description?: string;
  sectionId?: string;
  priority?: string;
  dueDate?: string;
  completed?: boolean;
}

export interface ReorderTaskDto {
  targetSectionId: string;
  previousPosition?: number;
  nextPosition?: number;
  exactPosition?: number;
}

export interface WorkflowStageDef {
  name: string;
  color: string;
}

export interface WorkflowTemplateDef {
  id: string;
  name: string;
  description: string;
  stages: WorkflowStageDef[];
}

export const WORKFLOW_TEMPLATES: WorkflowTemplateDef[] = [
  {
    id: 'DEFAULT',
    name: 'Standard Agile',
    description: 'Balanced 4-stage delivery workflow for general projects.',
    stages: [
      { name: 'To Do', color: '#64748B' },
      { name: 'In Progress', color: '#2563EB' },
      { name: 'Review', color: '#D97706' },
      { name: 'Done', color: '#059669' },
    ],
  },
  {
    id: 'SOFTWARE',
    name: 'Software Development',
    description: 'Engineering lifecycle with code review and QA testing.',
    stages: [
      { name: 'Backlog', color: '#64748B' },
      { name: 'To Do', color: '#475569' },
      { name: 'In Progress', color: '#2563EB' },
      { name: 'Code Review', color: '#7042F5' },
      { name: 'Testing', color: '#D97706' },
      { name: 'Done', color: '#059669' },
    ],
  },
  {
    id: 'VIDEO',
    name: 'Video Production',
    description: 'Creative pipeline from brief to final delivery.',
    stages: [
      { name: 'Brief', color: '#64748B' },
      { name: 'Scripting', color: '#7042F5' },
      { name: 'Shooting', color: '#2563EB' },
      { name: 'Editing', color: '#D97706' },
      { name: 'Review', color: '#EA580C' },
      { name: 'Delivered', color: '#059669' },
    ],
  },
  {
    id: 'MARKETING',
    name: 'Marketing Campaign',
    description: 'Campaign execution from planning to publication.',
    stages: [
      { name: 'Planned', color: '#64748B' },
      { name: 'Research', color: '#0284C7' },
      { name: 'Draft', color: '#7042F5' },
      { name: 'Scheduled', color: '#D97706' },
      { name: 'Published', color: '#059669' },
    ],
  },
  {
    id: 'DESIGN',
    name: 'Design Agency',
    description: 'Client-ready design process from discovery to sign-off.',
    stages: [
      { name: 'Discovery', color: '#64748B' },
      { name: 'Wireframe', color: '#0284C7' },
      { name: 'Design', color: '#7042F5' },
      { name: 'Feedback', color: '#D97706' },
      { name: 'Approved', color: '#059669' },
    ],
  },
];

@Injectable()
export class ProjectsService {
  private readonly logger = new Logger(ProjectsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly realtimeGateway: RealtimeGateway,
  ) {}

  getWorkflowTemplates() {
    return WORKFLOW_TEMPLATES;
  }

  /**
   * List projects within a workspace
   */
  async listProjects(workspaceId: string) {
    return this.prisma.project.findMany({
      where: { workspaceId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
      include: {
        sections: { orderBy: { position: 'asc' } },
        _count: { select: { tasks: true } },
      },
    });
  }

  /**
   * Creates a project inside a workspace, ensuring tenant consistency.
   */
  async createProject(
    userId: string,
    dto: CreateProjectDto & { workflowTemplate?: string; workflowStages?: string[] },
  ) {
    const workspace = await this.prisma.workspace.findUnique({
      where: { id: dto.workspaceId },
    });
    if (!workspace || workspace.workspaceStatus !== 'ACTIVE') {
      throw new NotFoundException('Active workspace not found.');
    }

    const template = WORKFLOW_TEMPLATES.find((t) => t.id === dto.workflowTemplate);
    const stageNames =
      Array.isArray(dto.workflowStages) && dto.workflowStages.length > 0
        ? dto.workflowStages.map((s) => s.trim()).filter(Boolean)
        : (template || WORKFLOW_TEMPLATES[0]).stages.map((s) => s.name);

    return this.prisma.$transaction(async (tx) => {
      // 1. Create project
      const project = await tx.project.create({
        data: {
          workspaceId: dto.workspaceId,
          organizationId: workspace.organizationId,
          name: dto.name,
          description: dto.description,
          projectKey: dto.projectKey?.toUpperCase(),
          priority: dto.priority || 'NORMAL',
          startDate: dto.startDate ? new Date(dto.startDate) : undefined,
          targetDate: dto.targetDate ? new Date(dto.targetDate) : undefined,
          createdByUserId: userId,
          status: 'ACTIVE',
        },
      });

      // 2. Create workflow section columns
      await tx.projectSection.createMany({
        data: stageNames.map((name, idx) => ({
          projectId: project.id,
          name,
          position: (idx + 1) * 1000,
          isDefault: idx === 0,
        })),
      });

      // 3. Emit Outbox Event
      await tx.outboxEvent.create({
        data: {
          eventKey: 'com.tavryqo.projects.project.created',
          producerModule: 'projects',
          aggregateType: 'Project',
          aggregateId: project.id,
          workspaceId: project.workspaceId,
          organizationId: project.organizationId,
          payload: {
            projectId: project.id,
            workspaceId: project.workspaceId,
            name: project.name,
            projectKey: project.projectKey,
          },
        },
      });

      return project;
    });
  }

  /**
   * Creates a task inside a project and automatically assigns Kanban position.
   */
  async createTask(userId: string, projectId: string, dto: CreateTaskDto) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: { sections: true },
    });
    if (!project || project.status === 'ARCHIVED') {
      throw new NotFoundException('Project not found or archived.');
    }

    // Verify parent task belongs to the same project if subtask
    if (dto.parentTaskId) {
      const parentTask = await this.prisma.task.findUnique({
        where: { id: dto.parentTaskId },
      });
      if (!parentTask || parentTask.projectId !== projectId) {
        throw new BadRequestException('Parent task does not belong to this project.');
      }
    }

    return this.prisma.$transaction(async (tx) => {
      // Find default section if sectionId not provided
      let targetSectionId = dto.sectionId;
      if (!targetSectionId && project.sections.length > 0) {
        targetSectionId = project.sections[0].id;
      }

      // Compute next fluid fractional position in section
      const lastTask = await tx.task.findFirst({
        where: { projectId, sectionId: targetSectionId },
        orderBy: { position: 'desc' },
      });
      const position = lastTask ? Number(lastTask.position) + 1000 : 1000;

      const task = await tx.task.create({
        data: {
          workspaceId: project.workspaceId,
          organizationId: project.organizationId,
          projectId: project.id,
          sectionId: targetSectionId,
          parentTaskId: dto.parentTaskId,
          title: dto.title,
          description: dto.description,
          priority: dto.priority || 'NORMAL',
          startDate: dto.startDate ? new Date(dto.startDate) : undefined,
          dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
          estimatedMinutes: dto.estimatedMinutes,
          position,
          createdByUserId: userId,
        },
      });

      // Emit Outbox Event
      await tx.outboxEvent.create({
        data: {
          eventKey: 'com.tavryqo.projects.task.created',
          producerModule: 'projects',
          aggregateType: 'Task',
          aggregateId: task.id,
          workspaceId: task.workspaceId,
          organizationId: task.organizationId,
          payload: {
            taskId: task.id,
            projectId: task.projectId,
            title: task.title,
            priority: task.priority,
          },
        },
      });

      // Realtime WebSocket broadcast
      this.realtimeGateway.broadcastTaskUpdate(project.workspaceId, project.id, 'task:created', task);

      return task;
    });
  }

  /**
   * Update task status / attributes
   */
  async updateTask(workspaceId: string, taskId: string, dto: UpdateTaskDto) {
    const task = await this.prisma.task.findFirst({
      where: { id: taskId, workspaceId },
      include: { project: true },
    });
    if (!task) {
      throw new NotFoundException(`Task ${taskId} not found in workspace`);
    }

    const updated = await this.prisma.task.update({
      where: { id: taskId },
      data: {
        title: dto.title ?? task.title,
        description: dto.description ?? task.description,
        sectionId: dto.sectionId ?? task.sectionId,
        priority: dto.priority ?? task.priority,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : task.dueDate,
        completedAt: dto.completed === true ? new Date() : dto.completed === false ? null : task.completedAt,
        updatedAt: new Date(),
      },
    });

    // Realtime broadcast to project collaborators
    this.realtimeGateway.broadcastTaskUpdate(workspaceId, task.projectId, 'task:updated', updated);

    // Record outbox event for triggers
    await this.prisma.outboxEvent.create({
      data: {
        eventKey: 'com.tavryqo.projects.task.updated',
        producerModule: 'projects',
        aggregateType: 'Task',
        aggregateId: task.id,
        workspaceId,
        payload: {
          taskId: task.id,
          projectId: task.projectId,
          sectionId: updated.sectionId,
          completedAt: updated.completedAt,
        },
      },
    });

    return updated;
  }

  /**
   * Reorder task across sections or within section using fractional positioning
   */
  async reorderTask(workspaceId: string, taskId: string, dto: ReorderTaskDto) {
    const task = await this.prisma.task.findFirst({
      where: { id: taskId, workspaceId },
    });
    if (!task) throw new NotFoundException('Task not found');

    let newPosition: number;
    if (dto.exactPosition !== undefined) {
      newPosition = dto.exactPosition;
    } else if (dto.previousPosition !== undefined && dto.nextPosition !== undefined) {
      newPosition = (dto.previousPosition + dto.nextPosition) / 2;
    } else if (dto.previousPosition !== undefined) {
      newPosition = dto.previousPosition + 1000;
    } else if (dto.nextPosition !== undefined) {
      newPosition = dto.nextPosition / 2;
    } else {
      newPosition = 1000;
    }

    const updated = await this.prisma.task.update({
      where: { id: taskId },
      data: {
        sectionId: dto.targetSectionId || task.sectionId,
        position: newPosition,
        updatedAt: new Date(),
      },
    });

    this.realtimeGateway.broadcastTaskUpdate(workspaceId, task.projectId, 'task:moved', updated);

    return updated;
  }

  /**
   * Retrieves the full Kanban board for a project.
   */
  async getProjectBoard(projectId: string) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: {
        sections: {
          orderBy: { position: 'asc' },
          include: {
            tasks: {
              where: { deletedAt: null },
              orderBy: { position: 'asc' },
              include: {
                subtasks: {
                  where: { deletedAt: null },
                  orderBy: { position: 'asc' },
                },
              },
            },
          },
        },
      },
    });

    if (!project) {
      throw new NotFoundException('Project not found.');
    }

    return project;
  }

  /**
   * Flow 4: Cycle-free DAG task dependency resolution
   */
  async addTaskDependency(
    projectId: string,
    predecessorTaskId: string,
    successorTaskId: string,
    dependencyType = 'FINISH_TO_START',
  ) {
    if (predecessorTaskId === successorTaskId) {
      throw new BadRequestException('A task cannot depend on itself (self-dependency rejected).');
    }

    // 1. Verify both tasks belong to project
    const [pred, succ] = await Promise.all([
      this.prisma.task.findFirst({ where: { id: predecessorTaskId, projectId } }),
      this.prisma.task.findFirst({ where: { id: successorTaskId, projectId } }),
    ]);

    if (!pred || !succ) {
      throw new NotFoundException('Predecessor or successor task not found in this project.');
    }

    // 2. Fetch existing graph edges for project
    const existingEdges = await this.prisma.taskDependency.findMany({
      where: { projectId },
    });

    // 3. Build adjacency list for DFS cycle check
    const adj = new Map<string, string[]>();
    for (const edge of existingEdges) {
      if (!adj.has(edge.predecessorTaskId)) adj.set(edge.predecessorTaskId, []);
      adj.get(edge.predecessorTaskId)!.push(edge.successorTaskId);
    }

    // Check if path exists from successorTaskId to predecessorTaskId
    const visited = new Set<string>();
    const hasPath = (curr: string, target: string): boolean => {
      if (curr === target) return true;
      visited.add(curr);
      const neighbors = adj.get(curr) || [];
      for (const next of neighbors) {
        if (!visited.has(next)) {
          if (hasPath(next, target)) return true;
        }
      }
      return false;
    };

    if (hasPath(successorTaskId, predecessorTaskId)) {
      throw new BadRequestException(
        `Cyclic dependency detected: task '${succ.title}' already leads to '${pred.title}'. Cycle rejected.`,
      );
    }

    // 4. Persist valid acyclic dependency
    return this.prisma.taskDependency.upsert({
      where: {
        predecessorTaskId_successorTaskId: {
          predecessorTaskId,
          successorTaskId,
        },
      },
      create: {
        projectId,
        predecessorTaskId,
        successorTaskId,
        dependencyType,
      },
      update: {
        dependencyType,
      },
    });
  }

  /**
   * List all task dependencies in project DAG
   */
  async listProjectDependencies(projectId: string) {
    return this.prisma.taskDependency.findMany({
      where: { projectId },
    });
  }

  async listWorkspaceTasks(workspaceId: string) {
    const tasks = await this.prisma.task.findMany({
      where: { workspaceId, isArchived: false, deletedAt: null },
      include: {
        project: { select: { id: true, name: true } },
        section: { select: { id: true, name: true } },
      },
      orderBy: [{ completedAt: 'asc' }, { createdAt: 'desc' }],
    });

    const userIds = Array.from(new Set(tasks.map((t) => t.createdByUserId).filter(Boolean)));
    const users = userIds.length
      ? await this.prisma.user.findMany({
          where: { id: { in: userIds } },
          select: { id: true, displayName: true },
        })
      : [];
    const userMap = new Map(users.map((u) => [u.id, u.displayName]));

    return tasks.map((t) => ({
      id: t.id,
      title: t.title,
      description: t.description || '',
      projectId: t.projectId,
      projectName: t.project?.name || 'General',
      sectionId: t.sectionId,
      sectionName: t.section?.name || 'To Do',
      priority: (t.priority || 'MEDIUM').toUpperCase(),
      dueDate: t.dueDate ? t.dueDate.toISOString() : null,
      completedAt: t.completedAt ? t.completedAt.toISOString() : null,
      assigneeId: t.createdByUserId,
      assigneeName: userMap.get(t.createdByUserId) || 'Workspace Member',
      createdAt: t.createdAt.toISOString(),
    }));
  }

  async updateProject(
    projectId: string,
    data: {
      name?: string;
      description?: string;
      priority?: string;
      status?: string;
      startDate?: string | null;
      targetDate?: string | null;
    },
  ) {
    const existing = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!existing) throw new NotFoundException('Project not found');

    return this.prisma.project.update({
      where: { id: projectId },
      data: {
        ...(data.name !== undefined ? { name: data.name.trim() } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.priority !== undefined ? { priority: data.priority } : {}),
        ...(data.status !== undefined ? { status: data.status } : {}),
        ...(data.startDate !== undefined
          ? { startDate: data.startDate ? new Date(data.startDate) : null }
          : {}),
        ...(data.targetDate !== undefined
          ? { targetDate: data.targetDate ? new Date(data.targetDate) : null }
          : {}),
      },
      include: {
        sections: { orderBy: { position: 'asc' } },
        _count: { select: { tasks: true } },
      },
    });
  }

  async archiveProject(projectId: string, archived = true) {
    const existing = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!existing) throw new NotFoundException('Project not found');

    return this.prisma.project.update({
      where: { id: projectId },
      data: { status: archived ? 'ARCHIVED' : 'ACTIVE' },
    });
  }

  async duplicateProject(projectId: string, userId: string) {
    const source = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: {
        sections: { orderBy: { position: 'asc' } },
        tasks: { where: { deletedAt: null } },
      },
    });
    if (!source) throw new NotFoundException('Source project not found');

    return this.prisma.$transaction(async (tx) => {
      const cloned = await tx.project.create({
        data: {
          workspaceId: source.workspaceId,
          organizationId: source.organizationId,
          name: `${source.name} (Copy)`,
          description: source.description,
          priority: source.priority,
          startDate: source.startDate,
          targetDate: source.targetDate,
          createdByUserId: userId,
          status: 'ACTIVE',
        },
      });

      const sectionMap = new Map<string, string>();
      for (const sec of source.sections) {
        const createdSec = await tx.projectSection.create({
          data: {
            projectId: cloned.id,
            name: sec.name,
            description: sec.description,
            position: sec.position,
            isDefault: sec.isDefault,
          },
        });
        sectionMap.set(sec.id, createdSec.id);
      }

      for (const task of source.tasks) {
        await tx.task.create({
          data: {
            workspaceId: source.workspaceId,
            organizationId: source.organizationId,
            projectId: cloned.id,
            sectionId: task.sectionId ? sectionMap.get(task.sectionId) || null : null,
            title: task.title,
            description: task.description,
            priority: task.priority,
            position: task.position,
            dueDate: task.dueDate,
            createdByUserId: userId,
          },
        });
      }

      return cloned;
    });
  }

  async applyProjectWorkflow(
    projectId: string,
    payload: { workflowTemplate?: string; stages?: string[] },
  ) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: { sections: { orderBy: { position: 'asc' } } },
    });
    if (!project) throw new NotFoundException('Project not found');

    const template = WORKFLOW_TEMPLATES.find((t) => t.id === payload.workflowTemplate);
    const stageNames =
      Array.isArray(payload.stages) && payload.stages.length > 0
        ? payload.stages.map((s) => s.trim()).filter(Boolean)
        : (template || WORKFLOW_TEMPLATES[0]).stages.map((s) => s.name);

    if (stageNames.length === 0) {
      throw new BadRequestException('At least one workflow stage is required.');
    }

    return this.prisma.$transaction(async (tx) => {
      const existingByName = new Map(
        project.sections.map((s) => [s.name.trim().toLowerCase(), s]),
      );
      const keepIds = new Set<string>();

      for (let i = 0; i < stageNames.length; i++) {
        const name = stageNames[i];
        const match = existingByName.get(name.toLowerCase());
        if (match) {
          await tx.projectSection.update({
            where: { id: match.id },
            data: { name, position: (i + 1) * 1000, isDefault: i === 0 },
          });
          keepIds.add(match.id);
        } else {
          const created = await tx.projectSection.create({
            data: {
              projectId,
              name,
              position: (i + 1) * 1000,
              isDefault: i === 0,
            },
          });
          keepIds.add(created.id);
        }
      }

      const firstKeepId = Array.from(keepIds)[0];
      const removedSections = project.sections.filter((s) => !keepIds.has(s.id));
      for (const rem of removedSections) {
        if (firstKeepId) {
          await tx.task.updateMany({
            where: { sectionId: rem.id },
            data: { sectionId: firstKeepId },
          });
        }
        await tx.projectSection.delete({ where: { id: rem.id } });
      }

      return tx.projectSection.findMany({
        where: { projectId },
        orderBy: { position: 'asc' },
      });
    });
  }
}
