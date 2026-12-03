'use client';

import React, { useCallback, useEffect, useState } from 'react';

interface ClientContactRecord {
  id: string;
  fullName: string;
  email: string;
  portalRole: string;
  invitationStatus: string;
  invitedAt: string;
}

interface ClientProjectLink {
  id: string;
  accessStatus: string;
  project: { id: string; name: string; status: string };
}

interface WorkspaceClientRecord {
  id: string;
  name: string;
  createdAt: string;
  contacts: ClientContactRecord[];
  clientProjects: ClientProjectLink[];
}

interface ClientsViewProps {
  workspaceId: string;
  apiBaseUrl: string;
  portalBaseUrl: string;
  onOpenInviteModal: () => void;
}

export function ClientsView({
  workspaceId,
  apiBaseUrl,
  portalBaseUrl,
  onOpenInviteModal,
}: ClientsViewProps) {
  const [clients, setClients] = useState<WorkspaceClientRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadClients = useCallback(async () => {
    if (!workspaceId) return;
    setLoading(true);
    try {
      const res = await fetch(`${apiBaseUrl}/api/v1/client/workspace-clients`, {
        credentials: 'include',
        headers: { 'x-workspace-id': workspaceId },
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setClients(data);
      }
    } catch {
    } finally {
      setLoading(false);
    }
  }, [apiBaseUrl, workspaceId]);

  useEffect(() => {
    loadClients();
  }, [loadClients]);

  const filtered = clients.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.contacts.some((ct) => ct.email.toLowerCase().includes(q) || ct.fullName.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Client Management</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Manage client organizations, contacts, portal invitations, and shared project access.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadClients}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={onOpenInviteModal}
            className="px-4 py-2 rounded-xl bg-[#7042F5] hover:bg-[#5E33D6] text-white text-xs font-semibold cursor-pointer"
          >
            + Invite Client
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search client companies or contacts..."
          className="w-full max-w-md border border-slate-200 rounded-xl px-3.5 py-2 text-xs"
        />
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center text-xs text-slate-500">
          Loading client organizations...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-900">No clients added yet</p>
          <p className="text-xs text-slate-500">
            Click <strong>+ Invite Client</strong> to invite a client organization and share a project with them.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((client) => (
            <div key={client.id} className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">{client.name}</h2>
                  <p className="text-[11px] text-slate-500">
                    {client.contacts.length} contact{client.contacts.length === 1 ? '' : 's'} •{' '}
                    {client.clientProjects.length} shared project{client.clientProjects.length === 1 ? '' : 's'}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {client.clientProjects.map((cp) => (
                    <span
                      key={cp.id}
                      className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-semibold"
                    >
                      {cp.project?.name || 'Project'}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                {client.contacts.map((contact) => {
                  const inviteUrl = `${portalBaseUrl}/accept-invite?contactId=${encodeURIComponent(contact.id)}`;
                  return (
                    <div
                      key={contact.id}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-slate-900">
                          {contact.fullName}{' '}
                          <span className="text-slate-500 font-normal">({contact.email})</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-semibold text-slate-700">
                            {contact.portalRole}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              contact.invitationStatus === 'ACCEPTED'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-800'
                            }`}
                          >
                            {contact.invitationStatus}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(inviteUrl);
                            setCopiedId(contact.id);
                            setTimeout(() => setCopiedId(null), 2000);
                          }}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          {copiedId === contact.id ? 'Copied Link' : 'Copy Invite Link'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
