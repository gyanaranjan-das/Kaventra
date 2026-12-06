'use client';

import React, { useState, useEffect } from 'react';
import { Button, Badge, Card, PermissionGate } from '@tavryqo/ui';
import { createApiClient } from '@tavryqo/api-client';
import { useWorkspaceStore, projectKeys, taskKeys, WorkspaceTab } from '@tavryqo/query-core';
import { useQueryClient } from '@tanstack/react-query';
import { DashboardView } from '@/components/dashboard-view';
import { ProjectsView } from '@/components/projects-view';
import { ProjectWorkspaceView } from '@/components/project-workspace-view';
import { BackendMyTask, MyTasksView } from '@/components/my-tasks-view';
import { TeamView } from '@/components/team-view';
import { TeamChatView } from '@/components/team-chat-view';
import {
  BackendVaultFile,
  FileUpdatePayload,
  FilesVaultView,
  VaultFolder,
} from '@/components/files-vault-view';
import {
  AutomationExecutionLog,
  AutomationRulePayload,
  AutomationRulesView,
  BackendAutomationRule,
  buildActionsFromPayload,
  buildConditionsFromKey,
} from '@/components/automation-rules-view';
import { BillingInfoData, BillingPlanView } from '@/components/billing-plan-view';
import { SecurityOverviewData, SecurityPasskeysView } from '@/components/security-passkeys-view';
import { SettingsView } from '@/components/settings-view';
import { InboxView } from '@/components/inbox-view';
import { ReportsAnalyticsView } from '@/components/reports-analytics-view';
import { VideoMeetingsView } from '@/components/video-meetings-view';
import { KnowledgeBaseView } from '@/components/knowledge-base-view';
import { ActivityFeedView } from '@/components/activity-feed-view';
import { TimeTrackingView } from '@/components/time-tracking-view';
import { ResourceManagementView } from '@/components/resource-management-view';
import { ClientsView } from '@/components/clients-view';
import { ProfileView } from '@/components/profile-view';
import { applyAppearancePreferences, loadPersonalSettings } from '@/lib/personal-preferences';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
const PORTAL_URL = process.env.NEXT_PUBLIC_PORTAL_URL || 'http://localhost:3001';
const ADMIN_URL = process.env.NEXT_PUBLIC_ADMIN_URL || 'http://localhost:3002';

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
  senderName?: string;
  content: string;
  attachments?: any[];
  replyTo?: { id: string; senderName: string; content: string } | null;
  parentMessageId?: string | null;
  editedAt?: string | null;
  pinned?: boolean;
  reactions?: Record<string, string[]>;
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
    setActiveOrganization,
    setActiveWorkspace,
    sidebarCollapsed,
    toggleSidebar,
  } = useWorkspaceStore();

  const [authChecked, setAuthChecked] = useState(false);
  const [sessionUser, setSessionUser] = useState<{ id: string; displayName: string; email: string } | null>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [sections, setSections] = useState<ProjectSection[]>([]);
  const [myTasks, setMyTasks] = useState<BackendMyTask[]>([]);
  const [projectTitle, setProjectTitle] = useState('Active Project Board');
  const [projectId, setProjectId] = useState<string>('');
  const [activeTimer, setActiveTimer] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  useEffect(() => {
    let active = true;
    const verifySession = async () => {
      try {
        const res = await fetch('/api/v1/auth/session', {
          credentials: 'include',
        });
        if (!res.ok) {
          window.location.replace('/login?redirect=/workspace');
          return;
        }
        const data = await res.json();
        if (!data?.authenticated) {
          window.location.replace('/login?redirect=/workspace');
          return;
        }
        if (active) {
          if (data.user) {
            setSessionUser(data.user);
            loadCapabilities(data.user.id);
            try {
              const orgRes = await fetch(`${API_BASE_URL}/api/v1/organizations`, {
                credentials: 'include',
                headers: { 'x-user-id': data.user.id },
              });
              if (orgRes.ok) {
                const orgJson = await orgRes.json();
                const orgList = orgJson?.data || [];
                if (Array.isArray(orgList) && orgList.length > 0) {
                  const preferredOrg = orgList[0];
                  setActiveOrganization(preferredOrg.id);
                  if (Array.isArray(preferredOrg.workspaces) && preferredOrg.workspaces.length > 0) {
                    setActiveWorkspace(preferredOrg.workspaces[0].id);
                    setActiveWorkspaceName(preferredOrg.workspaces[0].name);
                  }
                }
              }
              const wsRes = await fetch(`${API_BASE_URL}/api/v1/organizations/workspaces`, {
                credentials: 'include',
                headers: { 'x-user-id': data.user.id },
              });
              if (wsRes.ok) {
                const wsData = await wsRes.json();
                if (Array.isArray(wsData) && wsData.length > 0) {
                  setWorkspacesList(wsData);
                }
              }
            } catch {
              // Keep store defaults if organizations lookup fails
            }
          }
          setAuthChecked(true);
        }
      } catch {
        window.location.replace('/login?redirect=/workspace');
      }
    };
    verifySession();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!activeTimer) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeTimer]);

  const formatTimer = (totalSecs: number) => {
    const hrs = String(Math.floor(totalSecs / 3600)).padStart(2, '0');
    const mins = String(Math.floor((totalSecs % 3600) / 60)).padStart(2, '0');
    const secs = String(totalSecs % 60).padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  };

  const openProjectWorkspace = (selectedProjectId?: string) => {
    if (selectedProjectId) {
      setProjectId(selectedProjectId);
      const matched = projects.find((p: any) => p.id === selectedProjectId);
      if (matched?.name) {
        setProjectTitle(matched.name);
      }
    }
    updateRouteState('tasks');
  };
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState<boolean>(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  const [newProjectPriority, setNewProjectPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('HIGH');
  const [newProjectWorkflow, setNewProjectWorkflow] = useState<'DEFAULT' | 'SOFTWARE' | 'VIDEO' | 'MARKETING' | 'DESIGN' | 'CUSTOM'>('DEFAULT');
  const [newProjectCustomStages, setNewProjectCustomStages] = useState('');
  const [workspacesList, setWorkspacesList] = useState<Array<{ id: string; name: string; workspaceType?: string }>>([]);
  const [showCreateWorkspaceModal, setShowCreateWorkspaceModal] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [creatingWorkspace, setCreatingWorkspace] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const [showUserMenu, setShowUserMenu] = useState<boolean>(false);
  const [showWorkspaceSwitcher, setShowWorkspaceSwitcher] = useState<boolean>(false);
  const [activeWorkspaceName, setActiveWorkspaceName] = useState<string>('Workspace');
  const [showCommandPalette, setShowCommandPalette] = useState<boolean>(false);
  const [commandQuery, setCommandQuery] = useState<string>('');
  const [showNotificationsDrawer, setShowNotificationsDrawer] = useState<boolean>(false);
  const [notifications, setNotifications] = useState<
    Array<{ id: string; title: string; target: WorkspaceTab; time: string; unread: boolean }>
  >([]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCommandPalette((prev) => !prev);
      } else if (e.key === 'Escape') {
        setShowCommandPalette(false);
        setShowNotificationsDrawer(false);
        setShowWorkspaceSwitcher(false);
        setShowUserMenu(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'LOW' | 'NORMAL' | 'HIGH'>('NORMAL');

  // Client Portal Bridge Modal State
  const [showClientPortalModal, setShowClientPortalModal] = useState(false);
  const [cpClientName, setCpClientName] = useState('');
  const [cpContactName, setCpContactName] = useState('');
  const [cpContactEmail, setCpContactEmail] = useState('');
  const [cpProjectId, setCpProjectId] = useState('');
  const [cpDeliverableTitle, setCpDeliverableTitle] = useState('');
  const [cpDeliverableNotes, setCpDeliverableNotes] = useState('');
  const [cpBusy, setCpBusy] = useState(false);
  const [cpStatus, setCpStatus] = useState<string | null>(null);
  const [cpInviteInfo, setCpInviteInfo] = useState<{ contactId: string; inviteUrl: string; email: string } | null>(null);
  const [cpCopied, setCpCopied] = useState<'id' | 'link' | null>(null);

  // Server-Resolved Authorization Capabilities (TVQ-FE-007 Section 5 & 6)
  const [capabilities, setCapabilities] = useState<Record<string, boolean>>({
    'projects.create': true,
    'tasks.create': true,
    'files.upload': true,
    'automations.create': true,
    'billing.manage': true,
  });
  const [userRoles, setUserRoles] = useState<string[]>(['ORGANIZATION_OWNER', 'WORKSPACE_ADMIN']);

  const loadCapabilities = async (actorId?: string) => {
    const resolvedActorId = actorId || sessionUser?.id;
    if (!resolvedActorId) return;
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/v1/authorization/capabilities?actorId=${encodeURIComponent(resolvedActorId)}&scopeType=WORKSPACE&scopeId=${workspaceId}`,
        { credentials: 'include' },
      );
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
        'time-tracking',
        'resources',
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
      if (tab !== 'profile' && tab !== 'settings') {
        url.searchParams.delete('section');
      }
      window.history.replaceState({}, '', url.toString());
    }
  };

  useEffect(() => {
    const saved = loadPersonalSettings();
    applyAppearancePreferences(saved.appearance.theme, saved.appearance.density);
  }, []);

  const getBreadcrumbs = () => {
    const root = activeWorkspaceName || 'Workspace';
    switch (activeTab) {
      case 'dashboard':
        return [root, 'Overview & Dashboard'];
      case 'projects':
        return [root, 'Projects Directory'];
      case 'tasks':
        return [root, 'Projects', projectTitle, 'Workspace'];
      case 'my-tasks':
        return [root, 'My Work', 'Assigned Tasks'];
      case 'team':
        return [root, 'Organization', 'Team & Permissions'];
      case 'chat':
        return [root, 'Collaboration', 'Channels', '#general'];
      case 'vault':
        return [root, 'Resources', 'Files & Vault'];
      case 'automations':
        return [root, 'Operations', 'Automation Rules'];
      case 'billing':
        return [root, 'Administration', 'Commercial Plan & Invoices'];
      case 'security':
        return [root, 'Personal', 'Security & Passkeys'];
      case 'settings':
        return ['KAVENTRA', activeWorkspaceName, 'Organization Settings'];
      case 'profile':
        return [root, 'Personal', 'Profile & Preferences'];
      default:
        return [root, 'Dashboard'];
    }
  };

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatChannels, setChatChannels] = useState<Array<{ id: string; name: string; topic?: string | null; isPrivate?: boolean }>>([]);
  const [chatMembers, setChatMembers] = useState<Array<{ id: string; displayName: string; email: string }>>([]);
  const [unreadByChannel, setUnreadByChannel] = useState<Record<string, number>>({});
  const [typingUserName, setTypingUserName] = useState<string | null>(null);
  const [defaultChannelId, setDefaultChannelId] = useState<string>('');
  const wsRef = React.useRef<WebSocket | null>(null);

  // Vault State
  const [files, setFiles] = useState<BackendVaultFile[]>([]);
  const [vaultFolders, setVaultFolders] = useState<VaultFolder[]>([]);

  // Automations State
  const [rules, setRules] = useState<BackendAutomationRule[]>([]);
  const [automationLogs, setAutomationLogs] = useState<AutomationExecutionLog[]>([]);

  // Billing State
  const [billing, setBilling] = useState<BillingInfoData | null>(null);

  // Security & Passkeys State
  const [securityOverview, setSecurityOverview] = useState<SecurityOverviewData>({
    recoveryEmail: '',
    passkeys: [],
    mfa: { PUSH: false, TOTP: false, SMS: false },
    sessions: [],
    activityLog: [],
  });
  const [isRegisteringKey, setIsRegisteringKey] = useState<boolean>(false);

  const client = createApiClient({
    baseUrl: API_BASE_URL,
    getWorkspaceId: () => workspaceId,
    getUserId: () => '810dac41-488b-4168-9909-d5326672a839',
  });

  // Hydrate live project board
  const loadBoard = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/projects`, {
        headers: { 'x-workspace-id': workspaceId },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data)) {
        setProjects(data);
      }
      if (Array.isArray(data) && data.length > 0) {
        const proj = data[0];
        setProjectId(proj.id);
        setProjectTitle(proj.name);

        const boardRes = await fetch(`${API_BASE_URL}/api/v1/projects/${proj.id}/board`);
        if (!boardRes.ok) return;
        const boardData = await boardRes.json();
        if (boardData && boardData.sections) {
          setSections(boardData.sections);
        }
      }
      const myTasksRes = await fetch(`${API_BASE_URL}/api/v1/projects/tasks/my`, {
        headers: { 'x-workspace-id': workspaceId },
      });
      if (myTasksRes.ok) {
        const myTasksData = await myTasksRes.json();
        if (Array.isArray(myTasksData)) setMyTasks(myTasksData);
      }
    } catch (e) {
      console.warn('Hydration using live backend API:', e);
    }
  };

  const loadChannelMessages = async (channelId: string) => {
    if (!channelId) return;
    try {
      const msgRes = await fetch(`${API_BASE_URL}/api/v1/collaboration/channels/${channelId}/messages`, {
        credentials: 'include',
      });
      if (!msgRes.ok) return;
      const msgData = await msgRes.json();
      if (Array.isArray(msgData)) setMessages(msgData);
    } catch (e) {
      console.warn('Message load error:', e);
    }
  };

  // Hydrate chat channels & members
  const loadChat = async () => {
    try {
      const [chRes, memRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/v1/collaboration/channels`, {
          credentials: 'include',
          headers: { 'x-workspace-id': workspaceId },
        }),
        fetch(`${API_BASE_URL}/api/v1/collaboration/members`, {
          credentials: 'include',
        }),
      ]);
      if (memRes.ok) {
        const members = await memRes.json();
        if (Array.isArray(members)) setChatMembers(members);
      }
      if (!chRes.ok) return;
      let channels = await chRes.json();
      if (!Array.isArray(channels) || channels.length === 0) {
        const createRes = await fetch(`${API_BASE_URL}/api/v1/collaboration/channels`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json', 'x-workspace-id': workspaceId },
          body: JSON.stringify({ name: 'general', topic: 'Main workspace coordination' }),
        });
        if (!createRes.ok) return;
        const newCh = await createRes.json();
        channels = [newCh];
      }

      if (channels.length > 0) {
        setChatChannels(channels);
        const targetId = defaultChannelId || channels[0].id;
        setDefaultChannelId(targetId);
        await loadChannelMessages(targetId);
      }
    } catch (e) {
      console.warn('Chat load error:', e);
    }
  };

  // Live Engine.IO / Socket.IO WebSocket connection to /realtime namespace
  useEffect(() => {
    if (!authChecked || !workspaceId) return;
    const wsBase = API_BASE_URL.replace(/^http/, 'ws');
    const url = `${wsBase}/socket.io/?EIO=4&transport=websocket&workspaceId=${encodeURIComponent(workspaceId)}&userId=${encodeURIComponent(sessionUser?.id || '')}`;
    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onmessage = (event) => {
      const raw = String(event.data || '');
      if (raw === '2') {
        ws.send('3');
        return;
      }
      if (raw.startsWith('0')) {
        ws.send('40/realtime,');
        return;
      }
      if (raw.startsWith('40/realtime')) {
        if (defaultChannelId) {
          ws.send(`42/realtime,${JSON.stringify(['join:channel', { channelId: defaultChannelId }])}`);
        }
        return;
      }
      if (raw.startsWith('42/realtime,')) {
        try {
          const [evt, payload] = JSON.parse(raw.slice('42/realtime,'.length));
          if (evt === 'chat:message' && payload) {
            if (payload.channelId === defaultChannelId) {
              setMessages((prev) =>
                prev.some((m) => m.id === payload.id) ? prev : [...prev, payload],
              );
            }
          } else if (evt === 'chat:message_updated' && payload) {
            setMessages((prev) => prev.map((m) => (m.id === payload.id ? payload : m)));
          } else if (evt === 'chat:message_deleted' && payload?.id) {
            setMessages((prev) => prev.filter((m) => m.id !== payload.id));
          } else if (evt === 'chat:typing' && payload) {
            if (payload.userId !== sessionUser?.id) {
              setTypingUserName(payload.isTyping ? payload.userName : null);
            }
          } else if (evt === 'chat:activity' && payload) {
            if (payload.senderUserId !== sessionUser?.id) {
              if (payload.channelId !== defaultChannelId || activeTab !== 'chat') {
                setUnreadByChannel((prev) => ({
                  ...prev,
                  [payload.channelId]: (prev[payload.channelId] || 0) + 1,
                }));
                setNotifications((prev) => [
                  {
                    id: `chat-${payload.messageId}`,
                    title: `${payload.senderName || 'Teammate'} in #${payload.channelName || 'chat'}: ${payload.content}`,
                    target: 'chat' as WorkspaceTab,
                    time: 'Just now',
                    unread: true,
                  },
                  ...prev.slice(0, 9),
                ]);
              }
            }
          }
        } catch {
          // Ignore malformed frame
        }
      }
    };

    return () => {
      ws.close();
      wsRef.current = null;
    };
  }, [authChecked, workspaceId, sessionUser?.id, defaultChannelId, activeTab]);

  useEffect(() => {
    if (activeTab !== 'chat' || !defaultChannelId) return;
    setUnreadByChannel((prev) => ({ ...prev, [defaultChannelId]: 0 }));
    loadChannelMessages(defaultChannelId);
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(`42/realtime,${JSON.stringify(['join:channel', { channelId: defaultChannelId }])}`);
    }
    const id = window.setInterval(() => {
      loadChannelMessages(defaultChannelId);
    }, 5000);
    return () => window.clearInterval(id);
  }, [activeTab, defaultChannelId]);

  // Hydrate Vault Files & Folders
  const loadFiles = async () => {
    try {
      const headers = {
        'x-workspace-id': workspaceId,
        'x-user-id': sessionUser?.id || '810dac41-488b-4168-9909-d5326672a839',
      };
      const [filesRes, foldersRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/v1/resources/files`, { headers }),
        fetch(`${API_BASE_URL}/api/v1/resources/folders`, { headers }),
      ]);
      if (filesRes.ok) {
        const data = await filesRes.json();
        if (Array.isArray(data)) setFiles(data);
      }
      if (foldersRes.ok) {
        const folderData = await foldersRes.json();
        if (Array.isArray(folderData)) setVaultFolders(folderData);
      }
    } catch (e) {
      console.warn('Files load error:', e);
    }
  };

  // Hydrate Automation Rules & Logs
  const loadRules = async () => {
    try {
      const headers = { 'x-workspace-id': workspaceId };
      const [rulesRes, logsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/v1/automation/rules`, { headers }),
        fetch(`${API_BASE_URL}/api/v1/automation/logs`, { headers }),
      ]);
      if (rulesRes.ok) {
        const data = await rulesRes.json();
        if (Array.isArray(data)) setRules(data);
      }
      if (logsRes.ok) {
        const logData = await logsRes.json();
        if (Array.isArray(logData)) setAutomationLogs(logData);
      }
    } catch (e) {
      console.warn('Rules load error:', e);
    }
  };

  // Hydrate Billing Info
  const loadBilling = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/billing/entitlements`, {
        credentials: 'include',
        headers: { 'x-organization-id': orgId },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.tier) setBilling(data);
    } catch (e) {
      console.warn('Billing load error:', e);
    }
  };

  const loadSecurity = async () => {
    try {
      const userId = sessionUser?.id || '810dac41-488b-4168-9909-d5326672a839';
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/security/overview`, {
        credentials: 'include',
        headers: { 'x-user-id': userId },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data && Array.isArray(data.passkeys)) {
        setSecurityOverview(data);
      }
    } catch (e) {
      console.warn('Security load error:', e);
    }
  };

  useEffect(() => {
    if (sessionUser?.id) {
      loadCapabilities(sessionUser.id);
    }
    loadBoard();
    loadChat();
    loadFiles();
    loadRules();
    loadBilling();
    loadSecurity();
  }, [workspaceId, sessionUser?.id]);

  // Handle new task creation
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !projectId) return;

    try {
      const defaultSection = sections[0];
      const res = await fetch(`${API_BASE_URL}/api/v1/projects/${projectId}/tasks`, {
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
      await fetch(`${API_BASE_URL}/api/v1/projects/tasks/${taskId}/move`, {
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

  // Handle Billing Upgrade Action
  const handleUpgradePlan = async (targetTier: string) => {
    const res = await fetch(`${API_BASE_URL}/api/v1/billing/upgrade`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'x-organization-id': orgId,
      },
      body: JSON.stringify({ targetTier }),
    });
    if (!res.ok) {
      throw new Error('Failed to update subscription plan.');
    }
    const updated = await res.json();
    if (updated?.tier) setBilling(updated);
    else await loadBilling();
  };

  // Handle WebAuthn Register Passkey
  const handleRegisterPasskey = async (displayName?: string) => {
    const userId = sessionUser?.id || '810dac41-488b-4168-9909-d5326672a839';
    setIsRegisteringKey(true);
    try {
      const optRes = await fetch(`${API_BASE_URL}/api/v1/auth/passkeys/register-options`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      if (!optRes.ok) throw new Error('Failed to start passkey registration.');
      const options = await optRes.json();

      let credentialPayload: Record<string, any> = {
        displayName: displayName || 'Browser Passkey',
      };

      if (typeof window !== 'undefined' && window.PublicKeyCredential && navigator.credentials?.create) {
        try {
          const challengeBuf = Uint8Array.from(atob(options.challenge.replace(/-/g, '+').replace(/_/g, '/')), (c) =>
            c.charCodeAt(0),
          );
          const userBuf = Uint8Array.from(atob(options.user.id.replace(/-/g, '+').replace(/_/g, '/')), (c) =>
            c.charCodeAt(0),
          );
          const cred = (await navigator.credentials.create({
            publicKey: {
              ...options,
              challenge: challengeBuf,
              user: { ...options.user, id: userBuf },
            },
          })) as PublicKeyCredential | null;
          if (cred) {
            credentialPayload = {
              id: cred.id,
              rawId: cred.id,
              displayName: displayName || 'Platform Authenticator Passkey',
            };
          }
        } catch {
          // User canceled native prompt or non-HTTPS context — fall back to backend-enrolled dev passkey
        }
      }

      const verifyRes = await fetch(`${API_BASE_URL}/api/v1/auth/passkeys/verify-registration`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, credential: credentialPayload }),
      });
      if (!verifyRes.ok) throw new Error('Failed to verify passkey registration.');
      await loadSecurity();
    } finally {
      setIsRegisteringKey(false);
    }
  };

  const toggleTimer = () => setActiveTimer(!activeTimer);

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FCFBFA] text-[#17192B]">
        <div className="flex flex-col items-center gap-3 text-center">
          <img src="/kaventra-logo.png" alt="KAVENTRA" className="h-7 w-auto object-contain" />
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#7042F5] border-t-transparent" />
          <p className="text-xs font-medium text-[#667085]">Verifying workspace session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#F8FAFC] text-slate-800 overflow-hidden font-sans">
      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 bg-slate-900/40 z-30 md:hidden"
        />
      )}

      {/* Collapsible & Responsive Left Sidebar (Section 5 Hierarchy) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 md:static h-full border-r border-slate-200/80 bg-white p-3.5 flex flex-col justify-between shrink-0 shadow-sm transition-all duration-200 overflow-x-hidden ${sidebarCollapsed ? 'w-20' : 'w-64'
          } ${mobileNavOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      >
        <div className="space-y-3 flex-1 overflow-y-auto overflow-x-hidden min-h-0 pr-0.5">
          {/* Brand Header + Workspace Switcher Dropdown */}
          <div className={`relative flex items-center px-1.5 pt-1 ${sidebarCollapsed ? 'flex-col gap-2' : 'justify-between'}`}>
            <button
              onClick={() => !sidebarCollapsed && setShowWorkspaceSwitcher(!showWorkspaceSwitcher)}
              className={`flex items-center gap-2.5 text-left hover:bg-slate-50 px-1.5 py-1 rounded-xl transition min-w-0 ${sidebarCollapsed ? 'justify-center' : 'flex-1'}`}
              title="Switch workspace"
            >
              {sidebarCollapsed ? (
                <img
                  src="/kaventra-icon.png"
                  alt="KAVENTRA"
                  className="w-8 h-8 rounded-xl object-contain shrink-0"
                />
              ) : (
                <div className="min-w-0">
                  <img
                    src="/kaventra-logo.png"
                    alt="KAVENTRA"
                    className="h-6 w-auto object-contain mb-0.5"
                  />
                  <div className="text-[10px] text-slate-400 font-medium truncate flex items-center gap-1">
                    <span className="truncate">{activeWorkspaceName}</span>
                    <span>⌄</span>
                  </div>
                </div>
              )}
            </button>
            <button
              onClick={() => {
                setShowWorkspaceSwitcher(false);
                toggleSidebar();
              }}
              className="hidden md:inline-flex text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-50 transition shrink-0"
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
              </svg>
            </button>

            {showWorkspaceSwitcher && !sidebarCollapsed && (
              <div className="absolute top-full left-1 right-1 mt-1 bg-white border border-slate-200 rounded-2xl shadow-xl p-1.5 z-40 text-xs space-y-0.5">
                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Switch Workspace
                </div>
                {(workspacesList.length > 0 ? workspacesList : [{ id: workspaceId, name: activeWorkspaceName }]).map((ws) => (
                  <button
                    key={ws.id}
                    onClick={() => {
                      setActiveWorkspace(ws.id);
                      setActiveWorkspaceName(ws.name);
                      setShowWorkspaceSwitcher(false);
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center justify-between transition cursor-pointer ${workspaceId === ws.id ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-700 hover:bg-slate-50'
                      }`}
                  >
                    <span className="truncate">{ws.name}</span>
                    {workspaceId === ws.id && <span>✓</span>}
                  </button>
                ))}
                <div className="pt-1 mt-1 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setShowWorkspaceSwitcher(false);
                      setShowCreateWorkspaceModal(true);
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-xl text-[#7042F5] hover:bg-indigo-50 font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>+</span>
                    <span>Create Workspace</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Global Search / Command Palette Trigger */}
          {!sidebarCollapsed && (
            <div className="px-1">
              <button
                type="button"
                onClick={() => setShowCommandPalette(true)}
                className="w-full flex items-center justify-between pl-3 pr-2.5 py-1.5 rounded-xl border border-slate-200/90 text-xs bg-slate-50/70 text-slate-400 hover:border-slate-300 hover:bg-slate-50 transition"
              >
                <span className="flex items-center gap-2">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <span>Search...</span>
                </span>
                <kbd className="text-[10px] font-mono bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-400">
                  Ctrl K
                </kbd>
              </button>
            </div>
          )}

          {/* Section 5 Navigation Hierarchy (8-Domain Architecture) */}
          <nav className="space-y-3.5 text-xs font-medium">
            {/* 01. WORKSPACE */}
            <div>
              {!sidebarCollapsed && (
                <div className="text-[10px] uppercase font-bold text-slate-400 px-3 tracking-wider mb-1">
                  Workspace
                </div>
              )}
              <div className="space-y-0.5">
                <button
                  onClick={() => { updateRouteState('dashboard'); setMobileNavOpen(false); }}
                  title="Overview"
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${activeTab === 'dashboard' ? 'bg-slate-900 text-white font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                    }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                  {!sidebarCollapsed && <span>Overview</span>}
                </button>

                <button
                  onClick={() => { updateRouteState('team'); setMobileNavOpen(false); }}
                  title="Team"
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${activeTab === 'team' ? 'bg-slate-900 text-white font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                    }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  {!sidebarCollapsed && <span>Team</span>}
                </button>
              </div>
            </div>

            {/* 02. PROJECT MANAGEMENT */}
            <div>
              {!sidebarCollapsed && (
                <div className="text-[10px] uppercase font-bold text-slate-400 px-3 tracking-wider mb-1">
                  Project Management
                </div>
              )}
              <div className="space-y-0.5">
                <button
                  onClick={() => { updateRouteState('projects'); setMobileNavOpen(false); }}
                  title="Projects"
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${activeTab === 'projects' || activeTab === 'tasks' ? 'bg-slate-900 text-white font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                    }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                  </svg>
                  {!sidebarCollapsed && <span>Projects</span>}
                </button>

                <button
                  onClick={() => { updateRouteState('my-tasks'); setMobileNavOpen(false); }}
                  title="My Tasks"
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${activeTab === 'my-tasks' ? 'bg-slate-900 text-white font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                    }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                  {!sidebarCollapsed && <span>My Tasks</span>}
                </button>
              </div>
            </div>

            {/* 03. COLLABORATION */}
            <div>
              {!sidebarCollapsed && (
                <div className="text-[10px] uppercase font-bold text-slate-400 px-3 tracking-wider mb-1">
                  Collaboration
                </div>
              )}
              <div className="space-y-0.5">
                <button
                  onClick={() => { updateRouteState('inbox'); setMobileNavOpen(false); }}
                  title="Inbox & Notifications"
                  className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${activeTab === 'inbox' ? 'bg-slate-900 text-white font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                    }`}
                >
                  <span className="flex items-center gap-2.5">
                    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                    </svg>
                    {!sidebarCollapsed && <span>Inbox</span>}
                  </span>
                  {!sidebarCollapsed && notifications.some((n) => n.unread) && (
                    <span className="px-1.5 py-0.5 rounded-full bg-indigo-500 text-white text-[10px] font-bold">
                      {notifications.filter((n) => n.unread).length}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => { updateRouteState('chat'); setMobileNavOpen(false); }}
                  title="Team Chat"
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${activeTab === 'chat' ? 'bg-slate-900 text-white font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                    }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  {!sidebarCollapsed && <span>Team Chat</span>}
                </button>

                <button
                  onClick={() => { updateRouteState('meetings'); setMobileNavOpen(false); }}
                  title="Video Meetings"
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${activeTab === 'meetings' ? 'bg-slate-900 text-white font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                    }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  {!sidebarCollapsed && <span>Video Meetings</span>}
                </button>

                <button
                  onClick={() => { updateRouteState('activity'); setMobileNavOpen(false); }}
                  title="Activity Feed"
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${activeTab === 'activity' ? 'bg-slate-900 text-white font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                    }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                  {!sidebarCollapsed && <span>Activity Feed</span>}
                </button>
              </div>
            </div>

            {/* 04. CLIENT EXPERIENCE */}
            <div>
              {!sidebarCollapsed && (
                <div className="text-[10px] uppercase font-bold text-slate-400 px-3 tracking-wider mb-1">
                  Client Experience
                </div>
              )}
              <div className="space-y-0.5">
                <button
                  onClick={() => { updateRouteState('clients'); setMobileNavOpen(false); }}
                  title="Clients"
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${activeTab === 'clients' ? 'bg-slate-900 text-white font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                    }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  {!sidebarCollapsed && <span>Clients</span>}
                </button>
              </div>
            </div>

            {/* 05. RESOURCES */}
            <div>
              {!sidebarCollapsed && (
                <div className="text-[10px] uppercase font-bold text-slate-400 px-3 tracking-wider mb-1">
                  Resources
                </div>
              )}
              <div className="space-y-0.5">
                <button
                  onClick={() => { updateRouteState('vault'); setMobileNavOpen(false); }}
                  title="Files & Vault"
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${activeTab === 'vault' ? 'bg-slate-900 text-white font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                    }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                  </svg>
                  {!sidebarCollapsed && <span>Files & Vault</span>}
                </button>

                <button
                  onClick={() => { updateRouteState('knowledge'); setMobileNavOpen(false); }}
                  title="Knowledge Base"
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${activeTab === 'knowledge' ? 'bg-slate-900 text-white font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                    }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                  {!sidebarCollapsed && <span>Knowledge Base</span>}
                </button>

                <button
                  onClick={() => { updateRouteState('time-tracking'); setMobileNavOpen(false); }}
                  title="Time Tracking"
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${activeTab === 'time-tracking' ? 'bg-slate-900 text-white font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                    }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {!sidebarCollapsed && <span>Time Tracking</span>}
                </button>

                <button
                  onClick={() => { updateRouteState('resources'); setMobileNavOpen(false); }}
                  title="Resources & Capacity"
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${activeTab === 'resources' ? 'bg-slate-900 text-white font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                    }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  {!sidebarCollapsed && <span>Resources &amp; Capacity</span>}
                </button>
              </div>
            </div>

            {/* 06 & 07. INSIGHTS & AUTOMATION */}
            <div>
              {!sidebarCollapsed && (
                <div className="text-[10px] uppercase font-bold text-slate-400 px-3 tracking-wider mb-1">
                  Insights & Automation
                </div>
              )}
              <div className="space-y-0.5">
                <button
                  onClick={() => { updateRouteState('reports'); setMobileNavOpen(false); }}
                  title="Reports & Analytics"
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${activeTab === 'reports' ? 'bg-slate-900 text-white font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                    }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  {!sidebarCollapsed && <span>Reports & Analytics</span>}
                </button>
                <button
                  onClick={() => { updateRouteState('automations'); setMobileNavOpen(false); }}
                  title="Automation Rules"
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${activeTab === 'automations' ? 'bg-slate-900 text-white font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                    }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  {!sidebarCollapsed && <span>Automation Rules</span>}
                </button>
              </div>
            </div>

            {/* ADMINISTRATION */}
            <div>
              {!sidebarCollapsed && (
                <div className="text-[10px] uppercase font-bold text-slate-400 px-3 tracking-wider mb-1">
                  Administration
                </div>
              )}
              <div className="space-y-0.5">
                <button
                  onClick={() => { updateRouteState('billing'); setMobileNavOpen(false); }}
                  title="Billing & Plan"
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${activeTab === 'billing' ? 'bg-slate-900 text-white font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                    }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                  {!sidebarCollapsed && <span>Billing & Plan</span>}
                </button>

                <button
                  onClick={() => { updateRouteState('security'); setMobileNavOpen(false); }}
                  title="Security & Passkeys"
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${activeTab === 'security' ? 'bg-slate-900 text-white font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                    }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  {!sidebarCollapsed && <span>Security & Passkeys</span>}
                </button>

                <button
                  onClick={() => { updateRouteState('settings'); setMobileNavOpen(false); }}
                  title="Organization Settings"
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${activeTab === 'settings' ? 'bg-slate-900 text-white font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                    }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {!sidebarCollapsed && <span>Organization Settings</span>}
                </button>

                {/* 12. Profile & Preferences */}
                <button
                  onClick={() => { updateRouteState('profile'); setMobileNavOpen(false); }}
                  title="Profile & Preferences"
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition ${sidebarCollapsed ? 'justify-center' : ''} ${activeTab === 'profile'
                    ? 'bg-slate-900 text-white font-bold shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                    }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  {!sidebarCollapsed && <span>Profile & Preferences</span>}
                </button>
              </div>
            </div>

            {/* CONNECTED APPLICATIONS */}
            <div className="pt-2 border-t border-slate-100">
              {!sidebarCollapsed && (
                <div className="text-[10px] uppercase font-bold text-slate-400 px-3 tracking-wider mb-1">
                  Connected Applications
                </div>
              )}
              <div className="space-y-0.5">
                <a
                  href={PORTAL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Client Portal"
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-slate-600 hover:bg-slate-100/70 hover:text-slate-900 transition"
                >
                  <span className="flex items-center gap-2.5">
                    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                    </svg>
                    {!sidebarCollapsed && <span>Client Portal</span>}
                  </span>
                  {!sidebarCollapsed && <span className="text-[10px] text-slate-400">↗</span>}
                </a>
              </div>
            </div>
          </nav>
        </div>

        {/* Bottom Sidebar: User Account & Preferences Menu */}
        <div className="pt-3">
          <div className={`pt-2 border-t border-slate-100 flex items-center text-xs ${sidebarCollapsed ? 'justify-center' : 'justify-between'}`}>
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                title={sessionUser?.displayName || 'Workspace User'}
                className="w-7 h-7 rounded-full bg-[#EDE7FF] text-[#5425DC] font-bold text-[11px] flex items-center justify-center shrink-0"
              >
                {(sessionUser?.displayName || 'U')
                  .split(/\s+/)
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 text-[11px] truncate">
                    {sessionUser?.displayName || 'Workspace User'}
                  </div>
                  <div className="text-[10px] text-slate-400 font-medium truncate">
                    {userRoles[0]?.replace(/_/g, ' ') || 'Member'}
                  </div>
                </div>
              )}
            </div>
            {!sidebarCollapsed && <span className="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-100 shrink-0" />}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main id="main-content" className="flex-1 flex flex-col overflow-y-auto">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-200/80 bg-white/95 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0 sticky top-0 z-30 shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="md:hidden p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 shrink-0"
              aria-label="Open navigation"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="flex flex-col min-w-0">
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
                  {activeTab === 'time-tracking' && 'Time Tracking & Timesheets'}
                  {activeTab === 'inbox' && 'Inbox & Notifications'}
                  {activeTab === 'team' && 'Team Members & Permissions'}
                  {activeTab === 'clients' && 'Client Management'}
                  {activeTab === 'chat' && '#general — Team Chat'}
                  {activeTab === 'meetings' && 'Video Meetings'}
                  {activeTab === 'knowledge' && 'Knowledge Base'}
                  {activeTab === 'activity' && 'Activity Feed'}
                  {activeTab === 'vault' && 'Files & Vault'}
                  {activeTab === 'reports' && 'Reports & Analytics'}
                  {activeTab === 'automations' && 'Automation Rule Engine'}
                  {activeTab === 'billing' && 'Billing & Subscription'}
                  {activeTab === 'security' && 'Security & Passkeys'}
                  {activeTab === 'settings' && 'Workspace Settings'}
                  {activeTab === 'profile' && 'User Preferences'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Real-time Task Timer */}
            <div className="hidden sm:flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1 rounded-full text-xs">
              <span className={`w-2 h-2 rounded-full ${activeTimer ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
              <span className="font-mono text-slate-700 font-bold">
                {formatTimer(elapsedSeconds)}
              </span>
              <button
                onClick={toggleTimer}
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full transition ${activeTimer ? 'bg-rose-50 text-rose-600 hover:bg-rose-100' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                  }`}
              >
                {activeTimer ? 'Stop' : 'Start'}
              </button>
            </div>

            {/* Global Notifications Drawer Trigger */}
            <button
              onClick={() => setShowNotificationsDrawer(true)}
              className="relative p-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition"
              title="Notifications"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {notifications.some((n) => n.unread) && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
              )}
            </button>

            {/* Share & Publish to Client Portal */}
            <button
              onClick={() => {
                setCpProjectId(projectId || projects[0]?.id || '');
                setCpStatus(null);
                setCpInviteInfo(null);
                setCpCopied(null);
                setShowClientPortalModal(true);
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition"
              title="Invite Client & Publish Deliverable to Client Portal"
            >
              <span>Client Portal</span>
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
                    placeholder="Enter task title"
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

        {/* Dedicated New Project Modal */}
        {isNewProjectModalOpen && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
              <div className="flex justify-between items-center">
                <h3 className="text-base font-bold text-slate-900">Create New Project</h3>
                <button onClick={() => setIsNewProjectModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newProjectName.trim()) return;
                  const customStages =
                    newProjectWorkflow === 'CUSTOM'
                      ? newProjectCustomStages.split(',').map((s) => s.trim()).filter(Boolean)
                      : undefined;
                  try {
                    const res = await fetch(`${API_BASE_URL}/api/v1/projects`, {
                      method: 'POST',
                      credentials: 'include',
                      headers: {
                        'Content-Type': 'application/json',
                        'x-user-id': sessionUser?.id || '810dac41-488b-4168-9909-d5326672a839',
                      },
                      body: JSON.stringify({
                        workspaceId,
                        name: newProjectName.trim(),
                        description: newProjectDesc.trim() || undefined,
                        priority: newProjectPriority === 'MEDIUM' ? 'NORMAL' : newProjectPriority,
                        workflowTemplate: newProjectWorkflow,
                        ...(customStages && customStages.length > 0 ? { workflowStages: customStages } : {}),
                      }),
                    });
                    if (res.ok) {
                      const created = await res.json();
                      setNewProjectName('');
                      setNewProjectDesc('');
                      setNewProjectCustomStages('');
                      setNewProjectWorkflow('DEFAULT');
                      setIsNewProjectModalOpen(false);
                      await loadBoard();
                      if (created?.id) {
                        openProjectWorkspace(created.id);
                      } else {
                        updateRouteState('tasks');
                      }
                    }
                  } catch (err) {
                    console.warn('Failed to create project:', err);
                  }
                }}
                className="space-y-4 text-xs"
              >
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Project Name</label>
                  <input
                    type="text"
                    required
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    placeholder="Enter project name"
                    className="w-full border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Description</label>
                  <textarea
                    value={newProjectDesc}
                    onChange={(e) => setNewProjectDesc(e.target.value)}
                    placeholder="Project scope and key milestones..."
                    className="w-full border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 h-20"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Priority</label>
                  <select
                    value={newProjectPriority}
                    onChange={(e: any) => setNewProjectPriority(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl p-2 bg-white text-slate-900"
                  >
                    <option value="HIGH">High</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="LOW">Low</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Workflow Methodology</label>
                  <select
                    value={newProjectWorkflow}
                    onChange={(e: any) => setNewProjectWorkflow(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl p-2 bg-white text-slate-900"
                  >
                    <option value="DEFAULT">Standard Agile (To Do → In Progress → Review → Done)</option>
                    <option value="SOFTWARE">Software Development (Backlog → To Do → In Progress → Code Review → Testing → Done)</option>
                    <option value="VIDEO">Video Production (Brief → Scripting → Shooting → Editing → Review → Delivered)</option>
                    <option value="MARKETING">Marketing Campaign (Planned → Research → Draft → Scheduled → Published)</option>
                    <option value="DESIGN">Design Agency (Discovery → Wireframe → Design → Feedback → Approved)</option>
                    <option value="CUSTOM">Custom Stages...</option>
                  </select>
                </div>
                {newProjectWorkflow === 'CUSTOM' && (
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Custom Stages (comma-separated)</label>
                    <input
                      type="text"
                      value={newProjectCustomStages}
                      onChange={(e) => setNewProjectCustomStages(e.target.value)}
                      placeholder="Enter ordered stages separated by commas"
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-slate-900"
                    />
                  </div>
                )}
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsNewProjectModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-xs"
                  >
                    Create Project
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Create Workspace Modal */}
        {showCreateWorkspaceModal && (
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowCreateWorkspaceModal(false);
            }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          >
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newWorkspaceName.trim() || !orgId) return;
                setCreatingWorkspace(true);
                try {
                  const res = await fetch(`${API_BASE_URL}/api/v1/organizations/${orgId}/workspaces`, {
                    method: 'POST',
                    credentials: 'include',
                    headers: {
                      'Content-Type': 'application/json',
                      'x-user-id': sessionUser?.id || '810dac41-488b-4168-9909-d5326672a839',
                    },
                    body: JSON.stringify({ name: newWorkspaceName.trim() }),
                  });
                  if (res.ok) {
                    const created = await res.json();
                    setWorkspacesList((prev) => [...prev, created]);
                    setActiveWorkspace(created.id);
                    setActiveWorkspaceName(created.name);
                    setNewWorkspaceName('');
                    setShowCreateWorkspaceModal(false);
                  }
                } finally {
                  setCreatingWorkspace(false);
                }
              }}
              className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl text-xs"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-base font-bold text-slate-900">Create Workspace</h3>
                <button
                  type="button"
                  onClick={() => setShowCreateWorkspaceModal(false)}
                  className="text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  ✕
                </button>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Workspace Name</label>
                <input
                  type="text"
                  required
                  value={newWorkspaceName}
                  onChange={(e) => setNewWorkspaceName(e.target.value)}
                  placeholder="Enter workspace name"
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateWorkspaceModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingWorkspace}
                  className="px-5 py-2 rounded-xl bg-[#7042F5] hover:bg-[#5E33D6] text-white font-bold cursor-pointer"
                >
                  {creatingWorkspace ? 'Creating...' : 'Create Workspace'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Global Search / Command Palette Overlay */}
        {showCommandPalette && (
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowCommandPalette(false);
            }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-start justify-center pt-20 p-4"
          >
            <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden">
              <div className="p-3 border-b border-slate-100 flex items-center gap-2">
                <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  autoFocus
                  value={commandQuery}
                  onChange={(e) => setCommandQuery(e.target.value)}
                  placeholder="Search projects, tasks, files, people, channels, or pages..."
                  className="flex-1 text-xs text-slate-900 focus:outline-none py-1"
                />
                <button onClick={() => setShowCommandPalette(false)} className="text-[11px] text-slate-400 px-2 py-0.5 rounded border border-slate-200 cursor-pointer">
                  Esc
                </button>
              </div>
              <div className="p-2 max-h-80 overflow-y-auto divide-y divide-slate-50 text-xs">
                {(() => {
                  const q = commandQuery.trim().toLowerCase();
                  type SearchEntry = {
                    key: string;
                    label: string;
                    sublabel?: string;
                    category: string;
                    onSelect: () => void;
                  };

                  const entries: SearchEntry[] = [
                    ...projects.map((p: any) => ({
                      key: `proj-${p.id}`,
                      label: p.name || 'Untitled Project',
                      sublabel: p.status,
                      category: 'Project',
                      onSelect: () => openProjectWorkspace(p.id),
                    })),
                    ...myTasks.map((t) => ({
                      key: `task-${t.id}`,
                      label: t.title,
                      sublabel: `${t.projectName || 'Project'} • ${t.priority}`,
                      category: 'Task',
                      onSelect: () => updateRouteState('my-tasks'),
                    })),
                    ...files.map((f) => ({
                      key: `file-${f.id}`,
                      label: f.fileName,
                      sublabel: f.mimeType || 'Vault File',
                      category: 'File',
                      onSelect: () => updateRouteState('vault'),
                    })),
                    ...chatMembers.map((m) => ({
                      key: `person-${m.id}`,
                      label: m.displayName,
                      sublabel: m.email,
                      category: 'Person',
                      onSelect: () => updateRouteState('team'),
                    })),
                    ...chatChannels.map((c: any) => ({
                      key: `chan-${c.id}`,
                      label: c.isDm ? c.name : `#${c.name}`,
                      sublabel: c.topic || 'Channel',
                      category: 'Channel',
                      onSelect: () => {
                        setDefaultChannelId(c.id);
                        loadChannelMessages(c.id);
                        updateRouteState('chat');
                      },
                    })),
                    ...[
                      { label: 'Dashboard Overview', category: 'Page', tab: 'dashboard' as WorkspaceTab },
                      { label: 'Projects Directory', category: 'Page', tab: 'projects' as WorkspaceTab },
                      { label: 'My Tasks Queue', category: 'Page', tab: 'my-tasks' as WorkspaceTab },
                      { label: 'Inbox & Notifications', category: 'Page', tab: 'inbox' as WorkspaceTab },
                      { label: 'Team & Permissions', category: 'Page', tab: 'team' as WorkspaceTab },
                      { label: 'Client Management', category: 'Page', tab: 'clients' as WorkspaceTab },
                      { label: 'Team Chat', category: 'Page', tab: 'chat' as WorkspaceTab },
                      { label: 'Video Meetings', category: 'Page', tab: 'meetings' as WorkspaceTab },
                      { label: 'Knowledge Base', category: 'Page', tab: 'knowledge' as WorkspaceTab },
                      { label: 'Activity Feed', category: 'Page', tab: 'activity' as WorkspaceTab },
                      { label: 'Files & Vault', category: 'Page', tab: 'vault' as WorkspaceTab },
                      { label: 'Time Tracking', category: 'Page', tab: 'time-tracking' as WorkspaceTab },
                      { label: 'Reports & Analytics', category: 'Page', tab: 'reports' as WorkspaceTab },
                      { label: 'Automation Rules', category: 'Page', tab: 'automations' as WorkspaceTab },
                      { label: 'Billing & Plan', category: 'Page', tab: 'billing' as WorkspaceTab },
                      { label: 'Security & Passkeys', category: 'Page', tab: 'security' as WorkspaceTab },
                      { label: 'Organization Settings', category: 'Page', tab: 'settings' as WorkspaceTab },
                      { label: 'Profile & Preferences', category: 'Account', tab: 'profile' as WorkspaceTab },
                    ].map((p) => ({
                      key: `nav-${p.tab}`,
                      label: p.label,
                      category: p.category,
                      onSelect: () => updateRouteState(p.tab),
                    })),
                  ];

                  const matched = entries.filter(
                    (item) =>
                      !q ||
                      item.label.toLowerCase().includes(q) ||
                      (item.sublabel && item.sublabel.toLowerCase().includes(q)) ||
                      item.category.toLowerCase().includes(q)
                  );

                  if (matched.length === 0) {
                    return (
                      <div className="py-8 text-center text-slate-400">
                        No matching projects, tasks, files, people, or pages found.
                      </div>
                    );
                  }

                  return matched.slice(0, 20).map((item) => (
                    <button
                      key={item.key}
                      onClick={() => {
                        item.onSelect();
                        setShowCommandPalette(false);
                        setCommandQuery('');
                      }}
                      className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-indigo-50 flex items-center justify-between gap-3 transition cursor-pointer"
                    >
                      <div className="min-w-0">
                        <span className="font-semibold text-slate-800 block truncate">{item.label}</span>
                        {item.sublabel && (
                          <span className="text-[11px] text-slate-400 block truncate">{item.sublabel}</span>
                        )}
                      </div>
                      <span className="shrink-0 text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full uppercase">
                        {item.category}
                      </span>
                    </button>
                  ));
                })()}
              </div>
            </div>
          </div>
        )}

        {/* Global Notification Drawer */}
        {showNotificationsDrawer && (
          <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-xs">
            <div className="w-full max-w-sm bg-white h-full shadow-2xl border-l border-slate-200 p-5 flex flex-col">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-900">Notifications</h3>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))}
                    className="text-[11px] font-semibold text-indigo-600 hover:underline"
                  >
                    Mark all read
                  </button>
                  <button onClick={() => setShowNotificationsDrawer(false)} className="text-slate-400 hover:text-slate-700 text-xs">
                    ✕
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto py-3 space-y-2.5">
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => {
                      setNotifications((prev) => prev.map((item) => (item.id === n.id ? { ...item, unread: false } : item)));
                      updateRouteState(n.target);
                      setShowNotificationsDrawer(false);
                    }}
                    className={`w-full text-left p-3.5 rounded-xl border transition ${n.unread ? 'bg-indigo-50/50 border-indigo-200' : 'bg-white border-slate-200/80 hover:bg-slate-50'
                      }`}
                  >
                    <div className="text-xs font-semibold text-slate-900">{n.title}</div>
                    <div className="text-[10px] text-slate-400 mt-1">{n.time}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 01: DASHBOARD (Matching Image 1) */}
        {activeTab === 'dashboard' && (
          <div className="p-6">
            <DashboardView
              projects={projects}
              sections={sections}
              workspaceName={activeWorkspaceName}
              currentUser={sessionUser}
              userRole={userRoles[0]}
              onOpenProjectWorkspace={(id) => openProjectWorkspace(id)}
              onOpenMyTasks={() => updateRouteState('my-tasks')}
              onOpenNewProjectModal={() => setIsNewProjectModalOpen(true)}
            />
          </div>
        )}

        {/* VIEW 02: PROJECTS (Matching Image 2) */}
        {activeTab === 'projects' && (
          <div className="p-6">
            <ProjectsView
              backendProjects={projects}
              onOpenProjectWorkspace={(id) => openProjectWorkspace(id)}
              onOpenNewProjectModal={() => setIsNewProjectModalOpen(true)}
              onEditProject={async (id, data) => {
                const res = await fetch(`${API_BASE_URL}/api/v1/projects/${id}`, {
                  method: 'PATCH',
                  credentials: 'include',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(data),
                });
                if (res.ok) await loadBoard();
              }}
              onArchiveProject={async (id, archived) => {
                const res = await fetch(`${API_BASE_URL}/api/v1/projects/${id}/archive`, {
                  method: 'POST',
                  credentials: 'include',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ archived }),
                });
                if (res.ok) await loadBoard();
              }}
              onDuplicateProject={async (id) => {
                const res = await fetch(`${API_BASE_URL}/api/v1/projects/${id}/duplicate`, {
                  method: 'POST',
                  credentials: 'include',
                  headers: { 'x-user-id': sessionUser?.id || '810dac41-488b-4168-9909-d5326672a839' },
                });
                if (res.ok) await loadBoard();
              }}
            />
          </div>
        )}

        {/* VIEW 03: PROJECT WORKSPACE — Full-featured with Kanban, Gantt, Capacity, Overview, Resources & Activity */}
        {activeTab === 'tasks' && (
          <div className="p-6">
            <ProjectWorkspaceView
              projectTitle={projectTitle}
              projectId={projectId}
              workspaceName={activeWorkspaceName}
              ownerName={sessionUser?.displayName || 'Workspace Owner'}
              sections={sections}
              vaultFiles={files}
              onMoveTask={handleMoveTask}
              onInviteClick={() => updateRouteState('team')}
              onOpenVault={() => updateRouteState('vault')}
              onApplyWorkflow={async (workflowTemplate, stages) => {
                if (!projectId) return;
                const res = await fetch(`${API_BASE_URL}/api/v1/projects/${projectId}/workflow`, {
                  method: 'PUT',
                  credentials: 'include',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ workflowTemplate, stages }),
                });
                if (res.ok) await loadBoard();
              }}
              onDownloadVaultFile={async (fileId, fileName) => {
                const res = await fetch(`${API_BASE_URL}/api/v1/resources/files/${fileId}/content?download=1`);
                if (!res.ok) return;
                const blob = await res.blob();
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = fileName;
                document.body.appendChild(a);
                a.click();
                a.remove();
                URL.revokeObjectURL(url);
              }}
              onCreateTask={async (task) => {
                try {
                  const defaultSection = sections[0];
                  const res = await fetch(`${API_BASE_URL}/api/v1/projects/${projectId}/tasks`, {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      'x-workspace-id': workspaceId,
                      'x-user-id': '810dac41-488b-4168-9909-d5326672a839',
                    },
                    body: JSON.stringify({
                      title: task.title,
                      description: task.description,
                      priority: task.priority,
                      sectionId: task.sectionId || defaultSection?.id,
                    }),
                  });
                  if (res.ok) loadBoard();
                } catch (e) {
                  console.error('Error creating task from workspace:', e);
                }
              }}
              onOpenGlobalNewTask={() => setIsModalOpen(true)}
            />
          </div>
        )}

        {/* VIEW 04: MY TASKS */}
        {activeTab === 'my-tasks' && (
          <div className="p-6">
            <MyTasksView
              backendTasks={myTasks}
              projects={projects}
              onOpenProjectWorkspace={() => updateRouteState('tasks')}
              onToggleTaskDone={async (taskId, completed) => {
                const res = await fetch(`${API_BASE_URL}/api/v1/projects/tasks/${taskId}`, {
                  method: 'PATCH',
                  headers: {
                    'Content-Type': 'application/json',
                    'x-workspace-id': workspaceId,
                  },
                  body: JSON.stringify({ completed }),
                });
                if (res.ok) await loadBoard();
              }}
              onCreateTask={async ({ projectId: targetProjId, title, priority }) => {
                const res = await fetch(`${API_BASE_URL}/api/v1/projects/${targetProjId}/tasks`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'x-workspace-id': workspaceId,
                    'x-user-id': sessionUser?.id || '810dac41-488b-4168-9909-d5326672a839',
                  },
                  body: JSON.stringify({
                    title,
                    priority,
                  }),
                });
                if (res.ok) await loadBoard();
              }}
            />
          </div>
        )}

        {/* VIEW 05: TEAM */}
        {activeTab === 'team' && (
          <div className="p-6">
            <TeamView
              currentUser={sessionUser}
              projectCount={projects.length}
              organizationId={orgId}
              apiBaseUrl={API_BASE_URL}
            />
          </div>
        )}

        {/* VIEW 06: TEAM CHAT */}
        {activeTab === 'chat' && (
          <div className="p-6">
            <TeamChatView
              backendChannels={chatChannels}
              activeChannelId={defaultChannelId}
              unreadByChannel={unreadByChannel}
              chatMembers={chatMembers}
              typingUserName={typingUserName}
              onSelectChannel={(channelId) => {
                setDefaultChannelId(channelId);
                setUnreadByChannel((prev) => ({ ...prev, [channelId]: 0 }));
                loadChannelMessages(channelId);
                if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && sessionUser?.id) {
                  wsRef.current.send(
                    `42/realtime,${JSON.stringify([
                      'chat:read_receipt',
                      {
                        channelId,
                        userId: sessionUser.id,
                        lastReadAt: new Date().toISOString(),
                      },
                    ])}`,
                  );
                }
              }}
              onCreateChannel={async (name, topic, isPrivate, options) => {
                const res = await fetch(`${API_BASE_URL}/api/v1/collaboration/channels`, {
                  method: 'POST',
                  credentials: 'include',
                  headers: {
                    'Content-Type': 'application/json',
                    'x-workspace-id': workspaceId,
                  },
                  body: JSON.stringify({ name, topic, isPrivate, ...options }),
                });
                if (res.ok) {
                  const created = await res.json();
                  setChatChannels((prev) => [...prev, created]);
                  setDefaultChannelId(created.id);
                  setMessages([]);
                }
              }}
              onUpdateChannelSettings={async (channelId, settings) => {
                const res = await fetch(
                  `${API_BASE_URL}/api/v1/collaboration/channels/${channelId}/settings`,
                  {
                    method: 'PATCH',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(settings),
                  },
                );
                if (res.ok) {
                  const updated = await res.json();
                  setChatChannels((prev) =>
                    prev.map((c) => (c.id === channelId ? { ...c, ...updated } : c)),
                  );
                }
              }}
              onStartDm={async (targetUserId) => {
                const res = await fetch(`${API_BASE_URL}/api/v1/collaboration/dm`, {
                  method: 'POST',
                  credentials: 'include',
                  headers: {
                    'Content-Type': 'application/json',
                    'x-workspace-id': workspaceId,
                  },
                  body: JSON.stringify({ targetUserId }),
                });
                if (res.ok) {
                  const dm = await res.json();
                  setChatChannels((prev) => (prev.some((c) => c.id === dm.id) ? prev : [...prev, dm]));
                  setDefaultChannelId(dm.id);
                  loadChannelMessages(dm.id);
                }
              }}
              backendMessages={messages}
              currentUser={sessionUser}
              canModerateChat={userRoles.some((r) =>
                ['ORGANIZATION_OWNER', 'WORKSPACE_ADMIN', 'PROJECT_MANAGER'].includes(r),
              )}
              onTyping={(isTyping) => {
                if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && defaultChannelId) {
                  wsRef.current.send(
                    `42/realtime,${JSON.stringify([
                      'chat:typing',
                      {
                        channelId: defaultChannelId,
                        userId: sessionUser?.id || '',
                        userName: sessionUser?.displayName || 'Teammate',
                        isTyping,
                      },
                    ])}`,
                  );
                }
              }}
              onDeleteChannel={async (channelId) => {
                const res = await fetch(
                  `${API_BASE_URL}/api/v1/collaboration/channels/${channelId}`,
                  {
                    method: 'DELETE',
                    credentials: 'include',
                  },
                );
                if (res.ok) {
                  const remaining = chatChannels.filter((c) => c.id !== channelId);
                  setChatChannels(remaining);
                  const fallbackId = remaining[0]?.id || '';
                  setDefaultChannelId(fallbackId);
                  if (fallbackId) loadChannelMessages(fallbackId);
                  else setMessages([]);
                }
              }}
              onEditMessage={async (messageId, content) => {
                const res = await fetch(
                  `${API_BASE_URL}/api/v1/collaboration/messages/${messageId}`,
                  {
                    method: 'PATCH',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ content }),
                  },
                );
                if (res.ok) {
                  const updated = await res.json();
                  setMessages((prev) => prev.map((m) => (m.id === messageId ? updated : m)));
                }
              }}
              onToggleReaction={async (messageId, emoji) => {
                const res = await fetch(
                  `${API_BASE_URL}/api/v1/collaboration/messages/${messageId}/reactions`,
                  {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ emoji }),
                  },
                );
                if (res.ok) {
                  const updated = await res.json();
                  setMessages((prev) => prev.map((m) => (m.id === messageId ? updated : m)));
                }
              }}
              onTogglePin={async (messageId) => {
                const res = await fetch(
                  `${API_BASE_URL}/api/v1/collaboration/messages/${messageId}/pin`,
                  {
                    method: 'POST',
                    credentials: 'include',
                  },
                );
                if (res.ok) {
                  const updated = await res.json();
                  setMessages((prev) => prev.map((m) => (m.id === messageId ? updated : m)));
                }
              }}
              onDeleteMessage={async (messageId) => {
                const res = await fetch(
                  `${API_BASE_URL}/api/v1/collaboration/messages/${messageId}`,
                  {
                    method: 'DELETE',
                    credentials: 'include',
                  },
                );
                if (res.ok) {
                  setMessages((prev) => prev.filter((m) => m.id !== messageId));
                }
              }}
              onSendBackendMessage={async (content: string, options) => {
                if (!defaultChannelId) return;
                try {
                  const res = await fetch(`${API_BASE_URL}/api/v1/collaboration/channels/${defaultChannelId}/messages`, {
                    method: 'POST',
                    credentials: 'include',
                    headers: {
                      'Content-Type': 'application/json',
                      'x-workspace-id': workspaceId,
                      ...(sessionUser?.id ? { 'x-user-id': sessionUser.id } : {}),
                    },
                    body: JSON.stringify({
                      content,
                      attachments: options?.attachments,
                      replyTo: options?.replyTo,
                    }),
                  });
                  if (res.ok) {
                    const newMsg = await res.json();
                    setMessages((prev) =>
                      prev.some((m) => m.id === newMsg.id) ? prev : [...prev, newMsg],
                    );
                  }
                } catch (e) {
                  console.error('Chat send error:', e);
                }
              }}
            />
          </div>
        )}

        {/* VIEW 07: FILES & VAULT */}
        {activeTab === 'vault' && (
          <div className="p-6">
            <FilesVaultView
              backendFiles={files}
              folders={vaultFolders}
              apiBaseUrl={API_BASE_URL}
              onUploadFile={async (file: File, folderId?: string) => {
                const userId = sessionUser?.id || '810dac41-488b-4168-9909-d5326672a839';
                const headers = {
                  'Content-Type': 'application/json',
                  'x-workspace-id': workspaceId,
                  'x-user-id': userId,
                };
                const initRes = await fetch(`${API_BASE_URL}/api/v1/resources/files/upload-init`, {
                  method: 'POST',
                  headers,
                  body: JSON.stringify({
                    fileName: file.name,
                    expectedSizeBytes: file.size || 1,
                    mimeType: file.type || 'application/octet-stream',
                    folderId,
                  }),
                });
                if (!initRes.ok) {
                  throw new Error('Failed to initialize upload session.');
                }
                const initJson = await initRes.json();
                const sessionData = initJson.data;

                const putRes = await fetch(`${API_BASE_URL}${sessionData.uploadUrl}`, {
                  method: 'PUT',
                  headers: {
                    'Content-Type': file.type || 'application/octet-stream',
                  },
                  body: file,
                });
                if (!putRes.ok) {
                  throw new Error('Failed to upload file contents.');
                }

                const completeRes = await fetch(`${API_BASE_URL}/api/v1/resources/files/complete`, {
                  method: 'POST',
                  headers,
                  body: JSON.stringify({
                    sessionId: sessionData.sessionId,
                    fileName: file.name,
                    fileKey: sessionData.fileKey,
                    sizeBytes: file.size || 1,
                    mimeType: file.type || 'application/octet-stream',
                    folderId,
                  }),
                });
                if (!completeRes.ok) {
                  throw new Error('Failed to finalize file upload.');
                }
                await loadFiles();
              }}
              onDeleteFile={async (fileId: string) => {
                const res = await fetch(`${API_BASE_URL}/api/v1/resources/files/${fileId}`, {
                  method: 'DELETE',
                  headers: {
                    'x-workspace-id': workspaceId,
                    'x-user-id': sessionUser?.id || '810dac41-488b-4168-9909-d5326672a839',
                  },
                });
                if (!res.ok) throw new Error('Failed to delete file.');
                await loadFiles();
              }}
              onUpdateFile={async (fileId: string, updates: FileUpdatePayload) => {
                const res = await fetch(`${API_BASE_URL}/api/v1/resources/files/${fileId}`, {
                  method: 'PATCH',
                  headers: {
                    'Content-Type': 'application/json',
                    'x-workspace-id': workspaceId,
                    'x-user-id': sessionUser?.id || '810dac41-488b-4168-9909-d5326672a839',
                  },
                  body: JSON.stringify(updates),
                });
                if (!res.ok) throw new Error('Failed to update file permissions.');
                await loadFiles();
              }}
              onCreateFolder={async (name: string) => {
                const res = await fetch(`${API_BASE_URL}/api/v1/resources/folders`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'x-workspace-id': workspaceId,
                    'x-user-id': sessionUser?.id || '810dac41-488b-4168-9909-d5326672a839',
                  },
                  body: JSON.stringify({ name }),
                });
                if (!res.ok) {
                  const err = await res.json().catch(() => ({}));
                  throw new Error(err?.message || 'Failed to create folder.');
                }
                await loadFiles();
              }}
              onFetchFileDetails={async (fileId: string) => {
                const res = await fetch(`${API_BASE_URL}/api/v1/resources/files/${fileId}`, {
                  headers: { 'x-workspace-id': workspaceId },
                });
                if (!res.ok) return null;
                const json = await res.json();
                return json?.data || null;
              }}
              onDownloadFile={async (fileId: string, fileName: string) => {
                const reqRes = await fetch(`${API_BASE_URL}/api/v1/resources/files/${fileId}/download-requests`, {
                  method: 'POST',
                  headers: {
                    'x-workspace-id': workspaceId,
                    'x-user-id': sessionUser?.id || '810dac41-488b-4168-9909-d5326672a839',
                  },
                });
                if (!reqRes.ok) throw new Error('Could not authorize download.');
                const reqJson = await reqRes.json();
                const contentUrl = `${API_BASE_URL}${reqJson.data.downloadUrl}?download=1`;
                const fileRes = await fetch(contentUrl);
                if (!fileRes.ok) {
                  const errJson = await fileRes.json().catch(() => ({}));
                  throw new Error(errJson?.message || 'File content is not available for download.');
                }
                const blob = await fileRes.blob();
                const objectUrl = URL.createObjectURL(blob);
                const anchor = document.createElement('a');
                anchor.href = objectUrl;
                anchor.download = fileName;
                document.body.appendChild(anchor);
                anchor.click();
                anchor.remove();
                URL.revokeObjectURL(objectUrl);
              }}
            />
          </div>
        )}

        {/* VIEW 08: AUTOMATION RULES */}
        {activeTab === 'automations' && (
          <div className="p-6">
            <AutomationRulesView
              organizationId={orgId}
              workspaceId={workspaceId}
              apiBaseUrl={API_BASE_URL}
              backendRules={rules}
              logs={automationLogs}
              onRefreshLogs={loadRules}
              onCreateRule={async (payload: AutomationRulePayload) => {
                const res = await fetch(`${API_BASE_URL}/api/v1/automation/rules`, {
                  method: 'POST',
                  credentials: 'include',
                  headers: {
                    'Content-Type': 'application/json',
                    'x-workspace-id': workspaceId,
                  },
                  body: JSON.stringify({
                    triggerEvent: payload.triggerEvent,
                    conditions: buildConditionsFromKey(payload.conditionKey),
                    actions: buildActionsFromPayload(payload),
                  }),
                });
                if (!res.ok) throw new Error('Failed to create automation rule.');
                await loadRules();
              }}
              onUpdateRule={async (ruleId: string, payload: AutomationRulePayload) => {
                const res = await fetch(`${API_BASE_URL}/api/v1/automation/rules/${ruleId}`, {
                  method: 'PATCH',
                  credentials: 'include',
                  headers: {
                    'Content-Type': 'application/json',
                    'x-workspace-id': workspaceId,
                  },
                  body: JSON.stringify({
                    triggerEvent: payload.triggerEvent,
                    conditions: buildConditionsFromKey(payload.conditionKey),
                    actions: buildActionsFromPayload(payload),
                  }),
                });
                if (!res.ok) throw new Error('Failed to update automation rule.');
                await loadRules();
              }}
              onToggleRule={async (ruleId: string) => {
                const res = await fetch(`${API_BASE_URL}/api/v1/automation/rules/${ruleId}/toggle`, {
                  method: 'PATCH',
                  credentials: 'include',
                  headers: { 'x-workspace-id': workspaceId },
                });
                if (!res.ok) throw new Error('Failed to toggle automation rule.');
                await loadRules();
              }}
              onDeleteRule={async (ruleId: string) => {
                const res = await fetch(`${API_BASE_URL}/api/v1/automation/rules/${ruleId}`, {
                  method: 'DELETE',
                  credentials: 'include',
                  headers: { 'x-workspace-id': workspaceId },
                });
                if (!res.ok) throw new Error('Failed to delete automation rule.');
                await loadRules();
              }}
              onTestTrigger={async (eventName: string, payload?: Record<string, any>) => {
                const res = await fetch(`${API_BASE_URL}/api/v1/automation/test-trigger`, {
                  method: 'POST',
                  credentials: 'include',
                  headers: {
                    'Content-Type': 'application/json',
                    'x-workspace-id': workspaceId,
                  },
                  body: JSON.stringify({ eventName, payload: payload || {} }),
                });
                if (!res.ok) throw new Error('Failed to evaluate test trigger.');
                const data = await res.json();
                await loadRules();
                return data;
              }}
            />
          </div>
        )}

        {/* VIEW 08b: INBOX & NOTIFICATIONS */}
        {activeTab === 'inbox' && (
          <div className="p-6">
            <InboxView
              notifications={notifications.map((n) => ({
                id: n.id,
                title: n.title,
                body: `Navigate to ${n.target} to view details.`,
                time: n.time,
                read: !n.unread,
                targetTab: (['dashboard', 'projects', 'tasks', 'my-tasks', 'chat', 'vault'].includes(n.target)
                  ? n.target
                  : 'dashboard') as 'dashboard' | 'projects' | 'tasks' | 'my-tasks' | 'chat' | 'vault',
              }))}
              onMarkRead={(id) =>
                setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)))
              }
              onMarkAllRead={() =>
                setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
              }
              onNavigate={(tab) => updateRouteState(tab)}
            />
          </div>
        )}

        {/* VIEW 08c: REPORTS & ANALYTICS */}
        {activeTab === 'reports' && (
          <div className="p-6">
            <ReportsAnalyticsView
              organizationId={orgId}
              apiBaseUrl={API_BASE_URL}
              projects={projects}
              tasks={myTasks}
            />
          </div>
        )}

        {/* VIEW 08d: VIDEO MEETINGS */}
        {activeTab === 'meetings' && (
          <div className="p-6">
            <VideoMeetingsView
              workspaceId={workspaceId}
              currentUserName={sessionUser?.displayName || 'Workspace Member'}
              teamMembers={chatMembers}
            />
          </div>
        )}

        {/* VIEW 08e: KNOWLEDGE BASE */}
        {activeTab === 'knowledge' && (
          <div className="p-6">
            <KnowledgeBaseView
              workspaceId={workspaceId}
              currentUserName={sessionUser?.displayName || 'Workspace Member'}
            />
          </div>
        )}

        {/* VIEW 08f: ACTIVITY FEED */}
        {activeTab === 'activity' && (
          <div className="p-6">
            <ActivityFeedView
              projects={projects}
              tasks={myTasks}
              files={files}
              currentUserName={sessionUser?.displayName || 'Workspace Member'}
              onNavigate={(tab) => updateRouteState(tab)}
            />
          </div>
        )}

        {/* VIEW 08g: TIME TRACKING */}
        {activeTab === 'time-tracking' && (
          <div className="p-6">
            <TimeTrackingView
              workspaceId={workspaceId}
              currentUserName={sessionUser?.displayName || 'Workspace Member'}
              projects={projects}
              tasks={myTasks}
              elapsedSeconds={elapsedSeconds}
              activeTimer={activeTimer}
              onToggleTimer={toggleTimer}
              onResetTimer={() => setElapsedSeconds(0)}
            />
          </div>
        )}

        {/* VIEW 08g-2: RESOURCE MANAGEMENT */}
        {activeTab === 'resources' && (
          <div className="p-6">
            <ResourceManagementView
              workspaceId={workspaceId}
              apiBaseUrl={API_BASE_URL}
              projects={projects}
              currentUserName={sessionUser?.displayName || 'Workspace Member'}
            />
          </div>
        )}

        {/* VIEW 08h: CLIENT MANAGEMENT */}
        {activeTab === 'clients' && (
          <div className="p-6">
            <ClientsView
              workspaceId={workspaceId}
              apiBaseUrl={API_BASE_URL}
              portalBaseUrl={PORTAL_URL}
              onOpenInviteModal={() => {
                setCpProjectId(projectId || projects[0]?.id || '');
                setCpStatus(null);
                setCpInviteInfo(null);
                setCpCopied(null);
                setShowClientPortalModal(true);
              }}
            />
          </div>
        )}

        {/* VIEW 09: BILLING & PLAN */}
        {activeTab === 'billing' && (
          <div className="p-6">
            <BillingPlanView
              billing={billing}
              canManageBilling={Boolean(capabilities['billing.manage'])}
              onUpgradePlan={handleUpgradePlan}
              onCancelSubscription={async () => {
                const res = await fetch(`${API_BASE_URL}/api/v1/billing/cancel`, {
                  method: 'POST',
                  credentials: 'include',
                  headers: { 'x-organization-id': orgId },
                });
                if (!res.ok) throw new Error('Failed to cancel subscription.');
                const updated = await res.json();
                if (updated?.tier) setBilling(updated);
                else await loadBilling();
              }}
              onUpdateBillingEmail={async (billingEmail: string) => {
                const res = await fetch(`${API_BASE_URL}/api/v1/billing/account`, {
                  method: 'PATCH',
                  credentials: 'include',
                  headers: {
                    'Content-Type': 'application/json',
                    'x-organization-id': orgId,
                  },
                  body: JSON.stringify({ billingEmail }),
                });
                if (!res.ok) throw new Error('Failed to update billing email.');
                await loadBilling();
              }}
              onDownloadInvoice={async (invoiceId: string, invoiceNumber: string) => {
                const res = await fetch(`${API_BASE_URL}/api/v1/billing/invoices/${invoiceId}/receipt`, {
                  credentials: 'include',
                });
                if (!res.ok) throw new Error('Failed to download invoice receipt.');
                const blob = await res.blob();
                const url = URL.createObjectURL(blob);
                const anchor = document.createElement('a');
                anchor.href = url;
                anchor.download = `${invoiceNumber}.pdf`;
                document.body.appendChild(anchor);
                anchor.click();
                anchor.remove();
                URL.revokeObjectURL(url);
              }}
            />
          </div>
        )}

        {/* VIEW 10: SECURITY & PASSKEYS */}
        {activeTab === 'security' && (
          <div className="p-6">
            <SecurityPasskeysView
              passkeys={securityOverview.passkeys}
              mfa={securityOverview.mfa}
              sessions={securityOverview.sessions}
              recoveryEmail={securityOverview.recoveryEmail || sessionUser?.email || ''}
              activityLog={securityOverview.activityLog}
              isRegisteringKey={isRegisteringKey}
              onRegisterPasskey={handleRegisterPasskey}
              onRevokePasskey={async (passkeyId: string) => {
                const userId = sessionUser?.id || '810dac41-488b-4168-9909-d5326672a839';
                const res = await fetch(`${API_BASE_URL}/api/v1/auth/passkeys/${passkeyId}`, {
                  method: 'DELETE',
                  headers: { 'x-user-id': userId },
                });
                if (!res.ok) throw new Error('Failed to remove passkey.');
                await loadSecurity();
              }}
              onToggleMfa={async (factorType: 'PUSH' | 'TOTP' | 'SMS') => {
                const userId = sessionUser?.id || '810dac41-488b-4168-9909-d5326672a839';
                const res = await fetch(`${API_BASE_URL}/api/v1/auth/mfa/toggle`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'x-user-id': userId,
                  },
                  body: JSON.stringify({ factorType }),
                });
                if (!res.ok) throw new Error('Failed to toggle 2FA method.');
                await loadSecurity();
              }}
              onRevokeSession={async (sessionId: string) => {
                const userId = sessionUser?.id || '810dac41-488b-4168-9909-d5326672a839';
                const res = await fetch(`${API_BASE_URL}/api/v1/auth/sessions/${sessionId}`, {
                  method: 'DELETE',
                  headers: { 'x-user-id': userId },
                });
                if (!res.ok) throw new Error('Failed to revoke session.');
                await loadSecurity();
              }}
              onRevokeOtherSessions={async () => {
                const userId = sessionUser?.id || '810dac41-488b-4168-9909-d5326672a839';
                const res = await fetch(`${API_BASE_URL}/api/v1/auth/sessions/revoke-others`, {
                  method: 'POST',
                  credentials: 'include',
                  headers: { 'x-user-id': userId },
                });
                if (!res.ok) throw new Error('Failed to revoke other sessions.');
                await loadSecurity();
              }}
              onChangePassword={async (currentPassword: string, newPassword: string) => {
                const userId = sessionUser?.id || '810dac41-488b-4168-9909-d5326672a839';
                const res = await fetch(`${API_BASE_URL}/api/v1/auth/password/change`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'x-user-id': userId,
                  },
                  body: JSON.stringify({ currentPassword, newPassword }),
                });
                if (!res.ok) {
                  const err = await res.json().catch(() => ({}));
                  throw new Error(err?.detail || err?.message || 'Failed to update password.');
                }
                await loadSecurity();
              }}
            />
          </div>
        )}

        {/* VIEW 11: WORKSPACE SETTINGS */}
        {activeTab === 'settings' && (
          <div className="p-6">
            <SettingsView
              organizationId={orgId}
              workspaceId={workspaceId}
              workspaceName={activeWorkspaceName}
              apiBaseUrl={API_BASE_URL}
              onOrganizationUpdated={(_orgName, wsName) => {
                if (wsName) setActiveWorkspaceName(wsName);
              }}
              isAdmin={
                userRoles.includes('ORGANIZATION_OWNER') ||
                userRoles.includes('WORKSPACE_ADMIN')
              }
              onNavigateTab={(tab) => updateRouteState(tab)}
            />
          </div>
        )}

        {/* VIEW 12: PROFILE & PREFERENCES */}
        {activeTab === 'profile' && (
          <div className="p-6">
            <ProfileView
              workspaceName={activeWorkspaceName}
              userRoles={userRoles}
              userId={sessionUser?.id || '810dac41-488b-4168-9909-d5326672a839'}
              apiBaseUrl={API_BASE_URL}
              onProfileUpdated={(displayName) => {
                setSessionUser((prev) => (prev ? { ...prev, displayName } : prev));
              }}
            />
          </div>
        )}
      </main>

      {/* Client Portal Share & Deliverable Publish Modal */}
      {showClientPortalModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">Publish to Client Portal</h3>
                <p className="text-[11px] text-slate-500">
                  Invite a client reviewer and publish a deliverable for your selected project.
                </p>
              </div>
              <button
                onClick={() => setShowClientPortalModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm"
              >
                ✕
              </button>
            </div>

            {cpStatus && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs space-y-2.5">
                <p className="font-semibold">{cpStatus}</p>
                {cpInviteInfo && (
                  <div className="space-y-2 pt-2 border-t border-emerald-200/80">
                    <div className="flex items-center justify-between gap-2 bg-white border border-emerald-200 rounded-lg px-2.5 py-1.5">
                      <div className="min-w-0">
                        <span className="text-[10px] uppercase tracking-wider text-slate-500 block">Invitation ID</span>
                        <span className="font-mono text-[11px] text-slate-900 truncate block">{cpInviteInfo.contactId}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(cpInviteInfo.contactId);
                          setCpCopied('id');
                          setTimeout(() => setCpCopied(null), 2000);
                        }}
                        className="shrink-0 px-2.5 py-1 rounded-md bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-semibold text-[11px] cursor-pointer"
                      >
                        {cpCopied === 'id' ? 'Copied' : 'Copy ID'}
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2 bg-white border border-emerald-200 rounded-lg px-2.5 py-1.5">
                      <div className="min-w-0">
                        <span className="text-[10px] uppercase tracking-wider text-slate-500 block">Invitation Link</span>
                        <span className="font-mono text-[11px] text-slate-900 truncate block">{cpInviteInfo.inviteUrl}</span>
                      </div>
                      <div className="shrink-0 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(cpInviteInfo.inviteUrl);
                            setCpCopied('link');
                            setTimeout(() => setCpCopied(null), 2000);
                          }}
                          className="px-2.5 py-1 rounded-md bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-semibold text-[11px] cursor-pointer"
                        >
                          {cpCopied === 'link' ? 'Copied' : 'Copy Link'}
                        </button>
                        <a
                          href={cpInviteInfo.inviteUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-[11px]"
                        >
                          Open
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const targetProj = cpProjectId || projectId || projects[0]?.id;
                if (!targetProj || !cpContactEmail.trim()) return;
                setCpBusy(true);
                setCpStatus(null);
                setCpInviteInfo(null);
                try {
                  const invRes = await fetch(`${API_BASE_URL}/api/v1/client/contacts/invite`, {
                    method: 'POST',
                    credentials: 'include',
                    headers: {
                      'Content-Type': 'application/json',
                      'x-workspace-id': workspaceId,
                    },
                    body: JSON.stringify({
                      clientName: cpClientName.trim() || `${activeWorkspaceName} Client`,
                      fullName: cpContactName.trim() || cpContactEmail.split('@')[0],
                      email: cpContactEmail.trim(),
                      projectId: targetProj,
                      role: 'REVIEWER',
                    }),
                  });
                  if (!invRes.ok) throw new Error('Failed to invite client contact.');
                  const invData = await invRes.json();
                  const generatedContactId = invData?.id || invData?.contactId;

                  if (cpDeliverableTitle.trim()) {
                    const delivRes = await fetch(`${API_BASE_URL}/api/v1/client/deliverables`, {
                      method: 'POST',
                      credentials: 'include',
                      headers: {
                        'Content-Type': 'application/json',
                        'x-workspace-id': workspaceId,
                      },
                      body: JSON.stringify({
                        projectId: targetProj,
                        title: cpDeliverableTitle.trim(),
                        description: cpDeliverableNotes.trim() || 'Published from workspace',
                      }),
                    });
                    if (delivRes.ok) {
                      const deliv = await delivRes.json();
                      await fetch(`${API_BASE_URL}/api/v1/client/deliverables/submit-version`, {
                        method: 'POST',
                        credentials: 'include',
                        headers: {
                          'Content-Type': 'application/json',
                          'x-workspace-id': workspaceId,
                        },
                        body: JSON.stringify({
                          deliverableId: deliv.id,
                          versionNumber: 1,
                          fileKey: `deliverables/${deliv.id}-v1.pdf`,
                          checksumSha256: `sha256-${Date.now()}`,
                          title: cpDeliverableTitle.trim(),
                          notes: cpDeliverableNotes.trim() || 'Ready for client review',
                        }),
                      });
                    }
                  }
                  if (generatedContactId) {
                    setCpInviteInfo({
                      contactId: generatedContactId,
                      inviteUrl: `${PORTAL_URL}/accept-invite?contactId=${encodeURIComponent(generatedContactId)}`,
                      email: cpContactEmail.trim(),
                    });
                  }
                  setCpStatus(`Shared project & deliverable with ${cpContactEmail.trim()} in Client Portal.`);
                  setCpDeliverableTitle('');
                  setCpDeliverableNotes('');
                } catch (err: any) {
                  setCpStatus(err?.message || 'Could not publish to Client Portal.');
                } finally {
                  setCpBusy(false);
                }
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Project</label>
                <select
                  value={cpProjectId || projectId || projects[0]?.id || ''}
                  onChange={(e) => setCpProjectId(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-white"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Client Company</label>
                  <input
                    type="text"
                    value={cpClientName}
                    onChange={(e) => setCpClientName(e.target.value)}
                    placeholder="Enter client company name"
                    className="w-full border border-slate-200 rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Client Name</label>
                  <input
                    type="text"
                    value={cpContactName}
                    onChange={(e) => setCpContactName(e.target.value)}
                    placeholder="Enter client contact name"
                    className="w-full border border-slate-200 rounded-xl px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Client Email *</label>
                <input
                  type="email"
                  required
                  value={cpContactEmail}
                  onChange={(e) => setCpContactEmail(e.target.value)}
                  placeholder="Enter client email address"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Deliverable Title (Optional)</label>
                <input
                  type="text"
                  value={cpDeliverableTitle}
                  onChange={(e) => setCpDeliverableTitle(e.target.value)}
                  placeholder="Enter deliverable title"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Release Notes</label>
                <input
                  type="text"
                  value={cpDeliverableNotes}
                  onChange={(e) => setCpDeliverableNotes(e.target.value)}
                  placeholder="Enter release notes for the client"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowClientPortalModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={cpBusy || projects.length === 0}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold"
                >
                  {cpBusy ? 'Publishing...' : 'Share & Publish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
