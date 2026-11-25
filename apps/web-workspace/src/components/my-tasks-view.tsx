'use client';

import React, { useState } from 'react';

export function MyTasksView({ onOpenProjectWorkspace }: { onOpenProjectWorkspace: () => void }) {
  const [filter, setFilter] = useState<'ALL' | 'IN_PROGRESS' | 'DONE'>('ALL');
  const [tasks, setTasks] = useState([
    { id: '1', title: 'Refactor Workspace Context & Store Injection', project: 'Project Apollo', priority: 'HIGH', due: 'Today', status: 'IN_PROGRESS' },
    { id: '2', title: 'Implement Biometric Passkeys WebAuthn Client Handshake', project: 'Platform Security', priority: 'HIGH', due: 'Tomorrow', status: 'IN_PROGRESS' },
    { id: '3', title: 'Audit MinIO S3 Multipart Quarantine Storage Vault', project: 'Cloud Infrastructure', priority: 'MEDIUM', due: 'Nov 28', status: 'IN_PROGRESS' },
    { id: '4', title: 'Design Client Portal Review Room Tokenized Decision Banner', project: 'Client Portal', priority: 'NORMAL', due: 'Dec 02', status: 'DONE' },
    { id: '5', title: 'Setup Four Golden Signals Prometheus Telemetry Dashboards', project: 'Observability', priority: 'HIGH', due: 'Dec 05', status: 'IN_PROGRESS' },
  ]);

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: t.status === 'DONE' ? 'IN_PROGRESS' : 'DONE' } : t));
  };

  const filtered = tasks.filter(t => filter === 'ALL' || t.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">My Tasks</h1>
          <p className="text-xs text-slate-500 font-medium">Personal assignments, pending deliverables, and priority queue</p>
        </div>
        <div className="flex bg-slate-100 p-0.5 rounded-xl text-xs font-semibold text-slate-600">
          <button onClick={() => setFilter('ALL')} className={`px-3 py-1.5 rounded-lg transition ${filter === 'ALL' ? 'bg-white text-slate-900 shadow-xs' : ''}`}>All</button>
          <button onClick={() => setFilter('IN_PROGRESS')} className={`px-3 py-1.5 rounded-lg transition ${filter === 'IN_PROGRESS' ? 'bg-white text-slate-900 shadow-xs' : ''}`}>In Progress</button>
          <button onClick={() => setFilter('DONE')} className={`px-3 py-1.5 rounded-lg transition ${filter === 'DONE' ? 'bg-white text-slate-900 shadow-xs' : ''}`}>Completed</button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm divide-y divide-slate-100 overflow-hidden">
        {filtered.map(t => (
          <div key={t.id} className="p-4 flex items-center justify-between hover:bg-slate-50/60 transition group">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={t.status === 'DONE'}
                onChange={() => toggleTask(t.id)}
                className="w-4 h-4 rounded text-indigo-600 border-slate-300 cursor-pointer"
              />
              <div>
                <h4 className={`text-sm font-bold ${t.status === 'DONE' ? 'line-through text-slate-400' : 'text-slate-900'}`}>{t.title}</h4>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[11px] text-indigo-600 font-semibold">{t.project}</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-[11px] text-slate-400 font-medium">Due: {t.due}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${t.priority === 'HIGH' ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-600'}`}>
                {t.priority}
              </span>
              <button
                onClick={onOpenProjectWorkspace}
                className="text-xs font-bold text-slate-500 hover:text-indigo-600 transition"
              >
                Go to Workspace →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
