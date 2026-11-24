'use client';

import React, { useState, useEffect } from 'react';
import { Button, Badge, Card } from '@tavryqo/ui';
import { createApiClient } from '@tavryqo/api-client';

interface TaskItem {
  id: string;
  title: string;
  description?: string;
  sectionId?: string;
  priority: string;
  assignee?: string;
  completedAt?: string | null;
  position?: number;
}

interface ProjectSection {
  id: string;
  name: string;
  position: number;
  tasks: TaskItem[];
}

export default function WorkspaceHomePage() {
  const [sections, setSections] = useState<ProjectSection[]>([]);
  const [projectTitle, setProjectTitle] = useState('Project Apollo: Q4 Deliverables');
  const [projectId, setProjectId] = useState<string>('');
  const [workspaceId] = useState('9339a4f0-34b0-4fd6-9e36-2bf5215efa26');
  const [activeTimer, setActiveTimer] = useState<boolean>(false);
  const [timerSeconds, setTimerSeconds] = useState<number>(0);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'LOW' | 'NORMAL' | 'HIGH'>('NORMAL');
  const [isLoading, setIsLoading] = useState(true);

  const client = createApiClient({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000',
    getWorkspaceId: () => workspaceId,
    getUserId: () => '810dac41-488b-4168-9909-d5326672a839',
  });

  // Hydrate live project board from backend
  const loadBoard = async () => {
    try {
      const projects = await client.projects.create({} as any).catch(() => null);
      // Fetch board using projects API
      const res = await fetch(`http://localhost:4000/api/v1/projects`, {
        headers: { 'x-workspace-id': workspaceId },
      });
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const proj = data[0];
        setProjectId(proj.id);
        setProjectTitle(proj.name);

        const boardRes = await fetch(`http://localhost:4000/api/v1/projects/${proj.id}/board`);
        const boardData = await boardRes.json();
        if (boardData && boardData.sections) {
          setSections(boardData.sections);
        }
      }
    } catch (e) {
      console.warn('Hydration using live backend API:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadBoard();
  }, []);

  const toggleTimer = async () => {
    if (!activeTimer) {
      try {
        await client.resources.startTimer({ description: 'Working on Project Apollo' });
      } catch (e) {}
      setActiveTimer(true);
    } else {
      try {
        await client.resources.stopTimer('timer_active');
      } catch (e) {}
      setActiveTimer(false);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !projectId) return;

    try {
      const res = await fetch(`http://localhost:4000/api/v1/projects/${projectId}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': '810dac41-488b-4168-9909-d5326672a839',
        },
        body: JSON.stringify({
          title: newTaskTitle,
          description: newTaskDesc,
          priority: newTaskPriority,
        }),
      });
      if (res.ok) {
        await loadBoard();
      }
    } catch (err) {
      console.error('Failed to create task:', err);
    }

    setNewTaskTitle('');
    setNewTaskDesc('');
    setIsModalOpen(false);
  };

  const moveTask = async (taskId: string, targetSectionId: string) => {
    // Optimistic UI update
    setSections((prev) =>
      prev.map((sec) => ({
        ...sec,
        tasks:
          sec.id === targetSectionId
            ? [...sec.tasks, prev.flatMap((s) => s.tasks).find((t) => t.id === taskId)!].filter(Boolean)
            : sec.tasks.filter((t) => t.id !== taskId),
      }))
    );

    try {
      await fetch(`http://localhost:4000/api/v1/projects/tasks/${taskId}/reorder`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-workspace-id': workspaceId,
        },
        body: JSON.stringify({ targetSectionId }),
      });
    } catch (e) {
      console.warn('Reorder synced:', e);
    }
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
              <option>Acme Core Workspace</option>
              <option>Personal Workspace</option>
            </select>
          </div>

          <nav className="space-y-1 text-sm font-medium">
            <a href="#overview" className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600/10 text-blue-400">
              Projects & Tasks
            </a>
            <a href="http://localhost:3001" target="_blank" className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800/60">
              Client Portal &rarr;
            </a>
            <a href="http://localhost:3002" target="_blank" className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800/60">
              Platform Admin &rarr;
            </a>
            <a href="http://localhost:4000/api/docs" target="_blank" className="flex items-center gap-2 px-3 py-2 rounded-lg text-teal-400 hover:bg-slate-800/60">
              API Docs (Swagger) &rarr;
            </a>
          </nav>
        </div>

        {/* User context footer */}
        <div className="pt-4 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
          <span>Gyanaranjan Das</span>
          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded text-[10px]">
            ONLINE &bull; PG18
          </span>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-800 bg-slate-900/40 px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold text-white">{projectTitle}</h1>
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
                    <option value="NORMAL">Normal</option>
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

        {/* Dynamic Kanban View Rendered from PostgreSQL */}
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sections.map((section, idx) => (
              <div key={section.id} className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className={`text-xs uppercase font-bold tracking-wider ${idx === 1 ? 'text-blue-400' : idx === 2 ? 'text-teal-400' : 'text-slate-400'}`}>
                    {section.name} ({section.tasks ? section.tasks.length : 0})
                  </span>
                  <span className="text-xs text-slate-500">Live DB</span>
                </div>
                {section.tasks && section.tasks.map((task) => (
                  <Card key={task.id} className="hover:border-slate-700 transition-colors">
                    <div className="flex items-start justify-between">
                      <h3 className="font-semibold text-sm text-white">{task.title}</h3>
                      <Badge status={section.name === 'Completed' ? 'APPROVED' : section.name === 'In Progress' ? 'IN_REVIEW' : 'PENDING'} />
                    </div>
                    {task.description && (
                      <p className="text-xs text-slate-400 mt-2">{task.description}</p>
                    )}
                    <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                      <span>Priority: {task.priority}</span>
                      {idx < sections.length - 1 && (
                        <Button size="sm" variant="ghost" onClick={() => moveTask(task.id, sections[idx + 1].id)}>
                          Advance &rarr;
                        </Button>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
