'use client';

import React, { useState } from 'react';

export function TeamView() {
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('WORKSPACE_MEMBER');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteSuccess, setInviteSuccess] = useState('');

  const [members, setMembers] = useState([
    { id: '1', name: 'Gyanaranjan Das', email: 'dasgyanaranjan835@gmail.com', role: 'ORGANIZATION_OWNER', status: 'Active', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces' },
    { id: '2', name: 'Esther Howard', email: 'estherhroe@gmail.com', role: 'WORKSPACE_ADMIN', status: 'Active', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop&crop=faces' },
    { id: '3', name: 'Leslie Alexander', email: 'lesliealex@gmail.com', role: 'PROJECT_MANAGER', status: 'Active', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=faces' },
    { id: '4', name: 'Kristin Watson', email: 'kristinwatson@gmail.com', role: 'WORKSPACE_MEMBER', status: 'Active', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=64&h=64&fit=crop&crop=faces' },
    { id: '5', name: 'Jane Cooper', email: 'janecooper@gmail.com', role: 'WORKSPACE_MEMBER', status: 'Active', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces' },
  ]);

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail) return;
    setMembers(prev => [
      ...prev,
      {
        id: String(Date.now()),
        name: inviteEmail.split('@')[0],
        email: inviteEmail,
        role: inviteRole,
        status: 'Invited',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=64&h=64&fit=crop&crop=faces',
      },
    ]);
    setInviteSuccess(`Invitation sent successfully to ${inviteEmail}`);
    setInviteEmail('');
    setTimeout(() => {
      setShowInviteModal(false);
      setInviteSuccess('');
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Team & Permissions</h1>
          <p className="text-xs text-slate-500 font-medium">Manage organization members, send invitations, and configure RBAC roles</p>
        </div>
        <button
          onClick={() => setShowInviteModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm transition"
        >
          <span>+ Invite Member</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs text-slate-600">
          <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
            <tr>
              <th className="py-3.5 px-5">Member</th>
              <th className="py-3.5 px-5">Role</th>
              <th className="py-3.5 px-5">Status</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium">
            {members.map(m => (
              <tr key={m.id} className="hover:bg-slate-50/60 transition">
                <td className="py-3.5 px-5 flex items-center gap-3">
                  <img src={m.avatar} alt={m.name} className="w-8 h-8 rounded-full object-cover" />
                  <div>
                    <div className="font-bold text-slate-900">{m.name}</div>
                    <div className="text-[11px] text-slate-400">{m.email}</div>
                  </div>
                </td>
                <td className="py-3.5 px-5">
                  <span className="font-mono text-[11px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                    {m.role}
                  </span>
                </td>
                <td className="py-3.5 px-5">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${m.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                    {m.status}
                  </span>
                </td>
                <td className="py-3.5 px-5 text-right">
                  <button className="text-xs font-semibold text-slate-400 hover:text-slate-600">
                    Edit Role
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showInviteModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full border border-slate-200 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Invite Team Member</h3>
            <p className="text-xs text-slate-500">Send an invitation email to add a teammate to this organization workspace.</p>
            {inviteSuccess && (
              <div className="p-3 bg-emerald-50 text-emerald-700 text-xs rounded-xl font-semibold">
                {inviteSuccess}
              </div>
            )}
            <form onSubmit={handleSendInvite} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="colleague@tavryqo.internal"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Role Assignment</label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="WORKSPACE_ADMIN">Workspace Admin (Full Project & Team Access)</option>
                  <option value="PROJECT_MANAGER">Project Manager (Project & Task Creation)</option>
                  <option value="WORKSPACE_MEMBER">Workspace Member (Contributor)</option>
                  <option value="WORKSPACE_VIEWER">Workspace Viewer (Read-only)</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs"
                >
                  Send Invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
