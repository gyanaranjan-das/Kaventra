'use client';

import React, { useCallback, useEffect, useState } from 'react';

interface AnalyticsOverviewResponse {
  organizationId: string;
  summary: {
    activeProjects: number;
    totalTasks: number;
    deliverablesInReview: number;
    teamMembers: number;
  };
  generatedAt: string;
}

interface IntelligencePayload {
  organizationId: string;
  roleScope: string;
  projectHealth: Array<{
    projectId: string;
    name: string;
    status: string;
    completionPct: number;
    totalTasks: number;
    completedTasks: number;
    overdueTasks: number;
    delayedMilestones: number;
    pendingDeliverables: number;
    health: 'HEALTHY' | 'AT_RISK' | 'CRITICAL';
    reasons: string[];
    forecast: {
      projectedFinishDate: string;
      confidence: 'HIGH' | 'MEDIUM' | 'LOW';
      assumptions: string[];
    };
  }>;
  teamUtilization: Array<{
    resourceId: string;
    name: string;
    resourceType: string;
    weeklyCapacityHours: number;
    allocatedHours: number;
    utilizationPct: number;
    status: 'AVAILABLE' | 'NEAR_CAPACITY' | 'OVERALLOCATED';
  }>;
  timeProductivity: {
    trackedHours: number;
    billableHours: number;
    nonBillableHours: number;
    approvedTimesheetHours: number;
    entryCount: number;
  };
  clientAnalytics: {
    activeClients: number;
    totalDeliverables: number;
    pendingApprovals: number;
    approvedDeliverables: number;
    changesRequested: number;
    acceptanceRatePct: number;
  };
  metricDefinitions: Array<{ key: string; formula: string }>;
  generatedAt: string;
}

interface SavedReport {
  id: string;
  title: string;
  reportType: string;
  status: string;
  parameters: any;
  createdAt: string;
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
  const [subTab, setSubTab] = useState<'executive' | 'health' | 'team-client' | 'builder' | 'ai'>('executive');
  const [roleView, setRoleView] = useState<'OWNER' | 'MANAGER' | 'PM' | 'TEAM_LEAD' | 'MEMBER'>('OWNER');
  const [overview, setOverview] = useState<AnalyticsOverviewResponse | null>(null);
  const [intel, setIntel] = useState<IntelligencePayload | null>(null);
  const [reports, setReports] = useState<SavedReport[]>([]);
  const [loading, setLoading] = useState(false);

  // Configurable widgets (FR-ANL-001)
  const [showTimeWidget, setShowTimeWidget] = useState(true);
  const [showClientWidget, setShowClientWidget] = useState(true);
  const [showDefinitions, setShowDefinitions] = useState(false);

  // Custom Report Builder
  const [repTitle, setRepTitle] = useState('');
  const [repSource, setRepSource] = useState('PROJECTS');
  const [repMetric, setRepMetric] = useState('COMPLETION_RATE');
  const [repGroupBy, setRepGroupBy] = useState('PROJECT');
  const [repViz, setRepViz] = useState('BAR_CHART');

  // AI Query
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<{
    answer: string;
    citedMetrics: Record<string, number>;
    suggestedActions: string[];
    readOnlyAdvisory: boolean;
  } | null>(null);

  const loadAnalytics = useCallback(async () => {
    if (!organizationId) return;
    setLoading(true);
    try {
      const headers = { 'x-organization-id': organizationId };
      const [ovRes, inRes, repRes] = await Promise.all([
        fetch(`${apiBaseUrl}/api/v1/analytics/overview`, { credentials: 'include', headers }),
        fetch(`${apiBaseUrl}/api/v1/analytics/intelligence?role=${roleView}`, { credentials: 'include', headers }),
        fetch(`${apiBaseUrl}/api/v1/analytics/reports`, { credentials: 'include', headers }),
      ]);
      if (ovRes.ok) setOverview(await ovRes.json());
      if (inRes.ok) setIntel(await inRes.json());
      if (repRes.ok) {
        const list = await repRes.json();
        if (Array.isArray(list)) setReports(list);
      }
    } catch {
    } finally {
      setLoading(false);
    }
  }, [organizationId, apiBaseUrl, roleView]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const handleSaveReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repTitle.trim() || !organizationId) return;
    const res = await fetch(`${apiBaseUrl}/api/v1/analytics/reports`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', 'x-organization-id': organizationId },
      body: JSON.stringify({
        title: repTitle.trim(),
        reportType: repSource,
        dataSource: repSource,
        metric: repMetric,
        groupBy: repGroupBy,
        visualization: repViz,
      }),
    });
    if (res.ok) {
      setRepTitle('');
      await loadAnalytics();
    }
  };

  const handleExportCsv = async () => {
    if (!organizationId) return;
    const res = await fetch(`${apiBaseUrl}/api/v1/analytics/reports/export`, {
      credentials: 'include',
      headers: { 'x-organization-id': organizationId },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tavryqo-analytics-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const runAiQuery = async (qText?: string) => {
    const question = (qText ?? aiQuestion).trim();
    if (!question || !organizationId) return;
    setAiLoading(true);
    try {
      const res = await fetch(`${apiBaseUrl}/api/v1/analytics/ai-query`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', 'x-organization-id': organizationId },
        body: JSON.stringify({ question }),
      });
      if (res.ok) {
        setAiResponse(await res.json());
      }
    } finally {
      setAiLoading(false);
    }
  };

  const completedTasks = tasks.filter((t) => Boolean(t.completedAt)).length;
  const openTasks = tasks.length - completedTasks;

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Analytics &amp; Intelligence</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Explainable project health, capacity &amp; time analytics, custom reports, forecasting, and AI insights.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={roleView}
            onChange={(e) => setRoleView(e.target.value as any)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700"
            title="Role-based dashboard view"
          >
            <option value="OWNER">Owner View</option>
            <option value="MANAGER">Org Manager View</option>
            <option value="PM">Project Manager View</option>
            <option value="TEAM_LEAD">Team Lead View</option>
            <option value="MEMBER">Member View</option>
          </select>

          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-semibold w-fit">
        {(
          [
            ['executive', 'Executive Dashboard'],
            ['health', 'Project Health & Forecasts'],
            ['team-client', 'Team, Time & Clients'],
            ['builder', 'Custom Reports'],
            ['ai', 'AI Intelligence'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
              subTab === id ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading && <div className="text-xs text-slate-400">Refreshing analytics...</div>}

      {/* 1. EXECUTIVE & ROLE DASHBOARD */}
      {subTab === 'executive' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200/80 rounded-2xl px-4 py-3 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-bold text-slate-700">Dashboard Widgets:</span>
              <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-600">
                <input type="checkbox" checked={showTimeWidget} onChange={(e) => setShowTimeWidget(e.target.checked)} className="accent-[#7042F5]" />
                <span>Time &amp; Billable</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-600">
                <input type="checkbox" checked={showClientWidget} onChange={(e) => setShowClientWidget(e.target.checked)} className="accent-[#7042F5]" />
                <span>Client Approvals</span>
              </label>
            </div>
            <button
              type="button"
              onClick={() => setShowDefinitions((v) => !v)}
              className="text-[#7042F5] font-semibold hover:underline cursor-pointer"
            >
              {showDefinitions ? 'Hide Metric Definitions' : 'View Metric Definitions'}
            </button>
          </div>

          {showDefinitions && intel?.metricDefinitions && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {intel.metricDefinitions.map((m) => (
                <div key={m.key} className="bg-white p-3 rounded-xl border border-slate-200/70">
                  <div className="font-bold text-slate-900">{m.key}</div>
                  <div className="text-[11px] text-slate-600 mt-0.5">{m.formula}</div>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
              <div className="text-xs font-medium text-slate-500">Active Projects</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">
                {overview?.summary.activeProjects ?? projects.length}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Role perspective: {roleView}</div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
              <div className="text-xs font-medium text-slate-500">Task Completion</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">
                {completedTasks}/{overview?.summary.totalTasks ?? tasks.length}
              </div>
              <div className="text-[11px] text-emerald-600 font-semibold mt-1">{openTasks} open tasks</div>
            </div>
            {showTimeWidget && (
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
                <div className="text-xs font-medium text-slate-500">Tracked &amp; Billable</div>
                <div className="text-2xl font-bold text-slate-900 mt-1">
                  {intel?.timeProductivity.trackedHours ?? 0}h
                </div>
                <div className="text-[11px] text-[#7042F5] font-semibold mt-1">
                  {intel?.timeProductivity.billableHours ?? 0}h billable
                </div>
              </div>
            )}
            {showClientWidget && (
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
                <div className="text-xs font-medium text-slate-500">Pending Client Approvals</div>
                <div className="text-2xl font-bold text-slate-900 mt-1">
                  {intel?.clientAnalytics.pendingApprovals ?? overview?.summary.deliverablesInReview ?? 0}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  {intel?.clientAnalytics.acceptanceRatePct ?? 0}% acceptance rate
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. PROJECT HEALTH & FORECASTS */}
      {subTab === 'health' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Explainable Project Health &amp; Delivery Forecasts</h2>
          {!intel || intel.projectHealth.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No projects available for health scoring yet.</p>
          ) : (
            <div className="space-y-3">
              {intel.projectHealth.map((p) => (
                <div key={p.projectId} className="p-4 rounded-xl border border-slate-200/80 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{p.name}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          p.health === 'CRITICAL'
                            ? 'bg-rose-100 text-rose-700'
                            : p.health === 'AT_RISK'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {p.health.replace('_', ' ')}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-slate-600">
                      {p.completionPct}% complete ({p.completedTasks}/{p.totalTasks} tasks)
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-600">
                    <strong>Reasons:</strong> {p.reasons.join(' • ')}
                  </div>
                  <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <span>
                      Forecast finish: <strong>{p.forecast.projectedFinishDate}</strong> (Confidence: {p.forecast.confidence})
                    </span>
                    <span>Assumptions: {p.forecast.assumptions.join('; ')}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. TEAM, TIME & CLIENTS */}
      {subTab === 'team-client' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Team Capacity &amp; Utilization</h2>
            {!intel || intel.teamUtilization.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No resource profiles tracked yet.</p>
            ) : (
              <div className="space-y-3">
                {intel.teamUtilization.map((u) => (
                  <div key={u.resourceId} className="space-y-1 text-xs">
                    <div className="flex justify-between font-semibold text-slate-800">
                      <span>{u.name} ({u.resourceType})</span>
                      <span>{u.allocatedHours}h / {u.weeklyCapacityHours}h ({u.utilizationPct}%)</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          u.status === 'OVERALLOCATED'
                            ? 'bg-rose-500'
                            : u.status === 'NEAR_CAPACITY'
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(100, u.utilizationPct)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Time &amp; Client Delivery Summary</h2>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                <div className="text-slate-500">Billable Hours</div>
                <div className="text-lg font-bold text-slate-900">{intel?.timeProductivity.billableHours ?? 0}h</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                <div className="text-slate-500">Approved Timesheets</div>
                <div className="text-lg font-bold text-slate-900">{intel?.timeProductivity.approvedTimesheetHours ?? 0}h</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                <div className="text-slate-500">Active Clients</div>
                <div className="text-lg font-bold text-slate-900">{intel?.clientAnalytics.activeClients ?? 0}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                <div className="text-slate-500">Changes Requested</div>
                <div className="text-lg font-bold text-slate-900">{intel?.clientAnalytics.changesRequested ?? 0}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. CUSTOM REPORT BUILDER */}
      {subTab === 'builder' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <form onSubmit={handleSaveReport} className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Create Custom Report</h2>
            <input
              type="text"
              required
              value={repTitle}
              onChange={(e) => setRepTitle(e.target.value)}
              placeholder="Enter report title"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <select value={repSource} onChange={(e) => setRepSource(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white">
              <option value="PROJECTS">Projects</option>
              <option value="TASKS">Tasks</option>
              <option value="TIME_ENTRIES">Time Entries</option>
              <option value="DELIVERABLES">Deliverables</option>
              <option value="RESOURCE_ALLOCATIONS">Resource Allocations</option>
            </select>
            <select value={repMetric} onChange={(e) => setRepMetric(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white">
              <option value="COMPLETION_RATE">Completion Rate</option>
              <option value="BILLABLE_HOURS">Billable Hours</option>
              <option value="UTILIZATION_PCT">Capacity Utilization %</option>
              <option value="APPROVAL_TURNAROUND">Approval Turnaround</option>
            </select>
            <div className="grid grid-cols-2 gap-2">
              <select value={repGroupBy} onChange={(e) => setRepGroupBy(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white">
                <option value="PROJECT">Group: Project</option>
                <option value="TEAM">Group: Team</option>
                <option value="CLIENT">Group: Client</option>
              </select>
              <select value={repViz} onChange={(e) => setRepViz(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white">
                <option value="BAR_CHART">Bar Chart</option>
                <option value="TABLE">Table</option>
                <option value="LINE_CHART">Line Chart</option>
                <option value="KPI_CARDS">KPI Cards</option>
              </select>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#7042F5] hover:bg-[#5E33D6] text-white text-xs font-bold cursor-pointer">
              Save Custom Report
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Saved Reports ({reports.length})</h2>
            {reports.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">No custom reports saved yet.</p>
            ) : (
              <div className="space-y-2.5">
                {reports.map((r) => (
                  <div key={r.id} className="p-3.5 rounded-xl border border-slate-200/80 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-slate-900">{r.title}</div>
                      <div className="text-[11px] text-slate-500">
                        Source: {r.reportType} • Viz: {r.parameters?.visualization || 'TABLE'} • {new Date(r.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700 cursor-pointer"
                    >
                      Export CSV
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. AI INTELLIGENCE QUERY */}
      {subTab === 'ai' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">AI Analytics Assistant (Read-Only)</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Ask questions against your authorized organization metrics. Suggestions never modify project data automatically.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              'Which projects are likely to miss their deadlines?',
              'Which resources are overloaded?',
              'Which clients have pending approvals?',
              'How many billable hours are tracked?',
            ].map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => {
                  setAiQuestion(prompt);
                  runAiQuery(prompt);
                }}
                className="px-3 py-1.5 rounded-full bg-[#EDE7FF] text-[#5425DC] text-[11px] font-semibold hover:bg-[#E0D6FF] cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runAiQuery();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={aiQuestion}
              onChange={(e) => setAiQuestion(e.target.value)}
              placeholder="Enter an analytics question"
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
            />
            <button
              type="submit"
              disabled={aiLoading || !aiQuestion.trim()}
              className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
            >
              {aiLoading ? 'Analyzing...' : 'Ask AI'}
            </button>
          </form>

          {aiResponse && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
              <p className="text-slate-900 font-medium leading-relaxed">{aiResponse.answer}</p>
              {aiResponse.suggestedActions.length > 0 && (
                <div>
                  <div className="font-bold text-slate-700 mb-1">Suggested Actions (Advisory Only):</div>
                  <ul className="list-disc pl-5 space-y-1 text-slate-600">
                    {aiResponse.suggestedActions.map((act, idx) => (
                      <li key={idx}>{act}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
