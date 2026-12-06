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

interface DeliverableRecord {
  id: string;
  title: string;
  status: string;
  versions?: Array<{ id: string; versionNumber: number; notes?: string; createdAt: string }>;
}

interface ClientProjectLink {
  id: string;
  accessStatus: string;
  visibility?: {
    isMilestonesVisible: boolean;
    isTasksVisible: boolean;
    isDeliverablesVisible: boolean;
  } | null;
  project: {
    id: string;
    name: string;
    status: string;
    deliverables?: DeliverableRecord[];
  };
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
  const [resubmitTarget, setResubmitTarget] = useState<{
    deliverableId: string;
    title: string;
    nextVersion: number;
  } | null>(null);
  const [revisionNotes, setRevisionNotes] = useState('');
  const [submittingRevision, setSubmittingRevision] = useState(false);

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

  const handleToggleVisibility = async (
    clientProjectId: string,
    field: 'isMilestonesVisible' | 'isTasksVisible' | 'isDeliverablesVisible',
    currentValue: boolean
  ) => {
    const res = await fetch(`${apiBaseUrl}/api/v1/client/projects/${clientProjectId}/visibility`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [field]: !currentValue }),
    });
    if (res.ok) {
      await loadClients();
    }
  };

  const handleApplyVisibilityPreset = async (
    clientProjectId: string,
    preset: 'STANDARD_PORTAL' | 'DESIGN_REVIEW_ONLY' | 'MILESTONES_ONLY' | 'INTERNAL_HIDDEN',
  ) => {
    const res = await fetch(`${apiBaseUrl}/api/v1/client/projects/${clientProjectId}/visibility`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ preset }),
    });
    if (res.ok) {
      await loadClients();
    }
  };

  const handleUpdateContactStatus = async (
    contactId: string,
    status: 'ACCEPTED' | 'SUSPENDED' | 'REVOKED',
  ) => {
    const res = await fetch(`${apiBaseUrl}/api/v1/client/contacts/${contactId}/status`, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'x-workspace-id': workspaceId,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await loadClients();
    }
  };

  const handleToggleProjectAccess = async (
    clientProjectId: string,
    nextStatus: 'ACTIVE' | 'REVOKED',
  ) => {
    const res = await fetch(`${apiBaseUrl}/api/v1/client/projects/${clientProjectId}/access`, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'x-workspace-id': workspaceId,
      },
      body: JSON.stringify({ accessStatus: nextStatus }),
    });
    if (res.ok) {
      await loadClients();
    }
  };

  const handleResubmitRevision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resubmitTarget) return;
    setSubmittingRevision(true);
    try {
      const res = await fetch(`${apiBaseUrl}/api/v1/client/deliverables/submit-version`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'x-workspace-id': workspaceId,
        },
        body: JSON.stringify({
          deliverableId: resubmitTarget.deliverableId,
          versionNumber: resubmitTarget.nextVersion,
          fileKey: `deliverables/${resubmitTarget.deliverableId}-v${resubmitTarget.nextVersion}.pdf`,
          checksumSha256: `sha256-${Date.now()}`,
          title: resubmitTarget.title,
          notes: revisionNotes.trim() || `Revision v${resubmitTarget.nextVersion} ready for client review`,
        }),
      });
      if (res.ok) {
        setResubmitTarget(null);
        setRevisionNotes('');
        await loadClients();
      }
    } finally {
      setSubmittingRevision(false);
    }
  };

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
            Manage client organizations, contacts, portal visibility controls, and deliverable revisions.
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
        <div className="grid grid-cols-1 gap-5">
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
              </div>

              {/* Contacts */}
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
                        {contact.invitationStatus === 'REVOKED' || contact.invitationStatus === 'SUSPENDED' ? (
                          <button
                            type="button"
                            onClick={() => handleUpdateContactStatus(contact.id, 'ACCEPTED')}
                            className="px-2.5 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-[11px] font-semibold text-emerald-700 cursor-pointer"
                          >
                            Restore
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleUpdateContactStatus(contact.id, 'REVOKED')}
                            className="px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-[11px] font-semibold text-rose-700 cursor-pointer"
                          >
                            Revoke
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Shared Projects, Visibility Controls & Deliverables */}
              {client.clientProjects.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Portal Visibility & Deliverables
                  </div>
                  {client.clientProjects.map((cp) => {
                    const vis = cp.visibility || {
                      isMilestonesVisible: true,
                      isTasksVisible: true,
                      isDeliverablesVisible: true,
                    };
                    const deliverables = cp.project?.deliverables || [];
                    return (
                      <div key={cp.id} className="p-3.5 rounded-xl border border-slate-200/80 space-y-3 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">{cp.project?.name || 'Project'}</span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                cp.accessStatus === 'REVOKED'
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'bg-emerald-50 text-emerald-700'
                              }`}
                            >
                              {cp.accessStatus}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              defaultValue=""
                              onChange={(e) => {
                                const val = e.target.value as
                                  | 'STANDARD_PORTAL'
                                  | 'DESIGN_REVIEW_ONLY'
                                  | 'MILESTONES_ONLY'
                                  | 'INTERNAL_HIDDEN';
                                if (val) handleApplyVisibilityPreset(cp.id, val);
                                e.target.value = '';
                              }}
                              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 cursor-pointer"
                            >
                              <option value="">Apply Preset...</option>
                              <option value="STANDARD_PORTAL">Standard Portal (All)</option>
                              <option value="DESIGN_REVIEW_ONLY">Design Review Only</option>
                              <option value="MILESTONES_ONLY">Milestones Only</option>
                              <option value="INTERNAL_HIDDEN">Internal Hidden (None)</option>
                            </select>
                            {(
                              [
                                ['isMilestonesVisible', 'Milestones'],
                                ['isTasksVisible', 'Tasks'],
                                ['isDeliverablesVisible', 'Deliverables'],
                              ] as const
                            ).map(([key, label]) => {
                              const active = Boolean(vis[key]);
                              return (
                                <button
                                  key={key}
                                  type="button"
                                  onClick={() => handleToggleVisibility(cp.id, key, active)}
                                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                                    active
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                      : 'bg-slate-100 text-slate-500 border-slate-200'
                                  }`}
                                >
                                  {active ? '✓ ' : ''}
                                  {label}
                                </button>
                              );
                            })}
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleProjectAccess(
                                  cp.id,
                                  cp.accessStatus === 'REVOKED' ? 'ACTIVE' : 'REVOKED',
                                )
                              }
                              className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                                cp.accessStatus === 'REVOKED'
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                  : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                              }`}
                            >
                              {cp.accessStatus === 'REVOKED' ? 'Restore Access' : 'Revoke Access'}
                            </button>
                          </div>
                        </div>

                        {deliverables.length > 0 && (
                          <div className="space-y-1.5 pt-2 border-t border-slate-100">
                            {deliverables.map((d) => {
                              const latestVersion = d.versions?.[0]?.versionNumber || 1;
                              return (
                                <div key={d.id} className="flex items-center justify-between gap-2 py-1">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="font-semibold text-slate-800 truncate">{d.title}</span>
                                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
                                      v{latestVersion}
                                    </span>
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                        d.status === 'APPROVED'
                                          ? 'bg-emerald-50 text-emerald-700'
                                          : d.status === 'CHANGES_REQUESTED'
                                          ? 'bg-rose-50 text-rose-700'
                                          : 'bg-amber-50 text-amber-800'
                                      }`}
                                    >
                                      {d.status}
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setResubmitTarget({
                                        deliverableId: d.id,
                                        title: d.title,
                                        nextVersion: latestVersion + 1,
                                      })
                                    }
                                    className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-[11px] font-semibold text-indigo-700 cursor-pointer shrink-0"
                                  >
                                    Submit v{latestVersion + 1}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Deliverable Revision Resubmit Modal */}
      {resubmitTarget && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setResubmitTarget(null);
          }}
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleResubmitRevision}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-6 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Submit Revision v{resubmitTarget.nextVersion}
              </h3>
              <button
                type="button"
                onClick={() => setResubmitTarget(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="text-slate-600">
              Deliverable: <strong className="text-slate-900">{resubmitTarget.title}</strong>
            </p>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Revision Release Notes</label>
              <textarea
                rows={3}
                value={revisionNotes}
                onChange={(e) => setRevisionNotes(e.target.value)}
                placeholder="Describe changes made in this revision"
                className="w-full border border-slate-200 rounded-xl px-3 py-2"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResubmitTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingRevision}
                className="px-4 py-2 rounded-xl bg-[#7042F5] hover:bg-[#5E33D6] text-white font-semibold cursor-pointer"
              >
                {submittingRevision ? 'Submitting...' : `Submit v${resubmitTarget.nextVersion}`}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
