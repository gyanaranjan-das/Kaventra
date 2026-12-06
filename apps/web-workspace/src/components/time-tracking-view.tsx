'use client';

import React, { useEffect, useMemo, useState } from 'react';

export interface TimeEntry {
  id: string;
  projectId: string;
  projectName: string;
  taskTitle: string;
  userName: string;
  minutes: number;
  estimatedMinutes: number;
  billable: boolean;
  timesheetStatus?: 'DRAFT' | 'SUBMITTED' | 'APPROVED';
  date: string;
  notes: string;
}

interface TimeTrackingViewProps {
  workspaceId: string;
  currentUserName: string;
  projects: Array<{ id: string; name: string }>;
  tasks: Array<{ id: string; title: string; projectId?: string }>;
  elapsedSeconds: number;
  activeTimer: boolean;
  onToggleTimer: () => void;
  onResetTimer?: () => void;
}

export function TimeTrackingView({
  workspaceId,
  currentUserName,
  projects,
  tasks,
  elapsedSeconds,
  activeTimer,
  onToggleTimer,
  onResetTimer,
}: TimeTrackingViewProps) {
  const storageKey = `kaventra:timesheet:${workspaceId}`;
  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [projectId, setProjectId] = useState(projects[0]?.id || '');
  const [taskTitle, setTaskTitle] = useState('');
  const [hours, setHours] = useState('1');
  const [minutes, setMinutes] = useState('0');
  const [estimatedHours, setEstimatedHours] = useState('2');
  const [billable, setBillable] = useState(true);
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);

  useEffect(() => {
    if (!projectId && projects[0]?.id) setProjectId(projects[0].id);
  }, [projects, projectId]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setEntries(parsed);
      }
    } catch {}
  }, [storageKey]);

  const persist = (next: TimeEntry[]) => {
    setEntries(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {}
  };

  const formatDuration = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}h ${m}m`;
  };

  const handleLogEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const totalMins = Math.max(1, (Number(hours) || 0) * 60 + (Number(minutes) || 0));
    const estMins = Math.max(0, Math.round((Number(estimatedHours) || 0) * 60));
    const proj = projects.find((p) => p.id === projectId) || projects[0];
    const entry: TimeEntry = {
      id: `time-${Date.now()}`,
      projectId: proj?.id || 'general',
      projectName: proj?.name || 'Workspace',
      taskTitle: taskTitle.trim() || 'General Project Work',
      userName: currentUserName,
      minutes: totalMins,
      estimatedMinutes: estMins,
      billable,
      date,
      notes: notes.trim(),
    };
    persist([entry, ...entries]);
    setTaskTitle('');
    setNotes('');
  };

  const handleSaveLiveTimer = () => {
    const mins = Math.max(1, Math.round(elapsedSeconds / 60));
    const proj = projects.find((p) => p.id === projectId) || projects[0];
    const entry: TimeEntry = {
      id: `time-${Date.now()}`,
      projectId: proj?.id || 'general',
      projectName: proj?.name || 'Workspace',
      taskTitle: taskTitle.trim() || 'Tracked Timer Session',
      userName: currentUserName,
      minutes: mins,
      estimatedMinutes: mins,
      billable: true,
      date: new Date().toISOString().split('T')[0],
      notes: 'Captured from live workspace timer',
    };
    persist([entry, ...entries]);
    if (activeTimer) onToggleTimer();
    onResetTimer?.();
  };

  const totalMinutes = useMemo(() => entries.reduce((acc, e) => acc + e.minutes, 0), [entries]);
  const billableMinutes = useMemo(
    () => entries.filter((e) => e.billable).reduce((acc, e) => acc + e.minutes, 0),
    [entries]
  );
  const estimatedTotalMinutes = useMemo(
    () => entries.reduce((acc, e) => acc + e.estimatedMinutes, 0),
    [entries]
  );

  const handleExportCsv = () => {
    const rows = [
      ['Date', 'Project', 'Task', 'Member', 'Actual Minutes', 'Estimated Minutes', 'Billable', 'Notes'],
      ...entries.map((e) => [
        e.date,
        `"${e.projectName}"`,
        `"${e.taskTitle}"`,
        `"${e.userName}"`,
        String(e.minutes),
        String(e.estimatedMinutes),
        e.billable ? 'Yes' : 'No',
        `"${e.notes.replace(/"/g, '""')}"`,
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kaventra-timesheet.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Time Tracking & Timesheets</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Track live work sessions, log manual time entries, and compare estimated vs. actual hours.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={entries.length === 0}
          className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 text-xs font-semibold text-slate-700 cursor-pointer"
        >
          Export Timesheet CSV
        </button>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Logged Time</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{formatDuration(totalMinutes)}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">{entries.length} entries</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Billable Hours</div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">{formatDuration(billableMinutes)}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {totalMinutes > 0 ? Math.round((billableMinutes / totalMinutes) * 100) : 0}% billable
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Estimated vs Actual</div>
          <div className="text-2xl font-extrabold text-[#7042F5] mt-1">
            {formatDuration(estimatedTotalMinutes)}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Estimated baseline</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Live Timer</div>
          <div className="flex items-center justify-between gap-2 mt-1">
            <span className="font-mono text-lg font-bold text-slate-900">
              {String(Math.floor(elapsedSeconds / 3600)).padStart(2, '0')}:
              {String(Math.floor((elapsedSeconds % 3600) / 60)).padStart(2, '0')}:
              {String(elapsedSeconds % 60).padStart(2, '0')}
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={onToggleTimer}
                className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-semibold cursor-pointer"
              >
                {activeTimer ? 'Pause' : 'Start'}
              </button>
              {elapsedSeconds > 0 && (
                <button
                  type="button"
                  onClick={handleSaveLiveTimer}
                  className="px-2.5 py-1 rounded-lg bg-[#7042F5] text-white text-[11px] font-semibold cursor-pointer"
                >
                  Save
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Log Time Form */}
      <form onSubmit={handleLogEntry} className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
        <h2 className="text-sm font-bold text-slate-900">Log Manual Time Entry</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-600 mb-1">Project</label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-white"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold text-slate-600 mb-1">Task</label>
            <input
              type="text"
              list="kaventra-time-tasks"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Enter task name"
              className="w-full border border-slate-200 rounded-xl px-3 py-2"
            />
            <datalist id="kaventra-time-tasks">
              {tasks.map((t) => (
                <option key={t.id} value={t.title} />
              ))}
            </datalist>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Hours</label>
              <input
                type="number"
                min="0"
                max="24"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Minutes</label>
              <input
                type="number"
                min="0"
                max="59"
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Est. Hours</label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={estimatedHours}
                onChange={(e) => setEstimatedHours(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-2.5 py-2"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4 flex-1 min-w-[240px]">
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add work notes (optional)"
              className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-xs"
            />
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={billable}
                onChange={(e) => setBillable(e.target.checked)}
                className="rounded border-slate-300"
              />
              Billable
            </label>
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#7042F5] hover:bg-[#5E33D6] text-white text-xs font-semibold cursor-pointer"
          >
            Log Time
          </button>
        </div>
      </form>

      {/* Timesheet Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100">
          <h2 className="text-sm font-bold text-slate-900">Timesheet Entries</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Project</th>
                <th className="py-3 px-4">Task</th>
                <th className="py-3 px-4">Actual</th>
                <th className="py-3 px-4">Estimated</th>
                <th className="py-3 px-4">Billing</th>
                <th className="py-3 px-4">Timesheet</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {entries.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400">
                    No time entries logged yet. Use the form above or save a live timer session.
                  </td>
                </tr>
              ) : (
                entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-4">{entry.date}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{entry.projectName}</td>
                    <td className="py-3 px-4">{entry.taskTitle}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{formatDuration(entry.minutes)}</td>
                    <td className="py-3 px-4 text-slate-500">{formatDuration(entry.estimatedMinutes)}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          entry.billable ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {entry.billable ? 'Billable' : 'Internal'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          entry.timesheetStatus === 'APPROVED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : entry.timesheetStatus === 'SUBMITTED'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {entry.timesheetStatus || 'DRAFT'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      {(!entry.timesheetStatus || entry.timesheetStatus === 'DRAFT') && (
                        <button
                          type="button"
                          onClick={() =>
                            persist(
                              entries.map((e) =>
                                e.id === entry.id ? { ...e, timesheetStatus: 'SUBMITTED' } : e,
                              ),
                            )
                          }
                          className="text-[#7042F5] hover:underline font-semibold cursor-pointer"
                        >
                          Submit
                        </button>
                      )}
                      {entry.timesheetStatus === 'SUBMITTED' && (
                        <button
                          type="button"
                          onClick={() =>
                            persist(
                              entries.map((e) =>
                                e.id === entry.id ? { ...e, timesheetStatus: 'APPROVED' } : e,
                              ),
                            )
                          }
                          className="text-emerald-700 hover:underline font-semibold cursor-pointer"
                        >
                          Approve
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => persist(entries.filter((e) => e.id !== entry.id))}
                        className="text-rose-600 hover:underline font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
