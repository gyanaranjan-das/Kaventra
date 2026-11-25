'use client';

import React, { useState } from 'react';

export function SettingsView() {
  const [workspaceName, setWorkspaceName] = useState('Acme Core Studio');
  const [timezone, setTimezone] = useState('UTC+05:30 (Asia/Kolkata)');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="pb-2">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Organization & Workspace Settings</h1>
        <p className="text-xs text-slate-500 font-medium">Configure workspace identity, regional preferences, and multi-tenant policies</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-6">
        {saved && (
          <div className="p-3 bg-emerald-50 text-emerald-700 text-xs rounded-xl font-semibold">
            Workspace configuration updated successfully.
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Workspace Name</label>
            <input
              type="text"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Timezone & Regional Locale</label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="UTC+05:30 (Asia/Kolkata)">UTC+05:30 (Asia/Kolkata - Indian Standard Time)</option>
              <option value="UTC+00:00 (Europe/London)">UTC+00:00 (Europe/London - GMT)</option>
              <option value="UTC-05:00 (America/New_York)">UTC-05:00 (America/New_York - EST)</option>
              <option value="UTC-08:00 (America/Los_Angeles)">UTC-08:00 (America/Los_Angeles - PST)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Organization Tenant ID</label>
            <input
              type="text"
              readOnly
              value="c6366f14-8af8-4f52-9606-4bb4eb414d98"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-500 bg-slate-50 font-mono"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs"
            >
              Save Changes
            </button>
          </div>
        </form>

        {/* Danger Zone */}
        <div className="pt-6 border-t border-slate-100">
          <h4 className="text-sm font-bold text-rose-600 mb-1">Danger Zone</h4>
          <p className="text-xs text-slate-500 mb-4">Irreversible administrative actions for this workspace.</p>
          <div className="flex items-center justify-between p-4 rounded-xl border border-rose-200 bg-rose-50/30">
            <div>
              <div className="text-xs font-bold text-slate-900">Archive Workspace</div>
              <div className="text-[11px] text-slate-500">Locks all project boards, disables invitations, and sets storage to read-only.</div>
            </div>
            <button className="px-4 py-2 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-100 text-xs font-bold transition">
              Archive
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
