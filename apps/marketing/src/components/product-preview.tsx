'use client';

import React, { useState } from 'react';
import { BarChart3, CalendarRange, CheckCircle2, Globe, Kanban, LayoutDashboard } from 'lucide-react';

type PreviewTab = 'kanban' | 'timeline' | 'capacity' | 'portal' | 'dashboard';

const TABS: Array<{ id: PreviewTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'kanban', label: 'Kanban', icon: Kanban },
  { id: 'timeline', label: 'Timeline', icon: CalendarRange },
  { id: 'capacity', label: 'Capacity', icon: BarChart3 },
  { id: 'portal', label: 'Client Portal', icon: Globe },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
];

export function ProductPreview() {
  const [activeTab, setActiveTab] = useState<PreviewTab>('kanban');

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E7E9F0] bg-white shadow-xl shadow-slate-900/5 transition-all">
      {/* Top Window Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7E9F0] bg-[#F7F8FC] px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
        </div>
        <span className="text-[11px] font-medium text-[#667085]">
          KAVENTRA {activeTab === 'portal' ? 'Client Portal · EDYREX' : 'Organization Workspace · Acme Core Studio'}
        </span>
        <span className="rounded-full bg-[#6D3DF5]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#6D3DF5]">
          Interactive Preview
        </span>
      </div>

      <div className="grid md:grid-cols-[210px_1fr]">
        <div className="hidden border-r border-[#E7E9F0] bg-[#F7F8FC]/60 p-4 md:block">
          <div className="flex items-center gap-2">
            <img
              src="/kaventra-logo.png"
              alt="KAVENTRA"
              className="h-6 w-6 rounded-md bg-white object-contain p-0.5"
            />
            <span className="text-xs font-bold text-[#15172A]">KAVENTRA</span>
          </div>
          <div className="mt-5 space-y-1 text-xs">
            {[
              { label: 'Overview', tab: 'dashboard' as PreviewTab },
              { label: 'Projects', tab: 'kanban' as PreviewTab },
              { label: 'Timeline', tab: 'timeline' as PreviewTab },
              { label: 'Capacity', tab: 'capacity' as PreviewTab },
              { label: 'Client Portal', tab: 'portal' as PreviewTab },
            ].map((nav) => (
              <button
                key={nav.label}
                type="button"
                onClick={() => setActiveTab(nav.tab)}
                className={`block w-full rounded-lg px-2.5 py-1.5 text-left font-medium transition-colors ${
                  activeTab === nav.tab
                    ? 'bg-[#15172A] text-white'
                    : 'text-[#667085] hover:bg-white hover:text-[#171A2B]'
                }`}
              >
                {nav.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-medium text-[#667085]">
                {activeTab === 'portal'
                  ? 'EDYREX / Client Portal / Approved Deliverables'
                  : 'Acme Core / Projects / Project Apollo'}
              </div>
              <div className="mt-0.5 text-base font-bold text-[#15172A]">
                {activeTab === 'kanban' && 'Q4 Product & Client Delivery Board'}
                {activeTab === 'timeline' && 'Project Milestone & Sprint Timeline'}
                {activeTab === 'capacity' && 'Team Workload & Capacity Heatmap'}
                {activeTab === 'portal' && 'External Client Review & Sign-Off'}
                {activeTab === 'dashboard' && 'Organization Overview & Delivery Health'}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#E7E9F0] bg-[#F7F8FC] p-1 text-[11px] font-medium">
              {TABS.map((t) => {
                const Icon = t.icon;
                const isActive = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition-all ${
                      isActive
                        ? 'bg-[#6D3DF5] text-white shadow-sm'
                        : 'text-[#667085] hover:text-[#171A2B]'
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div key={activeTab} className="animate-fade-in-up">
            {activeTab === 'kanban' && (
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  {
                    col: 'To Do',
                    items: [
                      { title: 'Finalize Q4 Architecture Spec', tag: 'HIGH' },
                      { title: 'Client Portal Brand Review', tag: 'MEDIUM' },
                    ],
                  },
                  {
                    col: 'In Progress',
                    items: [
                      { title: 'API Contract Validation', tag: 'HIGH' },
                      { title: 'Milestone Sign-off Workflow', tag: 'MEDIUM' },
                    ],
                  },
                  {
                    col: 'Approved / Done',
                    items: [
                      { title: 'Workspace Onboarding Flow', tag: 'DELIVERED' },
                      { title: 'Security & Passkey Setup', tag: 'DELIVERED' },
                    ],
                  },
                ].map((column) => (
                  <div
                    key={column.col}
                    className="rounded-xl border border-[#E7E9F0] bg-[#F7F8FC]/70 p-3"
                  >
                    <div className="mb-2.5 flex items-center justify-between text-xs font-semibold text-[#171A2B]">
                      <span>{column.col}</span>
                      <span className="rounded bg-white px-1.5 py-0.5 text-[10px] text-[#667085]">
                        {column.items.length}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {column.items.map((card) => (
                        <div
                          key={card.title}
                          className="rounded-lg border border-[#E7E9F0] bg-white p-2.5 shadow-sm transition hover:-translate-y-0.5"
                        >
                          <div className="text-xs font-medium text-[#171A2B]">{card.title}</div>
                          <span className="mt-1.5 inline-block rounded bg-[#6D3DF5]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#6D3DF5]">
                            {card.tag}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'timeline' && (
              <div className="space-y-3 rounded-xl border border-[#E7E9F0] bg-[#F7F8FC]/50 p-4">
                {[
                  { label: 'Discovery & Architecture', span: 'w-1/2', offset: 'ml-0', color: 'bg-[#6D3DF5]' },
                  { label: 'Core Platform Execution', span: 'w-2/3', offset: 'ml-[18%]', color: 'bg-indigo-500' },
                  { label: 'Client Portal Review Cycle', span: 'w-1/3', offset: 'ml-[62%]', color: 'bg-emerald-600' },
                ].map((bar) => (
                  <div key={bar.label} className="space-y-1">
                    <div className="text-xs font-medium text-[#171A2B]">{bar.label}</div>
                    <div className="h-3 w-full rounded-full bg-white p-0.5">
                      <div className={`h-2 rounded-full ${bar.span} ${bar.offset} ${bar.color}`} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'capacity' && (
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { member: 'Engineering Team', load: '82%', status: 'Optimal' },
                  { member: 'Design & Brand', load: '68%', status: 'Available' },
                  { member: 'Client Delivery Ops', load: '91%', status: 'Near Capacity' },
                ].map((row) => (
                  <div key={row.member} className="rounded-xl border border-[#E7E9F0] bg-white p-4">
                    <div className="text-xs font-semibold text-[#171A2B]">{row.member}</div>
                    <div className="mt-2 text-2xl font-bold text-[#6D3DF5]">{row.load}</div>
                    <div className="mt-1 text-[11px] text-[#667085]">{row.status}</div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'portal' && (
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { title: 'Q4 Brand System Deliverable', status: 'Ready for Approval' },
                  { title: 'API Integration Milestone #2', status: 'Approved by Client' },
                ].map((del) => (
                  <div key={del.title} className="rounded-xl border border-[#E7E9F0] bg-white p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#171A2B]">{del.title}</span>
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    </div>
                    <div className="mt-2 inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                      {del.status}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'dashboard' && (
              <div className="grid gap-3 sm:grid-cols-4">
                {[
                  { label: 'Active Projects', val: '12' },
                  { label: 'Tasks Completed', val: '148' },
                  { label: 'Upcoming Milestones', val: '5' },
                  { label: 'Client Approvals', val: '96%' },
                ].map((kpi) => (
                  <div key={kpi.label} className="rounded-xl border border-[#E7E9F0] bg-white p-4">
                    <div className="text-[11px] text-[#667085]">{kpi.label}</div>
                    <div className="mt-1 text-2xl font-bold text-[#15172A]">{kpi.val}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
