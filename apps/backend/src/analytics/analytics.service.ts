import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview(organizationId: string) {
    const [projectCount, taskCount, deliverableCount, memberCount] = await Promise.all([
      this.prisma.project.count({
        where: { workspace: { organizationId } },
      }),
      this.prisma.task.count({
        where: { project: { workspace: { organizationId } } },
      }),
      this.prisma.deliverable.count(),
      this.prisma.organizationMembership.count({
        where: { organizationId },
      }),
    ]);

    const recentMetrics = await this.prisma.metricSnapshot.findMany({
      where: { organizationId },
      take: 10,
      orderBy: { recordedAt: 'desc' },
    });

    return {
      organizationId,
      summary: {
        activeProjects: projectCount,
        totalTasks: taskCount,
        deliverablesInReview: deliverableCount,
        teamMembers: memberCount,
      },
      recentMetrics,
      generatedAt: new Date(),
    };
  }

  async listDashboards(organizationId: string, workspaceId?: string) {
    return this.prisma.dashboard.findMany({
      where: {
        organizationId,
        ...(workspaceId ? { workspaceId } : {}),
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async recordMetric(data: {
    organizationId: string;
    workspaceId?: string;
    metricName: string;
    dimension?: string;
    metricValue: number;
    metadata?: any;
  }) {
    return this.prisma.metricSnapshot.create({
      data: {
        organizationId: data.organizationId,
        workspaceId: data.workspaceId,
        metricName: data.metricName,
        dimension: data.dimension,
        metricValue: data.metricValue,
        metadata: data.metadata || {},
      },
    });
  }
}
