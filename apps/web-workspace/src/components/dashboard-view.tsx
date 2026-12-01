'use client';

import React, { useState, useEffect } from 'react';
import { Badge, Button } from '@tavryqo/ui';

interface DashboardViewProps {
  projects?: any[];
  sections?: Array<{ id: string; name: string; tasks?: any[] }>;
  workspaceName?: string;
  onOpenProjectWorkspace: (projectId?: string) => void;
  onOpenMyTasks: () => void;
  onOpenNewProjectModal: () => void;
}

export function DashboardView({
  projects = [],
  sections = [],
  workspaceName = 'Acme Core Studio',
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

  // Upcoming Milestones
  const upcomingMilestones = [
    {
      id: 'm-01',
      title: 'Apollo v2 Design Freeze',
      project: 'Mobile App Redesign',
      dueDate: 'Nov 30, 2026',
      status: 'Due Soon',
      progress: 82,
    },
    {
      id: 'm-02',
      title: 'Client Portal UAT Sign-off',
      project: 'Website Design',
      dueDate: 'Dec 04, 2026',
      status: 'On Track',
      progress: 65,
    },
    {
      id: 'm-03',
      title: 'Q4 Security & SOC2 Audit',
      project: 'Platform Core',
      dueDate: 'Dec 12, 2026',
      status: 'Scheduled',
      progress: 40,
    },
  ];

  // Chronological Recent Activity Feed
  const recentActivities = [
    {
      id: 'act-01',
      actor: 'Esther Howard',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop&crop=faces',
      action: 'moved "Wireframe design" to In Progress',
      project: 'Mobile App Redesign',
      time: '12 mins ago',
    },
    {
      id: 'act-02',
      actor: 'Leslie Alexander',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=faces',
      action: 'uploaded "Q4_Deliverables_Spec.pdf" to Vault',
      project: 'Website Design',
      time: '48 mins ago',
    },
    {
      id: 'act-03',
      actor: 'Kristin Watson',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=64&h=64&fit=crop&crop=faces',
      action: 'completed milestone review for Navigation Flow',
      project: 'Mobile App Redesign',
      time: '2 hours ago',
    },
    {
      id: 'act-04',
      actor: 'Jane Cooper',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces',
      action: 'commented on "Credit Report Website"',
      project: 'Website Design',
      time: 'Yesterday at 4:15 PM',
    },
  ];

  // Interactive task completion states
  const [tasks, setTasks] = useState([
    {
      id: 't-01',
      title: 'Mobile App Redesign',
      deadline: 'Jan 15, 2026',
      status: 'In Progress',
      completed: false,
      filter: 'today',
      avatars: ['https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=faces'],
    },
    {
      id: 't-02',
      title: 'Wireframe design',
      deadline: 'Jan 15, 2026',
      status: 'In Progress',
      completed: false,
      filter: 'today',
      avatars: ['https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop&crop=faces'],
    },
    {
      id: 't-03',
      title: 'Credit Report Website',
      deadline: 'Jan 15, 2026',
      status: 'In Progress',
      completed: false,
      filter: 'today',
      avatars: ['https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=64&h=64&fit=crop&crop=faces', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces'],
    },
    {
      id: 't-04',
      title: 'Design System Component Audit',
      deadline: 'Jan 16, 2026',
      status: 'In Progress',
      completed: false,
      filter: 'tomorrow',
      avatars: ['https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=faces'],
    },
    {
      id: 't-05',
      title: 'Client Portal Deliverable Verification',
      deadline: 'Jan 20, 2026',
      status: 'Review',
      completed: false,
      filter: 'upcoming',
      avatars: ['https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces'],
    },
  ]);

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    );
  };

  const filteredTasks = tasks.filter((t) => t.filter === taskFilter);

  const liveAllTasks = sections.flatMap((s) => s.tasks || []);
  const liveCompletedTasks = liveAllTasks.filter((t) => Boolean(t.completedAt)).length;
  const liveOpenTasks = liveAllTasks.length - liveCompletedTasks;
  const hasLiveBackend = projects.length > 0 || liveAllTasks.length > 0;

  const displayActiveProjectsCount = hasLiveBackend ? projects.length : 12;
  const displayOpenTasksCount = hasLiveBackend ? liveOpenTasks : 28;
  const displayOverdueCount = hasLiveBackend ? 0 : 2;
  const displayCompletedCount = hasLiveBackend ? liveCompletedTasks : 47;

  // Active Projects (live backend projects when available, otherwise initial preview)
  const activeProjects = projects.length > 0
    ? projects.slice(0, 4).map((p: any) => ({
        id: p.id,
        name: p.name || 'Untitled Project',
        status: p.status === 'ACTIVE' ? 'In Progress' : p.status || 'In Progress',
        description: p.description || 'Connected KAVENTRA workspace project.',
        deadline: p.targetDate ? new Date(p.targetDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Active Sprint',
        progress: typeof p.progress === 'number' ? p.progress : 65,
        subtasks: p._count?.tasks ?? liveAllTasks.length,
        activities: p._count?.activities ?? 0,
        avatars: [
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces',
        ],
      }))
    : [
    {
      id: 'p-apollo',
      name: 'Mobile App Redesign',
      status: 'In Progress',
      description: 'The goal of this project was to redesign an existing mobile application to improve usability, visual clarity, and client onboarding.',
      deadline: 'Jan 15, 2026',
      progress: 65,
      subtasks: 14,
      activities: 123,
      avatars: [
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces',
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=faces',
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop&crop=faces',
      ],
    },
    {
      id: 'p-web',
      name: 'Website Design',
      status: 'In Progress',
      description: 'The goal of this project was to redesign an existing website application to improve usability, visual clarity, and responsiveness.',
      deadline: 'Jan 15, 2026',
      progress: 65,
      subtasks: 8,
      activities: 84,
      avatars: [
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=64&h=64&fit=crop&crop=faces',
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces',
      ],
    },
  ];

  // Team Members (Availability & Workload Summary)
  const teamMembers = [
    {
      name: 'Esther Howard',
      email: 'estherhroe@gmail.com',
      role: 'Data Analyst Lead',
      status: 'Online',
      workload: 85,
      tasksAssigned: 6,
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop&crop=faces',
    },
    {
      name: 'Leslie Alexander',
      email: 'lesliealex@gmail.com',
      role: 'Product Executive',
      status: 'Online',
      workload: 70,
      tasksAssigned: 4,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=faces',
    },
    {
      name: 'Kristin Watson',
      email: 'kristinwatson@gmail.com',
      role: 'Interaction Designer',
      status: 'Online',
      workload: 92,
      tasksAssigned: 7,
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=64&h=64&fit=crop&crop=faces',
    },
    {
      name: 'Jane Cooper',
      email: 'janecooper@gmail.com',
      role: 'Design Lead',
      status: 'Busy',
      workload: 60,
      tasksAssigned: 3,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header: User greeting, workspace name and date */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#7042F5] bg-[#EDE7FF] px-2.5 py-0.5 rounded-full">
              {workspaceName}
            </span>
            <span className="text-xs text-slate-400 font-medium">{todayFormatted}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Welcome back, Gyan</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">Here is what needs your attention across active projects and sprint deliverables.</p>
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

      {/* 4 Compact Overview Metrics KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Active Projects */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-sm">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </span>
              <span className="text-xs font-semibold text-slate-500">Active Projects</span>
            </div>
            <div className="text-3xl font-extrabold text-slate-900 tracking-tight">{displayActiveProjectsCount}</div>
            <div className="text-[11px] text-slate-400 mt-1">{hasLiveBackend ? 'synced from workspace' : 'from last month'}</div>
          </div>
        </div>

        {/* Card 2: Open Tasks */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center text-sm">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </span>
              <span className="text-xs font-semibold text-slate-500">Open Tasks</span>
            </div>
            <div className="text-3xl font-extrabold text-slate-900 tracking-tight">{displayOpenTasksCount}</div>
            <div className="text-[11px] text-slate-400 mt-1">{hasLiveBackend ? `${sections.length} board columns` : 'across 7 sprints'}</div>
          </div>
        </div>

        {/* Card 3: Overdue Tasks */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center text-sm">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
                </svg>
              </span>
              <span className="text-xs font-semibold text-slate-500">Overdue Tasks</span>
            </div>
            <div className="text-3xl font-extrabold text-slate-900 tracking-tight">{displayOverdueCount}</div>
            <div className="text-[11px] text-rose-500 font-medium mt-1">{displayOverdueCount > 0 ? 'needs attention' : 'all on track'}</div>
          </div>
        </div>

        {/* Card 4: Completed Tasks */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </span>
              <span className="text-xs font-semibold text-slate-500">Completed Tasks</span>
            </div>
            <div className="text-3xl font-extrabold text-slate-900 tracking-tight">{displayCompletedCount}</div>
            <div className="text-[11px] text-emerald-600 font-medium mt-1">+14% this week</div>
          </div>
        </div>
      </div>

      {/* Main Grid: Left 2/3 Content, Right 1/3 Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Project Overview Cards */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">Project Overview</h2>
              <button className="text-slate-400 hover:text-slate-600 p-1">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeProjects.map((proj) => (
                <div
                  key={proj.id}
                  onClick={() => onOpenProjectWorkspace(proj.id)}
                  className="cursor-pointer border border-slate-200/80 hover:border-indigo-300 rounded-xl p-4 transition-all hover:shadow-sm group bg-white"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-orange-600">{proj.status}</span>
                    <span className="text-slate-400 group-hover:text-slate-600">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                      </svg>
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition mb-1">
                    {proj.name}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-2 mb-3">
                    {proj.description}
                  </p>

                  <div className="flex items-center gap-1 text-[11px] text-slate-400 mb-3">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>Deadline: {proj.deadline}</span>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between items-center text-xs font-semibold mb-1">
                      <span className="text-slate-500">Progress</span>
                      <span className="text-slate-900">{proj.progress}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-emerald-500 h-1.5 rounded-full transition-all"
                        style={{ width: `${proj.progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Footer Avatars & Counts */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <div className="flex -space-x-1.5">
                      {proj.avatars.map((av, idx) => (
                        <img
                          key={idx}
                          src={av}
                          alt="Assignee"
                          className="w-6 h-6 rounded-full border-2 border-white object-cover"
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-slate-400">
                      <span>{proj.subtasks} subtasks</span>
                      <span>{proj.activities} activities</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* My Tasks Section */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-3">
                <h2 className="text-base font-bold text-slate-900">My Tasks</h2>
                <div className="flex bg-slate-100 p-0.5 rounded-lg text-xs font-medium text-slate-600">
                  <button
                    onClick={() => setTaskFilter('today')}
                    className={`px-3 py-1 rounded-md transition ${taskFilter === 'today' ? 'bg-white text-slate-900 font-bold shadow-xs' : 'hover:text-slate-900'}`}
                  >
                    Today
                  </button>
                  <button
                    onClick={() => setTaskFilter('tomorrow')}
                    className={`px-3 py-1 rounded-md transition ${taskFilter === 'tomorrow' ? 'bg-white text-slate-900 font-bold shadow-xs' : 'hover:text-slate-900'}`}
                  >
                    Tomorrow
                  </button>
                  <button
                    onClick={() => setTaskFilter('upcoming')}
                    className={`px-3 py-1 rounded-md transition ${taskFilter === 'upcoming' ? 'bg-white text-slate-900 font-bold shadow-xs' : 'hover:text-slate-900'}`}
                  >
                    Upcoming
                  </button>
                </div>
              </div>

              <button
                onClick={onOpenMyTasks}
                className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xs font-semibold shadow-xs transition"
              >
                View All Tasks
              </button>
            </div>

            {/* Tasks List */}
            <div className="space-y-3">
              {filteredTasks.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  No tasks scheduled for this period.
                </div>
              ) : (
                filteredTasks.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50/50 transition group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={t.completed}
                        onChange={() => toggleTask(t.id)}
                        className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                      />
                      <span className={`text-sm font-semibold truncate ${t.completed ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                        {t.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>Deadline: {t.deadline}</span>
                      </span>

                      <span className="text-xs font-semibold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md">
                        {t.status}
                      </span>

                      <div className="hidden sm:flex -space-x-1.5">
                        {t.avatars.map((av, idx) => (
                          <img
                            key={idx}
                            src={av}
                            alt="Assignee"
                            className="w-6 h-6 rounded-full border-2 border-white object-cover"
                          />
                        ))}
                      </div>

                      <button className="text-slate-400 hover:text-slate-600 p-1">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Activity Chronological Feed */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">Recent Activity</h2>
              <span className="text-[11px] font-semibold text-slate-400">Chronological feed</span>
            </div>

            <div className="space-y-4">
              {recentActivities.map((act) => (
                <div key={act.id} className="flex items-start gap-3 pb-3 border-b border-slate-100 last:border-b-0 last:pb-0">
                  <img
                    src={act.avatar}
                    alt={act.actor}
                    className="w-8 h-8 rounded-full object-cover shrink-0 mt-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-700 leading-relaxed">
                      <span className="font-bold text-slate-900">{act.actor}</span>{' '}
                      {act.action}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400">
                      <span className="font-semibold text-indigo-600">{act.project}</span>
                      <span>•</span>
                      <span>{act.time}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (1 Col) */}
        <div className="space-y-6">
          {/* Upcoming Milestones & Schedule */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">Upcoming Milestones</h2>
              <button className="text-slate-400 hover:text-slate-600 p-1">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                </svg>
              </button>
            </div>

            <div className="flex bg-slate-100 p-0.5 rounded-lg text-xs font-medium text-slate-600 mb-5">
              <button
                onClick={() => setScheduleFilter('milestones')}
                className={`flex-1 py-1 rounded-md text-center transition ${scheduleFilter === 'milestones' ? 'bg-white text-slate-900 font-bold shadow-xs' : 'hover:text-slate-900'}`}
              >
                Milestones
              </button>
              <button
                onClick={() => setScheduleFilter('meetings')}
                className={`flex-1 py-1 rounded-md text-center transition ${scheduleFilter === 'meetings' ? 'bg-white text-slate-900 font-bold shadow-xs' : 'hover:text-slate-900'}`}
              >
                Meetings
              </button>
            </div>

            {scheduleFilter === 'milestones' ? (
              <div className="space-y-3">
                {upcomingMilestones.map((m) => (
                  <div
                    key={m.id}
                    onClick={() => onOpenProjectWorkspace()}
                    className="border border-slate-100 hover:border-indigo-200 rounded-xl p-3.5 bg-slate-50/50 cursor-pointer transition"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-slate-900">{m.title}</span>
                      <span className="text-[10px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                        {m.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2">
                      <span>{m.project}</span>
                      <span className="font-medium text-slate-500">Due {m.dueDate}</span>
                    </div>
                    <div className="w-full bg-slate-200/70 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-indigo-600 h-1.5 rounded-full"
                        style={{ width: `${m.progress}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/50 mb-3">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-bold text-slate-900">Userflow planning</h4>
                  <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                    Coming Soon
                  </span>
                </div>

                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    Google Meet
                  </span>
                </div>

                <div className="text-xs text-slate-400 mb-4 flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Start At: 11:00 AM - 01:00 PM</span>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-200/60">
                  <div className="flex -space-x-1.5">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces"
                      alt="Attendee"
                      className="w-6 h-6 rounded-full border-2 border-white object-cover"
                    />
                    <img
                      src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=faces"
                      alt="Attendee"
                      className="w-6 h-6 rounded-full border-2 border-white object-cover"
                    />
                  </div>
                  <button className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition">
                    View Details
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Team Overview: Availability & Workload Summary */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Team Overview</h2>
                <p className="text-[11px] text-slate-400">Availability & current workload</p>
              </div>
              <button className="text-slate-400 hover:text-slate-600 p-1">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              {teamMembers.map((member, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <img
                          src={member.avatar}
                          alt={member.name}
                          className="w-9 h-9 rounded-full object-cover"
                        />
                        <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-white ${member.status === 'Online' ? 'bg-emerald-500' : 'bg-amber-400'}`}></span>
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900">{member.name}</h4>
                        <p className="text-[11px] text-slate-400">{member.role}</p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className={`text-[10px] font-bold block ${member.status === 'Online' ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {member.status}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">
                        {member.tasksAssigned} tasks • {member.workload}%
                      </span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1 overflow-hidden">
                    <div
                      className={`h-1 rounded-full ${member.workload >= 90 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                      style={{ width: `${member.workload}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
