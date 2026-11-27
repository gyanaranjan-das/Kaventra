'use client';

import React, { useState } from 'react';

export interface TaskItem {
  id: string;
  title: string;
  description?: string;
  sectionId?: string;
  priority: string;
  assignee?: string;
  assigneeAvatar?: string;
  completedAt?: string | null;
  position?: number;
  dueDate?: string;
  subtasks?: Array<{ id: string; title: string; completed: boolean }>;
  comments?: Array<{ id: string; author: string; avatar: string; text: string; time: string }>;
  attachments?: Array<{ id: string; name: string; size: string }>;
  activityHistory?: Array<{ id: string; text: string; time: string }>;
}

export interface ProjectSection {
  id: string;
  name: string;
  position: number;
  tasks: TaskItem[];
}

interface ProjectWorkspaceViewProps {
  projectTitle?: string;
  projectId?: string;
  sections?: ProjectSection[];
  onMoveTask?: (taskId: string, targetSectionId: string) => void;
  onCreateTask?: (task: { title: string; description: string; priority: string; sectionId: string }) => void;
  onOpenGlobalNewTask?: () => void;
}

export function ProjectWorkspaceView({
  projectTitle = 'Product Design & System Architecture',
  projectId = 'proj-apollo-q4',
  sections: initialSections,
  onMoveTask,
  onCreateTask,
  onOpenGlobalNewTask,
}: ProjectWorkspaceViewProps) {
  // Navigation View inside Project Workspace
  const [currentView, setCurrentView] = useState<'overview' | 'kanban' | 'timeline' | 'capacity' | 'resources' | 'activity'>('kanban');

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | 'HIGH' | 'NORMAL' | 'LOW'>('ALL');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('ALL');
  const [showSummaryBanner, setShowSummaryBanner] = useState(true);

  // Default Sections & Rich Tasks fallback if none provided
  const [localSections, setLocalSections] = useState<ProjectSection[]>(() => {
    if (initialSections && initialSections.length > 0) return initialSections;
    return [
      {
        id: 'sec-todo',
        name: 'To Do',
        position: 0,
        tasks: [
          {
            id: 'task-101',
            title: 'Review UX Feedback',
            description: 'Evaluate feedback from design review and usability testing with 5 participants.',
            priority: 'HIGH',
            assignee: 'Jane Cooper',
            assigneeAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop&crop=faces',
            dueDate: 'Mar 13, 2026',
            subtasks: [
              { id: 'st-1', title: 'Compile feedback spreadsheet', completed: true },
              { id: 'st-2', title: 'Schedule sync with UX research', completed: false },
            ],
            comments: [
              { id: 'c-1', author: 'Esther Howard', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces', text: 'Looks good! Added feedback notes in Google Docs.', time: '2 hours ago' },
            ],
            attachments: [{ id: 'att-1', name: 'ux-survey-results.pdf', size: '2.4 MB' }],
            activityHistory: [
              { id: 'act-1', text: 'Task created by Gyanaranjan Das', time: 'Yesterday at 10:15 AM' },
              { id: 'act-2', text: 'Assigned to Jane Cooper', time: 'Yesterday at 11:00 AM' },
            ],
          },
          {
            id: 'task-102',
            title: 'Research Best Practices',
            description: 'Benchmark top 5 competitive platforms and compile design system audit.',
            priority: 'LOW',
            assignee: 'Kristin Watson',
            assigneeAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=faces',
            dueDate: 'Mar 10, 2026',
            subtasks: [
              { id: 'st-3', title: 'Check Linear UI transitions', completed: true },
              { id: 'st-4', title: 'Document micro-interactions', completed: false },
            ],
            comments: [],
            attachments: [],
            activityHistory: [{ id: 'act-3', text: 'Task created', time: '2 days ago' }],
          },
          {
            id: 'task-103',
            title: 'Create Wireframe Website',
            description: 'Using tools for upcoming design review and low-fidelity user flow diagrams.',
            priority: 'NORMAL',
            assignee: 'Leslie Alexander',
            assigneeAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=64&h=64&fit=crop&crop=faces',
            dueDate: 'Mar 12, 2026',
            subtasks: [{ id: 'st-5', title: 'Draft hero section', completed: true }],
            comments: [{ id: 'c-2', author: 'Niko Satrio', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=64&h=64&fit=crop&crop=faces', text: 'Include responsive tablet breakpoints.', time: '1 day ago' }],
            attachments: [],
            activityHistory: [{ id: 'act-4', text: 'Assigned to Leslie', time: '3 days ago' }],
          },
        ],
      },
      {
        id: 'sec-inprogress',
        name: 'In Progress',
        position: 1,
        tasks: [
          {
            id: 'task-104',
            title: 'Site Map Website & IA',
            description: 'Information architecture and core user routing hierarchy across organizations.',
            priority: 'LOW',
            assignee: 'Esther Howard',
            assigneeAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces',
            dueDate: 'Mar 10, 2026',
            subtasks: [
              { id: 'st-6', title: 'Map 12 core pages', completed: true },
              { id: 'st-7', title: 'Review tenant route guards', completed: true },
              { id: 'st-8', title: 'Approval from Tech Lead', completed: false },
            ],
            comments: [
              { id: 'c-3', author: 'Adrian', avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=64&h=64&fit=crop&crop=faces', text: 'Verified against TVQ-NAV-001 requirements.', time: '3 hours ago' },
            ],
            attachments: [{ id: 'att-2', name: 'ia-diagram-v3.png', size: '1.8 MB' }],
            activityHistory: [{ id: 'act-5', text: 'Moved to In Progress', time: 'Yesterday' }],
          },
          {
            id: 'task-105',
            title: 'Develop For Team UX',
            description: 'Component library styling, token variables, and Tailwind theme harmonization.',
            priority: 'NORMAL',
            assignee: 'Jane Cooper',
            assigneeAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop&crop=faces',
            dueDate: 'Mar 10, 2026',
            subtasks: [{ id: 'st-9', title: 'Button variants', completed: true }],
            comments: [],
            attachments: [],
            activityHistory: [{ id: 'act-6', text: 'Created task', time: '4 days ago' }],
          },
        ],
      },
      {
        id: 'sec-review',
        name: 'In Review',
        position: 2,
        tasks: [
          {
            id: 'task-106',
            title: 'Review Mobile App Design',
            description: 'Figma mockup review with client stakeholder and internal QA signoff.',
            priority: 'NORMAL',
            assignee: 'Niko Satrio',
            assigneeAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=64&h=64&fit=crop&crop=faces',
            dueDate: 'Mar 10, 2026',
            subtasks: [
              { id: 'st-10', title: 'Verify contrast ratios', completed: true },
              { id: 'st-11', title: 'Check touch targets on iOS', completed: true },
            ],
            comments: [{ id: 'c-4', author: 'Gyanaranjan Das', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces', text: 'Looking clean. Ready for client preview.', time: '1 hour ago' }],
            attachments: [{ id: 'att-3', name: 'figma-specs.pdf', size: '4.2 MB' }],
            activityHistory: [{ id: 'act-7', text: 'Moved to Review', time: 'Today at 9:00 AM' }],
          },
          {
            id: 'task-107',
            title: 'Check Style Guide & Typography',
            description: 'Ensure Inter / System fonts render crisp and accessible across dark/light mode.',
            priority: 'HIGH',
            assignee: 'Leslie Alexander',
            assigneeAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=64&h=64&fit=crop&crop=faces',
            dueDate: 'Mar 11, 2026',
            subtasks: [],
            comments: [],
            attachments: [],
            activityHistory: [{ id: 'act-8', text: 'Moved to Review', time: 'Yesterday' }],
          },
        ],
      },
      {
        id: 'sec-done',
        name: 'Done',
        position: 3,
        tasks: [
          {
            id: 'task-108',
            title: 'Mockup Component Library',
            description: 'Full design tokens and UI component catalog exported to shared npm package.',
            priority: 'HIGH',
            assignee: 'Adrian',
            assigneeAvatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=64&h=64&fit=crop&crop=faces',
            dueDate: 'Mar 08, 2026',
            completedAt: '2026-03-08T16:00:00Z',
            subtasks: [
              { id: 'st-12', title: 'Card & Modal', completed: true },
              { id: 'st-13', title: 'Dropdown & Select', completed: true },
            ],
            comments: [{ id: 'c-5', author: 'Esther', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces', text: 'Passed automated accessibility tests!', time: '2 days ago' }],
            attachments: [],
            activityHistory: [{ id: 'act-9', text: 'Marked Done', time: '2 days ago' }],
          },
        ],
      },
    ];
  });

  // Keep local sections synced with parent sections when provided
  React.useEffect(() => {
    if (initialSections && initialSections.length > 0) {
      setLocalSections(initialSections);
    }
  }, [initialSections]);

  // Selected Task for Detail Drawer
  const [selectedTask, setSelectedTask] = useState<TaskItem | null>(null);
  const [newCommentText, setNewCommentText] = useState('');
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  // Gantt Tooltip State
  const [hoveredGanttTask, setHoveredGanttTask] = useState<{
    task: any;
    x: number;
    y: number;
  } | null>(null);

  // Quick Task Creation in Column
  const [quickAddingSectionId, setQuickAddingSectionId] = useState<string | null>(null);
  const [quickTaskTitle, setQuickTaskTitle] = useState('');

  // Handle local task moving
  const handleTaskMove = (taskId: string, targetSectionId: string) => {
    setLocalSections((prev) => {
      let moved: TaskItem | undefined;
      const stripped = prev.map((s) => {
        const found = s.tasks.find((t) => t.id === taskId);
        if (found) moved = { ...found, sectionId: targetSectionId };
        return { ...s, tasks: s.tasks.filter((t) => t.id !== taskId) };
      });
      if (!moved) return prev;
      return stripped.map((s) => {
        if (s.id === targetSectionId) {
          return { ...s, tasks: [...s.tasks, moved!] };
        }
        return s;
      });
    });

    if (onMoveTask) {
      onMoveTask(taskId, targetSectionId);
    }
  };

  // Add quick task to column
  const handleQuickAddSubmit = (sectionId: string) => {
    if (!quickTaskTitle.trim()) return;
    const newTask: TaskItem = {
      id: `task-${Date.now()}`,
      title: quickTaskTitle.trim(),
      description: 'Quickly drafted task from column.',
      priority: 'NORMAL',
      sectionId,
      assignee: 'Gyanaranjan Das',
      assigneeAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces',
      dueDate: 'Apr 01, 2026',
      subtasks: [],
      comments: [],
      attachments: [],
      activityHistory: [{ id: `act-${Date.now()}`, text: 'Task created', time: 'Just now' }],
    };

    setLocalSections((prev) =>
      prev.map((s) => (s.id === sectionId ? { ...s, tasks: [...s.tasks, newTask] } : s))
    );
    setQuickTaskTitle('');
    setQuickAddingSectionId(null);

    if (onCreateTask) {
      onCreateTask({
        title: newTask.title,
        description: newTask.description || '',
        priority: newTask.priority,
        sectionId,
      });
    }
  };

  // Add comment to selected task
  const handleAddComment = () => {
    if (!newCommentText.trim() || !selectedTask) return;
    const newComment = {
      id: `c-${Date.now()}`,
      author: 'Gyanaranjan Das',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces',
      text: newCommentText.trim(),
      time: 'Just now',
    };

    const updatedTask = {
      ...selectedTask,
      comments: [...(selectedTask.comments || []), newComment],
      activityHistory: [
        ...(selectedTask.activityHistory || []),
        { id: `act-${Date.now()}`, text: 'Gyanaranjan added a comment', time: 'Just now' },
      ],
    };

    setSelectedTask(updatedTask);
    setLocalSections((prev) =>
      prev.map((s) => ({
        ...s,
        tasks: s.tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t)),
      }))
    );
    setNewCommentText('');
  };

  // Add subtask
  const handleAddSubtask = () => {
    if (!newSubtaskTitle.trim() || !selectedTask) return;
    const newSt = {
      id: `st-${Date.now()}`,
      title: newSubtaskTitle.trim(),
      completed: false,
    };
    const updatedTask = {
      ...selectedTask,
      subtasks: [...(selectedTask.subtasks || []), newSt],
    };
    setSelectedTask(updatedTask);
    setLocalSections((prev) =>
      prev.map((s) => ({
        ...s,
        tasks: s.tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t)),
      }))
    );
    setNewSubtaskTitle('');
  };

  // Toggle subtask
  const handleToggleSubtask = (subtaskId: string) => {
    if (!selectedTask) return;
    const updatedSubtasks = (selectedTask.subtasks || []).map((st) =>
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );
    const updatedTask = { ...selectedTask, subtasks: updatedSubtasks };
    setSelectedTask(updatedTask);
    setLocalSections((prev) =>
      prev.map((s) => ({
        ...s,
        tasks: s.tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t)),
      }))
    );
  };

  // Filter tasks based on search & priority
  const filterTasks = (tasks: TaskItem[]) => {
    return tasks.filter((t) => {
      const matchesSearch =
        searchQuery === '' ||
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesPriority = priorityFilter === 'ALL' || t.priority === priorityFilter;
      const matchesAssignee = assigneeFilter === 'ALL' || t.assignee === assigneeFilter;
      return matchesSearch && matchesPriority && matchesAssignee;
    });
  };

  const allTasksCount = localSections.reduce((acc, s) => acc + s.tasks.length, 0);
  const doneTasksCount = localSections
    .filter((s) => s.name.toLowerCase().includes('done'))
    .reduce((acc, s) => acc + s.tasks.length, 0);
  const completionPercentage = allTasksCount > 0 ? Math.round((doneTasksCount / allTasksCount) * 100) : 65;

  return (
    <div className="space-y-6">
      {/* 1. PROJECT HEADER (Consistent across all subviews) */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs space-y-4">
        {/* Breadcrumb + Member Avatars + Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-slate-700">Projects</span>
            <span className="text-slate-300">/</span>
            <span className="font-semibold text-slate-700">Acme Core Studio</span>
            <span className="text-slate-300">/</span>
            <span className="text-slate-900 font-bold bg-slate-100 px-2.5 py-0.5 rounded-full">
              {projectTitle}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Team Avatar Stack (Matching Canvaso Reference Image 1) */}
            <div className="flex items-center -space-x-2">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces"
                alt="Member"
                className="w-7 h-7 rounded-full ring-2 ring-white object-cover"
              />
              <img
                src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop&crop=faces"
                alt="Member"
                className="w-7 h-7 rounded-full ring-2 ring-white object-cover"
              />
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=faces"
                alt="Member"
                className="w-7 h-7 rounded-full ring-2 ring-white object-cover"
              />
              <span className="w-7 h-7 rounded-full bg-blue-50 text-blue-600 font-bold text-[10px] ring-2 ring-white flex items-center justify-center">
                +8
              </span>
            </div>

            {/* Invite Button */}
            <button className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:border-slate-300 rounded-xl text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 transition shadow-2xs">
              <svg className="w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
              <span>Invite</span>
            </button>

            {/* + Add Task Primary Action */}
            <button
              onClick={() => {
                if (onOpenGlobalNewTask) onOpenGlobalNewTask();
                else setQuickAddingSectionId(localSections[0]?.id || 'sec-todo');
              }}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-xs transition"
            >
              <span>+</span>
              <span>Add Task</span>
            </button>
          </div>
        </div>

        {/* Project Title & Status Badges */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">{projectTitle}</h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                In Progress
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600">
                Owner: Gyanaranjan Das
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Track your project milestones, task delivery, dependencies and team capacity with real-time updates.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSummaryBanner(!showSummaryBanner)}
              className="px-3 py-1.5 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl text-xs font-medium transition"
            >
              {showSummaryBanner ? 'Hide Summary' : 'Show Summary'}
            </button>
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs text-slate-600">
              <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>Mar 11, 2026 - May 30, 2026</span>
            </div>
          </div>
        </div>

        {/* Collapsible Project Summary Banner */}
        {showSummaryBanner && (
          <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200/70 grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                Project Progress
              </span>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-blue-600 h-full rounded-full transition-all duration-300"
                    style={{ width: `${completionPercentage}%` }}
                  />
                </div>
                <span className="font-bold text-slate-900">{completionPercentage}%</span>
              </div>
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                {doneTasksCount} of {allTasksCount} tasks completed
              </span>
            </div>

            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                Sprint Target
              </span>
              <div className="font-bold text-slate-800">Sprint 14: Core Architecture</div>
              <span className="text-[10px] text-slate-500">Target release date: Mar 30, 2026</span>
            </div>

            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                Team Allocation
              </span>
              <div className="font-bold text-slate-800">5 Members Assigned</div>
              <span className="text-[10px] text-emerald-600 font-semibold">100% capacity covered</span>
            </div>

            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                Sync Engine Health
              </span>
              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Connected & Healthy</span>
              </div>
              <span className="text-[10px] text-slate-400">Zero merge conflicts • Live cache active</span>
            </div>
          </div>
        )}

        {/* 2. PROJECT NAVIGATION TABS (Overview, Kanban, Timeline, Capacity, Resources, Activity) */}
        <div className="flex flex-wrap items-center justify-between border-t border-slate-200/80 pt-3 gap-3">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentView('overview')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                currentView === 'overview'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
              <span>Overview</span>
            </button>

            <button
              onClick={() => setCurrentView('kanban')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                currentView === 'kanban'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
              </svg>
              <span>Kanban</span>
            </button>

            <button
              onClick={() => setCurrentView('timeline')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                currentView === 'timeline'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>Timeline / Gantt</span>
            </button>

            <button
              onClick={() => setCurrentView('capacity')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                currentView === 'capacity'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <span>Capacity Heatmap</span>
            </button>

            <button
              onClick={() => setCurrentView('resources')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                currentView === 'resources'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
              </svg>
              <span>Resources & Files</span>
            </button>

            <button
              onClick={() => setCurrentView('activity')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                currentView === 'activity'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Activity</span>
            </button>
          </div>

          {/* Quick Filters */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </span>
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 w-44"
              />
            </div>

            <select
              value={priorityFilter}
              onChange={(e: any) => setPriorityFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none"
            >
              <option value="ALL">All Priorities</option>
              <option value="HIGH">High Priority</option>
              <option value="NORMAL">Normal Priority</option>
              <option value="LOW">Low Priority</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3. WORKING VIEW: KANBAN BOARD (Matching Canvaso Reference Image 1 & 2) */}
      {currentView === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 items-start">
          {localSections.map((section) => {
            const filteredTasks = filterTasks(section.tasks);
            const isTodo = section.name.toLowerCase().includes('to-do') || section.name.toLowerCase().includes('to do');
            const isInProgress = section.name.toLowerCase().includes('progress');
            const isReview = section.name.toLowerCase().includes('review');
            const isDone = section.name.toLowerCase().includes('done');

            return (
              <div
                key={section.id}
                className="bg-slate-100/70 border border-slate-200/80 rounded-2xl p-3.5 space-y-3 shadow-2xs"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        isTodo
                          ? 'bg-rose-400'
                          : isInProgress
                          ? 'bg-blue-500'
                          : isReview
                          ? 'bg-purple-500'
                          : isDone
                          ? 'bg-emerald-500'
                          : 'bg-slate-400'
                      }`}
                    />
                    <span className="font-bold text-xs text-slate-800">{section.name}</span>
                    <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold flex items-center justify-center">
                      {filteredTasks.length}
                    </span>
                  </div>

                  <button
                    onClick={() => setQuickAddingSectionId(section.id)}
                    className="text-slate-400 hover:text-slate-700 text-sm font-bold p-1 rounded-lg hover:bg-slate-200/50 transition"
                    title="Add task in this column"
                  >
                    +
                  </button>
                </div>

                {/* Inline Quick Add Task input */}
                {quickAddingSectionId === section.id && (
                  <div className="bg-white p-3 rounded-xl border border-blue-300 shadow-xs space-y-2">
                    <input
                      type="text"
                      autoFocus
                      placeholder="Task title..."
                      value={quickTaskTitle}
                      onChange={(e) => setQuickTaskTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleQuickAddSubmit(section.id);
                        if (e.key === 'Escape') setQuickAddingSectionId(null);
                      }}
                      className="w-full text-xs p-1.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => setQuickAddingSectionId(null)}
                        className="px-2 py-1 text-[10px] text-slate-500 hover:bg-slate-100 rounded"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleQuickAddSubmit(section.id)}
                        className="px-2.5 py-1 text-[10px] bg-blue-600 text-white font-bold rounded"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                )}

                {/* Task Cards Column */}
                <div className="space-y-3 min-h-[300px]">
                  {filteredTasks.map((task) => (
                    <div
                      key={task.id}
                      onClick={() => setSelectedTask(task)}
                      className="bg-white border border-slate-200/90 hover:border-blue-400 rounded-xl p-3.5 shadow-2xs hover:shadow-sm transition-all duration-200 cursor-pointer space-y-2.5 group"
                    >
                      {/* Priority Tag & Assignee Avatar */}
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                            task.priority === 'HIGH'
                              ? 'bg-rose-50 text-rose-600 border border-rose-100'
                              : task.priority === 'LOW'
                              ? 'bg-blue-50 text-blue-600 border border-blue-100'
                              : 'bg-amber-50 text-amber-700 border border-amber-100'
                          }`}
                        >
                          {task.priority === 'HIGH' ? 'High' : task.priority === 'LOW' ? 'Low' : 'Medium'}
                        </span>

                        <div className="flex items-center -space-x-1.5">
                          {task.assigneeAvatar ? (
                            <img
                              src={task.assigneeAvatar}
                              alt={task.assignee || 'Avatar'}
                              className="w-5 h-5 rounded-full object-cover ring-1 ring-white"
                            />
                          ) : (
                            <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-600 font-bold text-[9px] flex items-center justify-center">
                              {(task.assignee || 'U')[0]}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Title & Short Description */}
                      <div>
                        <h4 className="font-bold text-xs text-slate-900 group-hover:text-blue-600 transition leading-snug">
                          {task.title}
                        </h4>
                        {task.description && (
                          <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                            {task.description}
                          </p>
                        )}
                      </div>

                      {/* Card Footer: Due Date, Subtasks, Comments count */}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[10px] text-slate-400">
                        <div className="flex items-center gap-1 text-slate-500">
                          <svg className="w-3 h-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <span>{task.dueDate || 'Mar 15, 2026'}</span>
                        </div>

                        <div className="flex items-center gap-2.5">
                          {task.subtasks && task.subtasks.length > 0 && (
                            <div className="flex items-center gap-1 text-slate-500" title="Subtasks">
                              <svg className="w-3 h-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                              </svg>
                              <span>
                                {task.subtasks.filter((s) => s.completed).length}/{task.subtasks.length}
                              </span>
                            </div>
                          )}

                          {task.comments && task.comments.length > 0 && (
                            <div className="flex items-center gap-1 text-slate-500" title="Comments">
                              <svg className="w-3 h-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                              </svg>
                              <span>{task.comments.length}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Quick Move Trigger buttons on Hover */}
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="pt-1.5 border-t border-dashed border-slate-100 flex items-center justify-between opacity-0 group-hover:opacity-100 transition text-[9px]"
                      >
                        <span className="text-slate-400">Move to:</span>
                        <div className="flex gap-1">
                          {localSections
                            .filter((s) => s.id !== section.id)
                            .map((targetSec) => (
                              <button
                                key={targetSec.id}
                                onClick={() => handleTaskMove(task.id, targetSec.id)}
                                className="px-1.5 py-0.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-600 rounded text-slate-600 font-bold transition"
                              >
                                → {targetSec.name}
                              </button>
                            ))}
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Add Task Button at bottom of column */}
                  <button
                    onClick={() => setQuickAddingSectionId(section.id)}
                    className="w-full py-2 border border-dashed border-slate-300 hover:border-blue-400 rounded-xl text-slate-500 hover:text-blue-600 text-xs font-semibold hover:bg-white transition flex items-center justify-center gap-1.5"
                  >
                    <span>+</span>
                    <span>Add Task</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. WORKING VIEW: GANTT / TIMELINE (Matching Reference Image 3) */}
      {currentView === 'timeline' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between pb-3 border-b border-slate-200">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Sprint Gantt & Milestone Dependencies</h3>
              <p className="text-xs text-slate-500">Visual timeline of deliverables, durations, and critical path.</p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="flex items-center gap-1 font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
                <span className="w-2 h-2 rounded-full bg-indigo-600" />
                <span>Today: Nov 30</span>
              </span>
              <button className="px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700 font-medium">
                Filter Stream
              </button>
            </div>
          </div>

          {/* Gantt Timeline Grid */}
          <div className="relative overflow-x-auto">
            {/* Header Dates */}
            <div className="min-w-[750px] grid grid-cols-12 border-b border-slate-200 pb-2 text-[11px] font-semibold text-slate-400">
              <div className="col-span-3 text-slate-700">Name / Stream</div>
              <div className="col-span-3 text-center">21 Nov - 27 Nov</div>
              <div className="col-span-3 text-center text-purple-600 font-bold">28 Nov - 04 Dec</div>
              <div className="col-span-3 text-center">05 Dec - 11 Dec</div>
            </div>

            {/* Vertical "Today" Marker Line */}
            <div
              className="absolute top-8 bottom-0 w-0.5 bg-purple-500/80 pointer-events-none z-10 hidden sm:block"
              style={{ left: '62%' }}
            >
              <span className="absolute -top-3 -left-4 text-[9px] font-bold text-white bg-purple-600 px-1.5 py-0.2 rounded-full shadow-xs">
                Today
              </span>
            </div>

            {/* Stream 1: Web Redesign */}
            <div className="min-w-[750px] space-y-3 py-3 border-b border-slate-100 text-xs">
              <div className="font-bold text-slate-900 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-purple-500" />
                <span>Implement Web Application Architecture (3 deliverables)</span>
              </div>

              {/* Task Row 1 */}
              <div className="grid grid-cols-12 items-center gap-2 text-xs">
                <span className="col-span-3 text-slate-600 pl-4">Implement SEM Tracking</span>
                <div className="col-span-9 relative h-6 bg-slate-50 rounded-lg flex items-center px-1">
                  <div
                    onMouseEnter={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      setHoveredGanttTask({
                        task: { title: 'Implement SEM Tracking', duration: '24h', status: 'In Progress', assignee: 'Adrian' },
                        x: rect.left,
                        y: rect.top - 70,
                      });
                    }}
                    onMouseLeave={() => setHoveredGanttTask(null)}
                    className="absolute bg-purple-500/80 hover:bg-purple-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-2xs cursor-pointer transition"
                    style={{ left: '10%', width: '28%' }}
                  >
                    Implement SEM (100%)
                  </div>
                </div>
              </div>

              {/* Task Row 2 */}
              <div className="grid grid-cols-12 items-center gap-2 text-xs">
                <span className="col-span-3 text-slate-600 pl-4">Implement SEO Schema Markup</span>
                <div className="col-span-9 relative h-6 bg-slate-50 rounded-lg flex items-center px-1">
                  <div
                    className="absolute bg-purple-400 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-2xs cursor-pointer"
                    style={{ left: '45%', width: '25%' }}
                  >
                    Implement SEO (60%)
                  </div>
                </div>
              </div>

              {/* Task Row 3 */}
              <div className="grid grid-cols-12 items-center gap-2 text-xs">
                <span className="col-span-3 text-slate-600 pl-4">Copywriting Review & Approval</span>
                <div className="col-span-9 relative h-6 bg-slate-50 rounded-lg flex items-center px-1">
                  <div
                    className="absolute bg-purple-300 text-slate-900 text-[10px] font-bold px-2 py-0.5 rounded shadow-2xs cursor-pointer"
                    style={{ left: '22%', width: '20%' }}
                  >
                    Copywriting check
                  </div>
                </div>
              </div>
            </div>

            {/* Stream 2: Advertisement & Outreach */}
            <div className="min-w-[750px] space-y-3 py-3 border-b border-slate-100 text-xs">
              <div className="font-bold text-slate-900 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span>Advertisement Campaigns & Metrics (2 deliverables)</span>
              </div>

              <div className="grid grid-cols-12 items-center gap-2 text-xs">
                <span className="col-span-3 text-slate-600 pl-4">Measure and analyse campaigns</span>
                <div className="col-span-9 relative h-6 bg-slate-50 rounded-lg flex items-center px-1">
                  <div
                    onMouseEnter={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      setHoveredGanttTask({
                        task: { title: 'Measure and analyse advertisement', duration: '24h', status: 'In Progress', assignee: 'Adrian' },
                        x: rect.left,
                        y: rect.top - 70,
                      });
                    }}
                    onMouseLeave={() => setHoveredGanttTask(null)}
                    className="absolute bg-amber-400 hover:bg-amber-500 text-slate-900 text-[10px] font-bold px-2 py-0.5 rounded shadow-2xs cursor-pointer transition"
                    style={{ left: '10%', width: '40%' }}
                  >
                    Measure & Analyse (45%)
                  </div>
                </div>
              </div>
            </div>

            {/* Stream 3: Publishing & Deliverables */}
            <div className="min-w-[750px] space-y-3 py-3 text-xs">
              <div className="font-bold text-slate-900 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Publishing & Social Posts (3 deliverables)</span>
              </div>

              <div className="grid grid-cols-12 items-center gap-2 text-xs">
                <span className="col-span-3 text-slate-600 pl-4">Distribute newsletters</span>
                <div className="col-span-9 relative h-6 bg-slate-50 rounded-lg flex items-center px-1">
                  <div
                    className="absolute bg-emerald-400 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-2xs cursor-pointer"
                    style={{ left: '30%', width: '30%' }}
                  >
                    Distribute newsletters (90%)
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-12 items-center gap-2 text-xs">
                <span className="col-span-3 text-slate-600 pl-4">Social media launch post</span>
                <div className="col-span-9 relative h-6 bg-slate-50 rounded-lg flex items-center px-1">
                  <div
                    className="absolute bg-emerald-300 text-slate-900 text-[10px] font-bold px-2 py-0.5 rounded shadow-2xs cursor-pointer"
                    style={{ left: '65%', width: '22%' }}
                  >
                    Social media posts
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Hover Tooltip for Gantt Task */}
          {hoveredGanttTask && (
            <div
              className="fixed z-50 bg-white border border-slate-200 rounded-xl p-3 shadow-lg text-xs space-y-1 pointer-events-none"
              style={{ top: hoveredGanttTask.y, left: hoveredGanttTask.x }}
            >
              <div className="font-bold text-slate-900">{hoveredGanttTask.task.title}</div>
              <div className="text-[11px] text-slate-500">
                Duration: <span className="font-bold text-slate-800">{hoveredGanttTask.task.duration}</span> • Status:{' '}
                <span className="font-bold text-blue-600">{hoveredGanttTask.task.status}</span>
              </div>
              <div className="text-[10px] text-slate-400">Assigned to: {hoveredGanttTask.task.assignee}</div>
            </div>
          )}
        </div>
      )}

      {/* 5. WORKING VIEW: CAPACITY HEATMAP (Matching Reference Image 4) */}
      {currentView === 'capacity' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between pb-3 border-b border-slate-200">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Team Workload & Capacity Heatmap</h3>
              <p className="text-xs text-slate-500">Quarterly resource allocation, availability and workload distribution.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-800">‹ This Quarter (Q2) ›</span>
              <div className="flex bg-slate-100 p-0.5 rounded-lg text-[11px] font-semibold text-slate-600">
                <button className="px-2 py-0.5 rounded hover:bg-white">Wk</button>
                <button className="px-2 py-0.5 rounded hover:bg-white">Mo</button>
                <button className="px-2 py-0.5 rounded bg-white text-blue-600 font-bold shadow-2xs">Qtr</button>
                <button className="px-2 py-0.5 rounded hover:bg-white">Yr</button>
              </div>
            </div>
          </div>

          {/* Capacity Matrix */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left min-w-[700px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 text-[10px] uppercase font-bold">
                  <th className="py-2.5 px-3 w-48">Capacity Summary (5 Members)</th>
                  <th className="py-2.5 px-2 text-center">Wk 1</th>
                  <th className="py-2.5 px-2 text-center">Wk 2</th>
                  <th className="py-2.5 px-2 text-center">Wk 3</th>
                  <th className="py-2.5 px-2 text-center">Wk 4</th>
                  <th className="py-2.5 px-2 text-center">Wk 5</th>
                  <th className="py-2.5 px-2 text-center">Wk 6</th>
                  <th className="py-2.5 px-2 text-center">Wk 7</th>
                  <th className="py-2.5 px-2 text-center">Wk 8</th>
                  <th className="py-2.5 px-2 text-center">Wk 9</th>
                  <th className="py-2.5 px-2 text-center">Wk 10</th>
                </tr>
                <tr className="text-slate-500 font-semibold bg-slate-50/50">
                  <td className="py-2 px-3">Average Load</td>
                  <td className="py-2 px-2 text-center">100%</td>
                  <td className="py-2 px-2 text-center">100%</td>
                  <td className="py-2 px-2 text-center">100%</td>
                  <td className="py-2 px-2 text-center">90%</td>
                  <td className="py-2 px-2 text-center">90%</td>
                  <td className="py-2 px-2 text-center">97%</td>
                  <td className="py-2 px-2 text-center">88%</td>
                  <td className="py-2 px-2 text-center">78%</td>
                  <td className="py-2 px-2 text-center">95%</td>
                  <td className="py-2 px-2 text-center">78%</td>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {/* Member 1 */}
                <tr>
                  <td className="py-3 px-3 flex items-center gap-2.5">
                    <img
                      src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=faces"
                      alt="Kristin"
                      className="w-7 h-7 rounded-full object-cover"
                    />
                    <div>
                      <div className="font-bold text-slate-800">Kristin Watson</div>
                      <div className="text-[10px] text-slate-400">Interaction Designer</div>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-center bg-emerald-100/70 text-emerald-800 font-bold rounded">40h</td>
                  <td className="py-3 px-2 text-center bg-emerald-100/70 text-emerald-800 font-bold rounded">40h</td>
                  <td className="py-3 px-2 text-center bg-emerald-200/80 text-emerald-900 font-bold rounded">48h</td>
                  <td className="py-3 px-2 text-center bg-emerald-100/70 text-emerald-800 font-bold rounded">40h</td>
                  <td className="py-3 px-2 text-center bg-amber-100/70 text-amber-800 font-bold rounded">15h</td>
                  <td className="py-3 px-2 text-center bg-amber-100/70 text-amber-800 font-bold rounded">15h</td>
                  <td className="py-3 px-2 text-center bg-amber-100/70 text-amber-800 font-bold rounded">15h</td>
                  <td className="py-3 px-2 text-center bg-amber-100/70 text-amber-800 font-bold rounded">15h</td>
                  <td className="py-3 px-2 text-center bg-emerald-100/70 text-emerald-800 font-bold rounded">40h</td>
                  <td className="py-3 px-2 text-center bg-emerald-100/70 text-emerald-800 font-bold rounded">38h</td>
                </tr>

                {/* Member 2 */}
                <tr>
                  <td className="py-3 px-3 flex items-center gap-2.5">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces"
                      alt="Esther"
                      className="w-7 h-7 rounded-full object-cover"
                    />
                    <div>
                      <div className="font-bold text-slate-800">Esther Howard</div>
                      <div className="text-[10px] text-slate-400">Data Analyst Lead</div>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-center bg-emerald-100/70 text-emerald-800 font-bold rounded">40h</td>
                  <td className="py-3 px-2 text-center bg-emerald-100/70 text-emerald-800 font-bold rounded">40h</td>
                  <td className="py-3 px-2 text-center bg-emerald-100/70 text-emerald-800 font-bold rounded">40h</td>
                  <td className="py-3 px-2 text-center bg-amber-100/70 text-amber-800 font-bold rounded">15h</td>
                  <td className="py-3 px-2 text-center bg-emerald-100/70 text-emerald-800 font-bold rounded">38h</td>
                  <td className="py-3 px-2 text-center bg-emerald-100/70 text-emerald-800 font-bold rounded">38h</td>
                  <td className="py-3 px-2 text-center bg-amber-100/60 text-amber-800 font-bold rounded">30h</td>
                  <td className="py-3 px-2 text-center bg-amber-100/60 text-amber-800 font-bold rounded">30h</td>
                  <td className="py-3 px-2 text-center bg-amber-100/60 text-amber-800 font-bold rounded">30h</td>
                  <td className="py-3 px-2 text-center bg-rose-100/80 text-rose-800 font-bold rounded">8h</td>
                </tr>

                {/* Member 3 */}
                <tr>
                  <td className="py-3 px-3 flex items-center gap-2.5">
                    <img
                      src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=64&h=64&fit=crop&crop=faces"
                      alt="Leslie"
                      className="w-7 h-7 rounded-full object-cover"
                    />
                    <div>
                      <div className="font-bold text-slate-800">Leslie Alexander</div>
                      <div className="text-[10px] text-slate-400">Product Executive</div>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-center bg-emerald-100/70 text-emerald-800 font-bold rounded">40h</td>
                  <td className="py-3 px-2 text-center bg-emerald-100/70 text-emerald-800 font-bold rounded">40h</td>
                  <td className="py-3 px-2 text-center bg-emerald-100/70 text-emerald-800 font-bold rounded">40h</td>
                  <td className="py-3 px-2 text-center bg-amber-100/70 text-amber-800 font-bold rounded">15h</td>
                  <td className="py-3 px-2 text-center bg-amber-100/70 text-amber-800 font-bold rounded">15h</td>
                  <td className="py-3 px-2 text-center bg-emerald-100/70 text-emerald-800 font-bold rounded">40h</td>
                  <td className="py-3 px-2 text-center bg-emerald-100/70 text-emerald-800 font-bold rounded">40h</td>
                  <td className="py-3 px-2 text-center bg-amber-100/60 text-amber-800 font-bold rounded">20h</td>
                  <td className="py-3 px-2 text-center bg-amber-100/60 text-amber-800 font-bold rounded">30h</td>
                  <td className="py-3 px-2 text-center bg-rose-100/80 text-rose-800 font-bold rounded">8h</td>
                </tr>

                {/* Member 4 */}
                <tr>
                  <td className="py-3 px-3 flex items-center gap-2.5">
                    <img
                      src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop&crop=faces"
                      alt="Jane"
                      className="w-7 h-7 rounded-full object-cover"
                    />
                    <div>
                      <div className="font-bold text-slate-800">Jane Cooper</div>
                      <div className="text-[10px] text-slate-400">Design Lead</div>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-center bg-emerald-100/70 text-emerald-800 font-bold rounded">40h</td>
                  <td className="py-3 px-2 text-center bg-emerald-100/70 text-emerald-800 font-bold rounded">40h</td>
                  <td className="py-3 px-2 text-center bg-emerald-100/70 text-emerald-800 font-bold rounded">40h</td>
                  <td className="py-3 px-2 text-center bg-emerald-100/70 text-emerald-800 font-bold rounded">40h</td>
                  <td className="py-3 px-2 text-center bg-emerald-100/70 text-emerald-800 font-bold rounded">38h</td>
                  <td className="py-3 px-2 text-center bg-emerald-100/70 text-emerald-800 font-bold rounded">38h</td>
                  <td className="py-3 px-2 text-center bg-emerald-100/70 text-emerald-800 font-bold rounded">40h</td>
                  <td className="py-3 px-2 text-center bg-amber-100/60 text-amber-800 font-bold rounded">20h</td>
                  <td className="py-3 px-2 text-center bg-amber-100/60 text-amber-800 font-bold rounded">30h</td>
                  <td className="py-3 px-2 text-center bg-rose-100/80 text-rose-800 font-bold rounded">10h</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="flex items-center gap-4 pt-2 text-[11px] text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-200" />
              <span>Optimal (38-48h/wk)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-amber-200" />
              <span>Light / Under-allocated (&lt;35h)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-rose-200" />
              <span>Critical / Bottleneck (&lt;15h)</span>
            </span>
          </div>
        </div>
      )}

      {/* 6. WORKING VIEW: PROJECT OVERVIEW & TRENDS (Matching Reference Image 5) */}
      {currentView === 'overview' && (
        <div className="space-y-6">
          {/* Top KPI Cards & Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Project Summary Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-xs text-slate-900">Project Summary</h3>
                <span className="text-[10px] text-slate-400 font-semibold bg-slate-100 px-2 py-0.5 rounded-full">
                  Period: Q2-2026
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 py-2">
                <div>
                  <div className="text-xl font-extrabold text-slate-900">58</div>
                  <div className="text-[10px] text-slate-400">Total Projects</div>
                </div>
                <div>
                  <div className="text-xl font-extrabold text-slate-900">320h</div>
                  <div className="text-[10px] text-slate-400">Time Spent</div>
                </div>
                <div>
                  <div className="text-xl font-extrabold text-slate-900">18 d</div>
                  <div className="text-[10px] text-slate-400">Avg Time/Proj</div>
                </div>
              </div>

              <div className="p-3 bg-blue-50/70 rounded-xl border border-blue-100 text-blue-700 text-xs font-medium flex items-center gap-2">
                <svg className="w-4 h-4 shrink-0 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
                <span>Great job! Velocity increased by 15% this quarter.</span>
              </div>
            </div>

            {/* Task Breakdown Stat Cards */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
              <h3 className="font-bold text-xs text-slate-900">Task Velocity</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                    <span className="text-xs text-slate-700 font-semibold">Total Tasks</span>
                  </div>
                  <span className="font-extrabold text-sm text-slate-900">279</span>
                </div>
                <div className="flex items-center justify-between p-2.5 bg-emerald-50/60 rounded-xl">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span className="text-xs text-emerald-800 font-semibold">Completed Tasks</span>
                  </div>
                  <span className="font-extrabold text-sm text-emerald-700">224</span>
                </div>
                <div className="flex items-center justify-between p-2.5 bg-cyan-50/60 rounded-xl">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-cyan-500" />
                    <span className="text-xs text-cyan-800 font-semibold">Ongoing Tasks</span>
                  </div>
                  <span className="font-extrabold text-sm text-cyan-700">55</span>
                </div>
              </div>
            </div>

            {/* Project Trends Mini Chart */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-xs text-slate-900">Project Trends (2026)</h3>
                <span className="text-[10px] text-slate-400">Peak: 17 Projects</span>
              </div>
              <div className="h-32 flex items-end gap-1.5 pt-4">
                {[6, 12, 14, 17, 18, 16, 21, 15, 17, 15, 18, 22].map((val, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1 group">
                    <div
                      className="w-full bg-blue-500/80 group-hover:bg-blue-600 rounded-t transition"
                      style={{ height: `${(val / 22) * 100}%` }}
                    />
                    <span className="text-[8px] text-slate-400">
                      {['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'][idx]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Today's Tasks & Recent Activity Table */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Today's Tasks */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
              <h3 className="font-bold text-xs text-slate-900">Today's Tasks Progress</h3>
              <div className="space-y-3">
                {[
                  { title: 'Design review homepage', progress: 50 },
                  { title: 'Prepare client presentation', progress: 80 },
                  { title: 'Fix login validation bug', progress: 10 },
                  { title: 'Review App Navigation', progress: 20 },
                ].map((item, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-slate-800">{item.title}</span>
                      <span className="font-bold text-slate-900">{item.progress}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-blue-600 h-full rounded-full"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Activity Feed */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
              <h3 className="font-bold text-xs text-slate-900">Recent Project Activity</h3>
              <div className="space-y-3 text-xs">
                {[
                  { user: 'Alex Morgan', action: 'Completed homepage design review task', time: '10 min ago', type: 'Task' },
                  { user: 'Michael Rusty', action: 'Created a new milestone for Q2 marketing launch', time: '1 hour ago', type: 'Milestone' },
                  { user: 'Aulina White', action: 'Moved onboarding task to In Review', time: '4 hours ago', type: 'Task' },
                  { user: 'Coco Tarigan', action: 'Uploaded new API documentation in S3 Vault', time: '8 hours ago', type: 'File' },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start justify-between py-1.5 border-b border-slate-50 last:border-none">
                    <div>
                      <span className="font-bold text-slate-900">{item.user}</span>{' '}
                      <span className="text-slate-600">{item.action}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 shrink-0 ml-2">{item.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. WORKING VIEW: RESOURCES & DELIVERABLES */}
      {currentView === 'resources' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-200">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Project Resources & Client Deliverables</h3>
              <p className="text-xs text-slate-500">Authorized files, design specs, and verified deliverable packages.</p>
            </div>
            <button className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition">
              + Upload Deliverable
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { name: 'Product_Spec_v2.4.pdf', size: '3.8 MB', date: 'Mar 09, 2026', type: 'PDF Document' },
              { name: 'Figma_Design_Tokens.json', size: '142 KB', date: 'Mar 10, 2026', type: 'Design System' },
              { name: 'Security_Audit_Report.docx', size: '1.2 MB', date: 'Mar 08, 2026', type: 'Audit File' },
            ].map((file, idx) => (
              <div key={idx} className="p-4 border border-slate-200 rounded-xl hover:border-blue-400 transition space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">
                    📁
                  </span>
                  <div>
                    <div className="font-bold text-xs text-slate-900 truncate max-w-[180px]">{file.name}</div>
                    <div className="text-[10px] text-slate-400">{file.size} • {file.date}</div>
                  </div>
                </div>
                <div className="flex justify-end pt-1">
                  <button className="text-[11px] font-bold text-blue-600 hover:underline">Download</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8. WORKING VIEW: AUDIT ACTIVITY LOG */}
      {currentView === 'activity' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Cryptographic Project Activity Ledger</h3>
          <div className="space-y-4 text-xs">
            {[
              { id: '1', user: 'Gyanaranjan Das', action: 'Approved task #108: Mockup Component Library', time: 'Today at 10:14 AM' },
              { id: '2', user: 'Jane Cooper', action: 'Moved task #106 to In Review', time: 'Today at 09:00 AM' },
              { id: '3', user: 'Esther Howard', action: 'Added subtask to Site Map Website', time: 'Yesterday at 04:30 PM' },
              { id: '4', user: 'Gyanaranjan Das', action: 'Verified milestone dependencies and updated Q4 delivery schedule', time: 'Yesterday at 01:00 PM' },
            ].map((log) => (
              <div key={log.id} className="flex items-center gap-3 py-2 border-b border-slate-100 last:border-none">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                <div className="flex-1">
                  <span className="font-bold text-slate-900">{log.user}</span>{' '}
                  <span className="text-slate-600">{log.action}</span>
                </div>
                <span className="text-[10px] text-slate-400">{log.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 9. TASK DETAIL DRAWER (Slides out from right on task click) */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/30 backdrop-blur-xs flex justify-end">
          <div className="bg-white w-full max-w-xl h-full shadow-2xl flex flex-col border-l border-slate-200 animate-in slide-in-from-right duration-200">
            {/* Drawer Header */}
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500">TASK-{selectedTask.id}</span>
                <span
                  className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                    selectedTask.priority === 'HIGH'
                      ? 'bg-rose-100 text-rose-700'
                      : selectedTask.priority === 'LOW'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {selectedTask.priority}
                </span>
              </div>
              <button
                onClick={() => setSelectedTask(null)}
                className="w-8 h-8 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-500 font-bold transition"
              >
                ✕
              </button>
            </div>

            {/* Drawer Body (Scrollable) */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
              {/* Task Title */}
              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Task Title
                </label>
                <input
                  type="text"
                  value={selectedTask.title}
                  onChange={(e) => setSelectedTask({ ...selectedTask, title: e.target.value })}
                  className="w-full text-base font-bold text-slate-900 border-b border-transparent hover:border-slate-300 focus:border-blue-500 focus:outline-none py-1"
                />
              </div>

              {/* Status, Priority, Assignee & Due Date Row */}
              <div className="grid grid-cols-2 gap-4 p-3.5 bg-slate-50 rounded-xl border border-slate-200/80">
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold mb-1">Assignee</span>
                  <div className="flex items-center gap-2">
                    {selectedTask.assigneeAvatar ? (
                      <img
                        src={selectedTask.assigneeAvatar}
                        alt="Assignee"
                        className="w-6 h-6 rounded-full object-cover"
                      />
                    ) : (
                      <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-[10px]">
                        U
                      </span>
                    )}
                    <span className="font-bold text-slate-800">{selectedTask.assignee || 'Unassigned'}</span>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 block font-bold mb-1">Due Date</span>
                  <span className="font-semibold text-slate-800">{selectedTask.dueDate || 'Mar 15, 2026'}</span>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Description
                </label>
                <textarea
                  value={selectedTask.description || ''}
                  onChange={(e) => setSelectedTask({ ...selectedTask, description: e.target.value })}
                  rows={4}
                  className="w-full p-3 bg-white border border-slate-200 rounded-xl text-slate-800 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  placeholder="Add a detailed description..."
                />
              </div>

              {/* Subtasks Checklist */}
              <div className="space-y-2.5">
                <div className="flex justify-between items-center">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Checklist / Subtasks
                  </label>
                  <span className="text-[10px] font-bold text-slate-500">
                    {(selectedTask.subtasks || []).filter((s) => s.completed).length}/
                    {(selectedTask.subtasks || []).length}
                  </span>
                </div>

                <div className="space-y-1.5">
                  {(selectedTask.subtasks || []).map((st) => (
                    <div
                      key={st.id}
                      onClick={() => handleToggleSubtask(st.id)}
                      className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-50 cursor-pointer border border-transparent hover:border-slate-200 transition"
                    >
                      <input
                        type="checkbox"
                        checked={st.completed}
                        onChange={() => {}}
                        className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                      />
                      <span className={`text-xs ${st.completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                        {st.title}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Add Subtask Input */}
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Add a subtask item..."
                    value={newSubtaskTitle}
                    onChange={(e) => setNewSubtaskTitle(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddSubtask()}
                    className="flex-1 p-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <button
                    onClick={handleAddSubtask}
                    className="px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Attachments */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Attachments
                </label>
                {(selectedTask.attachments || []).length > 0 ? (
                  <div className="space-y-1.5">
                    {(selectedTask.attachments || []).map((att) => (
                      <div key={att.id} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg border border-slate-200">
                        <span className="font-semibold text-slate-800">{att.name}</span>
                        <span className="text-[10px] text-slate-400">{att.size}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-400 italic">No files attached yet.</div>
                )}
              </div>

              {/* Comments & Collaboration */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Activity & Comments
                </label>

                {/* Comment List */}
                <div className="space-y-3">
                  {(selectedTask.comments || []).map((c) => (
                    <div key={c.id} className="flex items-start gap-2.5">
                      <img src={c.avatar} alt={c.author} className="w-6 h-6 rounded-full object-cover shrink-0" />
                      <div className="bg-slate-50 border border-slate-200/70 p-2.5 rounded-xl flex-1 text-xs">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold text-slate-900">{c.author}</span>
                          <span className="text-[10px] text-slate-400">{c.time}</span>
                        </div>
                        <p className="text-slate-700 leading-relaxed">{c.text}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Comment Input */}
                <div className="flex gap-2 pt-2">
                  <input
                    type="text"
                    placeholder="Write a comment..."
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                    className="flex-1 p-2.5 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <button
                    onClick={handleAddComment}
                    className="px-4 py-2 bg-blue-600 text-white font-bold rounded-xl text-xs hover:bg-blue-700 shadow-xs"
                  >
                    Reply
                  </button>
                </div>
              </div>
            </div>

            {/* Drawer Footer Actions */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-between items-center">
              <button
                onClick={() => {
                  // Mark task as done
                  const doneSec = localSections.find((s) => s.name.toLowerCase().includes('done'));
                  if (doneSec) {
                    handleTaskMove(selectedTask.id, doneSec.id);
                    setSelectedTask(null);
                  }
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-xs transition"
              >
                ✓ Mark as Done
              </button>

              <button
                onClick={() => setSelectedTask(null)}
                className="px-4 py-2 border border-slate-200 hover:bg-white text-slate-600 font-semibold rounded-xl text-xs"
              >
                Close Drawer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
