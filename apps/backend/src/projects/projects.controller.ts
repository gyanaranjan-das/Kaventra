import { Controller, Post, Get, Patch, Put, Body, Param, Headers, UsePipes, BadRequestException } from '@nestjs/common';
import { ProjectsService, UpdateTaskDto, ReorderTaskDto } from './projects.service';
import { CreateProjectSchema, CreateTaskSchema, CreateProjectDto, CreateTaskDto } from '@tavryqo/contracts';

@Controller('api/v1/projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get('workflows/templates')
  getWorkflowTemplates() {
    return this.projectsService.getWorkflowTemplates();
  }

  @Get()
  async listProjects(@Headers('x-workspace-id') workspaceId: string) {
    if (!workspaceId) throw new BadRequestException('x-workspace-id header required');
    return this.projectsService.listProjects(workspaceId);
  }

  @Post()
  async createProject(
    @Headers('x-user-id') userId: string,
    @Body() body: any
  ) {
    const validated = CreateProjectSchema.parse(body);
    const actorId = userId || '00000000-0000-0000-0000-000000000000';
    return this.projectsService.createProject(actorId, {
      ...validated,
      workflowTemplate: body?.workflowTemplate,
      workflowStages: body?.workflowStages,
    });
  }

  @Patch(':id')
  async updateProject(
    @Param('id') projectId: string,
    @Body()
    body: {
      name?: string;
      description?: string;
      priority?: string;
      status?: string;
      startDate?: string | null;
      targetDate?: string | null;
    },
  ) {
    return this.projectsService.updateProject(projectId, body);
  }

  @Post(':id/archive')
  async archiveProject(
    @Param('id') projectId: string,
    @Body() body: { archived?: boolean },
  ) {
    return this.projectsService.archiveProject(projectId, body?.archived ?? true);
  }

  @Post(':id/duplicate')
  async duplicateProject(
    @Param('id') projectId: string,
    @Headers('x-user-id') userId: string,
  ) {
    const actorId = userId || '00000000-0000-0000-0000-000000000000';
    return this.projectsService.duplicateProject(projectId, actorId);
  }

  @Put(':id/workflow')
  async applyProjectWorkflow(
    @Param('id') projectId: string,
    @Body() body: { workflowTemplate?: string; stages?: string[] },
  ) {
    return this.projectsService.applyProjectWorkflow(projectId, body);
  }

  @Get('tasks/my')
  async listMyTasks(@Headers('x-workspace-id') workspaceId: string) {
    if (!workspaceId) throw new BadRequestException('x-workspace-id header required');
    return this.projectsService.listWorkspaceTasks(workspaceId);
  }

  @Get(':id/board')
  async getProjectBoard(@Param('id') projectId: string) {
    return this.projectsService.getProjectBoard(projectId);
  }

  @Post(':id/tasks')
  async createTask(
    @Param('id') projectId: string,
    @Headers('x-user-id') userId: string,
    @Body() body: any
  ) {
    const validated = CreateTaskSchema.parse({ ...body, projectId });
    const actorId = userId || '00000000-0000-0000-0000-000000000000';
    return this.projectsService.createTask(actorId, projectId, validated);
  }

  @Patch('tasks/:taskId')
  async updateTask(
    @Headers('x-workspace-id') workspaceId: string,
    @Param('taskId') taskId: string,
    @Body() dto: UpdateTaskDto,
  ) {
    if (!workspaceId) throw new BadRequestException('x-workspace-id header required');
    return this.projectsService.updateTask(workspaceId, taskId, dto);
  }

  @Put('tasks/:taskId/reorder')
  async reorderTask(
    @Headers('x-workspace-id') workspaceId: string,
    @Param('taskId') taskId: string,
    @Body() dto: ReorderTaskDto,
  ) {
    if (!workspaceId) throw new BadRequestException('x-workspace-id header required');
    return this.projectsService.reorderTask(workspaceId, taskId, dto);
  }

  @Post(':id/dependencies')
  async addDependency(
    @Param('id') projectId: string,
    @Body() body: { predecessorTaskId: string; successorTaskId: string; dependencyType?: string },
  ) {
    if (!body.predecessorTaskId || !body.successorTaskId) {
      throw new BadRequestException('predecessorTaskId and successorTaskId are required');
    }
    return this.projectsService.addTaskDependency(projectId, body.predecessorTaskId, body.successorTaskId, body.dependencyType);
  }

  @Get(':id/dependencies')
  async listDependencies(@Param('id') projectId: string) {
    return this.projectsService.listProjectDependencies(projectId);
  }
}
