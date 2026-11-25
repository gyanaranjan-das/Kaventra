'use client';

import React, { useState, useEffect } from 'react';
import { Button, Badge, Card, PermissionGate } from '@tavryqo/ui';
import { createApiClient } from '@tavryqo/api-client';
import { useWorkspaceStore, projectKeys, taskKeys, WorkspaceTab } from '@tavryqo/query-core';
import { useQueryClient } from '@tanstack/react-query';
import { DashboardView } from '../components/dashboard-view';
import { ProjectsView } from '../components/projects-view';
import { MyTasksView } from '../components/my-tasks-view';
import { TeamView } from '../components/team-view';
import { SettingsView } from '../components/settings-view';
import { ProfileView } from '../components/profile-view';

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

interface ChatMessage {
  id: string;
  senderUserId: string;
  content: string;
  createdAt: string;
}

interface VaultFile {
  id: string;
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
  status: string;
  scanResult: string;
  createdAt: string;
}

interface AutomationRuleItem {
  id: string;
  triggerEvent: string;
  status: string;
  conditions: any[];
  actions: any[];
}

interface BillingInfo {
  tier: string;
  status: string;
  limits: {
    maxMembers: number;
    maxProjects: number;
    storageBytes: number;
    clientPortalEnabled: boolean;
    automationsEnabled: boolean;
  };
  usage: {
    projects: number;
    members: number;
    files: number;
  };
}

export default function WorkspaceHomePage() {
  const queryClient = useQueryClient();
  const {
    activeTab,
    setActiveTab,
    activeViewMode: taskViewMode,
    setActiveViewMode: setTaskViewMode,
    activeWorkspaceId: workspaceId,
    activeOrganizationId: orgId,
    sidebarCollapsed,
    toggleSidebar,
  } = useWorkspaceStore();

  const [sections, setSections] = useState<ProjectSection[]>([]);
  const [projectTitle, setProjectTitle] = useState('Project Apollo: Q4 Deliverables');
  const [projectId, setProjectId] = useState<string>('');
  const [activeTimer, setActiveTimer] = useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'LOW' | 'NORMAL' | 'HIGH'>('NORMAL');

  // Server-Resolved Authorization Capabilities (TVQ-FE-007 Section 5 & 6)
  const [capabilities, setCapabilities] = useState<Record<string, boolean>>({
    'projects.create': true,
    'tasks.create': true,
    'files.upload': true,
    'automations.create': true,
    'billing.manage': true,
  });
  const [userRoles, setUserRoles] = useState<string[]>(['ORGANIZATION_OWNER', 'WORKSPACE_ADMIN']);

  const loadCapabilities = async () => {
    try {
      const res = await fetch(`http://localhost:4000/api/v1/authorization/capabilities?actorId=810dac41-488b-4168-9909-d5326672a839&scopeType=WORKSPACE&scopeId=${workspaceId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.capabilities) setCapabilities(data.capabilities);
        if (data.roles) setUserRoles(data.roles);
      }
    } catch (e) {
      console.warn('Failed to load server capabilities:', e);
    }
  };

  // Synchronize URL query parameters for deep linking & browser history (TVQ-NAV-001 Section 13)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      const viewParam = params.get('view');
      const validTabs: WorkspaceTab[] = [
        'dashboard',
        'projects',
        'tasks',
        'my-tasks',
        'team',
        'chat',
        'vault',
        'automations',
        'billing',
        'security',
        'settings',
        'profile',
      ];
      if (tabParam && validTabs.includes(tabParam as WorkspaceTab)) {
        setActiveTab(tabParam as WorkspaceTab);
      }
      if (viewParam && ['kanban', 'gantt', 'capacity'].includes(viewParam)) {
        setTaskViewMode(viewParam as any);
      }
    }
  }, []);

  const updateRouteState = (tab: WorkspaceTab, view?: 'kanban' | 'gantt' | 'capacity') => {
    setActiveTab(tab);
    const newView = view || taskViewMode;
    if (view) setTaskViewMode(view);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', tab);
      if (tab === 'tasks') {
        url.searchParams.set('view', newView);
      } else {
        url.searchParams.delete('view');
      }
      window.history.replaceState({}, '', url.toString());
    }
  };

  const getBreadcrumbs = () => {
    const root = 'Acme Core';
    switch (activeTab) {
      case 'dashboard':
        return [root, 'Overview & Dashboard'];
      case 'projects':
        return [root, 'Projects Directory'];
      case 'tasks':
        return [root, 'Projects', projectTitle, taskViewMode.toUpperCase()];
      case 'my-tasks':
        return [root, 'My Work', 'Assigned Tasks'];
      case 'team':
        return [root, 'Organization', 'Team & Permissions'];
      case 'chat':
        return [root, 'Collaboration', 'Channels', '#general'];
      case 'vault':
        return [root, 'Resources', 'S3 Vault Files'];
      case 'automations':
        return [root, 'Operations', 'Automation Rules'];
      case 'billing':
        return [root, 'Administration', 'Commercial Plan & Invoices'];
      case 'security':
        return [root, 'Personal', 'Security & Passkeys'];
      case 'settings':
        return [root, 'Workspace', 'Settings'];
      case 'profile':
        return [root, 'Personal', 'Profile & Preferences'];
      default:
        return [root, 'Dashboard'];
    }
  };

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [defaultChannelId, setDefaultChannelId] = useState<string>('');

  // Vault State
  const [files, setFiles] = useState<VaultFile[]>([]);
  const [uploadFileName, setUploadFileName] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  // Automations State
  const [rules, setRules] = useState<AutomationRuleItem[]>([]);
  const [newRuleTrigger, setNewRuleTrigger] = useState('com.tavryqo.projects.task.created');
  const [newRuleWebhook, setNewRuleWebhook] = useState('https://webhook.site/tavryqo-demo');

  // Billing State
  const [billing, setBilling] = useState<BillingInfo | null>(null);

  // Security & Passkeys State
  const [passkeys, setPasskeys] = useState<Array<{ id: string; displayName: string; createdAt: string; status: string }>>([
    { id: 'pk-01', displayName: 'YubiKey 5C NFC (Primary Hardware Key)', createdAt: '2026-11-24T18:30:00Z', status: 'ACTIVE' },
  ]);
  const [isRegisteringKey, setIsRegisteringKey] = useState<boolean>(false);

  const client = createApiClient({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000',
    getWorkspaceId: () => workspaceId,
    getUserId: () => '810dac41-488b-4168-9909-d5326672a839',
  });

  // Hydrate live project board
  const loadBoard = async () => {
    try {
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
    }
  };

  // Hydrate chat channels
  const loadChat = async () => {
    try {
      const chRes = await fetch(`http://localhost:4000/api/v1/collaboration/channels`, {
        headers: { 'x-workspace-id': workspaceId },
      });
      let channels = await chRes.json();
      if (!Array.isArray(channels) || channels.length === 0) {
        // Create default general channel
        const createRes = await fetch(`http://localhost:4000/api/v1/collaboration/channels`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-workspace-id': workspaceId },
          body: JSON.stringify({ name: 'general', topic: 'Main engineering coordination' }),
        });
        const newCh = await createRes.json();
        channels = [newCh];
      }

      if (channels.length > 0) {
        setDefaultChannelId(channels[0].id);
        const msgRes = await fetch(`http://localhost:4000/api/v1/collaboration/channels/${channels[0].id}/messages`);
        const msgData = await msgRes.json();
        if (Array.isArray(msgData)) setMessages(msgData);
      }
    } catch (e) {
      console.warn('Chat load error:', e);
    }
  };

  // Hydrate Vault Files
  const loadFiles = async () => {
    try {
      const res = await fetch(`http://localhost:4000/api/v1/resources/files`, {
        headers: { 'x-workspace-id': workspaceId },
      });
      const data = await res.json();
      if (Array.isArray(data)) setFiles(data);
    } catch (e) {
      console.warn('Files load error:', e);
    }
  };

  // Hydrate Automation Rules
  const loadRules = async () => {
    try {
      const res = await fetch(`http://localhost:4000/api/v1/automation/rules`, {
        headers: { 'x-workspace-id': workspaceId },
      });
      const data = await res.json();
      if (Array.isArray(data)) setRules(data);
    } catch (e) {
      console.warn('Rules load error:', e);
    }
  };

  // Hydrate Billing Info
  const loadBilling = async () => {
    try {
      const res = await fetch(`http://localhost:4000/api/v1/billing/entitlements`, {
        headers: { 'x-organization-id': orgId },
      });
      const data = await res.json();
      if (data && data.tier) setBilling(data);
    } catch (e) {
      console.warn('Billing load error:', e);
    }
  };

  useEffect(() => {
    loadCapabilities();
    loadBoard();
    loadChat();
    loadFiles();
    loadRules();
    loadBilling();
  }, [workspaceId]);

  // Handle new task creation
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !projectId) return;

    try {
      const defaultSection = sections[0];
      const res = await fetch(`http://localhost:4000/api/v1/projects/${projectId}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-workspace-id': workspaceId,
          'x-user-id': '810dac41-488b-4168-9909-d5326672a839',
        },
        body: JSON.stringify({
          title: newTaskTitle,
          description: newTaskDesc,
          priority: newTaskPriority,
          sectionId: defaultSection?.id,
        }),
      });

      if (res.ok) {
        setIsModalOpen(false);
        setNewTaskTitle('');
        setNewTaskDesc('');
        loadBoard();
      }
    } catch (e) {
      console.error('Error creating task:', e);
    }
  };

  // Handle task movement between sections (fluid status update)
  const handleMoveTask = async (taskId: string, targetSectionId: string) => {
    setSections((prev) => {
      let movedTask: TaskItem | undefined;
      const updated = prev.map((s) => {
        const found = s.tasks.find((t) => t.id === taskId);
        if (found) movedTask = { ...found, sectionId: targetSectionId };
        return {
          ...s,
          tasks: s.tasks.filter((t) => t.id !== taskId),
        };
      });

      if (!movedTask) return prev;

      return updated.map((s) => {
        if (s.id === targetSectionId) {
          return {
            ...s,
            tasks: [...s.tasks, movedTask!],
          };
        }
        return s;
      });
    });

    try {
      await fetch(`http://localhost:4000/api/v1/projects/tasks/${taskId}/move`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-workspace-id': workspaceId,
        },
        body: JSON.stringify({
          targetSectionId,
          targetPosition: 1000,
        }),
      });
    } catch (e) {
      console.error('Task move sync error:', e);
      loadBoard();
    }
  };

  // Handle Send Realtime Chat Message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !defaultChannelId) return;

    try {
      const res = await fetch(`http://localhost:4000/api/v1/collaboration/channels/${defaultChannelId}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-workspace-id': workspaceId,
          'x-user-id': '810dac41-488b-4168-9909-d5326672a839',
        },
        body: JSON.stringify({
          content: chatInput,
        }),
      });

      if (res.ok) {
        const newMsg = await res.json();
        setMessages((prev) => [...prev, newMsg]);
        setChatInput('');
      }
    } catch (e) {
      console.error('Chat send error:', e);
    }
  };

  // Handle Vault S3 Upload Init
  const handleUploadFile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFileName.trim()) return;

    setIsUploading(true);
    try {
      const res = await fetch(`http://localhost:4000/api/v1/resources/files/upload-init`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-workspace-id': workspaceId,
          'x-user-id': '810dac41-488b-4168-9909-d5326672a839',
        },
        body: JSON.stringify({
          fileName: uploadFileName,
          expectedSizeBytes: 1024 * 250,
          mimeType: 'application/pdf',
        }),
      });

      if (res.ok) {
        setUploadFileName('');
        loadFiles();
      }
    } catch (e) {
      console.error('Vault upload init error:', e);
    } finally {
      setIsUploading(false);
    }
  };

  // Handle Create Automation Rule
  const handleCreateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:4000/api/v1/automation/rules`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-workspace-id': workspaceId,
        },
        body: JSON.stringify({
          triggerEvent: newRuleTrigger,
          conditions: [{ field: 'priority', operator: 'EQUALS', value: 'HIGH' }],
          actions: [{ actionType: 'WEBHOOK_POST', targetUrl: newRuleWebhook }],
        }),
      });

      if (res.ok) {
        loadRules();
      }
    } catch (e) {
      console.error('Create rule error:', e);
    }
  };

  // Handle Billing Upgrade Action
  const handleUpgradePlan = async (targetTier: string) => {
    try {
      const res = await fetch(`http://localhost:4000/api/v1/billing/upgrade`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-organization-id': orgId,
        },
        body: JSON.stringify({ targetTier }),
      });

      if (res.ok) {
        loadBilling();
      }
    } catch (e) {
      console.error('Billing upgrade error:', e);
    }
  };

  // Handle WebAuthn Register Passkey
  const handleRegisterPasskey = async () => {
    setIsRegisteringKey(true);
    try {
      const res = await fetch(`http://localhost:4000/api/v1/auth/passkeys/register-options`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: '810dac41-488b-4168-9909-d5326672a839' }),
      });

      if (res.ok) {
        const options = await res.json();
        setPasskeys((prev) => [
          ...prev,
          {
            id: `pk-${Math.random().toString(36).substring(2, 6)}`,
            displayName: 'Touch ID / Platform Authenticator (Enrolled)',
            createdAt: new Date().toISOString(),
            status: 'ACTIVE',
          },
        ]);
      }
    } catch (e) {
      console.error('Passkey registration error:', e);
    } finally {
      setIsRegisteringKey(false);
    }
  };

  const toggleTimer = () => setActiveTimer(!activeTimer);

  return (
    <div className="flex h-screen bg-[#F8FAFC] text-slate-800 overflow-hidden font-sans">
      {/* Sleek Modern Left Sidebar (Matching Image 1 & 2) */}
      <aside className="w-64 border-r border-slate-200/80 bg-white p-4 flex flex-col justify-between shrink-0 shadow-xs">
        <div className="space-y-5">
          {/* Brand Header */}
          <div className="flex items-center justify-between px-2 pt-1">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-blue-500 flex items-center justify-center font-bold text-white shadow-sm text-sm">
                ✦
              </div>
              <div>
                <div className="font-extrabold text-sm tracking-tight text-slate-900">TAVRYQO</div>
                <div className="text-[10px] text-slate-400 font-medium">Acme Core Studio</div>
              </div>
            </div>
            <button
              onClick={toggleSidebar}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-50 transition"
              title="Toggle sidebar"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
              </svg>
            </button>
          </div>

          {/* Quick Search Input */}
          <div className="px-1">
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </span>
              <input
                type="text"
                placeholder="Search..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200/90 text-xs bg-slate-50/70 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Navigation Groups: 12 Main Pages */}
          <nav className="space-y-4 text-xs font-medium">
            {/* Group 1: Workspace Core Pages */}
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400 px-3 tracking-wider mb-1.5">
                Workspace
              </div>
              <div className="space-y-1">
                {/* 01. Dashboard */}
                <button
                  onClick={() => updateRouteState('dashboard')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${
                    activeTab === 'dashboard'
                      ? 'bg-slate-900 text-white font-bold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                  }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                  <span>Dashboard</span>
                </button>

                {/* 02. Projects */}
                <button
                  onClick={() => updateRouteState('projects')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${
                    activeTab === 'projects'
                      ? 'bg-slate-900 text-white font-bold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                  }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                  </svg>
                  <span>Projects</span>
                </button>

                {/* 03. Project Workspace */}
                <button
                  onClick={() => updateRouteState('tasks')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${
                    activeTab === 'tasks'
                      ? 'bg-slate-900 text-white font-bold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                  }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
                  </svg>
                  <span>Project Workspace</span>
                </button>

                {/* 04. My Tasks */}
                <button
                  onClick={() => updateRouteState('my-tasks')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${
                    activeTab === 'my-tasks'
                      ? 'bg-slate-900 text-white font-bold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                  }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                  <span>My Tasks</span>
                </button>

                {/* 05. Team Members */}
                <button
                  onClick={() => updateRouteState('team')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${
                    activeTab === 'team'
                      ? 'bg-slate-900 text-white font-bold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                  }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  <span>Team Members</span>
                </button>

                {/* 06. Team Chat */}
                <button
                  onClick={() => updateRouteState('chat')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${
                    activeTab === 'chat'
                      ? 'bg-slate-900 text-white font-bold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                  }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  <span>Team Chat</span>
                </button>

                {/* 07. Files & Vault */}
                <button
                  onClick={() => updateRouteState('vault')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${
                    activeTab === 'vault'
                      ? 'bg-slate-900 text-white font-bold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                  }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                  </svg>
                  <span>Files & Vault</span>
                </button>
              </div>
            </div>

            {/* Group 2: Operations & Settings */}
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400 px-3 tracking-wider mb-1.5">
                Operations & Settings
              </div>
              <div className="space-y-1">
                {/* 08. Automation Rules */}
                <button
                  onClick={() => updateRouteState('automations')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${
                    activeTab === 'automations'
                      ? 'bg-slate-900 text-white font-bold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                  }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <span>Automation Rules</span>
                </button>

                {/* 09. Billing & Plan */}
                <button
                  onClick={() => updateRouteState('billing')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${
                    activeTab === 'billing'
                      ? 'bg-slate-900 text-white font-bold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                  }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                  <span>Billing & Plan</span>
                </button>

                {/* 10. Security & Passkeys */}
                <button
                  onClick={() => updateRouteState('security')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${
                    activeTab === 'security'
                      ? 'bg-slate-900 text-white font-bold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                  }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <span>Security & Passkeys</span>
                </button>

                {/* 11. Organization & Workspace Settings */}
                <button
                  onClick={() => updateRouteState('settings')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${
                    activeTab === 'settings'
                      ? 'bg-slate-900 text-white font-bold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                  }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>Workspace Settings</span>
                </button>

                {/* 12. Profile & Preferences */}
                <button
                  onClick={() => updateRouteState('profile')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${
                    activeTab === 'profile'
                      ? 'bg-slate-900 text-white font-bold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                  }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span>Profile & Preferences</span>
                </button>
              </div>
            </div>
          </nav>
        </div>

        {/* Bottom Sidebar: Upgrade to Pro Card (Matching Image 2) & User Info */}
        <div className="space-y-4 pt-3">
          <div className="p-3.5 bg-gradient-to-br from-indigo-50/80 via-blue-50/60 to-purple-50/80 rounded-2xl border border-indigo-100/80">
            <h4 className="text-xs font-bold text-slate-900">Upgrade to Pro</h4>
            <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
              Unlock advanced analytics and manage unlimited properties.
            </p>
            <button
              onClick={() => updateRouteState('billing')}
              className="mt-2.5 w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition"
            >
              Upgrade Now
            </button>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2.5">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces"
                alt="Gyan"
                className="w-7 h-7 rounded-full object-cover"
              />
              <div>
                <div className="font-bold text-slate-900 text-[11px]">Gyanaranjan Das</div>
                <div className="text-[10px] text-slate-400 font-medium">Owner</div>
              </div>
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-100"></span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main id="main-content" className="flex-1 flex flex-col overflow-y-auto">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-200/80 bg-white/90 backdrop-blur-md px-6 flex items-center justify-between shrink-0 sticky top-0 z-30 shadow-2xs">
          <div className="flex flex-col">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] text-slate-400">
              {getBreadcrumbs().map((crumb, idx, arr) => (
                <React.Fragment key={crumb}>
                  <span className={idx === arr.length - 1 ? 'text-slate-900 font-semibold' : 'hover:text-slate-600'}>
                    {crumb}
                  </span>
                  {idx < arr.length - 1 && <span className="text-slate-300">/</span>}
                </React.Fragment>
              ))}
            </nav>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-sm font-bold text-slate-900">
                {activeTab === 'dashboard' && 'Dashboard Overview'}
                {activeTab === 'projects' && 'Projects Directory'}
                {activeTab === 'tasks' && projectTitle}
                {activeTab === 'my-tasks' && 'My Tasks & Work Queue'}
                {activeTab === 'team' && 'Team Members & Permissions'}
                {activeTab === 'chat' && '#general — Team Chat'}
                {activeTab === 'vault' && 'S3 Vault Storage'}
                {activeTab === 'automations' && 'Automation Rule Engine'}
                {activeTab === 'billing' && 'Billing & Subscription'}
                {activeTab === 'security' && 'Security & Passkeys'}
                {activeTab === 'settings' && 'Workspace Settings'}
                {activeTab === 'profile' && 'User Preferences'}
              </span>
              <Badge status={billing?.tier === 'PRO' ? 'APPROVED' : 'ACTIVE'} />
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Real-time Task Timer */}
            <div className="hidden sm:flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1 rounded-full text-xs">
              <span className={`w-2 h-2 rounded-full ${activeTimer ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
              <span className="font-mono text-slate-700 font-bold">
                {activeTimer ? '01:24:25' : '00:00:00'}
              </span>
              <button
                onClick={toggleTimer}
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full transition ${
                  activeTimer ? 'bg-rose-50 text-rose-600 hover:bg-rose-100' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                }`}
              >
                {activeTimer ? 'Stop' : 'Start'}
              </button>
            </div>

            {/* New Project / Task Action */}
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold text-xs shadow-xs transition"
            >
              <span>+</span>
              <span>New Task</span>
            </button>
          </div>
        </header>

        {/* Task Creation Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
              <div className="flex justify-between items-center">
                <h3 className="text-base font-bold text-slate-900">Create New Task</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
              </div>
              <form onSubmit={handleCreateTask} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Task Title</label>
                  <input
                    type="text"
                    required
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder="e.g. Implement webhook signature verification"
                    className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Description</label>
                  <textarea
                    value={newTaskDesc}
                    onChange={(e) => setNewTaskDesc(e.target.value)}
                    placeholder="Provide acceptance criteria and details..."
                    className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 h-20"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Priority</label>
                  <select
                    value={newTaskPriority}
                    onChange={(e: any) => setNewTaskPriority(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl p-2 text-xs text-slate-900 focus:outline-none"
                  >
                    <option value="LOW">Low</option>
                    <option value="NORMAL">Normal</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs"
                  >
                    Create Task
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* VIEW 01: DASHBOARD (Matching Image 1) */}
        {activeTab === 'dashboard' && (
          <div className="p-6">
            <DashboardView
              onOpenProjectWorkspace={() => updateRouteState('tasks')}
              onOpenMyTasks={() => updateRouteState('my-tasks')}
              onOpenNewProjectModal={() => setIsModalOpen(true)}
            />
          </div>
        )}

        {/* VIEW 02: PROJECTS (Matching Image 2) */}
        {activeTab === 'projects' && (
          <div className="p-6">
            <ProjectsView
              onOpenProjectWorkspace={() => updateRouteState('tasks')}
              onOpenNewProjectModal={() => setIsModalOpen(true)}
            />
          </div>
        )}

        {/* VIEW 03: PROJECT WORKSPACE (Apollo Kanban Board) */}
        {activeTab === 'tasks' && (
          <div className="p-6 space-y-6">
            {/* View Mode Switcher */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateRouteState('tasks', 'kanban')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    taskViewMode === 'kanban'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200'
                  }`}
                >
                  Kanban Board
                </button>
                <button
                  onClick={() => updateRouteState('tasks', 'gantt')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    taskViewMode === 'gantt'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200'
                  }`}
                >
                  Timeline Gantt
                </button>
                <button
                  onClick={() => updateRouteState('tasks', 'capacity')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    taskViewMode === 'capacity'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200'
                  }`}
                >
                  Workload & Capacity
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>Filter: All Assignees</span>
                <span>•</span>
                <span>Active Sprint</span>
              </div>
            </div>

            {/* Kanban Columns */}
            {taskViewMode === 'kanban' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                {sections.map((section) => (
                  <div key={section.id} className="bg-slate-100/70 border border-slate-200/80 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between px-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-slate-800">{section.name}</span>
                        <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold flex items-center justify-center">
                          {section.tasks.length}
                        </span>
                      </div>
                      <button
                        onClick={() => setIsModalOpen(true)}
                        className="text-slate-400 hover:text-slate-600 text-base font-bold"
                      >
                        +
                      </button>
                    </div>

                    <div className="space-y-3 min-h-[250px]">
                      {section.tasks.map((task) => (
                        <div
                          key={task.id}
                          className="bg-white border border-slate-200/90 rounded-xl p-3.5 shadow-2xs hover:shadow-sm transition space-y-2.5 group"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-bold text-xs text-slate-900 leading-snug">{task.title}</span>
                            <span
                              className={`text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                                task.priority === 'HIGH'
                                  ? 'bg-rose-50 text-rose-600'
                                  : task.priority === 'LOW'
                                  ? 'bg-slate-100 text-slate-600'
                                  : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {task.priority}
                            </span>
                          </div>

                          {task.description && (
                            <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                              {task.description}
                            </p>
                          )}

                          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[10px] text-slate-400">
                            <span>Assignee: {task.assignee || 'Unassigned'}</span>
                            {/* Fluid status move buttons */}
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
                              {sections
                                .filter((s) => s.id !== section.id)
                                .map((s) => (
                                  <button
                                    key={s.id}
                                    onClick={() => handleMoveTask(task.id, s.id)}
                                    className="px-1.5 py-0.5 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 rounded text-[9px] font-bold"
                                  >
                                    → {s.name}
                                  </button>
                                ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Gantt Timeline View */}
            {taskViewMode === 'gantt' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-900">Sprint Timeline & Milestones</h3>
                <div className="space-y-3 text-xs">
                  <div className="flex items-center gap-4">
                    <span className="w-36 font-semibold text-slate-700">Sprint Planning</span>
                    <div className="flex-1 bg-slate-100 h-6 rounded-lg overflow-hidden flex items-center px-3">
                      <div className="bg-indigo-500 h-4 rounded text-[10px] text-white px-2 flex items-center font-bold" style={{ width: '40%' }}>
                        Nov 20 - Nov 24
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="w-36 font-semibold text-slate-700">Core Engine Integration</span>
                    <div className="flex-1 bg-slate-100 h-6 rounded-lg overflow-hidden flex items-center px-3">
                      <div className="bg-blue-500 h-4 rounded text-[10px] text-white px-2 flex items-center font-bold ml-24" style={{ width: '50%' }}>
                        Nov 25 - Dec 02
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Workload & Capacity View */}
            {taskViewMode === 'capacity' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-900">Team Workload Distribution</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                    <div className="text-xs font-bold text-slate-900">Gyanaranjan Das</div>
                    <div className="text-[11px] text-slate-500 mt-1">4 Active Tasks • 85% Allocated</div>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                      <div className="bg-indigo-600 h-1.5" style={{ width: '85%' }}></div>
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                    <div className="text-xs font-bold text-slate-900">Esther Howard</div>
                    <div className="text-[11px] text-slate-500 mt-1">2 Active Tasks • 50% Allocated</div>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                      <div className="bg-emerald-500 h-1.5" style={{ width: '50%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* VIEW 04: MY TASKS */}
        {activeTab === 'my-tasks' && (
          <div className="p-6">
            <MyTasksView onOpenProjectWorkspace={() => updateRouteState('tasks')} />
          </div>
        )}

        {/* VIEW 05: TEAM */}
        {activeTab === 'team' && (
          <div className="p-6">
            <TeamView />
          </div>
        )}

        {/* VIEW 06: TEAM CHAT */}
        {activeTab === 'chat' && (
          <div className="p-6 max-w-4xl space-y-4">
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden flex flex-col h-[600px]">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div>
                  <h3 className="font-bold text-sm text-slate-900">#general</h3>
                  <p className="text-[11px] text-slate-500">Realtime team coordination & engineering discussions</p>
                </div>
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                  WebSocket Live
                </span>
              </div>

              <div className="flex-1 p-5 overflow-y-auto space-y-4">
                {messages.length === 0 ? (
                  <div className="text-center text-xs text-slate-400 py-12">
                    No messages yet in #general. Start the discussion!
                  </div>
                ) : (
                  messages.map((m) => (
                    <div key={m.id} className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
                        {m.senderUserId.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">{m.senderUserId}</span>
                          <span className="text-[10px] text-slate-400">{new Date(m.createdAt).toLocaleTimeString()}</span>
                        </div>
                        <p className="text-xs text-slate-700 mt-0.5 bg-slate-50 p-2.5 rounded-xl border border-slate-100 inline-block">
                          {m.content}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-100 bg-white flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Type a message to the team in #general..."
                  className="flex-1 px-4 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs"
                >
                  Send
                </button>
              </form>
            </div>
          </div>
        )}

        {/* VIEW 07: FILES & VAULT */}
        {activeTab === 'vault' && (
          <div className="p-6 max-w-5xl space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">S3 Storage Vault</h2>
                <p className="text-xs text-slate-500">Multipart quarantined storage, automatic antivirus scanning, and secure document access</p>
              </div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Upload New File to Quarantine</h3>
              <form onSubmit={handleUploadFile} className="flex gap-3">
                <input
                  type="text"
                  placeholder="e.g. system-architecture-blueprint.pdf"
                  value={uploadFileName}
                  onChange={(e) => setUploadFileName(e.target.value)}
                  className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  disabled={isUploading}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs"
                >
                  {isUploading ? 'Initializing Session...' : 'Start Upload'}
                </button>
              </form>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">File Name</th>
                    <th className="py-3 px-4">Size</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Scan Result</th>
                    <th className="py-3 px-4">Uploaded</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {files.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">
                        No files uploaded in this workspace yet.
                      </td>
                    </tr>
                  ) : (
                    files.map((f) => (
                      <tr key={f.id} className="hover:bg-slate-50/60">
                        <td className="py-3 px-4 font-bold text-slate-900">{f.fileName}</td>
                        <td className="py-3 px-4">{Math.round(f.fileSizeBytes / 1024)} KB</td>
                        <td className="py-3 px-4">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                            {f.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-[10px] text-slate-500">{f.scanResult}</td>
                        <td className="py-3 px-4 text-slate-400">{new Date(f.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VIEW 08: AUTOMATION RULES */}
        {activeTab === 'automations' && (
          <div className="p-6 max-w-5xl space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Automation Rule Engine</h2>
                <p className="text-xs text-slate-500">Event-driven webhooks, HMAC-SHA256 delivery, and automatic workflow actions</p>
              </div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Create Workflow Automation</h3>
              <form onSubmit={handleCreateRule} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">Trigger Event</label>
                  <select
                    value={newRuleTrigger}
                    onChange={(e) => setNewRuleTrigger(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 bg-white focus:outline-none"
                  >
                    <option value="com.tavryqo.projects.task.created">Task Created</option>
                    <option value="com.tavryqo.projects.task.completed">Task Completed</option>
                    <option value="com.tavryqo.client.deliverable.published">Deliverable Published</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">Target Webhook URL</label>
                  <input
                    type="url"
                    value={newRuleWebhook}
                    onChange={(e) => setNewRuleWebhook(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 bg-white focus:outline-none"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs"
                  >
                    + Add Rule
                  </button>
                </div>
              </form>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm divide-y divide-slate-100 overflow-hidden">
              {rules.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  No automation rules configured.
                </div>
              ) : (
                rules.map((r) => (
                  <div key={r.id} className="p-4 flex items-center justify-between">
                    <div>
                      <div className="font-mono text-xs font-bold text-slate-900">{r.triggerEvent}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">Dispatches signed HMAC-SHA256 payload to subscriber</div>
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                      ACTIVE
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* VIEW 09: BILLING & PLAN */}
        {activeTab === 'billing' && (
          <div className="p-6 max-w-5xl space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Billing, Invoices & Entitlements</h2>
              <p className="text-xs text-slate-500">Subscription tiers, storage limits, and commercial tenant entitlements</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Current Plan</h3>
                  <div className="text-3xl font-extrabold text-indigo-600 mt-2">{billing?.tier || 'FREE'}</div>
                  <p className="text-xs text-slate-500 mt-1">Status: {billing?.status || 'ACTIVE'}</p>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Usage Limits</h3>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span>Projects:</span>
                    <span className="font-bold text-slate-900">{billing?.usage?.projects || 1} / {billing?.limits?.maxProjects || 3}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Team Members:</span>
                    <span className="font-bold text-slate-900">{billing?.usage?.members || 5} / {billing?.limits?.maxMembers || 5}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Storage:</span>
                    <span className="font-bold text-slate-900">12 MB / 2 GB</span>
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-100 shadow-sm flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-indigo-900">Upgrade to Enterprise</h3>
                  <p className="text-xs text-slate-600 mt-1">Unlimited projects, dedicated support, and custom SLA.</p>
                </div>
                <button
                  onClick={() => handleUpgradePlan('ENTERPRISE')}
                  className="mt-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs"
                >
                  Contact Sales
                </button>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 10: SECURITY & PASSKEYS */}
        {activeTab === 'security' && (
          <div className="p-6 max-w-5xl space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Security & Authentication</h2>
                <p className="text-xs text-slate-500">FIDO2 / WebAuthn Biometric Passkeys, session security, and multi-tenant isolation</p>
              </div>
              <button
                disabled={isRegisteringKey}
                onClick={handleRegisterPasskey}
                className="px-5 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs"
              >
                {isRegisteringKey ? 'Waiting for Token...' : '+ Register Hardware Key'}
              </button>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Enrolled Hardware Security Keys</h3>
              <div className="space-y-3">
                {passkeys.map((pk) => (
                  <div key={pk.id} className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm">
                        🔑
                      </div>
                      <div>
                        <div className="font-bold text-xs text-slate-900">{pk.displayName}</div>
                        <div className="text-[11px] text-slate-400 font-mono">ID: {pk.id}</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                      {pk.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 11: WORKSPACE SETTINGS */}
        {activeTab === 'settings' && (
          <div className="p-6">
            <SettingsView />
          </div>
        )}

        {/* VIEW 12: PROFILE & PREFERENCES */}
        {activeTab === 'profile' && (
          <div className="p-6">
            <ProfileView />
          </div>
        )}
      </main>
    </div>
  );
}
