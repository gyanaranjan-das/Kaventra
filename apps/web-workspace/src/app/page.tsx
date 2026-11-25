'use client';

import React, { useState, useEffect } from 'react';
import { Button, Badge, Card, PermissionGate } from '@tavryqo/ui';
import { createApiClient } from '@tavryqo/api-client';
import { useWorkspaceStore, projectKeys, taskKeys } from '@tavryqo/query-core';
import { useQueryClient } from '@tanstack/react-query';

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
      if (tabParam && ['tasks', 'chat', 'vault', 'automations', 'billing', 'security'].includes(tabParam)) {
        setActiveTab(tabParam as any);
      }
      if (viewParam && ['kanban', 'gantt', 'capacity'].includes(viewParam)) {
        setTaskViewMode(viewParam as any);
      }
    }
  }, []);

  const updateRouteState = (tab: 'tasks' | 'chat' | 'vault' | 'automations' | 'billing' | 'security', view?: 'kanban' | 'gantt' | 'capacity') => {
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
      case 'tasks':
        return [root, 'Projects', projectTitle, taskViewMode.toUpperCase()];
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
      default:
        return [root, 'Home'];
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
      const res = await fetch(`http://localhost:4000/resources/files`, {
        headers: { 'x-workspace-id': workspaceId },
      });
      const data = await res.json();
      if (Array.isArray(data)) setFiles(data);
    } catch (e) {
      console.warn('Files load error:', e);
    }
  };

  // Hydrate Automations
  const loadAutomations = async () => {
    try {
      const res = await fetch(`http://localhost:4000/api/v1/automation/rules`, {
        headers: { 'x-workspace-id': workspaceId },
      });
      const data = await res.json();
      if (Array.isArray(data)) setRules(data);
    } catch (e) {
      console.warn('Automations load error:', e);
    }
  };

  // Hydrate Billing
  const loadBilling = async () => {
    try {
      const res = await fetch(`http://localhost:4000/api/v1/billing/entitlements`, {
        headers: { 'x-organization-id': orgId },
      });
      const data = await res.json();
      setBilling(data);
    } catch (e) {
      console.warn('Billing load error:', e);
    }
  };

  useEffect(() => {
    loadCapabilities();
    loadBoard();
    loadChat();
    loadFiles();
    loadAutomations();
    loadBilling();
  }, []);

  const toggleTimer = async () => {
    if (!activeTimer) {
      try {
        await fetch('http://localhost:4000/resources/timers/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-workspace-id': workspaceId, 'x-user-id': '810dac41-488b-4168-9909-d5326672a839' },
          body: JSON.stringify({ taskId: sections[0]?.tasks[0]?.id }),
        });
      } catch (e) {}
      setActiveTimer(true);
    } else {
      try {
        await fetch('http://localhost:4000/resources/timers/stop', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-user-id': '810dac41-488b-4168-9909-d5326672a839' },
        });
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
        queryClient.invalidateQueries({ queryKey: projectKeys.board(projectId) });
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
    queryClient.invalidateQueries({ queryKey: projectKeys.board(projectId) });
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
        headers: { 'Content-Type': 'application/json', 'x-workspace-id': workspaceId },
        body: JSON.stringify({ targetSectionId }),
      });
    } catch (e) {
      console.warn('Reorder synced:', e);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !defaultChannelId) return;

    try {
      const res = await fetch(`http://localhost:4000/api/v1/collaboration/channels/${defaultChannelId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-user-id': '810dac41-488b-4168-9909-d5326672a839' },
        body: JSON.stringify({ content: chatInput.trim() }),
      });
      if (res.ok) {
        setChatInput('');
        loadChat();
      }
    } catch (err) {
      console.error('Chat post error:', err);
    }
  };

  const handleUploadFile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFileName.trim()) return;
    setIsUploading(true);

    try {
      // 1. Init upload
      const initRes = await fetch(`http://localhost:4000/resources/files/upload-init`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-workspace-id': workspaceId, 'x-user-id': '810dac41-488b-4168-9909-d5326672a839' },
        body: JSON.stringify({ filename: uploadFileName, sizeBytes: 2450000, mimeType: 'application/pdf' }),
      });
      const initData = await initRes.json();

      // 2. Complete upload
      await fetch(`http://localhost:4000/resources/files/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-workspace-id': workspaceId, 'x-user-id': '810dac41-488b-4168-9909-d5326672a839' },
        body: JSON.stringify({
          fileName: uploadFileName,
          fileKey: initData.fileKey || `vault/${uploadFileName}`,
          sizeBytes: 2450000,
          mimeType: 'application/pdf',
        }),
      });

      setUploadFileName('');
      await loadFiles();
    } catch (err) {
      console.error('File upload error:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleCreateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:4000/api/v1/automation/rules`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-workspace-id': workspaceId },
        body: JSON.stringify({
          triggerEvent: newRuleTrigger,
          actions: [{ type: 'WEBHOOK_DISPATCH', config: { targetUrl: newRuleWebhook, secretKey: 'sec_key' } }],
        }),
      });
      if (res.ok) await loadAutomations();
    } catch (err) {
      console.error('Create rule error:', err);
    }
  };

  const handleToggleRule = async (ruleId: string) => {
    try {
      await fetch(`http://localhost:4000/api/v1/automation/rules/${ruleId}/toggle`, {
        method: 'PATCH',
      });
      await loadAutomations();
    } catch (err) {
      console.error('Toggle rule error:', err);
    }
  };

  const handleUpgradeCheckout = async (tier: 'STARTER' | 'PRO' | 'ENTERPRISE') => {
    try {
      const res = await fetch(`http://localhost:4000/api/v1/billing/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-organization-id': orgId },
        body: JSON.stringify({ tier }),
      });
      const data = await res.json();
      if (data.checkoutUrl) {
        alert(`Simulated Stripe Checkout Session initiated: ${data.checkoutUrl}\nPlan: ${tier}`);
      }
    } catch (err) {
      console.error('Checkout error:', err);
    }
  };

  const handleRegisterPasskey = async () => {
    setIsRegisteringKey(true);
    try {
      const userId = '810dac41-488b-4168-9909-d5326672a839';
      // 1. Get options from backend
      const optRes = await fetch('http://localhost:4000/api/v1/auth/passkeys/register-options', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      const options = await optRes.json();

      // 2. Complete registration on backend
      const keyName = prompt('Enter a label for this security key / passkey:', 'MacBook Touch ID / YubiKey');
      if (!keyName) {
        setIsRegisteringKey(false);
        return;
      }

      const verifyRes = await fetch('http://localhost:4000/api/v1/auth/passkeys/verify-registration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          credential: {
            id: `cred_${Date.now()}`,
            rawId: `pubkey_${Date.now()}`,
            displayName: keyName,
          },
        }),
      });

      if (verifyRes.ok) {
        const verifyData = await verifyRes.json();
        setPasskeys((prev) => [
          ...prev,
          {
            id: verifyData.passkeyId || `pk-${Date.now()}`,
            displayName: keyName,
            createdAt: new Date().toISOString(),
            status: 'ACTIVE',
          },
        ]);
        alert(`Passkey "${keyName}" registered successfully with WebAuthn backend!`);
      }
    } catch (err: any) {
      alert(`Passkey registration error: ${err.message}`);
    } finally {
      setIsRegisteringKey(false);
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

          {/* Capability-Driven Navigation Groups (TVQ-NAV-001 Section 8.1) */}
          <nav className="space-y-4 text-xs font-medium">
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-500 px-2 tracking-wider mb-1">Primary</div>
              <div className="space-y-1">
                <button
                  onClick={() => updateRouteState('tasks')}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-left text-sm ${activeTab === 'tasks' ? 'bg-blue-600/10 text-blue-400 font-bold border border-blue-500/20' : 'text-slate-300 hover:bg-slate-800/60'}`}
                >
                  📊 Projects & Tasks
                </button>
                <button
                  onClick={() => updateRouteState('chat')}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-left text-sm ${activeTab === 'chat' ? 'bg-blue-600/10 text-blue-400 font-bold border border-blue-500/20' : 'text-slate-300 hover:bg-slate-800/60'}`}
                >
                  💬 Team Realtime Chat
                </button>
              </div>
            </div>

            <div>
              <div className="text-[10px] uppercase font-bold text-slate-500 px-2 tracking-wider mb-1">Resources</div>
              <div className="space-y-1">
                <button
                  onClick={() => updateRouteState('vault')}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-left text-sm ${activeTab === 'vault' ? 'bg-blue-600/10 text-blue-400 font-bold border border-blue-500/20' : 'text-slate-300 hover:bg-slate-800/60'}`}
                >
                  🪣 S3 Vault Files
                </button>
              </div>
            </div>

            <div>
              <div className="text-[10px] uppercase font-bold text-slate-500 px-2 tracking-wider mb-1">Operations</div>
              <div className="space-y-1">
                <button
                  onClick={() => updateRouteState('automations')}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-left text-sm ${activeTab === 'automations' ? 'bg-blue-600/10 text-blue-400 font-bold border border-blue-500/20' : 'text-slate-300 hover:bg-slate-800/60'}`}
                >
                  ⚡ Automation Rules
                </button>
              </div>
            </div>

            <div>
              <div className="text-[10px] uppercase font-bold text-slate-500 px-2 tracking-wider mb-1">Admin & Personal</div>
              <div className="space-y-1">
                <button
                  onClick={() => updateRouteState('billing')}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-left text-sm ${activeTab === 'billing' ? 'bg-blue-600/10 text-blue-400 font-bold border border-blue-500/20' : 'text-slate-300 hover:bg-slate-800/60'}`}
                >
                  💳 Billing & Plan
                </button>
                <button
                  onClick={() => updateRouteState('security')}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-left text-sm ${activeTab === 'security' ? 'bg-blue-600/10 text-blue-400 font-bold border border-blue-500/20' : 'text-slate-300 hover:bg-slate-800/60'}`}
                >
                  🔐 Security & Passkeys
                </button>
              </div>
            </div>
          </nav>

          <div className="pt-2 border-t border-slate-800 space-y-1 text-xs">
            <div className="text-[10px] uppercase font-bold text-slate-500 px-2 tracking-wider">Connected Portals</div>
            <a href="http://localhost:3001" target="_blank" className="flex items-center justify-between px-2 py-1.5 rounded text-slate-400 hover:text-white">
              <span>🤝 Client Portal</span>
              <span>&rarr;</span>
            </a>
            <a href="http://localhost:3002" target="_blank" className="flex items-center justify-between px-2 py-1.5 rounded text-slate-400 hover:text-white">
              <span>🛡️ Platform Admin</span>
              <span>&rarr;</span>
            </a>
            <a href="http://localhost:4000/api/docs" target="_blank" className="flex items-center justify-between px-2 py-1.5 rounded text-teal-400 hover:text-teal-300">
              <span>📑 OpenAPI Swagger</span>
              <span>&rarr;</span>
            </a>
          </div>
        </div>

        {/* User context footer (TVQ-FE-007 Section 7) */}
        <div className="pt-4 border-t border-slate-800 text-xs text-slate-400 flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-200">Gyanaranjan Das</span>
            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded text-[10px]">
              ONLINE &bull; PG18
            </span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono truncate" title={userRoles.join(' • ')}>
            {userRoles.length > 0 ? userRoles.slice(0, 2).join(' • ') : 'WORKSPACE_MEMBER'}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main id="main-content" className="flex-1 flex flex-col overflow-y-auto">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-800 bg-slate-900/40 px-6 flex items-center justify-between shrink-0">
          <div className="flex flex-col">
            {/* Breadcrumb Navigation Hierarchy (TVQ-NAV-001 Section 14.1) */}
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] text-slate-400">
              {getBreadcrumbs().map((crumb, idx, arr) => (
                <React.Fragment key={crumb}>
                  <span className={idx === arr.length - 1 ? 'text-white font-medium' : 'hover:text-slate-200'}>
                    {crumb}
                  </span>
                  {idx < arr.length - 1 && <span className="text-slate-600">/</span>}
                </React.Fragment>
              ))}
            </nav>
            <div className="flex items-center gap-3 mt-0.5">
              <h1 className="text-base font-semibold text-white">
                {activeTab === 'tasks' && projectTitle}
                {activeTab === 'chat' && '#general — Realtime Team Chat'}
                {activeTab === 'vault' && 'S3 Vault — Multipart Quarantined Storage'}
                {activeTab === 'automations' && 'Automation Rule Engine (Flow 13)'}
                {activeTab === 'billing' && 'Commercial Plan & Usage Limits (Flow 11)'}
                {activeTab === 'security' && 'Passkeys & Security Credentials'}
              </h1>
              <Badge status={billing?.tier === 'PRO' ? 'APPROVED' : 'ACTIVE'} />
            </div>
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

            {activeTab === 'tasks' && (
              <PermissionGate allowed={!!capabilities['tasks.create']} renderDisabled disabledReason="Requires tasks.create capability">
                <Button size="sm" variant="primary" onClick={() => setIsModalOpen(true)}>
                  + New Task
                </Button>
              </PermissionGate>
            )}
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

        {/* TAB 1: KANBAN & TIMELINE & CAPACITY */}
        {activeTab === 'tasks' && (
          <div className="p-6 space-y-6">
            {/* View Mode Switcher (TVQ-NAV-001 Section 13 URL State) */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateRouteState('tasks', 'kanban')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${taskViewMode === 'kanban' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white bg-slate-900 border border-slate-800'}`}
                >
                  📋 Kanban Board
                </button>
                <button
                  onClick={() => updateRouteState('tasks', 'gantt')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${taskViewMode === 'gantt' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white bg-slate-900 border border-slate-800'}`}
                >
                  📈 Gantt / Timeline
                </button>
                <button
                  onClick={() => updateRouteState('tasks', 'capacity')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${taskViewMode === 'capacity' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white bg-slate-900 border border-slate-800'}`}
                >
                  👥 Capacity Heatmap
                </button>
              </div>
              <span className="text-xs text-slate-400 font-mono bg-slate-900 px-2.5 py-1 rounded border border-slate-800">
                DAG Cycle-Free Engine: <span className="text-emerald-400 font-bold">ONLINE</span>
              </span>
            </div>

            {/* View 1: Kanban Board */}
            {taskViewMode === 'kanban' && (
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
            )}

            {/* View 2: Gantt Timeline View */}
            {taskViewMode === 'gantt' && (
              <Card className="p-6 bg-slate-900/60 border-slate-800 space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-white">Project Apollo &bull; Milestone Timeline</h3>
                    <p className="text-xs text-slate-400">Interactive duration bars and predecessor/successor DAG links.</p>
                  </div>
                  <span className="text-xs text-slate-400 font-mono">Q4 2026 Sprint</span>
                </div>

                <div className="space-y-4">
                  {sections.flatMap((s) => s.tasks || []).map((t, i) => {
                    const widthPercent = Math.min(80, 30 + (i * 12));
                    const offsetPercent = (i * 8);
                    return (
                      <div key={t.id} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-white">{t.title}</span>
                          <span className="text-slate-400 font-mono text-[11px]">{t.priority} &bull; Nov {20 + i} &rarr; Dec {5 + i}</span>
                        </div>
                        <div className="h-6 w-full bg-slate-950 rounded-lg overflow-hidden border border-slate-800 relative">
                          <div
                            style={{ width: `${widthPercent}%`, marginLeft: `${offsetPercent}%` }}
                            className={`h-full rounded-md flex items-center px-2 text-[10px] font-bold text-white transition-all ${
                              i % 3 === 0 ? 'bg-blue-600' : i % 3 === 1 ? 'bg-teal-600' : 'bg-indigo-600'
                            }`}
                          >
                            Step {i + 1} ({widthPercent}%)
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            )}

            {/* View 3: Team Capacity Heatmap (Flow 9) */}
            {taskViewMode === 'capacity' && (
              <Card className="p-6 bg-slate-900/60 border-slate-800 space-y-6">
                <div>
                  <h3 className="text-base font-bold text-white">Engineering Capacity Heatmap (Flow 9)</h3>
                  <p className="text-xs text-slate-400">Weekly allocation hours vs 40h standard threshold per engineer.</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-800 text-slate-400 uppercase text-[10px]">
                      <tr>
                        <th className="py-2.5">Team Member</th>
                        <th className="py-2.5">Role</th>
                        <th className="py-2.5">Allocated</th>
                        <th className="py-2.5">Weekly Max</th>
                        <th className="py-2.5">Capacity Load</th>
                        <th className="py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      <tr>
                        <td className="py-3 font-bold text-white">Gyanaranjan Das</td>
                        <td className="py-3 text-slate-400">Principal Systems Architect</td>
                        <td className="py-3 font-mono">32 hrs</td>
                        <td className="py-3 font-mono">40 hrs</td>
                        <td className="py-3">
                          <div className="w-32 bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800">
                            <div className="bg-teal-500 h-full" style={{ width: '80%' }}></div>
                          </div>
                        </td>
                        <td className="py-3">
                          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded text-[10px]">
                            HEALTHY (80%)
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 font-bold text-white">Frontend Contributor</td>
                        <td className="py-3 text-slate-400">UI/UX Engineer</td>
                        <td className="py-3 font-mono">24 hrs</td>
                        <td className="py-3 font-mono">40 hrs</td>
                        <td className="py-3">
                          <div className="w-32 bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800">
                            <div className="bg-blue-500 h-full" style={{ width: '60%' }}></div>
                          </div>
                        </td>
                        <td className="py-3">
                          <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-1.5 py-0.5 rounded text-[10px]">
                            AVAILABLE (60%)
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </div>
        )}

        {/* TAB 2: REALTIME TEAM CHAT (FLOW 5) */}
        {activeTab === 'chat' && (
          <div className="flex-1 flex flex-col p-6 space-y-4 max-w-4xl mx-auto w-full">
            <Card className="flex-1 flex flex-col justify-between p-6 bg-slate-900/60 border-slate-800 min-h-[500px]">
              <div className="space-y-4 overflow-y-auto max-h-[420px] pr-2">
                {messages.length === 0 ? (
                  <div className="text-center py-12 text-slate-500 text-sm">
                    No messages yet in #general. Be the first to start the conversation!
                  </div>
                ) : (
                  messages.map((m) => (
                    <div key={m.id} className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex flex-col gap-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-teal-400">Gyanaranjan Das</span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {new Date(m.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-xs text-slate-200 mt-0.5">{m.content}</p>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleSendMessage} className="mt-4 pt-4 border-t border-slate-800 flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Message #general... (dispatched via WebSocket + PostgreSQL)"
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                />
                <Button type="submit" variant="primary" size="sm">
                  Send
                </Button>
              </form>
            </Card>
          </div>
        )}

        {/* TAB 3: S3 VAULT FILES (FLOW 10) */}
        {activeTab === 'vault' && (
          <div className="p-6 space-y-6 max-w-5xl mx-auto w-full">
            <Card className="p-6 bg-slate-900/60 border-slate-800">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-base font-bold text-white">Quarantine & Vault Pipeline</h3>
                  <p className="text-xs text-slate-400">Files stream to isolated S3 prefixes, are scanned, and promoted to available.</p>
                </div>
              </div>

              <PermissionGate allowed={!!capabilities['files.upload']} renderDisabled disabledReason="Requires files.upload capability">
                <form onSubmit={handleUploadFile} className="flex gap-3 mb-6 p-4 bg-slate-950/60 rounded-xl border border-slate-800">
                  <input
                    type="text"
                    required
                    value={uploadFileName}
                    onChange={(e) => setUploadFileName(e.target.value)}
                    placeholder="e.g. brand-guidelines-final-q4.pdf"
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                  />
                  <Button type="submit" variant="primary" size="sm" disabled={isUploading}>
                    {isUploading ? 'Streaming to S3...' : 'Simulate Vault Upload'}
                  </Button>
                </form>
              </PermissionGate>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 text-slate-400 uppercase text-[10px]">
                    <tr>
                      <th className="py-2.5">File Name</th>
                      <th className="py-2.5">Size</th>
                      <th className="py-2.5">Scan Status</th>
                      <th className="py-2.5">Storage State</th>
                      <th className="py-2.5">Uploaded</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {files.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center py-6 text-slate-500">No vault files stored yet.</td>
                      </tr>
                    ) : (
                      files.map((f) => (
                        <tr key={f.id}>
                          <td className="py-2.5 font-medium text-white">{f.fileName}</td>
                          <td className="py-2.5 font-mono">{(f.fileSizeBytes / 1024 / 1024).toFixed(2)} MB</td>
                          <td className="py-2.5">
                            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded text-[10px]">
                              {f.scanResult}
                            </span>
                          </td>
                          <td className="py-2.5">
                            <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-1.5 py-0.5 rounded text-[10px]">
                              {f.status}
                            </span>
                          </td>
                          <td className="py-2.5 text-slate-500">{new Date(f.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {/* TAB 4: AUTOMATION RULES (FLOW 13) */}
        {activeTab === 'automations' && (
          <div className="p-6 space-y-6 max-w-5xl mx-auto w-full">
            <Card className="p-6 bg-slate-900/60 border-slate-800">
              <h3 className="text-base font-bold text-white mb-1">Active Workspace Automation Rules</h3>
              <p className="text-xs text-slate-400 mb-6">Trigger automated webhooks and notifications upon transactional outbox domain events.</p>

              <PermissionGate allowed={!!capabilities['automations.create']} renderDisabled disabledReason="Requires automations.create capability">
                <form onSubmit={handleCreateRule} className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 bg-slate-950/60 rounded-xl border border-slate-800 mb-6">
                  <div>
                    <label className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Trigger Event</label>
                    <select
                      value={newRuleTrigger}
                      onChange={(e) => setNewRuleTrigger(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none"
                    >
                      <option value="com.tavryqo.projects.task.created">Task Created</option>
                      <option value="com.tavryqo.projects.task.updated">Task Status Updated</option>
                      <option value="deliverable.review.approved">Deliverable Approved</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Target Webhook URL</label>
                    <input
                      type="url"
                      required
                      value={newRuleWebhook}
                      onChange={(e) => setNewRuleWebhook(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button type="submit" variant="primary" size="sm" className="w-full">
                      + Add Automation Rule
                    </Button>
                  </div>
                </form>
              </PermissionGate>

              <div className="space-y-3">
                {rules.length === 0 ? (
                  <div className="text-center py-6 text-slate-500 text-xs">No active automation rules configured yet.</div>
                ) : (
                  rules.map((r) => (
                    <div key={r.id} className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-white">{r.triggerEvent}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${r.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-700 text-slate-400'}`}>
                            {r.status}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-1">
                          Action: Dispatch HMAC-SHA256 Webhook &bull; ID: {r.id}
                        </div>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => handleToggleRule(r.id)}>
                        {r.status === 'ACTIVE' ? 'Pause' : 'Activate'}
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        )}

        {/* TAB 5: BILLING & ENTITLEMENTS (FLOW 11) */}
        {activeTab === 'billing' && (
          <div className="p-6 space-y-6 max-w-5xl mx-auto w-full">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <div className="text-xs uppercase font-bold text-slate-400">Current Plan</div>
                <div className="text-3xl font-extrabold text-white mt-1">{billing?.tier || 'PRO'}</div>
                <div className="text-xs text-emerald-400 mt-1">Active Subscription &bull; Stripe Verified</div>
              </Card>
              <Card>
                <div className="text-xs uppercase font-bold text-slate-400">Projects Quota</div>
                <div className="text-3xl font-extrabold text-white mt-1">
                  {billing?.usage?.projects ?? 1} / {billing?.limits?.maxProjects ?? 50}
                </div>
                <div className="text-xs text-slate-400 mt-1">Gated by database constraint</div>
              </Card>
              <Card>
                <div className="text-xs uppercase font-bold text-slate-400">Team Members</div>
                <div className="text-3xl font-extrabold text-white mt-1">
                  {billing?.usage?.members ?? 1} / {billing?.limits?.maxMembers ?? 25}
                </div>
                <div className="text-xs text-slate-400 mt-1">Multi-tenant RLS active</div>
              </Card>
            </div>

            <Card className="p-6 bg-slate-900/60 border-slate-800">
              <h3 className="text-base font-bold text-white mb-2">Available Plan Tiers</h3>
              <p className="text-xs text-slate-400 mb-6">Upgrade to unlock higher team limits, enterprise storage, and 99.99% SLA.</p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-3">
                  <div className="font-bold text-sm text-white">STARTER</div>
                  <div className="text-2xl font-bold text-white">$29 <span className="text-xs font-normal text-slate-400">/mo</span></div>
                  <ul className="text-xs text-slate-400 space-y-1">
                    <li>&bull; Up to 10 Members</li>
                    <li>&bull; 15 Active Projects</li>
                    <li>&bull; 20GB S3 Storage</li>
                  </ul>
                  <Button variant="outline" size="sm" className="w-full" onClick={() => handleUpgradeCheckout('STARTER')}>
                    Switch to Starter
                  </Button>
                </div>

                <div className="p-4 bg-blue-950/20 rounded-xl border border-blue-500/40 space-y-3 relative">
                  <span className="absolute -top-2.5 right-4 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">CURRENT</span>
                  <div className="font-bold text-sm text-blue-300">PRO</div>
                  <div className="text-2xl font-bold text-white">$99 <span className="text-xs font-normal text-slate-400">/mo</span></div>
                  <ul className="text-xs text-slate-300 space-y-1">
                    <li>&bull; Up to 25 Members</li>
                    <li>&bull; 50 Active Projects</li>
                    <li>&bull; 100GB S3 Storage</li>
                    <li>&bull; Client Portal Enabled</li>
                  </ul>
                  <Button variant="primary" size="sm" className="w-full bg-blue-600" disabled>
                    Current Plan
                  </Button>
                </div>

                <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-3">
                  <div className="font-bold text-sm text-white">ENTERPRISE</div>
                  <div className="text-2xl font-bold text-white">$499 <span className="text-xs font-normal text-slate-400">/mo</span></div>
                  <ul className="text-xs text-slate-400 space-y-1">
                    <li>&bull; Unlimited Members</li>
                    <li>&bull; Unlimited Projects</li>
                    <li>&bull; 5TB S3 Vault</li>
                    <li>&bull; Dedicated Operator SLA</li>
                  </ul>
                  <Button variant="outline" size="sm" className="w-full" onClick={() => handleUpgradeCheckout('ENTERPRISE')}>
                    Upgrade to Enterprise
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* SECURITY & PASSKEYS TAB */}
        {activeTab === 'security' && (
          <div className="space-y-6 max-w-5xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">Security & Hardware Authentication</h2>
                <p className="text-xs text-slate-400">Flow 1: FIDO2 / WebAuthn Hardware Keys, Argon2id Password Hygiene & Tenant Isolation</p>
              </div>
              <Button
                variant="primary"
                size="sm"
                className="bg-indigo-600 hover:bg-indigo-500 font-semibold"
                disabled={isRegisteringKey}
                onClick={handleRegisterPasskey}
              >
                {isRegisteringKey ? 'Waiting for Hardware Token...' : '+ Register Hardware Key'}
              </Button>
            </div>

            {/* Cryptographic Posture Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="p-4 bg-slate-900/60 border-slate-800">
                <div className="text-xs text-slate-400">Authentication Method</div>
                <div className="text-lg font-bold text-indigo-400 mt-1">WebAuthn / Passkeys</div>
                <div className="text-[11px] text-slate-500 mt-1">FIDO2 public key cryptographic assertion</div>
              </Card>
              <Card className="p-4 bg-slate-900/60 border-slate-800">
                <div className="text-xs text-slate-400">Password Hashing Algorithm</div>
                <div className="text-lg font-bold text-emerald-400 mt-1">Argon2id (Memory-Hard)</div>
                <div className="text-[11px] text-slate-500 mt-1">Resistant to GPU/ASIC brute-force attacks</div>
              </Card>
              <Card className="p-4 bg-slate-900/60 border-slate-800">
                <div className="text-xs text-slate-400">Multi-Tenant Isolation</div>
                <div className="text-lg font-bold text-blue-400 mt-1">PostgreSQL RLS Active</div>
                <div className="text-[11px] text-slate-500 mt-1">Session-level app.workspace_id boundary</div>
              </Card>
            </div>

            {/* Enrolled Passkeys List */}
            <Card className="p-6 bg-slate-900/60 border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-white">Enrolled Hardware Security Keys</h3>
                <Badge variant="success" className="text-[10px]">
                  {passkeys.length} Registered Keys
                </Badge>
              </div>

              <div className="space-y-3">
                {passkeys.map((pk) => (
                  <div key={pk.id} className="p-4 bg-slate-950/60 border border-slate-800/80 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold">
                        🔑
                      </div>
                      <div>
                        <div className="font-semibold text-sm text-white">{pk.displayName}</div>
                        <div className="text-xs text-slate-500 font-mono mt-0.5">
                          ID: {pk.id} &bull; Enrolled: {new Date(pk.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="success" className="uppercase text-[10px]">
                        {pk.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Active Session & Defense Table */}
            <Card className="p-6 bg-slate-900/60 border-slate-800 space-y-4">
              <h3 className="text-base font-bold text-white">Active Session Security Context</h3>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-slate-950/50 rounded-lg border border-slate-800">
                  <span className="text-slate-500 block">Session Token Strategy</span>
                  <span className="font-mono text-slate-300 font-semibold mt-1 block">SHA-256 Verifier Hash &bull; 14-Day Expiration</span>
                </div>
                <div className="p-3 bg-slate-950/50 rounded-lg border border-slate-800">
                  <span className="text-slate-500 block">Cookie Security Flags</span>
                  <span className="font-mono text-slate-300 font-semibold mt-1 block">HttpOnly, Secure, SameSite=Lax</span>
                </div>
                <div className="p-3 bg-slate-950/50 rounded-lg border border-slate-800">
                  <span className="text-slate-500 block">Dual-Custody Support Mode</span>
                  <span className="font-mono text-slate-300 font-semibold mt-1 block">Max 120-minute cap with peer audit</span>
                </div>
                <div className="p-3 bg-slate-950/50 rounded-lg border border-slate-800">
                  <span className="text-slate-500 block">Quarantine File Scanning</span>
                  <span className="font-mono text-slate-300 font-semibold mt-1 block">ClamAV / S3 Pre-signed Quarantine Promotion</span>
                </div>
              </div>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
