'use client';

import React, { useState } from 'react';

export function ProfileView() {
  const [fullName, setFullName] = useState('Gyanaranjan Das');
  const [username, setUsername] = useState('gyanaranjan');
  const [email, setEmail] = useState('dasgyanaranjan835@gmail.com');
  const [bio, setBio] = useState('Product & engineering lead building multi-tenant project delivery workflows.');
  const [avatarUrl, setAvatarUrl] = useState(
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=96&h=96&fit=crop&crop=faces'
  );

  // Appearance & Theme
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('light');
  const [sidebarDensity, setSidebarDensity] = useState<'comfortable' | 'compact'>('comfortable');
  const [startView, setStartView] = useState('dashboard');

  // Regional & Language
  const [timezone, setTimezone] = useState('UTC+05:30 (Asia/Kolkata)');
  const [dateFormat, setDateFormat] = useState('DD MMM YYYY');
  const [language, setLanguage] = useState('English (US)');

  // Notifications
  const [emailAssignments, setEmailAssignments] = useState(true);
  const [pushApprovals, setPushApprovals] = useState(true);
  const [mentionDigest, setMentionDigest] = useState(true);

  const [savedBanner, setSavedBanner] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedBanner('Profile and interface preferences saved.');
    setTimeout(() => setSavedBanner(''), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Profile & Preferences</h1>
        <p className="text-xs text-slate-500 font-medium mt-0.5">
          Manage your personal profile, account details, theme, regional settings, language, and notifications.
        </p>
      </div>

      {savedBanner && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl font-semibold">
          {savedBanner}
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200/80 shadow-sm divide-y divide-slate-100">
        {/* Section 1: Profile (Personal info + Profile picture + Account details) */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Profile</h2>
            <p className="text-xs text-slate-500 mt-1">
              This is how teammates and clients see you across projects and discussions.
            </p>
          </div>

          <div className="md:col-span-2 space-y-5 text-xs">
            {/* Profile Picture */}
            <div className="flex items-center gap-4">
              <img
                src={avatarUrl}
                alt={fullName}
                className="w-14 h-14 rounded-full object-cover border-2 border-slate-200"
              />
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setAvatarUrl(
                        avatarUrl.includes('1534528741775')
                          ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=96&h=96&fit=crop&crop=faces'
                          : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=96&h=96&fit=crop&crop=faces'
                      )
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-200 font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Change Photo
                  </button>
                  <span className="text-[11px] text-slate-400">JPG or PNG up to 2MB</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-semibold text-slate-700 block mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1.5">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-semibold text-slate-700 block mb-1.5">Primary Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1.5">Account Role</label>
                <input
                  type="text"
                  readOnly
                  value="Organization Owner"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 font-medium"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1.5">Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell us a little bit about yourself"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Appearance & Theme */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Appearance</h2>
            <p className="text-xs text-slate-500 mt-1">
              Customize theme selection, layout density, and default landing screen.
            </p>
          </div>

          <div className="md:col-span-2 space-y-4 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-2">Theme Selection</label>
              <div className="grid grid-cols-3 gap-3">
                {(['light', 'dark', 'system'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTheme(t)}
                    className={`p-3 rounded-xl border text-left capitalize font-semibold transition ${
                      theme === t
                        ? 'border-indigo-600 bg-indigo-50/70 text-indigo-700 ring-1 ring-indigo-200'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {t} Theme
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-semibold text-slate-700 block mb-1.5">Interface Density</label>
                <select
                  value={sidebarDensity}
                  onChange={(e) => setSidebarDensity(e.target.value as any)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-900"
                >
                  <option value="comfortable">Comfortable</option>
                  <option value="compact">Compact</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1.5">Default Start Page</label>
                <select
                  value={startView}
                  onChange={(e) => setStartView(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-900"
                >
                  <option value="dashboard">Dashboard</option>
                  <option value="my-tasks">My Tasks</option>
                  <option value="projects">Projects</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Timezone, Regional & Language */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Regional & Language</h2>
            <p className="text-xs text-slate-500 mt-1">
              Set your personal timezone, date format, and preferred interface language.
            </p>
          </div>

          <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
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
              <label className="font-semibold text-slate-700 block mb-1.5">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-900"
              >
                <option value="English (US)">English (US)</option>
                <option value="English (UK)">English (UK)</option>
                <option value="Hindi">Hindi</option>
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
              </select>
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1.5">Date Format</label>
              <select
                value={dateFormat}
                onChange={(e) => setDateFormat(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-900"
              >
                <option value="DD MMM YYYY">27 Nov 2026</option>
                <option value="MM/DD/YYYY">11/27/2026</option>
                <option value="YYYY-MM-DD">2026-11-27</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 4: Notifications */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Notifications</h2>
            <p className="text-xs text-slate-500 mt-1">
              Choose how and when you receive task, mention, and review alerts.
            </p>
          </div>

          <div className="md:col-span-2 space-y-3 text-xs">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={emailAssignments}
                onChange={(e) => setEmailAssignments(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 border-slate-300"
              />
              <span className="text-slate-700 font-medium">Email me when a task is assigned to me or due soon</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={pushApprovals}
                onChange={(e) => setPushApprovals(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 border-slate-300"
              />
              <span className="text-slate-700 font-medium">Realtime browser notifications on deliverable approvals</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={mentionDigest}
                onChange={(e) => setMentionDigest(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 border-slate-300"
              />
              <span className="text-slate-700 font-medium">Notify me when someone @mentions me in Team Chat or comments</span>
            </label>
          </div>
        </div>

        {/* Save Bar */}
        <div className="p-5 bg-slate-50/60 flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow-xs transition"
          >
            Save profile
          </button>
        </div>
      </form>
    </div>
  );
}
