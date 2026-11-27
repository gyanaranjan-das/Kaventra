'use client';

import React, { useState } from 'react';

type TaskStatus = 'TO_DO' | 'IN_PROGRESS' | 'OVERDUE' | 'DONE';
type TaskPriority = 'HIGH' | 'MEDIUM' | 'LOW';
type TimeBucket = 'TODAY' | 'OVERDUE' | 'UPCOMING' | 'COMPLETED';

interface PersonalTask {
  id: string;
  title: string;
  description: string;
  project: string;
  projectBadgeBg: string;
  priority: TaskPriority;
  dueDate: string;
  timeBucket: TimeBucket;
  status: TaskStatus;
  assignee: string;
  subtasks: Array<{ id: string; title: string; completed: boolean }>;
  comments: Array<{ id: string; author: string; text: string; time: string }>;
  attachments: Array<{ id: string; name: string; size: string }>;
  activity: Array<{ id: string; text: string; time: string }>;
}

const INITIAL_TASKS: PersonalTask[] = [
  {
    id: 'mt-1',
    title: 'Design System Audit & Token Alignment',
    description: 'Verify Tailwind color tokens, spacing scale, and typography consistency across all 12 workspace views.',
    project: 'Project Apollo',
    projectBadgeBg: 'bg-indigo-600',
    priority: 'HIGH',
    dueDate: 'Today',
    timeBucket: 'TODAY',
    status: 'IN_PROGRESS',
    assignee: 'Gyanaranjan Das',
    subtasks: [
      { id: 'st-1', title: 'Audit button and badge contrast', completed: true },
      { id: 'st-2', title: 'Verify dark/light surface tokens', completed: false },
    ],
    comments: [
      { id: 'c-1', author: 'Esther Howard', text: 'Updated the Figma token sheet with the final spacing values.', time: '1 hour ago' },
    ],
    attachments: [{ id: 'a-1', name: 'design-tokens-v2.pdf', size: '1.4 MB' }],
    activity: [{ id: 'act-1', text: 'Assigned to Gyanaranjan Das', time: 'Today at 9:30 AM' }],
  },
  {
    id: 'mt-2',
    title: 'Key Metrics Layout & Overdue Alert Banner',
    description: 'Finalize the KPI summary cards and overdue warning indicators for the workspace dashboard.',
    project: 'Website Redesign',
    projectBadgeBg: 'bg-rose-600',
    priority: 'HIGH',
    dueDate: 'Yesterday',
    timeBucket: 'OVERDUE',
    status: 'OVERDUE',
    assignee: 'Gyanaranjan Das',
    subtasks: [
      { id: 'st-3', title: 'Add overdue highlight state', completed: false },
    ],
    comments: [],
    attachments: [],
    activity: [{ id: 'act-2', text: 'Flagged as overdue', time: 'Today at 8:00 AM' }],
  },
  {
    id: 'mt-3',
    title: 'Implement Biometric Passkeys WebAuthn Handshake',
    description: 'Wire the FIDO2 registration and assertion flow with the backend identity service.',
    project: 'Platform Security',
    projectBadgeBg: 'bg-slate-900',
    priority: 'HIGH',
    dueDate: 'Today',
    timeBucket: 'TODAY',
    status: 'TO_DO',
    assignee: 'Gyanaranjan Das',
    subtasks: [
      { id: 'st-4', title: 'Test WebAuthn challenge verification', completed: false },
    ],
    comments: [],
    attachments: [{ id: 'a-2', name: 'webauthn-flow.png', size: '640 KB' }],
    activity: [{ id: 'act-3', text: 'Due date set to Today', time: 'Yesterday' }],
  },
  {
    id: 'mt-4',
    title: 'Wireframe v2 Upload & Client Review Prep',
    description: 'Upload updated responsive wireframes to S3 Vault and share review link in Client Portal.',
    project: 'Mobile App Development',
    projectBadgeBg: 'bg-blue-600',
    priority: 'MEDIUM',
    dueDate: 'Tomorrow',
    timeBucket: 'UPCOMING',
    status: 'IN_PROGRESS',
    assignee: 'Gyanaranjan Das',
    subtasks: [
      { id: 'st-5', title: 'Export iOS & Android frames', completed: true },
      { id: 'st-6', title: 'Attach release notes', completed: false },
    ],
    comments: [],
    attachments: [],
    activity: [{ id: 'act-4', text: 'Moved to In Progress', time: '2 days ago' }],
  },
  {
    id: 'mt-5',
    title: 'QA Testing: Cross-Tenant Isolation Suite',
    description: 'Run automated isolation checks across organization, workspace, and client portal routes.',
    project: 'API Integration',
    projectBadgeBg: 'bg-emerald-600',
    priority: 'LOW',
    dueDate: 'Nov 30, 2026',
    timeBucket: 'UPCOMING',
    status: 'TO_DO',
    assignee: 'Gyanaranjan Das',
    subtasks: [],
    comments: [],
    attachments: [],
    activity: [{ id: 'act-5', text: 'Task created', time: '3 days ago' }],
  },
  {
    id: 'mt-6',
    title: 'Prototype Review & Navigation IA Sign-off',
    description: 'Complete final review of the 12-page organization application navigation architecture.',
    project: 'Project Apollo',
    projectBadgeBg: 'bg-indigo-600',
    priority: 'MEDIUM',
    dueDate: 'Dec 02, 2026',
    timeBucket: 'UPCOMING',
    status: 'IN_PROGRESS',
    assignee: 'Gyanaranjan Das',
    subtasks: [],
    comments: [],
    attachments: [],
    activity: [{ id: 'act-6', text: 'Updated schedule', time: '3 days ago' }],
  },
  {
    id: 'mt-7',
    title: 'Client Portal Review Room Decision Banner',
    description: 'Deliver tokenized approval and rejection banner for external client reviewers.',
    project: 'Client Portal v2',
    projectBadgeBg: 'bg-purple-600',
    priority: 'HIGH',
    dueDate: 'Nov 24, 2026',
    timeBucket: 'COMPLETED',
    status: 'DONE',
    assignee: 'Gyanaranjan Das',
    subtasks: [{ id: 'st-7', title: 'Verify decision persistence', completed: true }],
    comments: [],
    attachments: [],
    activity: [{ id: 'act-7', text: 'Marked as Completed', time: '2 days ago' }],
  },
  {
    id: 'mt-8',
    title: 'Landing Page Copywriting & Onboarding Checklist',
    description: 'Finalize workspace onboarding microcopy and empty-state guidance.',
    project: 'Website Redesign',
    projectBadgeBg: 'bg-rose-600',
    priority: 'LOW',
    dueDate: 'Nov 22, 2026',
    timeBucket: 'COMPLETED',
    status: 'DONE',
    assignee: 'Gyanaranjan Das',
    subtasks: [],
    comments: [],
    attachments: [],
    activity: [{ id: 'act-8', text: 'Marked as Completed', time: '4 days ago' }],
  },
];

export function MyTasksView({ onOpenProjectWorkspace }: { onOpenProjectWorkspace: () => void }) {
  const [tasks, setTasks] = useState<PersonalTask[]>(INITIAL_TASKS);
  const [viewMode, setViewMode] = useState<'table' | 'board'>('table');
  const [projectFilter, setProjectFilter] = useState<string>('ALL');
  const [timeFilter, setTimeFilter] = useState<'ALL' | TimeBucket>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | TaskStatus>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | TaskPriority>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTask, setSelectedTask] = useState<PersonalTask | null>(null);
  const [newComment, setNewComment] = useState('');
  const [newSubtask, setNewSubtask] = useState('');
  const [showNewTaskModal, setShowNewTaskModal] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftProject, setDraftProject] = useState('Project Apollo');
  const [draftPriority, setDraftPriority] = useState<TaskPriority>('HIGH');
  const [draftDue, setDraftDue] = useState('Today');

  const projectsList = Array.from(new Set(tasks.map((t) => t.project)));

  const dueTodayCount = tasks.filter((t) => t.timeBucket === 'TODAY' && t.status !== 'DONE').length;
  const overdueCount = tasks.filter((t) => (t.status === 'OVERDUE' || t.timeBucket === 'OVERDUE') && t.status !== 'DONE').length;
  const upcomingCount = tasks.filter((t) => t.timeBucket === 'UPCOMING' && t.status !== 'DONE').length;
  const completedCount = tasks.filter((t) => t.status === 'DONE').length;

  const toggleTaskDone = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextStatus: TaskStatus = t.status === 'DONE' ? 'IN_PROGRESS' : 'DONE';
        const nextBucket: TimeBucket = nextStatus === 'DONE' ? 'COMPLETED' : 'TODAY';
        const updated = { ...t, status: nextStatus, timeBucket: nextBucket };
        if (selectedTask?.id === id) setSelectedTask(updated);
        return updated;
      })
    );
  };

  const updateTaskStatus = (id: string, status: TaskStatus) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextBucket: TimeBucket =
          status === 'DONE'
            ? 'COMPLETED'
            : status === 'OVERDUE'
            ? 'OVERDUE'
            : t.timeBucket === 'COMPLETED'
            ? 'TODAY'
            : t.timeBucket;
        const updated: PersonalTask = {
          ...t,
          status,
          timeBucket: nextBucket,
        };
        if (selectedTask?.id === id) setSelectedTask(updated);
        return updated;
      })
    );
  };

  const toggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const updated = {
          ...t,
          subtasks: t.subtasks.map((s) => (s.id === subtaskId ? { ...s, completed: !s.completed } : s)),
        };
        if (selectedTask?.id === taskId) setSelectedTask(updated);
        return updated;
      })
    );
  };

  const handleAddSubtask = () => {
    if (!selectedTask || !newSubtask.trim()) return;
    const item = { id: `st-${Date.now()}`, title: newSubtask.trim(), completed: false };
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== selectedTask.id) return t;
        const updated = { ...t, subtasks: [...t.subtasks, item] };
        setSelectedTask(updated);
        return updated;
      })
    );
    setNewSubtask('');
  };

  const handleAddComment = () => {
    if (!selectedTask || !newComment.trim()) return;
    const item = { id: `c-${Date.now()}`, author: 'Gyanaranjan Das', text: newComment.trim(), time: 'Just now' };
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== selectedTask.id) return t;
        const updated = {
          ...t,
          comments: [...t.comments, item],
          activity: [...t.activity, { id: `act-${Date.now()}`, text: 'Added a comment', time: 'Just now' }],
        };
        setSelectedTask(updated);
        return updated;
      })
    );
    setNewComment('');
  };

  const handleCreatePersonalTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim()) return;
    const newTask: PersonalTask = {
      id: `mt-${Date.now()}`,
      title: draftTitle.trim(),
      description: 'Personal task created from My Tasks queue.',
      project: draftProject,
      projectBadgeBg: 'bg-indigo-600',
      priority: draftPriority,
      dueDate: draftDue,
      timeBucket: draftDue === 'Today' ? 'TODAY' : 'UPCOMING',
      status: 'TO_DO',
      assignee: 'Gyanaranjan Das',
      subtasks: [],
      comments: [],
      attachments: [],
      activity: [{ id: `act-${Date.now()}`, text: 'Task created', time: 'Just now' }],
    };
    setTasks((prev) => [newTask, ...prev]);
    setDraftTitle('');
    setShowNewTaskModal(false);
  };

  const filteredTasks = tasks.filter((t) => {
    const matchesSearch =
      searchTerm === '' ||
      t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.project.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProject = projectFilter === 'ALL' || t.project === projectFilter;
    const matchesTime = timeFilter === 'ALL' || t.timeBucket === timeFilter;
    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
    const matchesPriority = priorityFilter === 'ALL' || t.priority === priorityFilter;
    return matchesSearch && matchesProject && matchesTime && matchesStatus && matchesPriority;
  });

  const statusBadge = (status: TaskStatus) => {
    switch (status) {
      case 'DONE':
        return { label: 'Complete', cls: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' };
      case 'OVERDUE':
        return { label: 'Overdue', cls: 'bg-rose-50 text-rose-600', dot: 'bg-rose-500' };
      case 'IN_PROGRESS':
        return { label: 'In Progress', cls: 'bg-blue-50 text-blue-700', dot: 'bg-blue-600' };
      default:
        return { label: 'To Do', cls: 'bg-slate-100 text-slate-700', dot: 'bg-slate-500' };
    }
  };

  const priorityBadge = (priority: TaskPriority) => {
    switch (priority) {
      case 'HIGH':
        return 'border-rose-300 text-rose-600 bg-rose-50/40';
      case 'MEDIUM':
        return 'border-amber-300 text-amber-700 bg-amber-50/40';
      default:
        return 'border-blue-300 text-blue-600 bg-blue-50/40';
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. My Tasks Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">My Tasks</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Personal work queue across all projects — focus on what is due today and overdue without switching tabs.
          </p>
        </div>

        <button
          onClick={() => setShowNewTaskModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm transition"
        >
          <span>+</span>
          <span>Create New Task</span>
        </button>
      </div>

      {/* 2. Summary Cards: Due Today, Overdue, Upcoming, Completed */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          onClick={() => {
            setTimeFilter(timeFilter === 'TODAY' ? 'ALL' : 'TODAY');
            setStatusFilter('ALL');
          }}
          className={`bg-white rounded-xl p-4 border text-left transition flex items-center justify-between ${
            timeFilter === 'TODAY' ? 'border-blue-500 ring-2 ring-blue-100' : 'border-slate-200/90 hover:border-slate-300'
          }`}
        >
          <span className="text-xs font-bold text-slate-700">Due Today</span>
          <span className="text-lg font-extrabold text-slate-900">{dueTodayCount}</span>
        </button>

        <button
          onClick={() => {
            setTimeFilter(timeFilter === 'OVERDUE' ? 'ALL' : 'OVERDUE');
            setStatusFilter('ALL');
          }}
          className={`bg-white rounded-xl p-4 border text-left transition flex items-center justify-between ${
            timeFilter === 'OVERDUE' ? 'border-rose-500 ring-2 ring-rose-100' : 'border-rose-200 hover:border-rose-300'
          }`}
        >
          <span className="text-xs font-bold text-rose-600">Overdue</span>
          <span className="text-lg font-extrabold text-rose-600">{overdueCount}</span>
        </button>

        <button
          onClick={() => {
            setTimeFilter(timeFilter === 'UPCOMING' ? 'ALL' : 'UPCOMING');
            setStatusFilter('ALL');
          }}
          className={`bg-white rounded-xl p-4 border text-left transition flex items-center justify-between ${
            timeFilter === 'UPCOMING' ? 'border-indigo-500 ring-2 ring-indigo-100' : 'border-slate-200/90 hover:border-slate-300'
          }`}
        >
          <span className="text-xs font-bold text-blue-600">Upcoming</span>
          <span className="text-lg font-extrabold text-blue-600">{upcomingCount}</span>
        </button>

        <button
          onClick={() => {
            setStatusFilter(statusFilter === 'DONE' ? 'ALL' : 'DONE');
            setTimeFilter('ALL');
          }}
          className={`bg-white rounded-xl p-4 border text-left transition flex items-center justify-between ${
            statusFilter === 'DONE' ? 'border-emerald-500 ring-2 ring-emerald-100' : 'border-slate-200/90 hover:border-slate-300'
          }`}
        >
          <span className="text-xs font-bold text-emerald-600">Completed</span>
          <span className="text-lg font-extrabold text-emerald-600">{completedCount}</span>
        </button>
      </div>

      {/* 3. Filter Toolbar (Matching Atlas Reference) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* View Mode Toggle */}
          <div className="flex bg-slate-100 p-0.5 rounded-xl text-slate-600">
            <button
              onClick={() => setViewMode('table')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                viewMode === 'table' ? 'bg-blue-600 text-white shadow-xs' : 'hover:text-slate-900'
              }`}
            >
              List
            </button>
            <button
              onClick={() => setViewMode('board')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                viewMode === 'board' ? 'bg-blue-600 text-white shadow-xs' : 'hover:text-slate-900'
              }`}
            >
              Grouped
            </button>
          </div>

          {/* Filters: Project, Time, Status, Priority + Search */}
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              aria-label="Filter by project"
              className="border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">All Projects</option>
              {projectsList.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>

            <select
              value={timeFilter}
              onChange={(e) => setTimeFilter(e.target.value as any)}
              aria-label="Filter by due window"
              className="border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">All Time</option>
              <option value="TODAY">Due Today</option>
              <option value="OVERDUE">Overdue</option>
              <option value="UPCOMING">Upcoming</option>
              <option value="COMPLETED">Completed</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              aria-label="Filter by status"
              className="border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">All Status</option>
              <option value="TO_DO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="OVERDUE">Overdue</option>
              <option value="DONE">Completed</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as any)}
              aria-label="Filter by priority"
              className="border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">All Priority</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>

            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search task / project"
                className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 w-48"
              />
            </div>
          </div>
        </div>

        {/* 4. Task Table or Grouped View */}
        {viewMode === 'table' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-y border-slate-100">
                <tr>
                  <th className="py-3 px-4">Task Title</th>
                  <th className="py-3 px-4">Project</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTasks.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      No tasks match your current filters.
                    </td>
                  </tr>
                ) : (
                  filteredTasks.map((t) => {
                    const sb = statusBadge(t.status);
                    return (
                      <tr
                        key={t.id}
                        onClick={() => setSelectedTask(t)}
                        className="hover:bg-slate-50/70 cursor-pointer transition group"
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={t.status === 'DONE'}
                              onClick={(e) => e.stopPropagation()}
                              onChange={() => toggleTaskDone(t.id)}
                              className="w-4 h-4 rounded text-blue-600 border-slate-300 cursor-pointer"
                            />
                            <span className={`font-semibold ${t.status === 'DONE' ? 'line-through text-slate-400' : 'text-slate-900 group-hover:text-blue-600'}`}>
                              {t.title}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <span className={`w-5 h-5 rounded-full ${t.projectBadgeBg} text-white text-[10px] font-bold flex items-center justify-center shrink-0`}>
                              {t.project.charAt(0)}
                            </span>
                            <span className="font-medium text-slate-700">{t.project}</span>
                          </div>
                        </td>
                        <td className={`py-3.5 px-4 font-medium ${t.status === 'OVERDUE' ? 'text-rose-600 font-semibold' : 'text-slate-500'}`}>
                          {t.dueDate}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${sb.cls}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${sb.dot}`} />
                            {sb.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${priorityBadge(t.priority)}`}>
                            {t.priority === 'HIGH' ? 'High' : t.priority === 'MEDIUM' ? 'Medium' : 'Low'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTask(t);
                            }}
                            className="text-slate-400 hover:text-blue-600 font-semibold px-2 py-1 rounded-lg hover:bg-blue-50 transition"
                          >
                            Details
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        ) : (
          /* Grouped Productivity View */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {[
              { key: 'TODAY_OVERDUE', title: 'Due Today & Overdue', items: filteredTasks.filter((t) => (t.timeBucket === 'TODAY' || t.timeBucket === 'OVERDUE') && t.status !== 'DONE') },
              { key: 'UPCOMING', title: 'Upcoming Assigned', items: filteredTasks.filter((t) => t.timeBucket === 'UPCOMING' && t.status !== 'DONE') },
              { key: 'COMPLETED', title: 'Completed', items: filteredTasks.filter((t) => t.status === 'DONE') },
            ].map((col) => (
              <div key={col.key} className="bg-slate-50/70 border border-slate-200/70 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-800">{col.title}</h3>
                  <span className="text-[11px] font-bold bg-white px-2 py-0.5 rounded-full border border-slate-200 text-slate-600">
                    {col.items.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {col.items.map((t) => (
                    <div
                      key={t.id}
                      onClick={() => setSelectedTask(t)}
                      className="bg-white border border-slate-200/80 hover:border-blue-300 rounded-xl p-3.5 cursor-pointer transition space-y-2 shadow-2xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className={`text-xs font-bold ${t.status === 'DONE' ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                          {t.title}
                        </span>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${priorityBadge(t.priority)}`}>
                          {t.priority === 'HIGH' ? 'High' : t.priority === 'MEDIUM' ? 'Medium' : 'Low'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span className="font-medium text-indigo-600">{t.project}</span>
                        <span className={t.status === 'OVERDUE' ? 'text-rose-600 font-semibold' : ''}>{t.dueDate}</span>
                      </div>
                    </div>
                  ))}
                  {col.items.length === 0 && (
                    <p className="text-[11px] text-slate-400 text-center py-4">No tasks in this group.</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. Task Detail Drawer */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col overflow-hidden">
            {/* Drawer Header */}
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`w-6 h-6 rounded-full ${selectedTask.projectBadgeBg} text-white text-xs font-bold flex items-center justify-center`}>
                  {selectedTask.project.charAt(0)}
                </span>
                <span className="text-xs font-bold text-slate-700">{selectedTask.project}</span>
                <button
                  onClick={() => {
                    setSelectedTask(null);
                    onOpenProjectWorkspace();
                  }}
                  className="text-[11px] font-semibold text-blue-600 hover:underline ml-2"
                >
                  Open Workspace →
                </button>
              </div>
              <button
                onClick={() => setSelectedTask(null)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{selectedTask.title}</h2>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">{selectedTask.description}</p>
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200/70 text-xs">
                <div>
                  <span className="text-[11px] text-slate-400 block mb-1">Status</span>
                  <select
                    value={selectedTask.status}
                    onChange={(e) => updateTaskStatus(selectedTask.id, e.target.value as TaskStatus)}
                    className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-800 font-semibold"
                  >
                    <option value="TO_DO">To Do</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="OVERDUE">Overdue</option>
                    <option value="DONE">Completed</option>
                  </select>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block mb-1">Due Date</span>
                  <div className="font-semibold text-slate-900 py-1.5">{selectedTask.dueDate}</div>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block mb-1">Assignee</span>
                  <div className="font-semibold text-slate-900">{selectedTask.assignee}</div>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block mb-1">Priority</span>
                  <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${priorityBadge(selectedTask.priority)}`}>
                    {selectedTask.priority}
                  </span>
                </div>
              </div>

              {/* Subtasks */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Subtasks</h3>
                <div className="space-y-2">
                  {selectedTask.subtasks.map((st) => (
                    <label key={st.id} className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={st.completed}
                        onChange={() => toggleSubtask(selectedTask.id, st.id)}
                        className="w-4 h-4 rounded text-blue-600 border-slate-300"
                      />
                      <span className={st.completed ? 'line-through text-slate-400' : ''}>{st.title}</span>
                    </label>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSubtask}
                    onChange={(e) => setNewSubtask(e.target.value)}
                    placeholder="Add a subtask..."
                    className="flex-1 border border-slate-200 rounded-lg px-3 py-1.5 text-xs"
                  />
                  <button
                    onClick={handleAddSubtask}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Attachments */}
              {selectedTask.attachments.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Attachments</h3>
                  <div className="space-y-1.5">
                    {selectedTask.attachments.map((att) => (
                      <div key={att.id} className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs">
                        <span className="font-medium text-slate-800">{att.name}</span>
                        <span className="text-slate-400">{att.size}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Comments */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Comments</h3>
                <div className="space-y-2.5">
                  {selectedTask.comments.map((c) => (
                    <div key={c.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                      <div className="flex justify-between font-bold text-slate-800 mb-1">
                        <span>{c.author}</span>
                        <span className="text-[10px] font-normal text-slate-400">{c.time}</span>
                      </div>
                      <p className="text-slate-600">{c.text}</p>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Write a comment..."
                    className="flex-1 border border-slate-200 rounded-lg px-3 py-1.5 text-xs"
                  />
                  <button
                    onClick={handleAddComment}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold"
                  >
                    Send
                  </button>
                </div>
              </div>

              {/* Activity History */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Activity</h3>
                <div className="space-y-1.5">
                  {selectedTask.activity.map((a) => (
                    <div key={a.id} className="flex justify-between text-[11px] text-slate-500">
                      <span>{a.text}</span>
                      <span className="text-slate-400">{a.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Create Personal Task Modal */}
      {showNewTaskModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-slate-900">Create Personal Task</h3>
              <button onClick={() => setShowNewTaskModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <form onSubmit={handleCreatePersonalTask} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Task Title</label>
                <input
                  type="text"
                  required
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder="e.g. Review sprint deliverables"
                  className="w-full border border-slate-200 rounded-xl p-2.5"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Project</label>
                  <select
                    value={draftProject}
                    onChange={(e) => setDraftProject(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl p-2 bg-white"
                  >
                    {projectsList.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Priority</label>
                  <select
                    value={draftPriority}
                    onChange={(e) => setDraftPriority(e.target.value as TaskPriority)}
                    className="w-full border border-slate-200 rounded-xl p-2 bg-white"
                  >
                    <option value="HIGH">High</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="LOW">Low</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Due Date</label>
                <input
                  type="text"
                  value={draftDue}
                  onChange={(e) => setDraftDue(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl p-2"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewTaskModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white font-semibold"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
