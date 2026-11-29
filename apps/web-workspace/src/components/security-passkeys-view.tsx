'use client';

import React, { useState } from 'react';

export interface PasskeyItem {
  id: string;
  displayName: string;
  createdAt: string;
  status: string;
}

interface SecurityPasskeysViewProps {
  passkeys: PasskeyItem[];
  isRegisteringKey: boolean;
  onRegisterPasskey: () => Promise<void> | void;
}

interface SessionItem {
  id: string;
  device: string;
  browser: string;
  location: string;
  lastActive: string;
  isCurrent: boolean;
}

export function SecurityPasskeysView({
  passkeys,
  isRegisteringKey,
  onRegisterPasskey,
}: SecurityPasskeysViewProps) {
  const [tavryqoAuthEnabled, setKaventraAuthEnabled] = useState(false);
  const [totpEnabled, setTotpEnabled] = useState(true);
  const [smsEnabled, setSmsEnabled] = useState(false);

  const [sessions, setSessions] = useState<SessionItem[]>([
    {
      id: 'sess-1',
      device: 'Windows Desktop',
      browser: 'Chrome 131',
      location: 'Bengaluru, IN',
      lastActive: 'Active now',
      isCurrent: true,
    },
    {
      id: 'sess-2',
      device: 'MacBook Pro 16"',
      browser: 'Safari 18',
      location: 'Bengaluru, IN',
      lastActive: '2 hours ago',
      isCurrent: false,
    },
    {
      id: 'sess-3',
      device: 'iPhone 15 Pro',
      browser: 'KAVENTRA iOS App',
      location: 'Mumbai, IN',
      lastActive: 'Yesterday',
      isCurrent: false,
    },
  ]);

  const [confirmAction, setConfirmAction] = useState<{
    type: 'revoke-session' | 'revoke-all';
    sessionId?: string;
    label: string;
  } | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [recoveryEmail, setRecoveryEmail] = useState('recovery-gyan@acmecore.studio');
  const [securityNotice, setSecurityNotice] = useState('');

  const [activityLog, setActivityLog] = useState([
    { id: 'sec-1', event: 'Signed in with Biometric Passkey', device: 'Windows Desktop • Chrome', time: 'Today, 11:45 AM', status: 'Verified' },
    { id: 'sec-2', event: '2FA TOTP code verified', device: 'Authenticator App', time: 'Yesterday, 06:20 PM', status: 'Verified' },
    { id: 'sec-3', event: 'New device session authorized', device: 'MacBook Pro 16" • Safari', time: 'Nov 24, 2026', status: 'Trusted' },
  ]);

  const handleConfirmRevoke = () => {
    if (!confirmAction) return;
    if (confirmAction.type === 'revoke-session' && confirmAction.sessionId) {
      setSessions((prev) => prev.filter((s) => s.id !== confirmAction.sessionId));
      setActivityLog((prev) => [
        {
          id: `sec-${Date.now()}`,
          event: `Revoked session: ${confirmAction.label}`,
          device: 'Security Controls',
          time: 'Just now',
          status: 'Revoked',
        },
        ...prev,
      ]);
      setSecurityNotice(`Session "${confirmAction.label}" has been revoked.`);
    } else if (confirmAction.type === 'revoke-all') {
      setSessions((prev) => prev.filter((s) => s.isCurrent));
      setActivityLog((prev) => [
        {
          id: `sec-${Date.now()}`,
          event: 'Signed out all other active sessions',
          device: 'Security Controls',
          time: 'Just now',
          status: 'Revoked',
        },
        ...prev,
      ]);
      setSecurityNotice('All other active sessions have been signed out.');
    }
    setConfirmAction(null);
    setTimeout(() => setSecurityNotice(''), 3000);
  };

  const handlePasswordUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) return;
    setCurrentPassword('');
    setNewPassword('');
    setSecurityNotice('Account password updated successfully.');
    setTimeout(() => setSecurityNotice(''), 3000);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* 1. Header & Security Overview */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Security & Passkeys</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Manage passkeys, two-factor authentication, active sessions, connected devices, and recovery settings.
          </p>
        </div>

        <span className="px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
          Security Status: Strong
        </span>
      </div>

      {securityNotice && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
          {securityNotice}
        </div>
      )}

      {/* Overview Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500">Enrolled Passkeys</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{passkeys.length}</div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500">2FA Status</div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">
            {totpEnabled || tavryqoAuthEnabled ? 'Enabled' : 'Off'}
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500">Active Sessions</div>
          <div className="text-2xl font-extrabold text-indigo-600 mt-1">{sessions.length}</div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500">Recovery Email</div>
          <div className="text-xs font-bold text-slate-800 mt-2 truncate">{recoveryEmail}</div>
        </div>
      </div>

      {/* 2. Passkeys Card (Matching Reference Image) */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">Passkeys</h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500 text-white">ON</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Use your device biometrics or hardware security key to sign in without passwords.
            </p>
          </div>
          <button
            disabled={isRegisteringKey}
            onClick={onRegisterPasskey}
            className="px-4 py-2 rounded-full bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs shadow-xs transition"
          >
            {isRegisteringKey ? 'Waiting for Device...' : '+ Register Passkey'}
          </button>
        </div>

        <div className="space-y-2.5">
          {passkeys.map((pk) => (
            <div key={pk.id} className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between">
              <div>
                <div className="font-bold text-xs text-slate-900">{pk.displayName}</div>
                <div className="text-[11px] text-slate-400 font-mono">
                  ID: {pk.id} • Added {new Date(pk.createdAt).toISOString().split('T')[0]}
                </div>
              </div>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                {pk.status}
              </span>
            </div>
          ))}
        </div>

        {/* 3. Multi-Factor Authentication (Matching Reference Image) */}
        <div className="pt-2 space-y-3">
          <h2 className="text-base font-bold text-slate-900">2-Factor Authentication</h2>
          <div className="text-xs font-semibold text-slate-500">Most secure options</div>

          <div className="border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="max-w-xl">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-900">KAVENTRA Push Authenticator</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
                  RECOMMENDED
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${tavryqoAuthEnabled ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                  {tavryqoAuthEnabled ? 'ON' : 'OFF'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Receive instant push notifications for quick, code-free verification on your trusted mobile device.
              </p>
            </div>
            <button
              onClick={() => setKaventraAuthEnabled(!tavryqoAuthEnabled)}
              className="px-4 py-1.5 rounded-full bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold"
            >
              {tavryqoAuthEnabled ? 'Disable' : 'Set up'}
            </button>
          </div>

          <div className="border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="max-w-xl">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-900">Authenticator App (TOTP)</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${totpEnabled ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                  {totpEnabled ? 'ON' : 'OFF'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Use apps like Google Authenticator or Authy to generate secure time-based codes offline.
              </p>
            </div>
            <button
              onClick={() => setTotpEnabled(!totpEnabled)}
              className="px-4 py-1.5 rounded-full bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold"
            >
              {totpEnabled ? 'Edit' : 'Set up'}
            </button>
          </div>

          <div className="text-xs font-semibold text-slate-500 pt-2">Other options</div>

          <div className="border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="max-w-xl">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-900">SMS Authentication</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                  LESS SECURE
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${smsEnabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                  {smsEnabled ? 'ON' : 'OFF'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Receive verification codes via SMS text message. Less resistant to SIM swapping.
              </p>
            </div>
            <button
              onClick={() => setSmsEnabled(!smsEnabled)}
              className="px-4 py-1.5 rounded-full border border-rose-300 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold"
            >
              {smsEnabled ? 'Disable' : 'Set up'}
            </button>
          </div>
        </div>
      </div>

      {/* 4. Active Sessions & Connected Devices */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Active Sessions & Connected Devices</h2>
            <p className="text-[11px] text-slate-500">Review signed-in devices and revoke unrecognized sessions.</p>
          </div>
          {sessions.some((s) => !s.isCurrent) && (
            <button
              onClick={() => setConfirmAction({ type: 'revoke-all', label: 'all other sessions' })}
              className="px-3.5 py-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold"
            >
              Sign Out All Other Sessions
            </button>
          )}
        </div>

        <div className="divide-y divide-slate-100">
          {sessions.map((s) => (
            <div key={s.id} className="py-3.5 flex items-center justify-between gap-3 text-xs">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900">{s.device}</span>
                  <span className="text-slate-400">• {s.browser}</span>
                  {s.isCurrent && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                      Current Session
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {s.location} • {s.lastActive}
                </div>
              </div>
              {!s.isCurrent && (
                <button
                  onClick={() => setConfirmAction({ type: 'revoke-session', sessionId: s.id, label: `${s.device} (${s.location})` })}
                  className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold"
                >
                  Revoke
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 5. Password & Recovery Settings + Recent Security Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Password & Recovery Settings</h2>
          <form onSubmit={handlePasswordUpdate} className="space-y-3 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-slate-200 rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 12 characters"
                className="w-full border border-slate-200 rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Recovery Email</label>
              <input
                type="email"
                value={recoveryEmail}
                onChange={(e) => setRecoveryEmail(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs"
            >
              Update Security Settings
            </button>
          </form>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Recent Security Activity</h2>
          <div className="space-y-3">
            {activityLog.map((item) => (
              <div key={item.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-slate-900">{item.event}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {item.device} • {item.time}
                  </div>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.status === 'Revoked' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-700'}`}>
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Confirmation Modal for Destructive Session Revocation */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-slate-900">Confirm Session Revocation</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to revoke <span className="font-bold text-slate-900">{confirmAction.label}</span>? That device will be immediately signed out and required to re-authenticate.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRevoke}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
              >
                Revoke Session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
