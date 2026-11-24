import { Controller, Post, Get, Body, Param, Req, UnauthorizedException } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { AuthenticatedTenantRequest } from '../common/tenant-context.middleware';
import { CreateProjectSchema, CreateTaskSchema } from '@tavryqo/contracts';

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  async createProject(
    @Body() body: unknown,
    @Req() req: AuthenticatedTenantRequest
  ) {
    const userId = req.tenantContext?.userId;
    if (!userId) {
      throw new UnauthorizedException('Authentication required.');
    }
    const validatedDto = CreateProjectSchema.parse(body);
    return this.projectsService.createProject(userId, validatedDto);
  }

  @Post(':id/tasks')
  async createTask(
    @Param('id') projectId: string,
    @Body() body: unknown,
    @Req() req: AuthenticatedTenantRequest
  ) {
    const userId = req.tenantContext?.userId;
    const workspaceId = req.tenantContext?.workspaceId;
    if (!userId || !workspaceId) {
      throw new UnauthorizedException('Authentication and workspace context required.');
    }
    const validatedDto = CreateTaskSchema.parse({ ...body as object, projectId });
    return this.projectsService.createTask(userId, workspaceId, validatedDto);
  }

  @Get(':id/board')
  async getProjectBoard(
    @Param('id') projectId: string,
    @Req() req: AuthenticatedTenantRequest
  ) {
    const workspaceId = req.tenantContext?.workspaceId;
    if (!workspaceId) {
      throw new UnauthorizedException('Workspace context required.');
    }
    return this.projectsService.getProjectBoard(projectId, workspaceId);
  }
}
