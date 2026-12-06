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

  async getDomainIntelligence(organizationId: string, role = 'OWNER') {
    const now = new Date();
    const projects = await this.prisma.project.findMany({
      where: { workspace: { organizationId } },
      orderBy: { updatedAt: 'desc' },
    });

    const projectIds = projects.map((p) => p.id);
    const workspaceIds = Array.from(new Set(projects.map((p) => p.workspaceId)));
    const [allTasks, allDeliverables, profiles, allocations, timers, clients] = await Promise.all([
      projectIds.length
        ? this.prisma.task.findMany({
            where: { projectId: { in: projectIds } },
            select: { id: true, projectId: true, title: true, completedAt: true, dueDate: true, priority: true },
          })
        : Promise.resolve([]),
      projectIds.length
        ? this.prisma.deliverable.findMany({
            where: { projectId: { in: projectIds } },
            select: {
              id: true,
              projectId: true,
              title: true,
              createdAt: true,
              versions: { orderBy: { versionNumber: 'desc' }, take: 1, select: { status: true } },
            },
          })
        : Promise.resolve([]),
      workspaceIds.length
        ? this.prisma.resourceProfile.findMany({ where: { workspaceId: { in: workspaceIds } } })
        : Promise.resolve([]),
      workspaceIds.length
        ? this.prisma.resourceAllocation.findMany({
            where: { workspaceId: { in: workspaceIds }, status: 'ACTIVE' },
          })
        : Promise.resolve([]),
      workspaceIds.length
        ? this.prisma.timer.findMany({ where: { workspaceId: { in: workspaceIds } } })
        : Promise.resolve([]),
      workspaceIds.length
        ? this.prisma.client.findMany({ where: { workspaceId: { in: workspaceIds }, status: 'ACTIVE' } })
        : Promise.resolve([]),
    ]);

    const projectHealth = projects.map((p) => {
      const pTasks = allTasks.filter((t) => t.projectId === p.id);
      const pDeliverables = allDeliverables.filter((d) => d.projectId === p.id);

      const totalTasks = pTasks.length;
      const completedTasks = pTasks.filter((t) => Boolean(t.completedAt)).length;
      const completionPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
      const overdueTasks = pTasks.filter(
        (t) => !t.completedAt && t.dueDate && new Date(t.dueDate) < now,
      ).length;
      const delayedMilestones = pTasks.filter(
        (t) => !t.completedAt && t.dueDate && new Date(t.dueDate) < now && t.priority === 'HIGH',
      ).length;
      const pendingDeliverables = pDeliverables.filter((d) => {
        const st = d.versions[0]?.status || 'PENDING_REVIEW';
        return st === 'PENDING_REVIEW' || st === 'SUBMITTED' || st === 'UNDER_REVIEW';
      }).length;

      const reasons: string[] = [];
      if (overdueTasks > 0) reasons.push(`${overdueTasks} overdue task${overdueTasks > 1 ? 's' : ''}`);
      if (delayedMilestones > 0) reasons.push(`${delayedMilestones} missed milestone${delayedMilestones > 1 ? 's' : ''}`);
      if (pendingDeliverables > 0) reasons.push(`${pendingDeliverables} deliverable${pendingDeliverables > 1 ? 's' : ''} awaiting client review`);

      const daysToTarget = p.targetDate
        ? Math.ceil((new Date(p.targetDate).getTime() - now.getTime()) / 86400000)
        : null;
      if (daysToTarget !== null && daysToTarget <= 7 && completionPct < 75) {
        reasons.push(`Target date in ${Math.max(0, daysToTarget)}d with ${completionPct}% completion`);
      }

      const health: 'HEALTHY' | 'AT_RISK' | 'CRITICAL' =
        delayedMilestones > 0 || overdueTasks >= 3
          ? 'CRITICAL'
          : overdueTasks > 0 || (daysToTarget !== null && daysToTarget <= 7 && completionPct < 75)
            ? 'AT_RISK'
            : 'HEALTHY';

      if (reasons.length === 0) {
        reasons.push('On track within configured delivery expectations');
      }

      const confidence: 'HIGH' | 'MEDIUM' | 'LOW' =
        totalTasks >= 5 ? 'HIGH' : totalTasks >= 2 ? 'MEDIUM' : 'LOW';
      const remainingPct = 100 - completionPct;
      const projectedDays = Math.max(3, Math.round(remainingPct * 0.35));

      return {
        projectId: p.id,
        name: p.name,
        status: p.status,
        completionPct,
        totalTasks,
        completedTasks,
        overdueTasks,
        delayedMilestones,
        pendingDeliverables,
        health,
        reasons,
        forecast: {
          projectedFinishDate: new Date(now.getTime() + projectedDays * 86400000).toISOString().split('T')[0],
          confidence,
          assumptions: [
            `${completedTasks}/${totalTasks} tasks completed`,
            overdueTasks > 0 ? 'Assumes overdue backlog is cleared first' : 'Assumes steady current velocity',
          ],
        },
      };
    });

    const teamUtilization = profiles.map((prof) => {
      const allocatedHours = allocations
        .filter((a) => a.resourceId === prof.id)
        .reduce((sum, a) => sum + a.allocatedHoursPerWeek, 0);
      const utilizationPct =
        prof.weeklyCapacityHours > 0 ? Math.round((allocatedHours / prof.weeklyCapacityHours) * 100) : 0;
      const status =
        allocatedHours > prof.weeklyCapacityHours
          ? 'OVERALLOCATED'
          : utilizationPct >= 80
            ? 'NEAR_CAPACITY'
            : 'AVAILABLE';
      return {
        resourceId: prof.id,
        name: prof.name,
        resourceType: prof.resourceType,
        weeklyCapacityHours: prof.weeklyCapacityHours,
        allocatedHours,
        utilizationPct,
        status,
      };
    });

    const totalSeconds = timers.reduce((s, t) => s + (t.durationSeconds || 0), 0);
    const billableSeconds = timers
      .filter((t) => t.billable)
      .reduce((s, t) => s + (t.durationSeconds || 0), 0);
    const approvedSeconds = timers
      .filter((t) => t.timesheetStatus === 'APPROVED')
      .reduce((s, t) => s + (t.durationSeconds || 0), 0);

    const approvedDeliverables = allDeliverables.filter(
      (d) => d.versions[0]?.status === 'APPROVED',
    ).length;
    const pendingApprovals = allDeliverables.filter((d) => {
      const st = d.versions[0]?.status || 'PENDING_REVIEW';
      return st === 'PENDING_REVIEW' || st === 'SUBMITTED' || st === 'UNDER_REVIEW';
    }).length;
    const changesRequested = allDeliverables.filter(
      (d) => d.versions[0]?.status === 'CHANGES_REQUESTED',
    ).length;

    return {
      organizationId,
      roleScope: role,
      projectHealth,
      teamUtilization,
      timeProductivity: {
        trackedHours: Number((totalSeconds / 3600).toFixed(1)),
        billableHours: Number((billableSeconds / 3600).toFixed(1)),
        nonBillableHours: Number(((totalSeconds - billableSeconds) / 3600).toFixed(1)),
        approvedTimesheetHours: Number((approvedSeconds / 3600).toFixed(1)),
        entryCount: timers.length,
      },
      clientAnalytics: {
        activeClients: clients.length,
        totalDeliverables: allDeliverables.length,
        pendingApprovals,
        approvedDeliverables,
        changesRequested,
        acceptanceRatePct:
          allDeliverables.length > 0 ? Math.round((approvedDeliverables / allDeliverables.length) * 100) : 0,
      },
      metricDefinitions: [
        { key: 'Project Health', formula: 'CRITICAL if missed milestones > 0 or overdue tasks >= 3; AT_RISK if overdue > 0 or due <= 7d with <75% done; else HEALTHY.' },
        { key: 'Capacity Utilization', formula: 'SUM(Active weekly allocated hours) / Resource weeklyCapacityHours * 100.' },
        { key: 'Billable Ratio', formula: 'SUM(Billable timer seconds) / SUM(Total timer seconds).' },
        { key: 'Client Acceptance Rate', formula: 'Approved deliverables / Total shared deliverables * 100.' },
      ],
      generatedAt: now.toISOString(),
    };
  }

  async listReports(organizationId: string) {
    return this.prisma.analyticsReport.findMany({
      where: { organizationId },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
  }

  async createCustomReport(
    organizationId: string,
    dto: {
      title: string;
      reportType: string;
      dataSource: string;
      metric: string;
      groupBy: string;
      visualization: string;
    },
  ) {
    const intel = await this.getDomainIntelligence(organizationId);
    return this.prisma.analyticsReport.create({
      data: {
        organizationId,
        title: dto.title.trim(),
        reportType: dto.reportType || dto.dataSource,
        parameters: {
          dataSource: dto.dataSource,
          metric: dto.metric,
          groupBy: dto.groupBy,
          visualization: dto.visualization,
          snapshotSummary: {
            projects: intel.projectHealth.length,
            trackedHours: intel.timeProductivity.trackedHours,
            pendingApprovals: intel.clientAnalytics.pendingApprovals,
          },
        },
        status: 'READY',
        generatedAt: new Date(),
      },
    });
  }

  async exportReportCsv(organizationId: string) {
    const intel = await this.getDomainIntelligence(organizationId);
    const lines = [
      'Project,Status,CompletionPct,OverdueTasks,PendingDeliverables,Health,ProjectedFinish,Confidence',
      ...intel.projectHealth.map(
        (p) =>
          `"${p.name.replace(/"/g, '""')}",${p.status},${p.completionPct}%,${p.overdueTasks},${p.pendingDeliverables},${p.health},${p.forecast.projectedFinishDate},${p.forecast.confidence}`,
      ),
    ];
    return lines.join('\n');
  }

  async answerAiAnalyticsQuery(organizationId: string, question: string) {
    const intel = await this.getDomainIntelligence(organizationId);
    const q = (question || '').toLowerCase();
    const atRisk = intel.projectHealth.filter((p) => p.health !== 'HEALTHY');
    const overloaded = intel.teamUtilization.filter((u) => u.status === 'OVERALLOCATED');

    const suggestedActions: string[] = [];
    if (atRisk.length > 0) {
      suggestedActions.push(`Review overdue tasks on ${atRisk.map((p) => p.name).join(', ')}`);
    }
    if (overloaded.length > 0) {
      suggestedActions.push(`Rebalance weekly allocations for ${overloaded.map((u) => u.name).join(', ')}`);
    }
    if (intel.clientAnalytics.pendingApprovals > 0) {
      suggestedActions.push(`Follow up on ${intel.clientAnalytics.pendingApprovals} pending client approval(s)`);
    }

    let answer = `Across ${intel.projectHealth.length} active projects, ${atRisk.length} are flagged At Risk or Critical, ${overloaded.length} resource(s) are overallocated, ${intel.timeProductivity.trackedHours}h are tracked (${intel.timeProductivity.billableHours}h billable), and ${intel.clientAnalytics.pendingApprovals} deliverable(s) await client approval.`;

    if (q.includes('deadline') || q.includes('risk') || q.includes('miss') || q.includes('schedule')) {
      answer =
        atRisk.length === 0
          ? `All ${intel.projectHealth.length} projects are currently HEALTHY with no overdue tasks or missed milestones.`
          : `${atRisk.length} project(s) need attention: ${atRisk.map((p) => `${p.name} (${p.health}: ${p.reasons.join('; ')})`).join(' | ')}.`;
    } else if (q.includes('overload') || q.includes('team') || q.includes('capacity')) {
      answer =
        overloaded.length === 0
          ? `No resources are overallocated across ${intel.teamUtilization.length} tracked profile(s).`
          : `Overallocated resources: ${overloaded.map((u) => `${u.name} (${u.allocatedHours}h/${u.weeklyCapacityHours}h, ${u.utilizationPct}%)`).join(', ')}.`;
    } else if (q.includes('client') || q.includes('approval') || q.includes('revision')) {
      answer = `Clients have ${intel.clientAnalytics.pendingApprovals} pending approval(s), ${intel.clientAnalytics.changesRequested} revision request(s), and ${intel.clientAnalytics.approvedDeliverables} approved deliverable(s) (${intel.clientAnalytics.acceptanceRatePct}% acceptance rate).`;
    } else if (q.includes('time') || q.includes('hour') || q.includes('billable')) {
      answer = `Total tracked time is ${intel.timeProductivity.trackedHours}h (${intel.timeProductivity.billableHours}h billable, ${intel.timeProductivity.nonBillableHours}h non-billable, ${intel.timeProductivity.approvedTimesheetHours}h approved).`;
    }

    return {
      question,
      answer,
      citedMetrics: {
        projectsEvaluated: intel.projectHealth.length,
        atRiskOrCriticalCount: atRisk.length,
        overallocatedResourcesCount: overloaded.length,
        trackedHours: intel.timeProductivity.trackedHours,
        pendingClientApprovals: intel.clientAnalytics.pendingApprovals,
      },
      suggestedActions,
      readOnlyAdvisory: true,
      generatedAt: intel.generatedAt,
    };
  }
}
