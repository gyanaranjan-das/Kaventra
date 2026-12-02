'use client';

import React, { useState } from 'react';

export interface PasskeyItem {
  id: string;
  displayName: string;
  createdAt: string;
  status: string;
}

export interface SessionItem {
  id: string;
  device: string;
  browser: string;
  location: string;
  lastActive: string;
  isCurrent: boolean;
}

export interface SecurityActivityItem {
  id: string;
  event: string;
  device: string;
  time: string;
  status: string;
}

export interface SecurityOverviewData {
  recoveryEmail: string;
  passkeys: PasskeyItem[];
  mfa: {
    PUSH: boolean;
    TOTP: boolean;
    SMS: boolean;
  };
  sessions: SessionItem[];
  activityLog: SecurityActivityItem[];
}

interface SecurityPasskeysViewProps {
  passkeys: PasskeyItem[];
  mfa: { PUSH: boolean; TOTP: boolean; SMS: boolean };
  sessions: SessionItem[];
  recoveryEmail: string;
  activityLog: SecurityActivityItem[];
  isRegisteringKey: boolean;
  onRegisterPasskey: (displayName?: string) => Promise<void>;
  onRevokePasskey?: (passkeyId: string) => Promise<void>;
  onToggleMfa?: (factorType: 'PUSH' | 'TOTP' | 'SMS') => Promise<void>;
  onRevokeSession?: (sessionId: string) => Promise<void>;
  onRevokeOtherSessions?: () => Promise<void>;
  onChangePassword?: (currentPassword: string, newPassword: string) => Promise<void>;
}

export function SecurityPasskeysView({
  passkeys,
  mfa,
  sessions,
  recoveryEmail,
  activityLog,
  isRegisteringKey,
  onRegisterPasskey,
  onRevokePasskey,
  onToggleMfa,
  onRevokeSession,
  onRevokeOtherSessions,
  onChangePassword,
}: SecurityPasskeysViewProps) {
  const [confirmAction, setConfirmAction] = useState<{
    type: 'revoke-session' | 'revoke-all' | 'revoke-passkey';
    targetId?: string;
    label: string;
  } | null>(null);

  const [newPasskeyName, setNewPasskeyName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [securityNotice, setSecurityNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const has2FA = mfa.PUSH || mfa.TOTP || mfa.SMS;
  const securityStatusLabel = passkeys.length > 0 && has2FA ? 'Strong' : passkeys.length > 0 || has2FA ? 'Good' : 'Standard';

  const handleRegister = async () => {
    setSecurityNotice(null);
    try {
      await onRegisterPasskey(newPasskeyName.trim() || undefined);
      setNewPasskeyName('');
      setSecurityNotice({ type: 'success', text: 'Passkey enrolled and saved to your account.' });
    } catch (err: any) {
      setSecurityNotice({ type: 'error', text: err?.message || 'Passkey registration failed.' });
    }
  };

  const handleConfirmRevoke = async () => {
    if (!confirmAction) return;
    setBusyKey(confirmAction.targetId || confirmAction.type);
    setSecurityNotice(null);
    try {
      if (confirmAction.type === 'revoke-session' && confirmAction.targetId && onRevokeSession) {
        await onRevokeSession(confirmAction.targetId);
        setSecurityNotice({ type: 'success', text: `Session "${confirmAction.label}" has been revoked.` });
      } else if (confirmAction.type === 'revoke-all' && onRevokeOtherSessions) {
        await onRevokeOtherSessions();
        setSecurityNotice({ type: 'success', text: 'All other active sessions have been signed out.' });
      } else if (confirmAction.type === 'revoke-passkey' && confirmAction.targetId && onRevokePasskey) {
        await onRevokePasskey(confirmAction.targetId);
        setSecurityNotice({ type: 'success', text: `Passkey "${confirmAction.label}" removed.` });
      }
      setConfirmAction(null);
    } catch (err: any) {
      setSecurityNotice({ type: 'error', text: err?.message || 'Action failed.' });
    } finally {
      setBusyKey(null);
    }
  };

  const handleToggleFactor = async (factorType: 'PUSH' | 'TOTP' | 'SMS') => {
    if (!onToggleMfa) return;
    setBusyKey(factorType);
    setSecurityNotice(null);
    try {
      await onToggleMfa(factorType);
    } catch (err: any) {
      setSecurityNotice({ type: 'error', text: err?.message || 'Could not update 2FA setting.' });
    } finally {
      setBusyKey(null);
    }
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !onChangePassword) return;
    setBusyKey('password');
    setSecurityNotice(null);
    try {
      await onChangePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setSecurityNotice({ type: 'success', text: 'Account password updated successfully.' });
    } catch (err: any) {
      setSecurityNotice({ type: 'error', text: err?.message || 'Failed to update password.' });
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* 1. Header & Security Overview */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Security & Passkeys</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Manage passkeys, two-factor authentication, active sessions, and password credentials.
          </p>
        </div>

        <span className="px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
          Security Status: {securityStatusLabel}
        </span>
      </div>

      {securityNotice && (
        <div
          className={`flex items-center justify-between p-3 rounded-xl border text-xs font-semibold ${
            securityNotice.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}
        >
          <span>{securityNotice.text}</span>
          <button onClick={() => setSecurityNotice(null)} className="ml-3 opacity-70 hover:opacity-100">
            ✕
          </button>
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
          <div className={`text-2xl font-extrabold mt-1 ${has2FA ? 'text-emerald-600' : 'text-amber-600'}`}>
            {has2FA ? 'Enabled' : 'Off'}
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500">Active Sessions</div>
          <div className="text-2xl font-extrabold text-indigo-600 mt-1">{sessions.length}</div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500">Account Email</div>
          <div className="text-xs font-bold text-slate-800 mt-2 truncate">{recoveryEmail || 'Not set'}</div>
        </div>
      </div>

      {/* 2. Passkeys Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">Passkeys</h2>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  passkeys.length > 0 ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {passkeys.length > 0 ? 'ON' : 'OFF'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Use your device biometrics or hardware security key to sign in without passwords.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newPasskeyName}
              onChange={(e) => setNewPasskeyName(e.target.value)}
              placeholder="Device label (optional)"
              className="px-3 py-1.5 rounded-full border border-slate-200 text-xs w-44 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              disabled={isRegisteringKey}
              onClick={handleRegister}
              className="px-4 py-2 rounded-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-semibold text-xs shadow-xs transition"
            >
              {isRegisteringKey ? 'Registering...' : '+ Register Passkey'}
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {passkeys.length === 0 ? (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60 text-xs text-slate-500 text-center">
              No passkeys enrolled yet. Click &quot;+ Register Passkey&quot; to add one.
            </div>
          ) : (
            passkeys.map((pk) => (
              <div
                key={pk.id}
                className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-xs text-slate-900">{pk.displayName}</div>
                  <div className="text-[11px] text-slate-400 font-mono">
                    ID: {pk.id.slice(0, 8)} • Added {new Date(pk.createdAt).toISOString().split('T')[0]}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                    {pk.status}
                  </span>
                  {onRevokePasskey && (
                    <button
                      disabled={busyKey === pk.id}
                      onClick={() =>
                        setConfirmAction({ type: 'revoke-passkey', targetId: pk.id, label: pk.displayName })
                      }
                      className="px-2.5 py-1 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-[11px] font-semibold"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* 3. Multi-Factor Authentication */}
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
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    mfa.PUSH ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {mfa.PUSH ? 'ON' : 'OFF'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Receive instant push notifications for quick, code-free verification on your trusted mobile device.
              </p>
            </div>
            <button
              disabled={busyKey === 'PUSH'}
              onClick={() => handleToggleFactor('PUSH')}
              className="px-4 py-1.5 rounded-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-xs font-semibold"
            >
              {mfa.PUSH ? 'Disable' : 'Set up'}
            </button>
          </div>

          <div className="border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="max-w-xl">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-900">Authenticator App (TOTP)</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    mfa.TOTP ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {mfa.TOTP ? 'ON' : 'OFF'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Use apps like Google Authenticator or Authy to generate secure time-based codes offline.
              </p>
            </div>
            <button
              disabled={busyKey === 'TOTP'}
              onClick={() => handleToggleFactor('TOTP')}
              className="px-4 py-1.5 rounded-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-xs font-semibold"
            >
              {mfa.TOTP ? 'Disable' : 'Set up'}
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
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    mfa.SMS ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {mfa.SMS ? 'ON' : 'OFF'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Receive verification codes via SMS text message. Less resistant to SIM swapping.
              </p>
            </div>
            <button
              disabled={busyKey === 'SMS'}
              onClick={() => handleToggleFactor('SMS')}
              className="px-4 py-1.5 rounded-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-xs font-semibold"
            >
              {mfa.SMS ? 'Disable' : 'Set up'}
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
          {sessions.some((s) => !s.isCurrent) && onRevokeOtherSessions && (
            <button
              onClick={() => setConfirmAction({ type: 'revoke-all', label: 'all other sessions' })}
              className="px-3.5 py-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold"
            >
              Sign Out All Other Sessions
            </button>
          )}
        </div>

        <div className="divide-y divide-slate-100">
          {sessions.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400">No active sessions recorded.</div>
          ) : (
            sessions.map((s) => (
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
                {!s.isCurrent && onRevokeSession && (
                  <button
                    onClick={() =>
                      setConfirmAction({
                        type: 'revoke-session',
                        targetId: s.id,
                        label: `${s.device} (${s.location})`,
                      })
                    }
                    className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold"
                  >
                    Revoke
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* 5. Password Settings + Recent Security Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Change Account Password</h2>
          <form onSubmit={handlePasswordUpdate} className="space-y-3 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Current Password</label>
              <input
                type="password"
                required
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
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full border border-slate-200 rounded-xl px-3 py-2"
              />
            </div>
            <button
              type="submit"
              disabled={busyKey === 'password'}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold text-xs"
            >
              {busyKey === 'password' ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Recent Security Activity</h2>
          <div className="space-y-3">
            {activityLog.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">No security events recorded yet.</div>
            ) : (
              activityLog.map((item) => (
                <div
                  key={item.id}
                  className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-bold text-slate-900">{item.event}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {item.device} • {item.time}
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      item.status === 'Revoked' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-slate-900">
              {confirmAction.type === 'revoke-passkey' ? 'Remove Passkey' : 'Confirm Session Revocation'}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to remove/revoke{' '}
              <span className="font-bold text-slate-900">{confirmAction.label}</span>?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                disabled={Boolean(busyKey)}
                onClick={handleConfirmRevoke}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-semibold"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
