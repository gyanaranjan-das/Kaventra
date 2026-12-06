'use client';

import React, { useCallback, useEffect, useState } from 'react';

interface ResourceProfileItem {
  id: string;
  name: string;
  resourceType: string;
  roleTitle?: string | null;
  department?: string | null;
  skills: string[];
  weeklyCapacityHours: number;
  availabilityStatus: 'AVAILABLE' | 'LIMITED' | 'UNAVAILABLE';
}

interface UtilizationItem {
  resourceId: string;
  name: string;
  resourceType: string;
  roleTitle?: string | null;
  weeklyCapacityHours: number;
  allocatedHours: number;
  utilizationPct: number;
  capacityStatus: 'AVAILABLE' | 'NEAR_CAPACITY' | 'OVERALLOCATED';
}

interface ResourceAllocationItem {
  id: string;
  resourceId: string;
  projectId: string;
  allocatedHoursPerWeek: number;
  startDate: string;
  endDate: string;
  status: string;
  conflictOverridden: boolean;
  overrideReason?: string | null;
  resource?: ResourceProfileItem;
}

interface AssetLibraryItem {
  id: string;
  name: string;
  category: string;
  fileUrl?: string | null;
  tags: string[];
  ownerName?: string | null;
  versionLabel: string;
  status: 'ACTIVE' | 'ARCHIVED';
}

interface ResourceManagementViewProps {
  workspaceId: string;
  apiBaseUrl: string;
  projects: Array<{ id: string; name: string }>;
  currentUserName: string;
}

export function ResourceManagementView({
  workspaceId,
  apiBaseUrl,
  projects,
  currentUserName,
}: ResourceManagementViewProps) {
  const [subTab, setSubTab] = useState<'profiles' | 'capacity' | 'calendar' | 'assets'>('profiles');
  const [profiles, setProfiles] = useState<ResourceProfileItem[]>([]);
  const [utilization, setUtilization] = useState<UtilizationItem[]>([]);
  const [allocations, setAllocations] = useState<ResourceAllocationItem[]>([]);
  const [assets, setAssets] = useState<AssetLibraryItem[]>([]);
  const [archivedFiles, setArchivedFiles] = useState<Array<{ id: string; fileName: string; updatedAt: string }>>([]);
  const [suggestions, setSuggestions] = useState<Array<UtilizationItem & { availableHours: number; fitsRequest: boolean }>>([]);
  const [googleCalSync, setGoogleCalSync] = useState(false);
  const [outlookCalSync, setOutlookCalSync] = useState(false);
  const [loading, setLoading] = useState(false);

  // Profile Form
  const [pName, setPName] = useState('');
  const [pType, setPType] = useState<string>('PERSON');
  const [pCustomType, setPCustomType] = useState('');
  const [pRole, setPRole] = useState('');
  const [pDept, setPDept] = useState('');
  const [pSkills, setPSkills] = useState('');
  const [pCap, setPCap] = useState(40);

  // Allocation Form
  const [aResourceId, setAResourceId] = useState('');
  const [aProjectId, setAProjectId] = useState(projects[0]?.id || '');
  const [aHours, setAHours] = useState(16);
  const [aStart, setAStart] = useState(() => new Date().toISOString().split('T')[0]);
  const [aEnd, setAEnd] = useState(() => new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]);
  const [aOverride, setAOverride] = useState(false);
  const [aReason, setAReason] = useState('');
  const [allocError, setAllocError] = useState<string | null>(null);

  // Asset Form
  const [asName, setAsName] = useState('');
  const [asCategory, setAsCategory] = useState('BRAND_LOGO');
  const [asUrl, setAsUrl] = useState('');
  const [asTags, setAsTags] = useState('');
  const [asVersion, setAsVersion] = useState('v1.0');

  const loadAll = useCallback(async () => {
    if (!workspaceId) return;
    setLoading(true);
    try {
      const headers = { 'x-workspace-id': workspaceId };
      const [pRes, aRes, asRes, rbRes, sugRes] = await Promise.all([
        fetch(`${apiBaseUrl}/api/v1/resources/profiles`, { credentials: 'include', headers }),
        fetch(`${apiBaseUrl}/api/v1/resources/allocations`, { credentials: 'include', headers }),
        fetch(`${apiBaseUrl}/api/v1/resources/assets`, { credentials: 'include', headers }),
        fetch(`${apiBaseUrl}/api/v1/resources/files/recycle-bin`, { credentials: 'include', headers }),
        fetch(`${apiBaseUrl}/api/v1/resources/allocations/suggestions?hours=${Number(aHours) || 8}`, { credentials: 'include', headers }),
      ]);
      if (pRes.ok) {
        const list = await pRes.json();
        if (Array.isArray(list)) {
          setProfiles(list);
          if (!aResourceId && list[0]?.id) setAResourceId(list[0].id);
        }
      }
      if (aRes.ok) {
        const data = await aRes.json();
        setAllocations(Array.isArray(data?.allocations) ? data.allocations : []);
        setUtilization(Array.isArray(data?.utilization) ? data.utilization : []);
      }
      if (asRes.ok) {
        const list = await asRes.json();
        if (Array.isArray(list)) setAssets(list);
      }
      if (rbRes.ok) {
        const list = await rbRes.json();
        if (Array.isArray(list)) setArchivedFiles(list);
      }
      if (sugRes.ok) {
        const list = await sugRes.json();
        if (Array.isArray(list)) setSuggestions(list);
      }
    } catch {
    } finally {
      setLoading(false);
    }
  }, [apiBaseUrl, workspaceId, aResourceId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!aProjectId && projects[0]?.id) setAProjectId(projects[0].id);
  }, [projects, aProjectId]);

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim()) return;
    const res = await fetch(`${apiBaseUrl}/api/v1/resources/profiles`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', 'x-workspace-id': workspaceId },
      body: JSON.stringify({
        name: pName.trim(),
        resourceType: pType === 'CUSTOM' ? (pCustomType.trim().toUpperCase() || 'CUSTOM') : pType,
        roleTitle: pRole.trim() || undefined,
        department: pDept.trim() || undefined,
        skills: pSkills.split(',').map((s) => s.trim()).filter(Boolean),
        weeklyCapacityHours: Number(pCap) || 40,
      }),
    });
    if (res.ok) {
      setPName('');
      setPRole('');
      setPDept('');
      setPSkills('');
      await loadAll();
    }
  };

  const handleCreateAllocation = async (e: React.FormEvent) => {
    e.preventDefault();
    setAllocError(null);
    if (!aResourceId || !aProjectId) return;
    const res = await fetch(`${apiBaseUrl}/api/v1/resources/allocations`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', 'x-workspace-id': workspaceId },
      body: JSON.stringify({
        resourceId: aResourceId,
        projectId: aProjectId,
        allocatedHoursPerWeek: Number(aHours) || 8,
        startDate: aStart,
        endDate: aEnd,
        overrideConflict: aOverride,
        overrideReason: aReason.trim() || undefined,
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      setAllocError(err?.message || 'Failed to allocate resource');
      return;
    }
    setAOverride(false);
    setAReason('');
    await loadAll();
  };

  const handleCreateAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!asName.trim()) return;
    const res = await fetch(`${apiBaseUrl}/api/v1/resources/assets`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', 'x-workspace-id': workspaceId },
      body: JSON.stringify({
        name: asName.trim(),
        category: asCategory,
        fileUrl: asUrl.trim() || undefined,
        tags: asTags.split(',').map((t) => t.trim()).filter(Boolean),
        ownerName: currentUserName,
        versionLabel: asVersion.trim() || 'v1.0',
      }),
    });
    if (res.ok) {
      setAsName('');
      setAsUrl('');
      setAsTags('');
      await loadAll();
    }
  };

  const projectNameMap = new Map(projects.map((p) => [p.id, p.name]));

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Resource Management</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Manage people &amp; equipment profiles, cross-project capacity, allocations, and reusable assets.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
          {(
            [
              ['profiles', 'People & Resources'],
              ['capacity', 'Capacity & Allocations'],
              ['calendar', 'Resource Calendar'],
              ['assets', 'Asset Library'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                subTab === id ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading && <div className="text-xs text-slate-400">Syncing workspace resources...</div>}

      {/* SUBTAB 1: PEOPLE & NON-HUMAN RESOURCES */}
      {subTab === 'profiles' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <form onSubmit={handleCreateProfile} className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Add Resource Profile</h2>
            <input
              type="text"
              required
              value={pName}
              onChange={(e) => setPName(e.target.value)}
              placeholder="Enter resource or person name"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={pType}
                onChange={(e) => setPType(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              >
                <option value="PERSON">Person</option>
                <option value="EQUIPMENT">Equipment</option>
                <option value="STUDIO">Studio</option>
                <option value="FACILITY">Facility / Room</option>
                <option value="CUSTOM">Custom Type</option>
              </select>
              <input
                type="number"
                min={1}
                max={168}
                value={pCap}
                onChange={(e) => setPCap(Number(e.target.value))}
                placeholder="Weekly hours"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            {pType === 'CUSTOM' && (
              <input
                type="text"
                value={pCustomType}
                onChange={(e) => setPCustomType(e.target.value)}
                placeholder="Enter custom resource type"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            )}
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={pRole}
                onChange={(e) => setPRole(e.target.value)}
                placeholder="Enter role or spec"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <input
                type="text"
                value={pDept}
                onChange={(e) => setPDept(e.target.value)}
                placeholder="Enter department"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <input
              type="text"
              value={pSkills}
              onChange={(e) => setPSkills(e.target.value)}
              placeholder="Enter comma-separated skills"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#7042F5] hover:bg-[#5E33D6] text-white text-xs font-bold cursor-pointer"
            >
              Create Resource Profile
            </button>
          </form>

          <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Resource Directory ({profiles.length})</h2>
            {profiles.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">No resource profiles created yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {profiles.map((prof) => (
                  <div key={prof.id} className="p-3.5 rounded-xl border border-slate-200/80 space-y-2 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-slate-900">{prof.name}</div>
                        <div className="text-[11px] text-slate-500">
                          {prof.roleTitle || prof.resourceType} {prof.department ? `• ${prof.department}` : ''}
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
                        {prof.resourceType}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {(Array.isArray(prof.skills) ? prof.skills : []).map((sk, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded-full bg-[#EDE7FF] text-[#5425DC] text-[10px] font-semibold">
                          {sk}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px]">
                      <span className="text-slate-600 font-semibold">{prof.weeklyCapacityHours}h / week capacity</span>
                      <span className="text-emerald-700 font-bold">{prof.availabilityStatus}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 2: CAPACITY & ALLOCATIONS */}
      {subTab === 'capacity' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <form onSubmit={handleCreateAllocation} className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-slate-900">Allocate Resource</h2>
              {allocError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-medium">
                  {allocError}
                </div>
              )}
              <select
                value={aResourceId}
                onChange={(e) => setAResourceId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              >
                <option value="">Select resource</option>
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.weeklyCapacityHours}h/wk)
                  </option>
                ))}
              </select>
              <select
                value={aProjectId}
                onChange={(e) => setAProjectId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              >
                <option value="">Select project</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                max={168}
                value={aHours}
                onChange={(e) => setAHours(Number(e.target.value))}
                placeholder="Enter hours per week"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={aStart}
                  onChange={(e) => setAStart(e.target.value)}
                  className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  type="date"
                  value={aEnd}
                  onChange={(e) => setAEnd(e.target.value)}
                  className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <label className="flex items-center gap-2 text-[11px] text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={aOverride}
                  onChange={(e) => setAOverride(e.target.checked)}
                  className="rounded accent-[#7042F5]"
                />
                <span>Manager override if overallocated (audited)</span>
              </label>
              {aOverride && (
                <input
                  type="text"
                  value={aReason}
                  onChange={(e) => setAReason(e.target.value)}
                  placeholder="Enter override justification"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              )}
              <button
                type="submit"
                disabled={!aResourceId || !aProjectId}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
              >
                Assign Allocation
              </button>
            </form>

            <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900">Cross-Project Capacity &amp; Utilization</h2>
                {suggestions.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase text-slate-400">Suggested:</span>
                    {suggestions.slice(0, 3).map((s) => (
                      <button
                        key={s.resourceId}
                        type="button"
                        onClick={() => setAResourceId(s.resourceId)}
                        className="px-2 py-0.5 rounded-full bg-[#EDE7FF] text-[#5425DC] text-[10px] font-semibold hover:bg-[#DFD4FF] cursor-pointer"
                      >
                        {s.name} ({s.availableHours}h free)
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {utilization.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">Add a resource profile first to view capacity.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-400 font-bold">
                        <th className="py-2 pr-3">Resource</th>
                        <th className="py-2 px-3 text-center">Capacity</th>
                        <th className="py-2 px-3 text-center">Allocated</th>
                        <th className="py-2 px-3 text-center">Utilization</th>
                        <th className="py-2 pl-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {utilization.map((u) => (
                        <tr key={u.resourceId}>
                          <td className="py-2.5 pr-3 font-bold text-slate-900">{u.name}</td>
                          <td className="py-2.5 px-3 text-center">{u.weeklyCapacityHours}h/wk</td>
                          <td className="py-2.5 px-3 text-center font-semibold">{u.allocatedHours}h/wk</td>
                          <td className="py-2.5 px-3 text-center">{u.utilizationPct}%</td>
                          <td className="py-2.5 pl-3 text-right">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                u.capacityStatus === 'OVERALLOCATED'
                                  ? 'bg-rose-100 text-rose-700'
                                  : u.capacityStatus === 'NEAR_CAPACITY'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-emerald-100 text-emerald-700'
                              }`}
                            >
                              {u.capacityStatus.replace('_', ' ')}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3: RESOURCE CALENDAR */}
      {subTab === 'calendar' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">External Calendar Synchronization</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Sync workspace resource bookings and availability with external calendars.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={googleCalSync}
                  onChange={(e) => setGoogleCalSync(e.target.checked)}
                  className="rounded accent-[#7042F5]"
                />
                <span>Google Calendar {googleCalSync ? '(Synced)' : ''}</span>
              </label>
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={outlookCalSync}
                  onChange={(e) => setOutlookCalSync(e.target.checked)}
                  className="rounded accent-[#7042F5]"
                />
                <span>Microsoft Outlook {outlookCalSync ? '(Synced)' : ''}</span>
              </label>
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Resource Booking &amp; Allocation Schedule ({allocations.length})</h2>
          {allocations.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">No active bookings or allocations scheduled yet.</p>
          ) : (
            <div className="space-y-2.5">
              {allocations.map((al) => (
                <div key={al.id} className="p-3.5 rounded-xl border border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold text-slate-900">
                      {al.resource?.name || 'Resource'} → {projectNameMap.get(al.projectId) || 'Project'}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {new Date(al.startDate).toLocaleDateString()} – {new Date(al.endDate).toLocaleDateString()} • {al.allocatedHoursPerWeek}h/wk
                      {al.conflictOverridden && (
                        <span className="ml-2 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                          Override Audited
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`${apiBaseUrl}/api/v1/resources/allocations/${al.id}`, {
                        method: 'DELETE',
                        credentials: 'include',
                      });
                      await loadAll();
                    }}
                    className="px-2.5 py-1 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-[11px] font-semibold cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        </div>
      )}

      {/* SUBTAB 4: ASSET LIBRARY */}
      {subTab === 'assets' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <form onSubmit={handleCreateAsset} className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Add Organizational Asset</h2>
            <input
              type="text"
              required
              value={asName}
              onChange={(e) => setAsName(e.target.value)}
              placeholder="Enter asset name"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={asCategory}
                onChange={(e) => setAsCategory(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              >
                <option value="BRAND_LOGO">Brand Logo</option>
                <option value="DESIGN_TEMPLATE">Design Template</option>
                <option value="VIDEO_PRESET">Video Preset</option>
                <option value="PRESENTATION">Presentation</option>
                <option value="EQUIPMENT">Shared Equipment</option>
              </select>
              <input
                type="text"
                value={asVersion}
                onChange={(e) => setAsVersion(e.target.value)}
                placeholder="Enter version"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <input
              type="url"
              value={asUrl}
              onChange={(e) => setAsUrl(e.target.value)}
              placeholder="Enter asset URL (optional)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <input
              type="text"
              value={asTags}
              onChange={(e) => setAsTags(e.target.value)}
              placeholder="Enter comma-separated tags"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#7042F5] hover:bg-[#5E33D6] text-white text-xs font-bold cursor-pointer"
            >
              Add to Asset Library
            </button>
          </form>

          <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Reusable Assets ({assets.length})</h2>
            {assets.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">No reusable organizational assets added yet.</p>
            ) : (
              <div className="space-y-2.5">
                {assets.map((item) => (
                  <div key={item.id} className="p-3.5 rounded-xl border border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{item.name}</span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
                          {item.versionLabel}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#EDE7FF] text-[#5425DC] text-[10px] font-bold">
                          {item.category}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Owner: {item.ownerName || currentUserName} • Status: {item.status}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`${apiBaseUrl}/api/v1/resources/assets/${item.id}`, {
                          method: 'PATCH',
                          credentials: 'include',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            status: item.status === 'ARCHIVED' ? 'ACTIVE' : 'ARCHIVED',
                          }),
                        });
                        await loadAll();
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700 cursor-pointer"
                    >
                      {item.status === 'ARCHIVED' ? 'Restore' : 'Archive'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* FILE RECYCLE BIN & RECOVERY (RES-004) */}
      {subTab === 'assets' && archivedFiles.length > 0 && (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-slate-900">File Recycle Bin ({archivedFiles.length})</h2>
          <div className="space-y-2">
            {archivedFiles.map((f) => (
              <div key={f.id} className="p-3 rounded-xl border border-slate-200/80 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-slate-900">{f.fileName}</div>
                  <div className="text-[11px] text-slate-500">Archived {new Date(f.updatedAt).toLocaleDateString()}</div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`${apiBaseUrl}/api/v1/resources/files/${f.id}/restore`, {
                      method: 'POST',
                      credentials: 'include',
                    });
                    await loadAll();
                  }}
                  className="px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 font-semibold cursor-pointer"
                >
                  Restore File
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
