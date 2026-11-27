'use client';

import React, { useState } from 'react';
import { AccessDeniedNotice, PermissionGate } from '@tavryqo/ui';

type SettingsTab =
  | 'general'
  | 'workspace'
  | 'branding'
  | 'working-preferences'
  | 'integrations'
  | 'data-management';

interface SettingsViewProps {
  isAdmin?: boolean;
}

const TABS: Array<{ id: SettingsTab; label: string; description: string }> = [
  { id: 'general', label: 'General', description: 'Organization name and details' },
  { id: 'workspace', label: 'Workspace', description: 'Workspace configuration' },
  { id: 'branding', label: 'Branding', description: 'Organization identity and appearance' },
  { id: 'working-preferences', label: 'Working Preferences', description: 'Working days, timezone and defaults' },
  { id: 'integrations', label: 'Integrations', description: 'Connected external services' },
  { id: 'data-management', label: 'Data Management', description: 'Data export and retention settings' },
];

export function SettingsView({ isAdmin = true }: SettingsViewProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const [saveMessage, setSaveMessage] = useState('');

  // General
  const [orgName, setOrgName] = useState('Acme Core Studio');
  const [website, setWebsite] = useState('https://acmecore.studio');
  const [industry, setIndustry] = useState('Technology');
  const [companySize, setCompanySize] = useState('51-200 employees');

  // Workspace
  const [workspaceName, setWorkspaceName] = useState('Acme Core Studio');
  const [defaultVisibility, setDefaultVisibility] = useState('Workspace Team');
  const [showArchiveConfirm, setShowArchiveConfirm] = useState(false);

  // Branding
  const [brandColor, setBrandColor] = useState('#345CF5');
  const [tagline, setTagline] = useState('Modern project delivery and client collaboration');
  const [logoFileName, setLogoFileName] = useState('acme-core-logo.svg');

  // Working Preferences
  const [timezone, setTimezone] = useState('UTC+05:30 (Asia/Kolkata)');
  const [workingDays, setWorkingDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const [weekStart, setWeekStart] = useState('Monday');
  const [workHours, setWorkHours] = useState('09:00 AM - 06:00 PM');

  // Integrations
  const [integrations, setIntegrations] = useState([
    { id: 'slack', name: 'Slack', description: 'Send channel notifications and task updates.', connected: true },
    { id: 'github', name: 'GitHub', description: 'Link pull requests and commits to project tasks.', connected: true },
    { id: 'gcal', name: 'Google Calendar', description: 'Sync project milestones and team meetings.', connected: false },
    { id: 'figma', name: 'Figma', description: 'Embed live design prototypes in tasks and chat.', connected: true },
  ]);

  // Data Management
  const [retentionPeriod, setRetentionPeriod] = useState('365 days');
  const [exportFormat, setExportFormat] = useState('JSON + CSV Archive');

  const notifySaved = (msg: string) => {
    setSaveMessage(msg);
    setTimeout(() => setSaveMessage(''), 3000);
  };

  const toggleDay = (day: string) => {
    setWorkingDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const toggleIntegration = (id: string) => {
    setIntegrations((prev) =>
      prev.map((intg) => (intg.id === id ? { ...intg, connected: !intg.connected } : intg))
    );
    notifySaved('Integration connection updated.');
  };

  if (!isAdmin) {
    return (
      <div className="max-w-2xl">
        <AccessDeniedNotice
          title="Administrator Access Required"
          message="Only authorized Organization Owners and Workspace Administrators can view or modify Organization & Workspace Settings."
          code="AUTHZ_ADMIN_ONLY"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Organization & Workspace Settings</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Manage your organization profile, workspace defaults, branding, integrations, and data retention.
          </p>
        </div>

        <button
          onClick={() => notifySaved('Settings saved successfully.')}
          className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs transition"
        >
          Save Changes
        </button>
      </div>

      {saveMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl font-semibold">
          {saveMessage}
        </div>
      )}

      {/* Split Left Settings Nav + Content Area (Matching Reference Image) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Navigation */}
        <aside className="bg-white border border-slate-200/80 rounded-2xl p-3 shadow-2xs h-fit space-y-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs transition ${
                activeTab === tab.id
                  ? 'bg-slate-900 text-white font-bold shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50 font-medium'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </aside>

        {/* Main Settings Panel */}
        <div className="lg:col-span-3 space-y-6">
          {/* TAB 1: GENERAL */}
          {activeTab === 'general' && (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-5">
              <div>
                <h2 className="text-base font-bold text-slate-900">Organization Information</h2>
                <p className="text-xs text-slate-500 mt-0.5">Basic details about your organization.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1.5">Organization Name</label>
                  <input
                    type="text"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1.5">Website</label>
                  <input
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1.5">Industry</label>
                  <select
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-900"
                  >
                    <option value="Technology">Technology</option>
                    <option value="Design & Agency">Design & Agency</option>
                    <option value="Financial Services">Financial Services</option>
                    <option value="Consulting">Consulting</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1.5">Company Size</label>
                  <select
                    value={companySize}
                    onChange={(e) => setCompanySize(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-900"
                  >
                    <option value="1-10 employees">1-10 employees</option>
                    <option value="11-50 employees">11-50 employees</option>
                    <option value="51-200 employees">51-200 employees</option>
                    <option value="200+ employees">200+ employees</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: WORKSPACE */}
          {activeTab === 'workspace' && (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-900">Workspace Configuration</h2>
                <p className="text-xs text-slate-500 mt-0.5">Configure workspace defaults and administrative lifecycle.</p>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1.5">Workspace Name</label>
                  <input
                    type="text"
                    value={workspaceName}
                    onChange={(e) => setWorkspaceName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-slate-900"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1.5">Default New Project Visibility</label>
                  <select
                    value={defaultVisibility}
                    onChange={(e) => setDefaultVisibility(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-900"
                  >
                    <option value="Workspace Team">Workspace Team</option>
                    <option value="Private to Project Members">Private to Project Members</option>
                  </select>
                </div>
              </div>

              <div className="pt-5 border-t border-slate-100">
                <h4 className="text-sm font-bold text-rose-600 mb-1">Danger Zone</h4>
                <p className="text-xs text-slate-500 mb-3">Irreversible administrative actions for this workspace.</p>
                <div className="flex items-center justify-between p-4 rounded-xl border border-rose-200 bg-rose-50/40">
                  <div>
                    <div className="text-xs font-bold text-slate-900">Archive Workspace</div>
                    <div className="text-[11px] text-slate-500">Locks project boards and sets files to read-only.</div>
                  </div>
                  <PermissionGate allowed={isAdmin} renderDisabled disabledReason="Owner/Admin required">
                    <button
                      onClick={() => setShowArchiveConfirm(true)}
                      className="px-4 py-2 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-100 text-xs font-bold"
                    >
                      Archive
                    </button>
                  </PermissionGate>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: BRANDING */}
          {activeTab === 'branding' && (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-5">
              <div>
                <h2 className="text-base font-bold text-slate-900">Branding</h2>
                <p className="text-xs text-slate-500 mt-0.5">Customize how your organization appears across the Workspace and Client Portal.</p>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1.5">Organization Logo</label>
                  <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center bg-slate-50/50 space-y-2">
                    <div className="text-xs font-bold text-slate-800">{logoFileName}</div>
                    <div className="text-[11px] text-slate-400">PNG, SVG — max 2MB</div>
                    <button
                      type="button"
                      onClick={() => {
                        setLogoFileName('acme-studio-brand-v2.svg');
                        notifySaved('Organization logo updated.');
                      }}
                      className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold hover:bg-slate-50"
                    >
                      Replace Logo
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1.5">Brand Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={brandColor}
                        onChange={(e) => setBrandColor(e.target.value)}
                        className="w-10 h-9 rounded-lg border border-slate-200 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={brandColor}
                        onChange={(e) => setBrandColor(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-xl border border-slate-200 font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1.5">Tagline</label>
                    <input
                      type="text"
                      value={tagline}
                      onChange={(e) => setTagline(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-slate-900"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: WORKING PREFERENCES */}
          {activeTab === 'working-preferences' && (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-5">
              <div>
                <h2 className="text-base font-bold text-slate-900">Working Preferences</h2>
                <p className="text-xs text-slate-500 mt-0.5">Set default working days, timezone, and capacity schedule.</p>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-2">Working Days</label>
                  <div className="flex flex-wrap gap-2">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(day)}
                        className={`px-3.5 py-1.5 rounded-xl font-semibold border transition ${
                          workingDays.includes(day)
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1.5">Timezone</label>
                    <select
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-900"
                    >
                      <option value="UTC+05:30 (Asia/Kolkata)">UTC+05:30 (Asia/Kolkata)</option>
                      <option value="UTC+00:00 (Europe/London)">UTC+00:00 (Europe/London)</option>
                      <option value="UTC-05:00 (America/New_York)">UTC-05:00 (America/New_York)</option>
                      <option value="UTC-08:00 (America/Los_Angeles)">UTC-08:00 (America/Los_Angeles)</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1.5">First Day of Week</label>
                    <select
                      value={weekStart}
                      onChange={(e) => setWeekStart(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-900"
                    >
                      <option value="Monday">Monday</option>
                      <option value="Sunday">Sunday</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1.5">Standard Working Hours</label>
                  <input
                    type="text"
                    value={workHours}
                    onChange={(e) => setWorkHours(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-slate-900"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: INTEGRATIONS */}
          {activeTab === 'integrations' && (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Connected External Services</h2>
                <p className="text-xs text-slate-500 mt-0.5">Manage third-party integrations for notifications, code, and design.</p>
              </div>

              <div className="divide-y divide-slate-100">
                {integrations.map((intg) => (
                  <div key={intg.id} className="py-4 flex items-center justify-between gap-4 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{intg.name}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${intg.connected ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                          {intg.connected ? 'Connected' : 'Not Connected'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{intg.description}</p>
                    </div>
                    <button
                      onClick={() => toggleIntegration(intg.id)}
                      className={`px-4 py-1.5 rounded-xl font-semibold transition ${
                        intg.connected
                          ? 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                          : 'bg-indigo-600 text-white hover:bg-indigo-700'
                      }`}
                    >
                      {intg.connected ? 'Disconnect' : 'Connect'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: DATA MANAGEMENT */}
          {activeTab === 'data-management' && (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-5">
              <div>
                <h2 className="text-base font-bold text-slate-900">Data Management & Retention</h2>
                <p className="text-xs text-slate-500 mt-0.5">Export organization records and configure retention policies.</p>
              </div>

              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1.5">Audit & Activity Retention</label>
                    <select
                      value={retentionPeriod}
                      onChange={(e) => setRetentionPeriod(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-900"
                    >
                      <option value="90 days">90 days</option>
                      <option value="365 days">365 days (1 Year)</option>
                      <option value="7 years">7 years (Compliance)</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1.5">Export Format</label>
                    <select
                      value={exportFormat}
                      onChange={(e) => setExportFormat(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-900"
                    >
                      <option value="JSON + CSV Archive">JSON + CSV Archive</option>
                      <option value="CSV Only">CSV Only</option>
                    </select>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200/70 rounded-xl flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-900">Workspace Data Export</div>
                    <div className="text-[11px] text-slate-500">Generates a downloadable archive of projects, tasks, and files metadata.</div>
                  </div>
                  <button
                    onClick={() => notifySaved(`Started ${exportFormat} export job.`)}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold"
                  >
                    Export Data
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Archive Confirmation Modal */}
      {showArchiveConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-slate-900">Confirm Workspace Archive</h3>
            <p className="text-xs text-slate-600">
              Archiving <span className="font-bold text-slate-900">{workspaceName}</span> will lock all project boards and set files to read-only.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowArchiveConfirm(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowArchiveConfirm(false);
                  notifySaved('Workspace archive request recorded.');
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold"
              >
                Confirm Archive
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
