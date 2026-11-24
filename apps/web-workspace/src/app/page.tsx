'use client';

import React, { useState } from 'react';
import { Button, Badge, Card } from '@tavryqo/ui';
import { createApiClient } from '@tavryqo/api-client';

interface TaskItem {
  id: string;
  title: string;
  description: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  priority: 'LOW' | 'MED' | 'HIGH';
  assignee: string;
  loggedHours?: number;
}

const INITIAL_TASKS: TaskItem[] = [
  {
    id: 't-1',
    title: 'Setup S3 Multipart Vault',
    description: 'Configure KMS envelope encryption and private presigned URLs for deliverable uploads.',
    status: 'PENDING',
    priority: 'HIGH',
    assignee: 'Gyanaranjan Das',
  },
  {
    id: 't-2',
    title: 'Audit Trail Retention Job',
    description: 'Implement pg_cron trigger for 365-day cold archive table partitioning.',
    status: 'PENDING',
    priority: 'MED',
    assignee: 'DevOps',
  },
  {
    id: 't-3',
    title: 'Client Portal Grant Flow',
    description: 'Wire TVQ-FE-004 approval chain with single-decision resolution and client review tokens.',
    status: 'IN_PROGRESS',
    priority: 'HIGH',
    assignee: 'Gyanaranjan Das',
    loggedHours: 8,
  },
  {
    id: 't-4',
    title: '187-Table Schema Baseline',
    description: '13 PostgreSQL domain schemas with UUIDv7 and transaction-local RLS applied.',
    status: 'COMPLETED',
    priority: 'HIGH',
    assignee: 'Engineering',
  },
  {
    id: 't-5',
    title: 'Argon2id Session Token Auth',
    description: 'Cryptographically secure token split with SHA-256 verifier persisted.',
    status: 'COMPLETED',
    priority: 'HIGH',
    assignee: 'Security',
  },
];

export default function WorkspaceHomePage() {
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [activeTimer, setActiveTimer] = useState<boolean>(false);
  const [timerSeconds, setTimerSeconds] = useState<number>(5059); // 01:24:19
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'LOW' | 'MED' | 'HIGH'>('MED');

  const client = createApiClient({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000',
    getWorkspaceId: () => 'ws_018f2d5a_acme_prod',
    getUserId: () => 'usr_018f2d5a_gyanaranjan',
  });

  const toggleTimer = async () => {
    if (!activeTimer) {
      try {
        await client.resources.startTimer({ taskId: 't-3', description: 'Working on TVQ-FE-004' });
      } catch (e) {
        // Fallback for offline demo
      }
      setActiveTimer(true);
    } else {
      try {
        await client.resources.stopTimer('timer_curr');
      } catch (e) {
        // Fallback for offline demo
      }
      setActiveTimer(false);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const newTask: TaskItem = {
      id: 't-' + Date.now(),
      title: newTaskTitle,
      description: newTaskDesc || 'Task initiated from workspace board.',
      status: 'PENDING',
      priority: newTaskPriority,
      assignee: 'Gyanaranjan Das',
    };

    setTasks([newTask, ...tasks]);
    setNewTaskTitle('');
    setNewTaskDesc('');
    setIsModalOpen(false);
  };

  const moveTask = (taskId: string, nextStatus: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED') => {
    setTasks(tasks.map((t) => (t.id === taskId ? { ...t, status: nextStatus } : t)));
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      {/* Sidebar Shell */}
      <aside className="w-64 border-r border-slate-800 bg-slate-900/60 p-4 flex flex-col justify-between">
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white shadow-md">
              T
            </div>
            <div>
              <div className="font-bold text-sm tracking-wide text-white">TAVRYQO</div>
              <div className="text-xs text-slate-400">Ediyrex Engineering</div>
            </div>
          </div>

          <div className="px-2">
            <div className="text-xs uppercase font-bold text-slate-400 tracking-wider mb-2">Workspace</div>
            <select className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none">
              <option>Acme Delivery Operations</option>
              <option>Personal Workspace</option>
            </select>
          </div>

          <nav className="space-y-1 text-sm font-medium">
            <a href="#overview" className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600/10 text-blue-400">
              Projects & Tasks
            </a>
            <a href="#board" className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800/60">
              Kanban Board
            </a>
            <a href="#resources" className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800/60">
              Resources & Timers
            </a>
            <a href="#clients" className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800/60">
              Clients & Portal
            </a>
            <a href="#settings" className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800/60">
              Settings & Billing
            </a>
          </nav>
        </div>

        {/* User context footer */}
        <div className="pt-4 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
          <span>Gyanaranjan Das</span>
          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded text-[10px]">
            ONLINE
          </span>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-800 bg-slate-900/40 px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold text-white">Project Apollo: Q4 Deliverables</h1>
            <Badge status="ACTIVE" />
          </div>

          <div className="flex items-center gap-4">
            {/* Real-time Task Timer */}
            <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-xs">
              <span className={`w-2 h-2 rounded-full ${activeTimer ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`} />
              <span className="font-mono text-slate-300">
                {activeTimer ? '01:24:25' : '00:00:00'}
              </span>
              <Button size="sm" variant={activeTimer ? 'danger' : 'primary'} onClick={toggleTimer}>
                {activeTimer ? 'Stop Timer' : 'Start Timer'}
              </Button>
            </div>

            <Button size="sm" variant="primary" onClick={() => setIsModalOpen(true)}>
              + New Task
            </Button>
          </div>
        </header>

        {/* Task Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-md w-full p-6 space-y-4 shadow-2xl">
              <div className="flex justify-between items-center">
                <h3 className="text-base font-bold text-white">Create New Task</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
              </div>
              <form onSubmit={handleCreateTask} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Task Title</label>
                  <input
                    type="text"
                    required
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder="e.g. Implement webhook signature verification"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Description</label>
                  <textarea
                    value={newTaskDesc}
                    onChange={(e) => setNewTaskDesc(e.target.value)}
                    placeholder="Provide acceptance criteria and details..."
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-blue-500 h-20"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Priority</label>
                  <select
                    value={newTaskPriority}
                    onChange={(e: any) => setNewTaskPriority(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none"
                  >
                    <option value="LOW">Low</option>
                    <option value="MED">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="ghost" size="sm" onClick={() => setIsModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" size="sm">
                    Create Task
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Dashboard / Kanban View */}
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Column 1: Backlog / To Do */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">
                  To Do ({tasks.filter((t) => t.status === 'PENDING').length})
                </span>
                <span className="text-xs text-slate-500">Backlog</span>
              </div>
              {tasks.filter((t) => t.status === 'PENDING').map((task) => (
                <Card key={task.id} className="hover:border-slate-700 transition-colors">
                  <div className="flex items-start justify-between">
                    <h3 className="font-semibold text-sm text-white">{task.title}</h3>
                    <Badge status="PENDING" />
                  </div>
                  <p className="text-xs text-slate-400 mt-2">{task.description}</p>
                  <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                    <span>Priority: {task.priority}</span>
                    <Button size="sm" variant="ghost" onClick={() => moveTask(task.id, 'IN_PROGRESS')}>
                      Start &rarr;
                    </Button>
                  </div>
                </Card>
              ))}
            </div>

            {/* Column 2: In Progress */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-bold text-blue-400 tracking-wider">
                  In Progress ({tasks.filter((t) => t.status === 'IN_PROGRESS').length})
                </span>
                <span className="text-xs text-slate-500">Active</span>
              </div>
              {tasks.filter((t) => t.status === 'IN_PROGRESS').map((task) => (
                <Card key={task.id} className="border-blue-500/30 hover:border-blue-500/50 transition-colors">
                  <div className="flex items-start justify-between">
                    <h3 className="font-semibold text-sm text-white">{task.title}</h3>
                    <Badge status="IN_REVIEW" />
                  </div>
                  <p className="text-xs text-slate-400 mt-2">{task.description}</p>
                  <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                    <span>Assignee: {task.assignee}</span>
                    <Button size="sm" variant="ghost" onClick={() => moveTask(task.id, 'COMPLETED')}>
                      Complete &check;
                    </Button>
                  </div>
                </Card>
              ))}
            </div>

            {/* Column 3: Done / Approved */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-bold text-teal-400 tracking-wider">
                  Completed ({tasks.filter((t) => t.status === 'COMPLETED').length})
                </span>
                <span className="text-xs text-slate-500">Done</span>
              </div>
              {tasks.filter((t) => t.status === 'COMPLETED').map((task) => (
                <Card key={task.id} className="hover:border-slate-700 transition-colors opacity-90">
                  <div className="flex items-start justify-between">
                    <h3 className="font-semibold text-sm text-white">{task.title}</h3>
                    <Badge status="APPROVED" />
                  </div>
                  <p className="text-xs text-slate-400 mt-2">{task.description}</p>
                  <div className="mt-4 flex items-center justify-between text-xs text-teal-400 font-semibold">
                    <span>Verified</span>
                    <Button size="sm" variant="ghost" onClick={() => moveTask(task.id, 'IN_PROGRESS')}>
                      Reopen
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
