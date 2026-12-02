'use client';

import React, { useState, useEffect } from 'react';
import { Badge } from '@tavryqo/ui';

interface DashboardViewProps {
  projects?: any[];
  sections?: Array<{ id: string; name: string; tasks?: any[] }>;
  workspaceName?: string;
  currentUser?: { id: string; displayName: string; email: string } | null;
  userRole?: string;
  onOpenProjectWorkspace: (projectId?: string) => void;
  onOpenMyTasks: () => void;
  onOpenNewProjectModal: () => void;
}

export function DashboardView({
  projects = [],
  sections = [],
  workspaceName = 'Workspace',
  currentUser,
  userRole,
  onOpenProjectWorkspace,
  onOpenMyTasks,
  onOpenNewProjectModal,
}: DashboardViewProps) {
  const [taskFilter, setTaskFilter] = useState<'today' | 'tomorrow' | 'upcoming'>('today');
  const [scheduleFilter, setScheduleFilter] = useState<'meetings' | 'milestones'>('milestones');
  const [todayFormatted, setTodayFormatted] = useState<string>('');

  useEffect(() => {
    setTodayFormatted(
      new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    );
  }, []);

  const liveAllTasks = sections.flatMap((s) =>
    (s.tasks || []).map((t: any) => ({ ...t, sectionName: s.name }))
  );
  const liveCompletedTasks = liveAllTasks.filter((t) => Boolean(t.completedAt)).length;
  const liveOpenTasks = liveAllTasks.length - liveCompletedTasks;
  const liveOverdueTasks = liveAllTasks.filter(
    (t) => !t.completedAt && t.dueDate && new Date(t.dueDate) < new Date()
  ).length;

  const activeProjects = projects.slice(0, 4).map((p: any) => {
    const taskCount = p._count?.tasks ?? (Array.isArray(p.tasks) ? p.tasks.length : 0);
    const doneCount =
      p._count?.completedTasks ??
      (Array.isArray(p.tasks) ? p.tasks.filter((t: any) => Boolean(t.completedAt)).length : 0);
    const computedProgress =
      typeof p.progress === 'number'
        ? p.progress
        : taskCount > 0
          ? Math.round((doneCount / taskCount) * 100)
          : p.status === 'COMPLETED'
            ? 100
            : 0;

    return {
      id: p.id,
      name: p.name || 'Untitled Project',
      status: p.status === 'ACTIVE' ? 'In Progress' : p.status || 'Active',
      description: p.description || 'Active workspace project.',
      deadline: p.targetDate
        ? new Date(p.targetDate).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })
        : 'No target date',
      progress: computedProgress,
      subtasks: taskCount,
      activities: p._count?.activities ?? 0,
    };
  });

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTomorrow = new Date(startOfToday);
  startOfTomorrow.setDate(startOfTomorrow.getDate() + 1);
  const startOfDayAfter = new Date(startOfTomorrow);
  startOfDayAfter.setDate(startOfDayAfter.getDate() + 1);

  const filteredTasks = liveAllTasks.filter((t: any) => {
    if (!t.dueDate) return taskFilter === 'upcoming';
    const due = new Date(t.dueDate);
    if (taskFilter === 'today') return due >= startOfToday && due < startOfTomorrow;
    if (taskFilter === 'tomorrow') return due >= startOfTomorrow && due < startOfDayAfter;
    return due >= startOfDayAfter;
  });

  const upcomingMilestones = liveAllTasks
    .filter((t: any) => t.taskType === 'MILESTONE' || Boolean(t.dueDate))
    .slice(0, 4)
    .map((t: any) => ({
      id: t.id,
      title: t.title,
      project: t.sectionName || 'Workspace',
      dueDate: t.dueDate
        ? new Date(t.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        : 'TBD',
      status: t.completedAt ? 'Completed' : 'Scheduled',
      progress: t.completedAt ? 100 : 40,
    }));

  const recentActivities = liveAllTasks.slice(0, 4).map((t: any) => ({
    id: t.id,
    actor: t.assignee || currentUser?.displayName || 'Workspace Member',
    action: t.completedAt ? `completed "${t.title}"` : `updated "${t.title}"`,
    project: t.sectionName || 'Board',
    time: t.updatedAt
      ? new Date(t.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      : 'Recent',
  }));

  const teamMembers = currentUser
    ? [
        {
          name: currentUser.displayName,
          role: userRole ? userRole.replace(/_/g, ' ') : 'Owner',
          status: 'Active',
          workload: Math.min(100, liveOpenTasks * 15),
          tasksAssigned: liveOpenTasks,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#7042F5] bg-[#EDE7FF] px-2.5 py-0.5 rounded-full">
              {workspaceName}
            </span>
            {todayFormatted && (
              <span className="text-xs text-slate-400 font-medium">{todayFormatted}</span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Workspace Overview</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Live summary of active projects, open tasks, and milestone progress.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenNewProjectModal}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#7042F5] hover:bg-[#5425DC] text-white font-semibold text-sm shadow-sm transition-all hover:shadow"
          >
            <span>+</span>
            <span>New Project</span>
          </button>
        </div>
      </div>

      {/* 4 Top KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-sm">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </span>
            <span className="text-xs font-semibold text-slate-500">Active Projects</span>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 tracking-tight">
            {projects.length}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">in this workspace</div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center text-sm">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </span>
            <span className="text-xs font-semibold text-slate-500">Open Tasks</span>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 tracking-tight">
            {liveOpenTasks}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            across {sections.length} board columns
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center text-sm">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
              </svg>
            </span>
            <span className="text-xs font-semibold text-slate-500">Overdue Tasks</span>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 tracking-tight">
            {liveOverdueTasks}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {liveOverdueTasks > 0 ? 'needs attention' : 'none overdue'}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </span>
            <span className="text-xs font-semibold text-slate-500">Completed Tasks</span>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 tracking-tight">
            {liveCompletedTasks}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">completed in workspace</div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Project Overview */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">Project Overview</h2>
              <button
                onClick={onOpenNewProjectModal}
                className="text-xs font-semibold text-[#7042F5] hover:underline"
              >
                + New Project
              </button>
            </div>

            {activeProjects.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center">
                <p className="text-sm font-semibold text-slate-700">No projects in this workspace yet</p>
                <p className="mt-1 text-xs text-slate-500">
                  Create your first project to track Kanban boards, milestones, and client deliverables.
                </p>
                <button
                  onClick={onOpenNewProjectModal}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#7042F5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5425DC] transition"
                >
                  + Create Project
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeProjects.map((proj) => (
                  <div
                    key={proj.id}
                    onClick={() => onOpenProjectWorkspace(proj.id)}
                    className="cursor-pointer border border-slate-200/80 hover:border-[#7042F5]/40 rounded-xl p-4 transition-all hover:shadow-sm group bg-white"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Badge status="ACTIVE" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#7042F5] transition">
                      {proj.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {proj.description}
                    </p>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-3 mb-3">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span>{proj.deadline}</span>
                    </div>
                    <div className="space-y-1.5 mb-3">
                      <div className="flex justify-between text-[11px]">
                        <span className="font-semibold text-slate-600">Progress</span>
                        <span className="font-bold text-slate-800">{proj.progress}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-[#7042F5] h-full rounded-full transition-all"
                          style={{ width: `${proj.progress}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-400">
                      <span>{proj.subtasks} tasks</span>
                      <span>{proj.activities} activities</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* My Tasks List */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <h2 className="text-base font-bold text-slate-900">My Tasks</h2>
                <button
                  onClick={onOpenMyTasks}
                  className="text-xs font-semibold text-[#7042F5] hover:underline"
                >
                  View all →
                </button>
              </div>
              <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-medium">
                {(['today', 'tomorrow', 'upcoming'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setTaskFilter(tab)}
                    className={`px-3 py-1 rounded-lg capitalize transition ${
                      taskFilter === tab
                        ? 'bg-white text-slate-900 shadow-xs font-bold'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {filteredTasks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center text-xs text-slate-500">
                {liveAllTasks.length === 0 ? (
                  <>
                    No tasks in this workspace yet. Open a project or click{' '}
                    <span className="font-semibold text-slate-700">+ New Task</span> in the header to create one.
                  </>
                ) : (
                  <>No tasks scheduled for {taskFilter}.</>
                )}
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredTasks.slice(0, 5).map((task: any) => (
                  <div
                    key={task.id}
                    onClick={() => onOpenProjectWorkspace()}
                    className="cursor-pointer py-3 flex items-center justify-between gap-4 hover:bg-slate-50/70 px-2 rounded-lg transition"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 truncate">{task.title}</div>
                      <div className="text-[11px] text-slate-400">{task.sectionName || 'Backlog'}</div>
                    </div>
                    <Badge status={task.completedAt ? 'APPROVED' : 'ACTIVE'} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
            <h2 className="text-base font-bold text-slate-900 mb-3">Recent Activity</h2>
            {recentActivities.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                No recent workspace activity recorded yet.
              </p>
            ) : (
              <div className="space-y-3">
                {recentActivities.map((act) => (
                  <div key={act.id} className="text-xs text-slate-600">
                    <span className="font-semibold text-slate-900">{act.actor}</span> {act.action}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (1 Col) */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">Upcoming Milestones</h2>
            </div>

            <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl text-xs font-medium mb-5">
              <button
                onClick={() => setScheduleFilter('milestones')}
                className={`py-1.5 rounded-lg transition ${
                  scheduleFilter === 'milestones'
                    ? 'bg-white text-slate-900 shadow-xs font-bold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Milestones
              </button>
              <button
                onClick={() => setScheduleFilter('meetings')}
                className={`py-1.5 rounded-lg transition ${
                  scheduleFilter === 'meetings'
                    ? 'bg-white text-slate-900 shadow-xs font-bold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Meetings
              </button>
            </div>

            {upcomingMilestones.length === 0 || scheduleFilter === 'meetings' ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center text-xs text-slate-500">
                {scheduleFilter === 'milestones'
                  ? 'No upcoming milestones scheduled.'
                  : 'No upcoming meetings scheduled.'}
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingMilestones.map((m) => (
                  <div key={m.id} className="rounded-xl border border-slate-100 bg-slate-50/50 p-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-900 truncate">{m.title}</span>
                      <span className="font-mono text-[11px] text-[#7042F5] shrink-0">{m.dueDate}</span>
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500">{m.project}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
            <div className="mb-3">
              <h2 className="text-base font-bold text-slate-900">Team Overview</h2>
              <p className="text-[11px] text-slate-400">Availability & current workload</p>
            </div>
            {teamMembers.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center text-xs text-slate-500">
                No team members added yet. Invite collaborators from the Team tab.
              </div>
            ) : (
              <div className="space-y-3">
                {teamMembers.map((member) => (
                  <div key={member.name} className="rounded-xl border border-slate-100 p-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-900">{member.name}</span>
                      <span className="text-[11px] text-slate-500">{member.tasksAssigned} open</span>
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400">{member.role}</div>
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
