'use client';

import React, { useEffect, useState } from 'react';

interface AnalyticsOverviewResponse {
  organizationId: string;
  summary: {
    activeProjects: number;
    totalTasks: number;
    deliverablesInReview: number;
    teamMembers: number;
  };
  recentMetrics: Array<{
    id: string;
    metricName: string;
    dimension?: string | null;
    metricValue: number;
    recordedAt: string;
  }>;
  generatedAt: string;
}

interface ReportsAnalyticsViewProps {
  organizationId: string;
  apiBaseUrl: string;
  projects: Array<{ id: string; name: string; status?: string; progress?: number }>;
  tasks: Array<{
    id: string;
    title: string;
    priority?: string;
    completedAt?: string | null;
    dueDate?: string | null;
  }>;
}

export function ReportsAnalyticsView({
  organizationId,
  apiBaseUrl,
  projects,
  tasks,
}: ReportsAnalyticsViewProps) {
  const [overview, setOverview] = useState<AnalyticsOverviewResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!organizationId) return;
    let active = true;
    setLoading(true);
    fetch(`${apiBaseUrl}/api/v1/analytics/overview`, {
      credentials: 'include',
      headers: { 'x-organization-id': organizationId },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.summary) setOverview(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [apiBaseUrl, organizationId]);

  const totalTasks = overview?.summary?.totalTasks ?? tasks.length;
  const completedTasks = tasks.filter((t) => Boolean(t.completedAt)).length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const highCount = tasks.filter((t) => (t.priority || '').toUpperCase() === 'HIGH').length;
  const normalCount = tasks.filter((t) => (t.priority || 'NORMAL').toUpperCase() === 'NORMAL').length;
  const lowCount = tasks.filter((t) => (t.priority || '').toUpperCase() === 'LOW').length;

  const handleExportCsv = () => {
    const rows = [
      ['Metric', 'Value'],
      ['Active Projects', String(overview?.summary?.activeProjects ?? projects.length)],
      ['Total Tasks', String(totalTasks)],
      ['Completed Tasks', String(completedTasks)],
      ['Completion Rate', `${completionRate}%`],
      ['Deliverables in Review', String(overview?.summary?.deliverablesInReview ?? 0)],
      ['Team Members', String(overview?.summary?.teamMembers ?? 1)],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kaventra-analytics-report.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Reports & Analytics</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Live project progress, task completion velocity, priority distribution, and delivery metrics.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
        >
          Export CSV Report
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Active Projects</div>
          <div className="text-3xl font-extrabold text-slate-900 mt-1.5">
            {loading ? '—' : overview?.summary?.activeProjects ?? projects.length}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Across organization</div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Task Completion</div>
          <div className="text-3xl font-extrabold text-[#7042F5] mt-1.5">{completionRate}%</div>
          <div className="text-[11px] text-slate-400 mt-1">
            {completedTasks} of {totalTasks} tasks completed
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Deliverables</div>
          <div className="text-3xl font-extrabold text-emerald-600 mt-1.5">
            {loading ? '—' : overview?.summary?.deliverablesInReview ?? 0}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Published to Client Portal</div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Team Members</div>
          <div className="text-3xl font-extrabold text-slate-900 mt-1.5">
            {loading ? '—' : overview?.summary?.teamMembers ?? 1}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Active workspace seats</div>
        </div>
      </div>

      {/* Project Health & Priority Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Project Progress Breakdown</h2>
            <p className="text-[11px] text-slate-500">Completion status across active projects.</p>
          </div>

          {projects.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">No projects created yet.</div>
          ) : (
            <div className="space-y-3.5">
              {projects.map((p) => {
                const pct = Math.min(100, Math.max(0, Number(p.progress ?? 0)));
                return (
                  <div key={p.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800">{p.name}</span>
                      <span className="font-bold text-slate-600">{pct}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-[#7042F5] h-2 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Task Priority Distribution</h2>
            <p className="text-[11px] text-slate-500">Current workload balance by urgency level.</p>
          </div>

          <div className="space-y-3.5 text-xs">
            {[
              { label: 'High Priority', count: highCount, color: 'bg-rose-500' },
              { label: 'Normal Priority', count: normalCount, color: 'bg-amber-500' },
              { label: 'Low Priority', count: lowCount, color: 'bg-blue-500' },
            ].map((row) => {
              const pct = tasks.length > 0 ? Math.round((row.count / tasks.length) * 100) : 0;
              return (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-700">{row.label}</span>
                    <span className="font-bold text-slate-900">
                      {row.count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div className={`${row.color} h-2 rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
