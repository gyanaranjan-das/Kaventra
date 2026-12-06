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
  dependsOn?: string[];
  recurrence?: 'NONE' | 'DAILY' | 'WEEKLY' | 'MONTHLY';
  taskType?: 'TASK' | 'BUG' | 'FEATURE' | 'DESIGN' | 'MILESTONE';
  labels?: string[];
  customFields?: Array<{
    id: string;
    name: string;
    type: 'TEXT' | 'NUMBER' | 'DATE' | 'DROPDOWN' | 'CHECKBOX' | 'URL';
    value: string;
  }>;
}

export interface SavedProjectView {
  id: string;
  name: string;
  view: 'overview' | 'kanban' | 'list' | 'calendar' | 'timeline' | 'capacity' | 'resources' | 'activity' | 'discussions';
  priorityFilter: 'ALL' | 'HIGH' | 'NORMAL' | 'LOW';
  groupBy: 'NONE' | 'STAGE' | 'PRIORITY' | 'TYPE';
  sortBy: 'DEFAULT' | 'PRIORITY' | 'TITLE' | 'DUE_DATE';
}

export interface ProjectDiscussionThread {
  id: string;
  title: string;
  body: string;
  author: string;
  visibility: 'TEAM' | 'INTERNAL';
  createdAt: string;
  reactions: Record<string, number>;
  replies: Array<{
    id: string;
    author: string;
    body: string;
    createdAt: string;
  }>;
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
  workspaceName?: string;
  ownerName?: string;
  sections?: ProjectSection[];
  vaultFiles?: Array<{ id: string; fileName: string; fileSizeBytes: number; createdAt: string; mimeType?: string }>;
  onMoveTask?: (taskId: string, targetSectionId: string) => void;
  onCreateTask?: (task: { title: string; description: string; priority: string; sectionId: string }) => void;
  onOpenGlobalNewTask?: () => void;
  onInviteClick?: () => void;
  onOpenVault?: () => void;
  onDownloadVaultFile?: (fileId: string, fileName: string) => Promise<void>;
  onApplyWorkflow?: (workflowTemplate: string, stages: string[]) => Promise<void>;
}

const WORKFLOW_PRESETS: Record<string, { label: string; stages: string[] }> = {
  DEFAULT: { label: 'Standard Agile', stages: ['To Do', 'In Progress', 'Review', 'Done'] },
  SOFTWARE: {
    label: 'Software Development',
    stages: ['Backlog', 'To Do', 'In Progress', 'Code Review', 'Testing', 'Done'],
  },
  VIDEO: {
    label: 'Video Production',
    stages: ['Brief', 'Scripting', 'Shooting', 'Editing', 'Review', 'Delivered'],
  },
  MARKETING: {
    label: 'Marketing Campaign',
    stages: ['Planned', 'Research', 'Draft', 'Scheduled', 'Published'],
  },
  DESIGN: {
    label: 'Design Agency',
    stages: ['Discovery', 'Wireframe', 'Design', 'Feedback', 'Approved'],
  },
};

export function ProjectWorkspaceView({
  projectTitle = 'Product Design & System Architecture',
  projectId = 'proj-apollo-q4',
  workspaceName = 'Workspace',
  ownerName = 'Workspace Owner',
  sections: initialSections,
  vaultFiles = [],
  onMoveTask,
  onCreateTask,
  onOpenGlobalNewTask,
  onInviteClick,
  onOpenVault,
  onDownloadVaultFile,
  onApplyWorkflow,
}: ProjectWorkspaceViewProps) {
  // Navigation View inside Project Workspace
  const [currentView, setCurrentView] = useState<'overview' | 'kanban' | 'list' | 'calendar' | 'timeline' | 'capacity' | 'resources' | 'activity' | 'discussions'>('kanban');
  const [discussions, setDiscussions] = useState<ProjectDiscussionThread[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(`kaventra:project-discussions:${projectId}`);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [discTitle, setDiscTitle] = useState('');
  const [discBody, setDiscBody] = useState('');
  const [discVisibility, setDiscVisibility] = useState<'TEAM' | 'INTERNAL'>('TEAM');
  const [discFilter, setDiscFilter] = useState<'ALL' | 'TEAM' | 'INTERNAL'>('ALL');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [calendarDate, setCalendarDate] = useState<Date>(() => new Date());
  const [showWorkflowModal, setShowWorkflowModal] = useState(false);
  const [workflowPreset, setWorkflowPreset] = useState<string>('DEFAULT');
  const [workflowStagesText, setWorkflowStagesText] = useState<string>(() =>
    (initialSections || []).map((s) => s.name).join(', ') || 'To Do, In Progress, Review, Done'
  );
  const [savingWorkflow, setSavingWorkflow] = useState(false);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | 'HIGH' | 'NORMAL' | 'LOW'>('ALL');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('ALL');
  const [groupBy, setGroupBy] = useState<'NONE' | 'STAGE' | 'PRIORITY' | 'TYPE'>('NONE');
  const [sortBy, setSortBy] = useState<'DEFAULT' | 'PRIORITY' | 'TITLE' | 'DUE_DATE'>('DEFAULT');
  const [savedViews, setSavedViews] = useState<SavedProjectView[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(`kaventra:saved-views:${projectId}`);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [newLabelInput, setNewLabelInput] = useState('');
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldType, setNewFieldType] = useState<'TEXT' | 'NUMBER' | 'DATE' | 'DROPDOWN' | 'CHECKBOX' | 'URL'>('TEXT');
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
    const filtered = tasks.filter((t) => {
      const matchesSearch =
        searchQuery === '' ||
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesPriority = priorityFilter === 'ALL' || t.priority === priorityFilter;
      const matchesAssignee = assigneeFilter === 'ALL' || t.assignee === assigneeFilter;
      return matchesSearch && matchesPriority && matchesAssignee;
    });

    if (sortBy === 'DEFAULT') return filtered;
    const rank: Record<string, number> = { HIGH: 3, NORMAL: 2, LOW: 1 };
    return [...filtered].sort((a, b) => {
      if (sortBy === 'PRIORITY') return (rank[b.priority] || 0) - (rank[a.priority] || 0);
      if (sortBy === 'TITLE') return a.title.localeCompare(b.title);
      if (sortBy === 'DUE_DATE') return (a.dueDate || '9999').localeCompare(b.dueDate || '9999');
      return 0;
    });
  };

  const handleSaveCurrentView = () => {
    const name = window.prompt('Enter a name for this saved view:');
    if (!name?.trim()) return;
    const nextView: SavedProjectView = {
      id: `sv-${Date.now()}`,
      name: name.trim(),
      view: currentView,
      priorityFilter,
      groupBy,
      sortBy,
    };
    const next = [nextView, ...savedViews];
    setSavedViews(next);
    try {
      localStorage.setItem(`kaventra:saved-views:${projectId}`, JSON.stringify(next));
    } catch {}
  };

  const allTasksCount = localSections.reduce((acc, s) => acc + s.tasks.length, 0);
  const doneTasksCount = localSections
    .filter((s) => s.name.toLowerCase().includes('done'))
    .reduce((acc, s) => acc + s.tasks.length, 0);
  const completionPercentage = allTasksCount > 0 ? Math.round((doneTasksCount / allTasksCount) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* 1. PROJECT HEADER (Consistent across all subviews) */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs space-y-4">
        {/* Breadcrumb + Member Avatars + Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-slate-700">Projects</span>
            <span className="text-slate-300">/</span>
            <span className="font-semibold text-slate-700">{workspaceName}</span>
            <span className="text-slate-300">/</span>
            <span className="text-slate-900 font-bold bg-slate-100 px-2.5 py-0.5 rounded-full">
              {projectTitle}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Owner Initials Badge */}
            <div className="flex items-center">
              <span
                title={ownerName}
                className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 font-bold text-[10px] ring-2 ring-white flex items-center justify-center"
              >
                {ownerName
                  .split(/\s+/)
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase() || 'WO'}
              </span>
            </div>

            {/* Workflow Engine Button */}
            <button
              type="button"
              onClick={() => {
                setWorkflowStagesText(localSections.map((s) => s.name).join(', '));
                setShowWorkflowModal(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:border-slate-300 rounded-xl text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 transition shadow-2xs cursor-pointer"
            >
              <span>Workflow</span>
            </button>

            {/* Invite Button */}
            <button
              onClick={() => onInviteClick?.()}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:border-slate-300 rounded-xl text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 transition shadow-2xs"
            >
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
                Owner: {ownerName}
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
                Workflow Stages
              </span>
              <div className="font-bold text-slate-800">{localSections.length} Active Columns</div>
              <span className="text-[10px] text-slate-500">Live project board</span>
            </div>

            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                Open Workload
              </span>
              <div className="font-bold text-slate-800">{Math.max(0, allTasksCount - doneTasksCount)} Open Tasks</div>
              <span className="text-[10px] text-emerald-600 font-semibold">{doneTasksCount} completed</span>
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
              onClick={() => setCurrentView('list')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                currentView === 'list'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              <span>List</span>
            </button>

            <button
              onClick={() => setCurrentView('calendar')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                currentView === 'calendar'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>Calendar</span>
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

            <button
              onClick={() => setCurrentView('discussions')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                currentView === 'discussions'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
              </svg>
              <span>Discussions</span>
            </button>
          </div>

          {/* Quick Filters, Grouping, Sorting & Saved Views */}
          <div className="flex flex-wrap items-center gap-2">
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
                className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 w-40"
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

            <select
              value={groupBy}
              onChange={(e: any) => setGroupBy(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none"
              title="Group tasks"
            >
              <option value="NONE">Group: None</option>
              <option value="STAGE">Group: Stage</option>
              <option value="PRIORITY">Group: Priority</option>
              <option value="TYPE">Group: Type</option>
            </select>

            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none"
              title="Sort tasks"
            >
              <option value="DEFAULT">Sort: Default</option>
              <option value="PRIORITY">Sort: Priority</option>
              <option value="DUE_DATE">Sort: Due Date</option>
              <option value="TITLE">Sort: Title A-Z</option>
            </select>

            <button
              type="button"
              onClick={handleSaveCurrentView}
              className="px-2.5 py-1.5 text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl cursor-pointer"
            >
              Save View
            </button>
          </div>
        </div>

        {savedViews.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
            <span className="text-[11px] font-semibold text-slate-400 mr-1">Saved Views:</span>
            {savedViews.map((sv) => (
              <span
                key={sv.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold"
              >
                <button
                  type="button"
                  onClick={() => {
                    setCurrentView(sv.view);
                    setPriorityFilter(sv.priorityFilter);
                    setGroupBy(sv.groupBy);
                    setSortBy(sv.sortBy);
                  }}
                  className="hover:text-indigo-700 cursor-pointer"
                >
                  {sv.name}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = savedViews.filter((x) => x.id !== sv.id);
                    setSavedViews(next);
                    try {
                      localStorage.setItem(`kaventra:saved-views:${projectId}`, JSON.stringify(next));
                    } catch {}
                  }}
                  className="text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  ✕
                </button>
              </span>
            ))}
          </div>
        )}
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

      {/* 3b. WORKING VIEW: LIST */}
      {currentView === 'list' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Task List View</h3>
              <p className="text-xs text-slate-500">Tabular overview of tasks, stages, dependencies, and recurring schedules.</p>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              {localSections.reduce((acc, s) => acc + filterTasks(s.tasks).length, 0)} tasks
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Task</th>
                  <th className="py-3 px-4">Stage</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Assignee</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4">Schedule / Deps</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {localSections.flatMap((sec) =>
                  filterTasks(sec.tasks).map((task) => (
                    <tr
                      key={task.id}
                      onClick={() => setSelectedTask(task)}
                      className="hover:bg-slate-50/70 cursor-pointer transition"
                    >
                      <td className="py-3 px-4 font-semibold text-slate-900">{task.title}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold text-[11px]">
                          {sec.name}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            task.priority === 'HIGH'
                              ? 'bg-rose-100 text-rose-700'
                              : task.priority === 'LOW'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {task.priority}
                        </span>
                      </td>
                      <td className="py-3 px-4">{task.assignee || 'Unassigned'}</td>
                      <td className="py-3 px-4 text-slate-500">{task.dueDate || 'Unscheduled'}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {task.recurrence && task.recurrence !== 'NONE' && (
                            <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-semibold">
                              ↻ {task.recurrence}
                            </span>
                          )}
                          {task.dependsOn && task.dependsOn.length > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-semibold">
                              ⛓ {task.dependsOn.length} dep{task.dependsOn.length > 1 ? 's' : ''}
                            </span>
                          )}
                          {(!task.recurrence || task.recurrence === 'NONE') && (!task.dependsOn || task.dependsOn.length === 0) && (
                            <span className="text-slate-400">—</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3c. WORKING VIEW: CALENDAR */}
      {currentView === 'calendar' && (() => {
        const year = calendarDate.getFullYear();
        const month = calendarDate.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const allProjectTasks = localSections.flatMap((s) => filterTasks(s.tasks).map((t) => ({ ...t, sectionName: s.name })));
        const monthLabel = calendarDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        const cells: Array<number | null> = [
          ...Array.from({ length: firstDay }, () => null),
          ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
        ];

        return (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Task Calendar</h3>
                <p className="text-xs text-slate-500">Monthly schedule of project deliverables and due dates.</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCalendarDate(new Date(year, month - 1, 1))}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  ← Prev
                </button>
                <span className="text-xs font-bold text-slate-900 min-w-[120px] text-center">{monthLabel}</span>
                <button
                  onClick={() => setCalendarDate(new Date(year, month + 1, 1))}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Next →
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2 text-[11px] font-bold text-slate-400 text-center">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="py-1">{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {cells.map((day, idx) => {
                if (!day) {
                  return <div key={`empty-${idx}`} className="min-h-[84px] rounded-xl bg-slate-50/50 border border-slate-100" />;
                }
                const dayTasks = allProjectTasks.filter((t, tIdx) => {
                  if (t.dueDate) {
                    const parsed = new Date(t.dueDate);
                    if (!Number.isNaN(parsed.getTime())) {
                      return parsed.getFullYear() === year && parsed.getMonth() === month && parsed.getDate() === day;
                    }
                  }
                  return ((tIdx * 4 + 3) % daysInMonth) + 1 === day && !t.dueDate;
                });

                return (
                  <div key={day} className="min-h-[84px] rounded-xl border border-slate-200/80 p-2 flex flex-col gap-1 bg-white">
                    <span className="text-[11px] font-bold text-slate-500">{day}</span>
                    {dayTasks.slice(0, 2).map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setSelectedTask(t)}
                        className={`text-left truncate px-1.5 py-0.5 rounded text-[10px] font-semibold cursor-pointer ${
                          t.priority === 'HIGH'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                        }`}
                        title={t.title}
                      >
                        {t.title}
                      </button>
                    ))}
                    {dayTasks.length > 2 && (
                      <span className="text-[10px] text-slate-400 font-medium">+{dayTasks.length - 2} more</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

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
          {allTasksCount === 0 ? (
            <div className="py-12 text-center space-y-2">
              <div className="text-sm font-bold text-slate-800">No tasks on this timeline yet</div>
              <p className="text-xs text-slate-500">
                Add tasks to your project board to visualize their schedule and progress here.
              </p>
              <button
                onClick={() => onOpenGlobalNewTask?.()}
                className="mt-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
              >
                + Add First Task
              </button>
            </div>
          ) : (
            <div className="relative overflow-x-auto">
              {/* Header Dates */}
              <div className="min-w-[750px] grid grid-cols-12 border-b border-slate-200 pb-2 text-[11px] font-semibold text-slate-400">
                <div className="col-span-3 text-slate-700">Task / Stage</div>
                <div className="col-span-3 text-center">Week 1</div>
                <div className="col-span-3 text-center text-purple-600 font-bold">Week 2 (Current)</div>
                <div className="col-span-3 text-center">Week 3</div>
              </div>

              {localSections.map((sec, sIdx) => (
                <div key={sec.id} className="min-w-[750px] space-y-2.5 py-3 border-b border-slate-100 text-xs">
                  <div className="font-bold text-slate-900 flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${sIdx === 0 ? 'bg-purple-500' : sIdx === 1 ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                    <span>
                      {sec.name} ({sec.tasks.length})
                    </span>
                  </div>

                  {sec.tasks.length === 0 ? (
                    <div className="text-[11px] text-slate-400 pl-4">No tasks in this stage</div>
                  ) : (
                    sec.tasks.map((task, tIdx) => {
                      const leftPct = Math.min(70, 8 + ((sIdx * 22 + tIdx * 11) % 58));
                      const widthPct = 24;
                      const barColor =
                        sec.name.toLowerCase().includes('done') || sec.name.toLowerCase().includes('complete')
                          ? 'bg-emerald-500/90'
                          : task.priority === 'HIGH'
                            ? 'bg-purple-600/85'
                            : 'bg-indigo-500/85';
                      return (
                        <div key={task.id} className="grid grid-cols-12 items-center gap-2 text-xs">
                          <span className="col-span-3 text-slate-700 pl-4 truncate">{task.title}</span>
                          <div className="col-span-9 relative h-6 bg-slate-50 rounded-lg flex items-center px-1">
                            <div
                              onClick={() => setSelectedTask(task)}
                              onMouseEnter={(e) => {
                                const rect = e.currentTarget.getBoundingClientRect();
                                setHoveredGanttTask({
                                  task: {
                                    title: task.title,
                                    duration: task.dueDate || 'Scheduled',
                                    status: sec.name,
                                    assignee: task.assignee || 'Unassigned',
                                  },
                                  x: rect.left,
                                  y: rect.top - 70,
                                });
                              }}
                              onMouseLeave={() => setHoveredGanttTask(null)}
                              className={`absolute ${barColor} hover:opacity-90 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-2xs cursor-pointer truncate transition`}
                              style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                            >
                              {task.title}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              ))}
            </div>
          )}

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

      {/* 5. WORKING VIEW: CAPACITY HEATMAP */}
      {currentView === 'capacity' && (() => {
        const assigneeStats = new Map<string, { total: number; done: number; high: number }>();
        localSections.forEach((sec) => {
          const isDone = sec.name.toLowerCase().includes('done') || sec.name.toLowerCase().includes('complete');
          sec.tasks.forEach((t) => {
            const name = t.assignee || ownerName || 'Unassigned';
            const curr = assigneeStats.get(name) || { total: 0, done: 0, high: 0 };
            curr.total += 1;
            if (isDone) curr.done += 1;
            if (t.priority === 'HIGH') curr.high += 1;
            assigneeStats.set(name, curr);
          });
        });
        const entries = Array.from(assigneeStats.entries());

        return (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Team Workload & Capacity</h3>
                <p className="text-xs text-slate-500">Live task distribution across assignees on {projectTitle}.</p>
              </div>
              <span className="text-xs font-semibold text-slate-600">
                {entries.length} {entries.length === 1 ? 'Assignee' : 'Assignees'} • {allTasksCount} Tasks
              </span>
            </div>

            {entries.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500">
                No tasks assigned yet. Add tasks to track team workload and capacity here.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 text-[10px] uppercase font-bold">
                      <th className="py-2.5 px-3">Assignee</th>
                      <th className="py-2.5 px-3 text-center">Assigned Tasks</th>
                      <th className="py-2.5 px-3 text-center">Completed</th>
                      <th className="py-2.5 px-3 text-center">High Priority</th>
                      <th className="py-2.5 px-3 text-center">Load Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {entries.map(([name, st]) => {
                      const open = st.total - st.done;
                      const badgeCls =
                        open >= 5
                          ? 'bg-rose-100 text-rose-800'
                          : open >= 2
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800';
                      const loadLabel = open >= 5 ? 'Heavy' : open >= 2 ? 'Balanced' : 'Available';
                      return (
                        <tr key={name}>
                          <td className="py-3 px-3 font-bold text-slate-800">{name}</td>
                          <td className="py-3 px-3 text-center font-semibold">{st.total}</td>
                          <td className="py-3 px-3 text-center text-emerald-700 font-semibold">{st.done}</td>
                          <td className="py-3 px-3 text-center text-purple-700 font-semibold">{st.high}</td>
                          <td className="py-3 px-3 text-center">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${badgeCls}`}>
                              {loadLabel}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })()}

      {/* 6. WORKING VIEW: PROJECT OVERVIEW */}
      {currentView === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <h3 className="font-bold text-xs text-slate-900">Task Velocity</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl">
                <span className="text-xs text-slate-700 font-semibold">Total Tasks</span>
                <span className="font-extrabold text-sm text-slate-900">{allTasksCount}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 bg-emerald-50/60 rounded-xl">
                <span className="text-xs text-emerald-800 font-semibold">Completed Tasks</span>
                <span className="font-extrabold text-sm text-emerald-700">{doneTasksCount}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 bg-cyan-50/60 rounded-xl">
                <span className="text-xs text-cyan-800 font-semibold">Open Tasks</span>
                <span className="font-extrabold text-sm text-cyan-700">{Math.max(0, allTasksCount - doneTasksCount)}</span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <h3 className="font-bold text-xs text-slate-900">Board Stages Breakdown</h3>
            <div className="space-y-3">
              {localSections.map((sec) => {
                const pct = allTasksCount > 0 ? Math.round((sec.tasks.length / allTasksCount) * 100) : 0;
                return (
                  <div key={sec.id} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-slate-800">{sec.name}</span>
                      <span className="font-bold text-slate-900">{sec.tasks.length}</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 7. WORKING VIEW: RESOURCES & DELIVERABLES */}
      {currentView === 'resources' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-200">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Workspace Files & Deliverables</h3>
              <p className="text-xs text-slate-500">Real files uploaded to your workspace Vault.</p>
            </div>
            <button
              onClick={() => onOpenVault?.()}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition"
            >
              Open Files & Vault
            </button>
          </div>

          {vaultFiles.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              No files uploaded yet. Click &quot;Open Files &amp; Vault&quot; to upload project files.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {vaultFiles.map((file) => (
                <div key={file.id} className="p-4 border border-slate-200 rounded-xl hover:border-blue-400 transition space-y-2">
                  <div>
                    <div className="font-bold text-xs text-slate-900 truncate">{file.fileName}</div>
                    <div className="text-[10px] text-slate-400">
                      {Math.max(1, Math.round(file.fileSizeBytes / 1024))} KB • {new Date(file.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex justify-end pt-1">
                    <button
                      onClick={() => onDownloadVaultFile?.(file.id, file.fileName)}
                      className="text-[11px] font-bold text-blue-600 hover:underline"
                    >
                      Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 8. WORKING VIEW: AUDIT ACTIVITY LOG */}
      {currentView === 'activity' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Project Activity</h3>
          {allTasksCount === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              No task activity recorded yet for {projectTitle}.
            </div>
          ) : (
            <div className="space-y-3 text-xs">
              {localSections.flatMap((sec) =>
                sec.tasks.map((t) => (
                  <div key={t.id} className="flex items-center gap-3 py-2 border-b border-slate-100 last:border-none">
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                    <div className="flex-1">
                      <span className="font-bold text-slate-900">{t.assignee || ownerName}</span>{' '}
                      <span className="text-slate-600">
                        tracked &quot;{t.title}&quot; in <span className="font-semibold">{sec.name}</span>
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400">{t.dueDate || 'Active'}</span>
                  </div>
                )),
              )}
            </div>
          )}
        </div>
      )}

      {/* 8.5. WORKING VIEW: PROJECT-WIDE DISCUSSIONS (FR-COL-012) */}
      {currentView === 'discussions' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Project Discussions</h3>
                <p className="text-xs text-slate-500">
                  Threaded project-wide discussions and internal team notes for {projectTitle}.
                </p>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-[11px] font-semibold">
                {(['ALL', 'TEAM', 'INTERNAL'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setDiscFilter(tab)}
                    className={`px-2.5 py-1 rounded-lg transition ${
                      discFilter === tab
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {tab === 'ALL' ? 'All' : tab === 'TEAM' ? 'Team Discussion' : 'Internal Notes'}
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!discTitle.trim() || !discBody.trim()) return;
                const nextThread: ProjectDiscussionThread = {
                  id: `disc-${Date.now()}`,
                  title: discTitle.trim(),
                  body: discBody.trim(),
                  author: ownerName,
                  visibility: discVisibility,
                  createdAt: new Date().toLocaleString([], {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  }),
                  reactions: {},
                  replies: [],
                };
                const updated = [nextThread, ...discussions];
                setDiscussions(updated);
                try {
                  localStorage.setItem(`kaventra:project-discussions:${projectId}`, JSON.stringify(updated));
                } catch {}
                setDiscTitle('');
                setDiscBody('');
              }}
              className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <input
                  type="text"
                  value={discTitle}
                  onChange={(e) => setDiscTitle(e.target.value)}
                  placeholder="Enter discussion topic"
                  className="flex-1 min-w-[220px] px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#7042F5]"
                />
                <select
                  value={discVisibility}
                  onChange={(e) => setDiscVisibility(e.target.value as 'TEAM' | 'INTERNAL')}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#7042F5]"
                >
                  <option value="TEAM">Team Discussion</option>
                  <option value="INTERNAL">Internal Note (Team Only)</option>
                </select>
              </div>
              <textarea
                rows={2}
                value={discBody}
                onChange={(e) => setDiscBody(e.target.value)}
                placeholder="Enter discussion details or internal note"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#7042F5]"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!discTitle.trim() || !discBody.trim()}
                  className="px-4 py-2 rounded-xl bg-[#7042F5] text-white text-xs font-bold hover:bg-[#5E32E0] disabled:opacity-50 transition"
                >
                  Post Discussion
                </button>
              </div>
            </form>
          </div>

          {discussions.filter((d) => discFilter === 'ALL' || d.visibility === discFilter).length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-xs text-slate-500">
              No discussions posted yet for {projectTitle}. Start a topic above.
            </div>
          ) : (
            <div className="space-y-3">
              {discussions
                .filter((d) => discFilter === 'ALL' || d.visibility === discFilter)
                .map((thread) => (
                  <div
                    key={thread.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-900">{thread.title}</h4>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              thread.visibility === 'INTERNAL'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-[#EDE7FF] text-[#5425DC]'
                            }`}
                          >
                            {thread.visibility === 'INTERNAL' ? 'Internal Note' : 'Team Discussion'}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Posted by <span className="font-semibold text-slate-600">{thread.author}</span> • {thread.createdAt}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">{thread.body}</p>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {['👍', '🚀', '❤️', '👀'].map((emoji) => {
                        const count = thread.reactions[emoji] || 0;
                        return (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => {
                              const updated = discussions.map((d) =>
                                d.id === thread.id
                                  ? {
                                      ...d,
                                      reactions: { ...d.reactions, [emoji]: (d.reactions[emoji] || 0) + 1 },
                                    }
                                  : d,
                              );
                              setDiscussions(updated);
                              try {
                                localStorage.setItem(
                                  `kaventra:project-discussions:${projectId}`,
                                  JSON.stringify(updated),
                                );
                              } catch {}
                            }}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px] transition ${
                              count > 0
                                ? 'border-[#7042F5]/30 bg-[#EDE7FF]/60 text-[#5425DC] font-semibold'
                                : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                            }`}
                          >
                            <span>{emoji}</span>
                            {count > 0 && <span>{count}</span>}
                          </button>
                        );
                      })}
                    </div>

                    {/* Replies */}
                    {thread.replies.length > 0 && (
                      <div className="pl-4 border-l-2 border-slate-100 space-y-2 pt-1">
                        {thread.replies.map((rep) => (
                          <div key={rep.id} className="p-2.5 rounded-xl bg-slate-50 text-xs space-y-1">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-bold text-slate-800">{rep.author}</span>
                              <span className="text-slate-400">{rep.createdAt}</span>
                            </div>
                            <p className="text-slate-700 whitespace-pre-wrap">{rep.body}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const text = (replyDrafts[thread.id] || '').trim();
                        if (!text) return;
                        const updated = discussions.map((d) =>
                          d.id === thread.id
                            ? {
                                ...d,
                                replies: [
                                  ...d.replies,
                                  {
                                    id: `rep-${Date.now()}`,
                                    author: ownerName,
                                    body: text,
                                    createdAt: new Date().toLocaleTimeString([], {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    }),
                                  },
                                ],
                              }
                            : d,
                        );
                        setDiscussions(updated);
                        setReplyDrafts((prev) => ({ ...prev, [thread.id]: '' }));
                        try {
                          localStorage.setItem(
                            `kaventra:project-discussions:${projectId}`,
                            JSON.stringify(updated),
                          );
                        } catch {}
                      }}
                      className="flex items-center gap-2 pt-1"
                    >
                      <input
                        type="text"
                        value={replyDrafts[thread.id] || ''}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({ ...prev, [thread.id]: e.target.value }))
                        }
                        placeholder="Enter reply"
                        className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#7042F5]"
                      />
                      <button
                        type="submit"
                        disabled={!(replyDrafts[thread.id] || '').trim()}
                        className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-50 transition"
                      >
                        Reply
                      </button>
                    </form>
                  </div>
                ))}
            </div>
          )}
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

              {/* Task Type & Labels */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                    Task Type
                  </label>
                  <select
                    value={selectedTask.taskType || 'TASK'}
                    onChange={(e) => {
                      const updated = { ...selectedTask, taskType: e.target.value as TaskItem['taskType'] };
                      setSelectedTask(updated);
                      setLocalSections((prev) =>
                        prev.map((sec) => ({
                          ...sec,
                          tasks: sec.tasks.map((t) => (t.id === updated.id ? updated : t)),
                        }))
                      );
                    }}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                  >
                    <option value="TASK">Task</option>
                    <option value="FEATURE">Feature</option>
                    <option value="BUG">Bug</option>
                    <option value="DESIGN">Design</option>
                    <option value="MILESTONE">Milestone</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                    Labels
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={newLabelInput}
                      onChange={(e) => setNewLabelInput(e.target.value)}
                      placeholder="Add label"
                      className="flex-1 p-2 border border-slate-200 rounded-xl text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newLabelInput.trim()) return;
                        const nextLabels = Array.from(new Set([...(selectedTask.labels || []), newLabelInput.trim()]));
                        const updated = { ...selectedTask, labels: nextLabels };
                        setSelectedTask(updated);
                        setLocalSections((prev) =>
                          prev.map((sec) => ({
                            ...sec,
                            tasks: sec.tasks.map((t) => (t.id === updated.id ? updated : t)),
                          }))
                        );
                        setNewLabelInput('');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                  {(selectedTask.labels || []).length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {(selectedTask.labels || []).map((lbl) => (
                        <span
                          key={lbl}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-semibold"
                        >
                          {lbl}
                          <button
                            type="button"
                            onClick={() => {
                              const updated = {
                                ...selectedTask,
                                labels: (selectedTask.labels || []).filter((x) => x !== lbl),
                              };
                              setSelectedTask(updated);
                              setLocalSections((prev) =>
                                prev.map((sec) => ({
                                  ...sec,
                                  tasks: sec.tasks.map((t) => (t.id === updated.id ? updated : t)),
                                }))
                              );
                            }}
                            className="hover:text-rose-600 cursor-pointer"
                          >
                            ✕
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Custom Fields */}
              <div className="space-y-2.5 p-3.5 bg-slate-50 rounded-xl border border-slate-200/80">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Custom Fields
                </label>
                {(selectedTask.customFields || []).map((cf) => (
                  <div key={cf.id} className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-700 w-28 truncate">{cf.name}</span>
                    {cf.type === 'CHECKBOX' ? (
                      <input
                        type="checkbox"
                        checked={cf.value === 'true'}
                        onChange={(e) => {
                          const updatedFields = (selectedTask.customFields || []).map((item) =>
                            item.id === cf.id ? { ...item, value: String(e.target.checked) } : item
                          );
                          const updated = { ...selectedTask, customFields: updatedFields };
                          setSelectedTask(updated);
                          setLocalSections((prev) =>
                            prev.map((sec) => ({
                              ...sec,
                              tasks: sec.tasks.map((t) => (t.id === updated.id ? updated : t)),
                            }))
                          );
                        }}
                      />
                    ) : (
                      <input
                        type={cf.type === 'NUMBER' ? 'number' : cf.type === 'DATE' ? 'date' : 'text'}
                        value={cf.value}
                        onChange={(e) => {
                          const updatedFields = (selectedTask.customFields || []).map((item) =>
                            item.id === cf.id ? { ...item, value: e.target.value } : item
                          );
                          const updated = { ...selectedTask, customFields: updatedFields };
                          setSelectedTask(updated);
                          setLocalSections((prev) =>
                            prev.map((sec) => ({
                              ...sec,
                              tasks: sec.tasks.map((t) => (t.id === updated.id ? updated : t)),
                            }))
                          );
                        }}
                        placeholder={`Enter ${cf.name}`}
                        className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs"
                      />
                    )}
                  </div>
                ))}
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newFieldName}
                    onChange={(e) => setNewFieldName(e.target.value)}
                    placeholder="New custom field name"
                    className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs"
                  />
                  <select
                    value={newFieldType}
                    onChange={(e) => setNewFieldType(e.target.value as any)}
                    className="bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs"
                  >
                    <option value="TEXT">Text</option>
                    <option value="NUMBER">Number</option>
                    <option value="DATE">Date</option>
                    <option value="CHECKBOX">Checkbox</option>
                    <option value="URL">URL</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      if (!newFieldName.trim()) return;
                      const nextFields = [
                        ...(selectedTask.customFields || []),
                        {
                          id: `cf-${Date.now()}`,
                          name: newFieldName.trim(),
                          type: newFieldType,
                          value: newFieldType === 'CHECKBOX' ? 'false' : '',
                        },
                      ];
                      const updated = { ...selectedTask, customFields: nextFields };
                      setSelectedTask(updated);
                      setLocalSections((prev) =>
                        prev.map((sec) => ({
                          ...sec,
                          tasks: sec.tasks.map((t) => (t.id === updated.id ? updated : t)),
                        }))
                      );
                      setNewFieldName('');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                  >
                    + Field
                  </button>
                </div>
              </div>

              {/* Dependencies & Recurring Schedule */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                    Recurring Schedule
                  </label>
                  <select
                    value={selectedTask.recurrence || 'NONE'}
                    onChange={(e) => {
                      const nextRec = e.target.value as 'NONE' | 'DAILY' | 'WEEKLY' | 'MONTHLY';
                      const updated = { ...selectedTask, recurrence: nextRec };
                      setSelectedTask(updated);
                      setLocalSections((prev) =>
                        prev.map((sec) => ({
                          ...sec,
                          tasks: sec.tasks.map((t) => (t.id === updated.id ? updated : t)),
                        }))
                      );
                    }}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    <option value="NONE">Does not repeat</option>
                    <option value="DAILY">Daily</option>
                    <option value="WEEKLY">Weekly</option>
                    <option value="MONTHLY">Monthly</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                    Blocked By (Dependency)
                  </label>
                  <select
                    value=""
                    onChange={(e) => {
                      const depId = e.target.value;
                      if (!depId) return;
                      const currentDeps = selectedTask.dependsOn || [];
                      if (currentDeps.includes(depId)) return;
                      const updated = { ...selectedTask, dependsOn: [...currentDeps, depId] };
                      setSelectedTask(updated);
                      setLocalSections((prev) =>
                        prev.map((sec) => ({
                          ...sec,
                          tasks: sec.tasks.map((t) => (t.id === updated.id ? updated : t)),
                        }))
                      );
                    }}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    <option value="">Add blocking task...</option>
                    {localSections
                      .flatMap((s) => s.tasks)
                      .filter((t) => t.id !== selectedTask.id && !(selectedTask.dependsOn || []).includes(t.id))
                      .map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.title}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              {(selectedTask.dependsOn || []).length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {(selectedTask.dependsOn || []).map((depId) => {
                    const depTask = localSections.flatMap((s) => s.tasks).find((t) => t.id === depId);
                    return (
                      <span
                        key={depId}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold"
                      >
                        <span>⛓ {depTask?.title || depId}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = {
                              ...selectedTask,
                              dependsOn: (selectedTask.dependsOn || []).filter((id) => id !== depId),
                            };
                            setSelectedTask(updated);
                            setLocalSections((prev) =>
                              prev.map((sec) => ({
                                ...sec,
                                tasks: sec.tasks.map((t) => (t.id === updated.id ? updated : t)),
                              }))
                            );
                          }}
                          className="hover:text-rose-600 cursor-pointer"
                        >
                          ✕
                        </button>
                      </span>
                    );
                  })}
                </div>
              )}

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

      {/* Custom Methodology & Workflow Modal */}
      {showWorkflowModal && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowWorkflowModal(false);
          }}
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const parsedStages = workflowStagesText
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
              if (parsedStages.length === 0) return;
              setSavingWorkflow(true);
              try {
                if (onApplyWorkflow) {
                  await onApplyWorkflow(workflowPreset, parsedStages);
                } else {
                  setLocalSections(
                    parsedStages.map((name, idx) => ({
                      id: `sec-${idx}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
                      name,
                      position: (idx + 1) * 1000,
                      tasks: idx === 0 ? localSections.flatMap((s) => s.tasks) : [],
                    }))
                  );
                }
                setShowWorkflowModal(false);
              } finally {
                setSavingWorkflow(false);
              }
            }}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg p-6 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Project Workflow Methodology</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Configure custom stages independent of Kanban, List, Calendar, or Timeline views.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowWorkflowModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">Methodology Preset</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {Object.entries(WORKFLOW_PRESETS).map(([key, preset]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setWorkflowPreset(key);
                      setWorkflowStagesText(preset.stages.join(', '));
                    }}
                    className={`px-3 py-2 rounded-xl border text-left font-semibold transition cursor-pointer ${
                      workflowPreset === key
                        ? 'border-[#7042F5] bg-indigo-50 text-[#5425DC]'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Custom Status Stages (comma-separated, in order)
              </label>
              <input
                type="text"
                value={workflowStagesText}
                onChange={(e) => {
                  setWorkflowPreset('CUSTOM');
                  setWorkflowStagesText(e.target.value);
                }}
                placeholder="Enter ordered workflow stages"
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-slate-900"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowWorkflowModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingWorkflow}
                className="px-4 py-2 rounded-xl bg-[#7042F5] hover:bg-[#5E33D6] text-white font-semibold cursor-pointer"
              >
                {savingWorkflow ? 'Applying...' : 'Apply Workflow'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
