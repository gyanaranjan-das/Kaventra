import { Injectable, BadRequestException, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { CreateProjectDto, CreateTaskDto } from '@tavryqo/contracts';

@Injectable()
export class ProjectsService {
  private readonly logger = new Logger(ProjectsService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Creates a project inside a workspace, ensuring tenant consistency.
   */
  async createProject(userId: string, dto: CreateProjectDto) {
    const workspace = await this.prisma.workspace.findUnique({
      where: { id: dto.workspaceId },
    });
    if (!workspace || workspace.workspaceStatus !== 'ACTIVE') {
      throw new NotFoundException('Active workspace not found.');
    }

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

      // 2. Create default Kanban section columns
      await tx.projectSection.createMany({
        data: [
          { projectId: project.id, name: 'To Do', position: 1000, isDefault: true },
          { projectId: project.id, name: 'In Progress', position: 2000, isDefault: false },
          { projectId: project.id, name: 'Review', position: 3000, isDefault: false },
          { projectId: project.id, name: 'Done', position: 4000, isDefault: false },
        ],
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
            createdByUserId: userId,
          },
        },
      });

      this.logger.log(`Created project ${project.id} in workspace ${project.workspaceId}`);
      return project;
    });
  }

  /**
   * Creates a task with parent recursion and Kanban position calculation.
   */
  async createTask(userId: string, workspaceId: string, dto: CreateTaskDto) {
    const project = await this.prisma.project.findUnique({
      where: { id: dto.projectId },
    });
    if (!project || project.workspaceId !== workspaceId) {
      throw new BadRequestException('Project does not belong to active workspace.');
    }

    // Verify parent task belongs to the exact same project if specified
    if (dto.parentTaskId) {
      const parentTask = await this.prisma.task.findUnique({
        where: { id: dto.parentTaskId },
      });
      if (!parentTask || parentTask.projectId !== dto.projectId) {
        throw new BadRequestException('Parent task must belong to the exact same project.');
      }
    }

    return this.prisma.$transaction(async (tx) => {
      // Find current max position in section for smooth Kanban ordering
      const lastTask = await tx.task.findFirst({
        where: { projectId: dto.projectId, sectionId: dto.sectionId },
        orderBy: { position: 'desc' },
      });
      const nextPosition = lastTask ? Number(lastTask.position) + 1000 : 1000;

      const task = await tx.task.create({
        data: {
          workspaceId,
          organizationId: project.organizationId,
          projectId: dto.projectId,
          parentTaskId: dto.parentTaskId,
          sectionId: dto.sectionId,
          title: dto.title,
          description: dto.description,
          priority: dto.priority || 'NORMAL',
          taskType: dto.taskType || 'TASK',
          startDate: dto.startDate ? new Date(dto.startDate) : undefined,
          dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
          estimatedMinutes: dto.estimatedMinutes,
          position: nextPosition,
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
          workspaceId,
          organizationId: project.organizationId,
          payload: {
            taskId: task.id,
            projectId: task.projectId,
            title: task.title,
            priority: task.priority,
          },
        },
      });

      return task;
    });
  }

  /**
   * Retrieves all tasks in a project grouped by sections for Kanban boards.
   */
  async getProjectBoard(projectId: string, workspaceId: string) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: {
        sections: {
          orderBy: { position: 'asc' },
          include: {
            tasks: {
              where: { deletedAt: null },
              orderBy: { position: 'asc' },
            },
          },
        },
      },
    });

    if (!project || project.workspaceId !== workspaceId) {
      throw new NotFoundException('Project not found in current workspace context.');
    }

    return project;
  }
}
