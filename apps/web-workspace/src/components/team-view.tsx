'use client';

import React, { useState } from 'react';

type TeamTab = 'members' | 'invitations' | 'roles';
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

export function TeamView() {
  const [activeSubTab, setActiveSubTab] = useState<TeamTab>('members');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | RoleKey>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Active' | 'Suspended'>('ALL');

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<RoleKey>('WORKSPACE_MEMBER');
  const [inviteMessage, setInviteMessage] = useState('');

  const [members, setMembers] = useState<TeamMember[]>([
    {
      id: '1',
      name: 'Gyanaranjan Das',
      email: 'dasgyanaranjan835@gmail.com',
      role: 'ORGANIZATION_OWNER',
      status: 'Active',
      joined: 'Today',
      department: 'Engineering & Product',
      projectsCount: 6,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces',
    },
    {
      id: '2',
      name: 'Esther Howard',
      email: 'estherhroe@gmail.com',
      role: 'WORKSPACE_ADMIN',
      status: 'Active',
      joined: 'Oct 12, 2026',
      department: 'Data & Analytics',
      projectsCount: 4,
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop&crop=faces',
    },
    {
      id: '3',
      name: 'Leslie Alexander',
      email: 'lesliealex@gmail.com',
      role: 'PROJECT_MANAGER',
      status: 'Active',
      joined: 'Oct 18, 2026',
      department: 'Product Delivery',
      projectsCount: 5,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=faces',
    },
    {
      id: '4',
      name: 'Kristin Watson',
      email: 'kristinwatson@gmail.com',
      role: 'WORKSPACE_MEMBER',
      status: 'Active',
      joined: 'Nov 02, 2026',
      department: 'Design Systems',
      projectsCount: 3,
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=64&h=64&fit=crop&crop=faces',
    },
    {
      id: '5',
      name: 'Jane Cooper',
      email: 'janecooper@gmail.com',
      role: 'WORKSPACE_MEMBER',
      status: 'Active',
      joined: 'Nov 09, 2026',
      department: 'UI/UX Design',
      projectsCount: 3,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces',
    },
  ]);

  const [invitations, setInvitations] = useState<PendingInvitation[]>([
    {
      id: 'inv-1',
      email: 'alex.morgan@acme.studio',
      role: 'PROJECT_MANAGER',
      invitedBy: 'Gyanaranjan Das',
      sentAt: '2 hours ago',
      expiresIn: '6 days',
    },
  ]);

  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    const newInv: PendingInvitation = {
      id: `inv-${Date.now()}`,
      email: inviteEmail.trim(),
      role: inviteRole,
      invitedBy: 'Gyanaranjan Das',
      sentAt: 'Just now',
      expiresIn: '7 days',
    };
    setInvitations((prev) => [newInv, ...prev]);
    setInviteMessage(`Invitation sent to ${inviteEmail.trim()}`);
    setInviteEmail('');
    setTimeout(() => setInviteMessage(''), 3000);
  };

  const handleRevokeInvite = (id: string) => {
    setInvitations((prev) => prev.filter((i) => i.id !== id));
  };

  const handleUpdateRole = (id: string, role: RoleKey) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const updated = { ...m, role };
        if (selectedMember?.id === id) setSelectedMember(updated);
        return updated;
      })
    );
  };

  const handleToggleStatus = (id: string) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const nextStatus: 'Active' | 'Suspended' = m.status === 'Active' ? 'Suspended' : 'Active';
        const updated = { ...m, status: nextStatus };
        if (selectedMember?.id === id) setSelectedMember(updated);
        return updated;
      })
    );
  };

  const handleRemoveMember = (id: string) => {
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
                        <img src={m.avatar} alt={m.name} className="w-8 h-8 rounded-full object-cover" />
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
                    placeholder="colleague@example.com"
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
      )}

      {/* Member Details & Access Drawer */}
      {selectedMember && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 p-6 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h3 className="text-base font-bold text-slate-900">Member Details & Access</h3>
                <button
                  onClick={() => setSelectedMember(null)}
                  className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100"
                >
                  ✕
                </button>
              </div>

              <div className="flex items-center gap-3">
                <img src={selectedMember.avatar} alt={selectedMember.name} className="w-12 h-12 rounded-full object-cover" />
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
                <select
                  value={selectedMember.role}
                  disabled={selectedMember.role === 'ORGANIZATION_OWNER'}
                  onChange={(e) => handleUpdateRole(selectedMember.id, e.target.value as RoleKey)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-white text-slate-800 font-semibold disabled:opacity-60"
                >
                  <option value="ORGANIZATION_OWNER">Owner</option>
                  <option value="WORKSPACE_ADMIN">Admin</option>
                  <option value="PROJECT_MANAGER">Project Manager</option>
                  <option value="WORKSPACE_MEMBER">Member</option>
                  <option value="WORKSPACE_VIEWER">Viewer</option>
                </select>
              </div>
            </div>

            {selectedMember.role !== 'ORGANIZATION_OWNER' && (
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <button
                  onClick={() => handleToggleStatus(selectedMember.id)}
                  className="flex-1 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {selectedMember.status === 'Active' ? 'Suspend Access' : 'Restore Access'}
                </button>
                <button
                  onClick={() => handleRemoveMember(selectedMember.id)}
                  className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
                >
                  Remove Member
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
