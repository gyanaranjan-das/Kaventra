'use client';

import React, { useMemo, useState } from 'react';

export interface ActivityFeedEvent {
  id: string;
  actor: string;
  verb: string;
  target: string;
  category: 'project' | 'task' | 'file' | 'milestone' | 'mention';
  time: string;
}

interface ActivityFeedViewProps {
  projects: Array<{ id: string; name: string; createdAt?: string }>;
  tasks: Array<{ id: string; title: string; completedAt?: string | null; updatedAt?: string; createdAt?: string }>;
  files: Array<{ id: string; fileName: string; createdAt?: string }>;
  currentUserName: string;
  onNavigate?: (tab: 'projects' | 'tasks' | 'my-tasks' | 'vault' | 'chat') => void;
}

export function ActivityFeedView({
  projects,
  tasks,
  files,
  currentUserName,
  onNavigate,
}: ActivityFeedViewProps) {
  const [filter, setFilter] = useState<'all' | ActivityFeedEvent['category']>('all');

  const events = useMemo<ActivityFeedEvent[]>(() => {
    const list: ActivityFeedEvent[] = [];

    for (const p of projects) {
      list.push({
        id: `act-proj-${p.id}`,
        actor: currentUserName,
        verb: 'created project',
        target: p.name,
        category: 'project',
        time: p.createdAt ? new Date(p.createdAt).toLocaleDateString() : 'Recent',
      });
    }

    for (const t of tasks) {
      list.push({
        id: `act-task-${t.id}`,
        actor: currentUserName,
        verb: t.completedAt ? 'completed task' : 'updated task',
        target: t.title,
        category: 'task',
        time: t.completedAt
          ? new Date(t.completedAt).toLocaleDateString()
          : t.updatedAt
          ? new Date(t.updatedAt).toLocaleDateString()
          : 'Recent',
      });
    }

    for (const f of files) {
      list.push({
        id: `act-file-${f.id}`,
        actor: currentUserName,
        verb: 'uploaded file',
        target: f.fileName,
        category: 'file',
        time: f.createdAt ? new Date(f.createdAt).toLocaleDateString() : 'Recent',
      });
    }

    return list;
  }, [projects, tasks, files, currentUserName]);

  const filtered = events.filter((e) => filter === 'all' || e.category === filter);

  const badgeStyle = (cat: ActivityFeedEvent['category']) => {
    switch (cat) {
      case 'project':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'task':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'file':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'milestone':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const targetTabFor = (cat: ActivityFeedEvent['category']) => {
    if (cat === 'project') return 'projects';
    if (cat === 'task') return 'my-tasks';
    if (cat === 'file') return 'vault';
    return 'chat';
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Activity Feed</h1>
        <p className="text-xs text-slate-500 font-medium mt-0.5">
          Live stream of project creations, task completions, file uploads, and collaboration updates.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 bg-white p-1.5 rounded-xl border border-slate-200/80 w-fit">
        {[
          { key: 'all', label: 'All Activity' },
          { key: 'project', label: 'Projects' },
          { key: 'task', label: 'Tasks' },
          { key: 'file', label: 'Files' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key as typeof filter)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              filter === tab.key
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm divide-y divide-slate-100 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">
            No workspace activity recorded yet. Create a project, complete a task, or upload a file to see updates here.
          </div>
        ) : (
          filtered.map((ev) => (
            <div key={ev.id} className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-slate-50/50 transition">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-8 h-8 rounded-full bg-[#EDE7FF] text-[#5425DC] font-bold text-xs flex items-center justify-center shrink-0">
                  {ev.actor.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-700 leading-relaxed">
                    <span className="font-bold text-slate-900">{ev.actor}</span> {ev.verb}{' '}
                    <span className="font-semibold text-slate-900">{ev.target}</span>
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full border ${badgeStyle(ev.category)}`}>
                      {ev.category}
                    </span>
                    <span className="text-[11px] text-slate-400">{ev.time}</span>
                  </div>
                </div>
              </div>

              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate(targetTabFor(ev.category))}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 shrink-0 cursor-pointer"
                >
                  View
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
