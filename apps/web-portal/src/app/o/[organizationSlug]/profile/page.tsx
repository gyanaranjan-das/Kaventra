'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  API_BASE_URL,
  resolvePortalOrg,
  usePortalBootstrap,
} from '../../../../lib/portal-data';

export default function ClientProfilePage({
  params,
}: {
  params: { organizationSlug: string };
}) {
  const { data, refetch } = usePortalBootstrap();
  const organizations = data?.organizations || [];
  const org = resolvePortalOrg(organizations, params.organizationSlug);
  const accent = org.branding.accentColor || '#7042F5';

  const [fullName, setFullName] = useState(data?.user?.fullName || '');
  const [email, setEmail] = useState(data?.user?.email || '');

  useEffect(() => {
    if (data?.user) {
      setFullName(data.user.fullName);
      setEmail(data.user.email);
    }
  }, [data?.user]);
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [language, setLanguage] = useState('en-US');
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data?.user?.id || !fullName.trim()) return;
    setSaving(true);
    setSavedNotice('');
    try {
      const parts = fullName.trim().split(/\s+/);
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/profile`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': data.user.id,
        },
        body: JSON.stringify({
          displayName: fullName.trim(),
          firstName: parts[0] || '',
          lastName: parts.slice(1).join(' '),
          timezone,
          locale: language,
        }),
      });
      if (!res.ok) throw new Error('Failed to save profile.');
      await refetch();
      setSavedNotice('Account profile and preferences saved.');
      setTimeout(() => setSavedNotice(''), 3000);
    } catch {
      setSavedNotice('Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-[#202522] tracking-tight">Profile & Preferences</h1>
        <p className="text-xs text-[#59615C] mt-0.5">
          Manage your personal account details, security, notification preferences, and organization memberships.
        </p>
      </div>

      {savedNotice && (
        <div className="p-3 rounded-xl bg-[#E8F5E9] border border-[#C8E6C9] text-[#1F8754] text-xs font-semibold">
          {savedNotice}
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white border border-[#E7EAE6] rounded-2xl p-6 space-y-6 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-[#59615C] mb-1.5">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#D7DDD7] text-[#202522]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#59615C] mb-1.5">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#D7DDD7] text-[#202522]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#59615C] mb-1.5">Timezone</label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#D7DDD7] bg-white text-[#202522]"
            >
              <option value="Asia/Kolkata">UTC+05:30 (Asia/Kolkata)</option>
              <option value="Europe/London">UTC+00:00 (Europe/London)</option>
              <option value="America/New_York">UTC-05:00 (America/New_York)</option>
              <option value="UTC">UTC</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-[#59615C] mb-1.5">Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#D7DDD7] bg-white text-[#202522]"
            >
              <option value="en-US">English (US)</option>
              <option value="en-GB">English (UK)</option>
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2.5 cursor-pointer pt-2 border-t border-[#E7EAE6]">
          <input
            type="checkbox"
            checked={emailAlerts}
            onChange={(e) => setEmailAlerts(e.target.checked)}
            className="rounded"
          />
          <span className="font-medium text-[#202522]">
            Email me when deliverables are submitted for review or milestones are updated
          </span>
        </label>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-5 py-2 rounded-xl text-white font-semibold"
            style={{ backgroundColor: accent }}
          >
            Save Preferences
          </button>
        </div>
      </form>

      {/* Organization Memberships */}
      <div className="bg-white border border-[#E7EAE6] rounded-2xl p-6 space-y-4">
        <h2 className="text-sm font-bold text-[#202522]">Authorized Organization Memberships</h2>
        <div className="divide-y divide-[#E7EAE6] text-xs">
          {organizations.map((item) => (
            <div key={item.organizationId} className="py-3 flex items-center justify-between">
              <div>
                <div className="font-bold text-[#202522]">{item.organizationName}</div>
                <div className="text-[11px] text-[#7C857E]">
                  {item.clientAccountName} • {item.activeProjectsCount} Active Projects
                </div>
              </div>
              {item.organizationSlug === org.organizationSlug ? (
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E8F5E9] text-[#1F8754]">
                  Current
                </span>
              ) : (
                <Link
                  href={`/o/${item.organizationSlug}/dashboard`}
                  className="font-bold hover:underline"
                  style={{ color: accent }}
                >
                  Switch →
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
