import { Controller, Post, Get, Patch, Put, Body, Param, Headers, UsePipes, BadRequestException } from '@nestjs/common';
import { ProjectsService, UpdateTaskDto, ReorderTaskDto } from './projects.service';
import { CreateProjectSchema, CreateTaskSchema, CreateProjectDto, CreateTaskDto } from '@tavryqo/contracts';

@Controller('api/v1/projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  async listProjects(@Headers('x-workspace-id') workspaceId: string) {
    if (!workspaceId) throw new BadRequestException('x-workspace-id header required');
    return this.projectsService.listProjects(workspaceId);
  }

  @Post()
  async createProject(
    @Headers('x-user-id') userId: string,
    @Body() body: unknown
  ) {
    const validated = CreateProjectSchema.parse(body);
    const actorId = userId || '00000000-0000-0000-0000-000000000000';
    return this.projectsService.createProject(actorId, validated);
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
