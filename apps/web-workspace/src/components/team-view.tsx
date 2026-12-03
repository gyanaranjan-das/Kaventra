'use client';

import React, { useState } from 'react';

type TeamTab = 'members' | 'teams' | 'invitations' | 'roles';

interface CollaborativeTeam {
  id: string;
  name: string;
  description: string;
  leadName: string;
  memberNames: string[];
}
type RoleKey =
  | 'ORGANIZATION_OWNER'
  | 'WORKSPACE_ADMIN'
  | 'PROJECT_MANAGER'
  | 'WORKSPACE_MEMBER'
  | 'WORKSPACE_VIEWER';

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: RoleKey;
  status: 'Active' | 'Suspended';
  joined: string;
  department: string;
  projectsCount: number;
  avatar: string;
}

interface PendingInvitation {
  id: string;
  email: string;
  role: RoleKey;
  invitedBy: string;
  sentAt: string;
  expiresIn: string;
}

const ROLE_LABELS: Record<RoleKey, string> = {
  ORGANIZATION_OWNER: 'Owner',
  WORKSPACE_ADMIN: 'Admin',
  PROJECT_MANAGER: 'Project Manager',
  WORKSPACE_MEMBER: 'Member',
  WORKSPACE_VIEWER: 'Viewer',
};

const ROLE_BADGE_STYLES: Record<RoleKey, string> = {
  ORGANIZATION_OWNER: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  WORKSPACE_ADMIN: 'bg-blue-50 text-blue-700 border-blue-200',
  PROJECT_MANAGER: 'bg-purple-50 text-purple-700 border-purple-200',
  WORKSPACE_MEMBER: 'bg-slate-100 text-slate-700 border-slate-200',
  WORKSPACE_VIEWER: 'bg-slate-50 text-slate-500 border-slate-200',
};

const PERMISSION_MATRIX: Array<{
  role: RoleKey;
  description: string;
  permissions: {
    projects: string;
    tasks: string;
    team: string;
    vault: string;
    automations: string;
    billing: string;
  };
}> = [
  {
    role: 'ORGANIZATION_OWNER',
    description: 'Full organizational control including billing, security policies, and workspace deletion.',
    permissions: {
      projects: 'Full Access',
      tasks: 'Full Access',
      team: 'Manage & Remove',
      vault: 'Full Access',
      automations: 'Create & Edit',
      billing: 'Manage Plan',
    },
  },
  {
    role: 'WORKSPACE_ADMIN',
    description: 'Operational administrator for projects, team invitations, vault files, and automations.',
    permissions: {
      projects: 'Full Access',
      tasks: 'Full Access',
      team: 'Invite & Edit Roles',
      vault: 'Full Access',
      automations: 'Create & Edit',
      billing: 'View Only',
    },
  },
  {
    role: 'PROJECT_MANAGER',
    description: 'Manages project execution, milestones, Kanban/Gantt schedules, and task assignments.',
    permissions: {
      projects: 'Create & Manage',
      tasks: 'Assign & Edit',
      team: 'View Directory',
      vault: 'Upload & Share',
      automations: 'View Rules',
      billing: 'No Access',
    },
  },
  {
    role: 'WORKSPACE_MEMBER',
    description: 'Standard contributor able to collaborate on assigned tasks, chat, and project files.',
    permissions: {
      projects: 'View Assigned',
      tasks: 'Create & Update Own',
      team: 'View Directory',
      vault: 'Upload & Download',
      automations: 'No Access',
      billing: 'No Access',
    },
  },
  {
    role: 'WORKSPACE_VIEWER',
    description: 'Read-only stakeholder access to approved project dashboards and deliverables.',
    permissions: {
      projects: 'Read Only',
      tasks: 'Read Only',
      team: 'View Directory',
      vault: 'Download Only',
      automations: 'No Access',
      billing: 'No Access',
    },
  },
];

interface TeamViewProps {
  currentUser?: { id: string; displayName: string; email: string } | null;
  projectCount?: number;
  organizationId?: string;
  apiBaseUrl?: string;
}

export function TeamView({
  currentUser,
  projectCount = 0,
  organizationId,
  apiBaseUrl = 'http://localhost:4000',
}: TeamViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<TeamTab>('members');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | RoleKey>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Active' | 'Suspended'>('ALL');

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<RoleKey>('WORKSPACE_MEMBER');
  const [inviteMessage, setInviteMessage] = useState('');

  const [customRoles, setCustomRoles] = useState<
    Array<{
      id: string;
      code: string;
      name: string;
      description?: string;
      scopeType: string;
      isSystem: boolean;
      permissions?: Array<{ permission: { resource: string; action: string } }>;
    }>
  >([]);
  const [roleName, setRoleName] = useState('');
  const [roleDesc, setRoleDesc] = useState('');
  const [roleScope, setRoleScope] = useState<'ORGANIZATION' | 'WORKSPACE'>('ORGANIZATION');
  const [selectedPerms, setSelectedPerms] = useState<string[]>(['projects.create', 'tasks.create']);
  const [roleError, setRoleError] = useState<string | null>(null);
  const [creatingRole, setCreatingRole] = useState(false);

  const loadCustomRoles = async () => {
    try {
      const res = await fetch(`${apiBaseUrl}/api/v1/authorization/roles`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setCustomRoles(data.filter((r: any) => !r.isSystem));
      }
    } catch {}
  };

  React.useEffect(() => {
    loadCustomRoles();
  }, [apiBaseUrl]);

  const teamsStorageKey = `kaventra:teams:${organizationId || 'default'}`;
  const [teams, setTeams] = useState<CollaborativeTeam[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(`kaventra:teams:${organizationId || 'default'}`);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamDesc, setNewTeamDesc] = useState('');
  const [newTeamLead, setNewTeamLead] = useState('');

  const persistTeams = (next: CollaborativeTeam[]) => {
    setTeams(next);
    try {
      localStorage.setItem(teamsStorageKey, JSON.stringify(next));
    } catch {}
  };

  const [members, setMembers] = useState<TeamMember[]>(() => [
    {
      id: currentUser?.id || 'owner-1',
      name: currentUser?.displayName || 'Workspace Owner',
      email: currentUser?.email || '',
      role: 'ORGANIZATION_OWNER',
      status: 'Active',
      joined: 'Active',
      department: 'Organization Owner',
      projectsCount: projectCount,
      avatar: '',
    },
  ]);

  React.useEffect(() => {
    if (!currentUser) return;
    setMembers((prev) =>
      prev.map((m, idx) =>
        idx === 0
          ? {
              ...m,
              id: currentUser.id,
              name: currentUser.displayName,
              email: currentUser.email,
              projectsCount: projectCount,
            }
          : m,
      ),
    );
  }, [currentUser, projectCount]);

  const [invitations, setInvitations] = useState<PendingInvitation[]>([]);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

  const loadTeamData = React.useCallback(async () => {
    if (!organizationId) return;
    try {
      const [mRes, iRes] = await Promise.all([
        fetch(`${apiBaseUrl}/api/v1/organizations/${organizationId}/members`),
        fetch(`${apiBaseUrl}/api/v1/organizations/${organizationId}/invitations`),
      ]);
      if (mRes.ok) {
        const mData = await mRes.json();
        if (Array.isArray(mData) && mData.length > 0) {
          setMembers(
            mData.map((m: any) => ({
              id: m.id,
              name: m.name,
              email: m.email,
              role: (ROLE_LABELS[m.role as RoleKey] ? m.role : 'WORKSPACE_MEMBER') as RoleKey,
              status: m.status === 'Suspended' ? 'Suspended' : 'Active',
              joined: m.joined,
              department: m.department || 'Member',
              projectsCount: m.projectsCount ?? projectCount,
              avatar: '',
            })),
          );
        }
      }
      if (iRes.ok) {
        const iData = await iRes.json();
        if (Array.isArray(iData)) setInvitations(iData);
      }
    } catch (e) {
      console.warn('Team load error:', e);
    }
  }, [organizationId, apiBaseUrl, projectCount]);

  React.useEffect(() => {
    loadTeamData();
  }, [loadTeamData]);

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    const email = inviteEmail.trim();
    if (organizationId) {
      const res = await fetch(`${apiBaseUrl}/api/v1/organizations/${organizationId}/invitations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser?.id || '810dac41-488b-4168-9909-d5326672a839',
        },
        body: JSON.stringify({ email, role: inviteRole }),
      });
      if (res.ok) {
        await loadTeamData();
      }
    } else {
      const newInv: PendingInvitation = {
        id: `inv-${Date.now()}`,
        email,
        role: inviteRole,
        invitedBy: currentUser?.displayName || 'Workspace Admin',
        sentAt: 'Just now',
        expiresIn: '7 days',
      };
      setInvitations((prev) => [newInv, ...prev]);
    }
    setInviteMessage(`Invitation sent to ${email}`);
    setInviteEmail('');
    setTimeout(() => setInviteMessage(''), 3000);
  };

  const handleRevokeInvite = async (id: string) => {
    if (organizationId) {
      await fetch(`${apiBaseUrl}/api/v1/organizations/${organizationId}/invitations/${id}`, {
        method: 'DELETE',
      });
      await loadTeamData();
    } else {
      setInvitations((prev) => prev.filter((i) => i.id !== id));
    }
  };

  const handleUpdateRole = async (id: string, role: RoleKey) => {
    if (organizationId) {
      await fetch(`${apiBaseUrl}/api/v1/organizations/${organizationId}/members/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      await loadTeamData();
    }
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const updated = { ...m, role };
        if (selectedMember?.id === id) setSelectedMember(updated);
        return updated;
      })
    );
  };

  const handleToggleStatus = async (id: string) => {
    const existing = members.find((m) => m.id === id);
    const nextStatus: 'Active' | 'Suspended' = existing?.status === 'Active' ? 'Suspended' : 'Active';
    if (organizationId) {
      await fetch(`${apiBaseUrl}/api/v1/organizations/${organizationId}/members/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      await loadTeamData();
    }
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const updated = { ...m, status: nextStatus };
        if (selectedMember?.id === id) setSelectedMember(updated);
        return updated;
      })
    );
  };

  const handleRemoveMember = async (id: string) => {
    if (organizationId) {
      await fetch(`${apiBaseUrl}/api/v1/organizations/${organizationId}/members/${id}`, {
        method: 'DELETE',
      });
      await loadTeamData();
    }
    setMembers((prev) => prev.filter((m) => m.id !== id));
    if (selectedMember?.id === id) setSelectedMember(null);
  };

  const filteredMembers = members.filter((m) => {
    const matchesSearch =
      searchQuery === '' ||
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ROLE_LABELS[m.role].toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || m.role === roleFilter;
    const matchesStatus = statusFilter === 'ALL' || m.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Team Management</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Invite team members, manage workspace access, and configure role-based permissions.
          </p>
        </div>

        <button
          onClick={() => setActiveSubTab('invitations')}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm transition"
        >
          <span>+ Invite Member</span>
        </button>
      </div>

      {/* 2. Team Overview Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500">Total Members</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{members.length}</div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500">Active Status</div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">
            {members.filter((m) => m.status === 'Active').length}
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500">Pending Invitations</div>
          <div className="text-2xl font-extrabold text-blue-600 mt-1">{invitations.length}</div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500">Permission Roles</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{PERMISSION_MATRIX.length}</div>
        </div>
      </div>

      {/* 3. Internal Tabs: Members | Invitations | Roles & Permissions */}
      <div className="flex items-center gap-1 border-b border-slate-200 text-xs font-semibold">
        <button
          onClick={() => setActiveSubTab('members')}
          className={`px-4 py-2.5 border-b-2 transition ${
            activeSubTab === 'members'
              ? 'border-blue-600 text-blue-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Members ({members.length})
        </button>
        <button
          onClick={() => setActiveSubTab('teams')}
          className={`px-4 py-2.5 border-b-2 transition ${
            activeSubTab === 'teams'
              ? 'border-blue-600 text-blue-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Teams ({teams.length})
        </button>
        <button
          onClick={() => setActiveSubTab('invitations')}
          className={`px-4 py-2.5 border-b-2 transition ${
            activeSubTab === 'invitations'
              ? 'border-blue-600 text-blue-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Invitations ({invitations.length})
        </button>
        <button
          onClick={() => setActiveSubTab('roles')}
          className={`px-4 py-2.5 border-b-2 transition ${
            activeSubTab === 'roles'
              ? 'border-blue-600 text-blue-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Roles & Permissions
        </button>
      </div>

      {/* TAB 1: MEMBER DIRECTORY */}
      {activeSubTab === 'members' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          {/* Search & Filters */}
          <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search members by name, email, or role..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center gap-2 text-xs">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as any)}
                aria-label="Filter by role"
                className="border border-slate-200 rounded-xl px-3 py-1.5 bg-white text-slate-700 font-medium"
              >
                <option value="ALL">All Roles</option>
                <option value="ORGANIZATION_OWNER">Owner</option>
                <option value="WORKSPACE_ADMIN">Admin</option>
                <option value="PROJECT_MANAGER">Project Manager</option>
                <option value="WORKSPACE_MEMBER">Member</option>
                <option value="WORKSPACE_VIEWER">Viewer</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                aria-label="Filter by membership status"
                className="border border-slate-200 rounded-xl px-3 py-1.5 bg-white text-slate-700 font-medium"
              >
                <option value="ALL">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
          </div>

          {/* Searchable Member Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-5">Member</th>
                  <th className="py-3.5 px-5">Role</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5">Joined</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredMembers.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#EDE7FF] text-[#5425DC] font-bold text-xs flex items-center justify-center shrink-0">
                          {m.name
                            .split(/\s+/)
                            .map((p) => p[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">{m.name}</div>
                          <div className="text-[11px] text-slate-400">{m.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-5">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${ROLE_BADGE_STYLES[m.role]}`}>
                        {ROLE_LABELS[m.role]}
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          m.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600'
                        }`}
                      >
                        {m.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-slate-500">{m.joined}</td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => setSelectedMember(m)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                        >
                          Manage Access
                        </button>
                        {m.role !== 'ORGANIZATION_OWNER' && (
                          <button
                            onClick={() => handleRemoveMember(m.id)}
                            className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-semibold transition"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 1b: COLLABORATIVE TEAMS (Distinct from Departments) */}
      {activeSubTab === 'teams' && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newTeamName.trim()) return;
              const created: CollaborativeTeam = {
                id: `team-${Date.now()}`,
                name: newTeamName.trim(),
                description: newTeamDesc.trim() || 'Cross-functional collaborative team',
                leadName: newTeamLead.trim() || currentUser?.displayName || 'Workspace Owner',
                memberNames: members.map((m) => m.name),
              };
              persistTeams([created, ...teams]);
              setNewTeamName('');
              setNewTeamDesc('');
              setNewTeamLead('');
            }}
            className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4 text-xs"
          >
            <div>
              <h2 className="text-sm font-bold text-slate-900">Create Collaborative Team</h2>
              <p className="text-[11px] text-slate-500">
                Group members across departments for focused project delivery (e.g., Frontend Team, Launch Squad).
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                placeholder="Enter team name"
                className="border border-slate-200 rounded-xl px-3 py-2"
              />
              <input
                type="text"
                value={newTeamLead}
                onChange={(e) => setNewTeamLead(e.target.value)}
                placeholder="Enter team lead name"
                className="border border-slate-200 rounded-xl px-3 py-2"
              />
              <input
                type="text"
                value={newTeamDesc}
                onChange={(e) => setNewTeamDesc(e.target.value)}
                placeholder="Enter team description"
                className="border border-slate-200 rounded-xl px-3 py-2"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#7042F5] hover:bg-[#5E33D6] text-white font-semibold cursor-pointer"
              >
                + Create Team
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {teams.length === 0 ? (
              <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-10 text-center text-xs text-slate-400">
                No collaborative teams created yet.
              </div>
            ) : (
              teams.map((t) => (
                <div key={t.id} className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900">{t.name}</h3>
                    <button
                      type="button"
                      onClick={() => persistTeams(teams.filter((x) => x.id !== t.id))}
                      className="text-rose-600 hover:underline font-semibold cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                  <p className="text-slate-600">{t.description}</p>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Lead: <strong className="text-slate-800">{t.leadName}</strong></span>
                    <span>{t.memberNames.length} member{t.memberNames.length === 1 ? '' : 's'}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: INVITATIONS */}
      {activeSubTab === 'invitations' && (
        <div className="space-y-6">
          {/* Invite Team Member Card (Matching Reference Layout) */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Invite Team Member</h2>
            {inviteMessage && (
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold">
                {inviteMessage}
              </div>
            )}
            <form onSubmit={handleSendInvite} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="Enter team member email address"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Role</label>
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value as RoleKey)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="WORKSPACE_ADMIN">Admin</option>
                    <option value="PROJECT_MANAGER">Project Manager</option>
                    <option value="WORKSPACE_MEMBER">Member</option>
                    <option value="WORKSPACE_VIEWER">Viewer</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition"
              >
                Send Invitation
              </button>
            </form>
          </div>

          {/* Pending Invitations Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Pending Invitations</h2>
            {invitations.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                No pending invitations
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {invitations.map((inv) => (
                  <div key={inv.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="font-bold text-slate-900">{inv.email}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Invited by {inv.invitedBy} • Sent {inv.sentAt} • Expires in {inv.expiresIn}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${ROLE_BADGE_STYLES[inv.role]}`}>
                        {ROLE_LABELS[inv.role]}
                      </span>
                      <button
                        onClick={() => setInviteMessage(`Resent invitation to ${inv.email}`)}
                        className="text-blue-600 hover:underline font-semibold"
                      >
                        Resend
                      </button>
                      <button
                        onClick={() => handleRevokeInvite(inv.id)}
                        className="text-rose-600 hover:underline font-semibold"
                      >
                        Revoke
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: ROLES & PERMISSIONS */}
      {activeSubTab === 'roles' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100">
              <h2 className="text-sm font-bold text-slate-900">Organization & Workspace Role Matrix</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Capabilities are enforced server-side across projects, tasks, S3 vault, automations, and billing.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-5">Role</th>
                    <th className="py-3 px-4">Projects</th>
                    <th className="py-3 px-4">Tasks</th>
                    <th className="py-3 px-4">Team</th>
                    <th className="py-3 px-4">Vault</th>
                    <th className="py-3 px-4">Automations</th>
                    <th className="py-3 px-4">Billing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {PERMISSION_MATRIX.map((row) => (
                    <tr key={row.role} className="hover:bg-slate-50/50">
                      <td className="py-4 px-5 max-w-xs">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${ROLE_BADGE_STYLES[row.role]}`}>
                          {ROLE_LABELS[row.role]}
                        </span>
                        <p className="text-[11px] text-slate-400 mt-1 leading-snug">{row.description}</p>
                      </td>
                      <td className="py-4 px-4 font-medium text-slate-800">{row.permissions.projects}</td>
                      <td className="py-4 px-4 font-medium text-slate-800">{row.permissions.tasks}</td>
                      <td className="py-4 px-4 font-medium text-slate-800">{row.permissions.team}</td>
                      <td className="py-4 px-4 font-medium text-slate-800">{row.permissions.vault}</td>
                      <td className="py-4 px-4 font-medium text-slate-800">{row.permissions.automations}</td>
                      <td className="py-4 px-4 font-medium text-slate-800">{row.permissions.billing}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Custom Roles Builder (FR-RBAC-016 / FR-RBAC-017 / FR-RBAC-023) */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-5 text-xs">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Custom Roles</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Create custom roles scoped to your organization or workspace. Creators cannot grant permissions they do not hold.
              </p>
            </div>

            {roleError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold">
                {roleError}
              </div>
            )}

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!roleName.trim() || !organizationId) return;
                setCreatingRole(true);
                setRoleError(null);
                try {
                  const res = await fetch(`${apiBaseUrl}/api/v1/authorization/roles`, {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      name: roleName.trim(),
                      description: roleDesc.trim() || undefined,
                      scopeType: roleScope,
                      scopeId: organizationId,
                      permissions: selectedPerms,
                    }),
                  });
                  const data = await res.json().catch(() => ({}));
                  if (!res.ok) throw new Error(data.message || 'Could not create custom role.');
                  setRoleName('');
                  setRoleDesc('');
                  await loadCustomRoles();
                } catch (err: unknown) {
                  setRoleError(err instanceof Error ? err.message : 'Unable to create custom role.');
                } finally {
                  setCreatingRole(false);
                }
              }}
              className="space-y-4 p-4 rounded-xl bg-slate-50 border border-slate-200/80"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={roleName}
                  onChange={(e) => setRoleName(e.target.value)}
                  placeholder="Enter custom role name"
                  className="border border-slate-200 rounded-xl px-3 py-2 bg-white"
                />
                <input
                  type="text"
                  value={roleDesc}
                  onChange={(e) => setRoleDesc(e.target.value)}
                  placeholder="Enter role description"
                  className="border border-slate-200 rounded-xl px-3 py-2 bg-white"
                />
                <select
                  value={roleScope}
                  onChange={(e) => setRoleScope(e.target.value as 'ORGANIZATION' | 'WORKSPACE')}
                  className="border border-slate-200 rounded-xl px-3 py-2 bg-white"
                >
                  <option value="ORGANIZATION">Organization Scope</option>
                  <option value="WORKSPACE">Workspace Scope</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  'projects.create',
                  'projects.update',
                  'tasks.create',
                  'tasks.assign',
                  'files.upload',
                  'files.share',
                  'automations.create',
                  'client.review',
                  'client.approve',
                  'members.invite',
                  'billing.manage',
                ].map((perm) => {
                  const active = selectedPerms.includes(perm);
                  return (
                    <button
                      key={perm}
                      type="button"
                      onClick={() =>
                        setSelectedPerms((prev) =>
                          prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
                        )
                      }
                      className={`px-2.5 py-1 rounded-full border text-[11px] font-semibold cursor-pointer ${
                        active
                          ? 'bg-[#7042F5] text-white border-[#7042F5]'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {perm}
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={creatingRole}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer"
                >
                  {creatingRole ? 'Creating...' : '+ Create Custom Role'}
                </button>
              </div>
            </form>

            {customRoles.length > 0 && (
              <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden">
                {customRoles.map((cr) => (
                  <div key={cr.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{cr.name}</span>
                        <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold">
                          {cr.scopeType}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{cr.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await fetch(`${apiBaseUrl}/api/v1/authorization/roles/${cr.id}`, {
                          method: 'DELETE',
                          credentials: 'include',
                        });
                        if (res.ok) await loadCustomRoles();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold cursor-pointer shrink-0"
                    >
                      Delete Role
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Member Details & Access Drawer */}
      {selectedMember && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedMember(null);
          }}
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-xs"
        >
          <div className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 p-6 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h3 className="text-base font-bold text-slate-900">Member Details & Access</h3>
                <button
                  type="button"
                  onClick={() => setSelectedMember(null)}
                  className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
                  aria-label="Close drawer"
                >
                  ✕
                </button>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#EDE7FF] text-[#5425DC] font-bold text-sm flex items-center justify-center shrink-0">
                  {selectedMember.name
                    .split(/\s+/)
                    .map((p) => p[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div>
                  <div className="font-bold text-sm text-slate-900">{selectedMember.name}</div>
                  <div className="text-xs text-slate-500">{selectedMember.email}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200/70 text-xs">
                <div>
                  <span className="text-[11px] text-slate-400 block">Department</span>
                  <span className="font-semibold text-slate-800">{selectedMember.department}</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block">Joined</span>
                  <span className="font-semibold text-slate-800">{selectedMember.joined}</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block">Assigned Projects</span>
                  <span className="font-semibold text-slate-800">{selectedMember.projectsCount} active</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block">Membership Status</span>
                  <span className={`font-bold ${selectedMember.status === 'Active' ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {selectedMember.status}
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <label className="font-semibold text-slate-700 block">Assigned Role</label>
                {selectedMember.role === 'ORGANIZATION_OWNER' ? (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${ROLE_BADGE_STYLES[selectedMember.role]}`}>
                      {ROLE_LABELS[selectedMember.role]}
                    </span>
                    <span className="text-[11px] text-slate-500">Primary owner role cannot be changed</span>
                  </div>
                ) : (
                  <select
                    value={selectedMember.role}
                    onChange={(e) => handleUpdateRole(selectedMember.id, e.target.value as RoleKey)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-white text-slate-800 font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  >
                    <option value="WORKSPACE_ADMIN">Admin</option>
                    <option value="PROJECT_MANAGER">Project Manager</option>
                    <option value="WORKSPACE_MEMBER">Member</option>
                    <option value="WORKSPACE_VIEWER">Viewer</option>
                  </select>
                )}
              </div>
            </div>

            {selectedMember.role !== 'ORGANIZATION_OWNER' ? (
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => handleToggleStatus(selectedMember.id)}
                  className="flex-1 py-2.5 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {selectedMember.status === 'Active' ? 'Suspend Access' : 'Restore Access'}
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveMember(selectedMember.id)}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Remove Member
                </button>
              </div>
            ) : (
              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedMember(null)}
                  className="w-full py-2.5 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
