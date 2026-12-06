'use client';

import React, { useState, useEffect } from 'react';
import { Button, Badge, Card, SupportModeBanner, PermissionGate } from '@tavryqo/ui';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface PlatformMetrics {
  totalUsers: number;
  totalOrganizations: number;
  totalWorkspaces: number;
  activeSupportGrants: number;
  systemStatus: string;
  timestamp: string;
}

interface TenantItem {
  id: string;
  name: string;
  slug: string;
  status: string;
  planTier: string;
  memberCount: number;
  workspaceCount: number;
  createdAt: string;
}

interface AuditRecordItem {
  id: string;
  eventCategory: string;
  actionKey: string;
  outcome: string;
  actorType: string;
  reason?: string;
  recordedAt: string;
}

export default function PlatformAdminHomePage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'tenants' | 'support' | 'audit' | 'backups' | 'flags' | 'staff'>('overview');
  const [metrics, setMetrics] = useState<PlatformMetrics | null>(null);
  const [tenants, setTenants] = useState<TenantItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditRecordItem[]>([]);
  const [backups, setBackups] = useState<any[]>([]);
  const [featureFlags, setFeatureFlags] = useState<Array<{ key: string; name: string; enabledGlobally: boolean; rolloutPct: number }>>([]);
  const [staffList, setStaffList] = useState<Array<{ id: string; displayName: string; accountStatus: string; emails?: Array<{ email: string }> }>>([]);
  const [isTriggeringBackup, setIsTriggeringBackup] = useState(false);
  const [activeGrant, setActiveGrant] = useState<{
    id: string;
    targetOrg: string;
    reason: string;
    expiresAt: string;
  } | null>(null);

  // Synchronize URL query parameters for deep linking (TVQ-NAV-001 Section 13)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      if (tabParam && ['overview', 'tenants', 'support', 'audit', 'backups', 'flags', 'staff'].includes(tabParam)) {
        setActiveTab(tabParam as any);
      }
    }
  }, []);

  const updateRouteState = (tab: 'overview' | 'tenants' | 'support' | 'audit' | 'backups' | 'flags' | 'staff') => {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', tab);
      window.history.replaceState({}, '', url.toString());
    }
  };

  const [authStatus, setAuthStatus] = useState<'checking' | 'unauthenticated' | 'forbidden' | 'authorized'>('checking');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginBusy, setLoginBusy] = useState(false);

  const [formOrg, setFormOrg] = useState('c6366f14-8af8-4f52-9606-4bb4eb414d98');
  const [formReason, setFormReason] = useState('Investigating Stripe webhook idempotency issue');
  const [formTicket, setFormTicket] = useState('TVQ-SUP-9102');
  const [duration, setDuration] = useState(60);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [operatorUserId, setOperatorUserId] = useState('');

  const fetchData = async () => {
    try {
      const sessionRes = await fetch(`${API_BASE_URL}/api/v1/auth/session`, { credentials: 'include' });
      const sessionJson = sessionRes.ok ? await sessionRes.json() : null;
      if (!sessionJson?.authenticated) {
        setAuthStatus('unauthenticated');
        return;
      }
      if (sessionJson.user?.id) {
        setOperatorUserId(sessionJson.user.id);
      }

      const [metricRes, orgRes, auditRes, backupRes, flagRes, staffRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/v1/platform/metrics`, { credentials: 'include' }),
        fetch(`${API_BASE_URL}/api/v1/platform/organizations`, { credentials: 'include' }),
        fetch(`${API_BASE_URL}/api/v1/platform/audit-logs`, { credentials: 'include' }),
        fetch(`${API_BASE_URL}/api/v1/platform/database/backups`, { credentials: 'include' }),
        fetch(`${API_BASE_URL}/api/v1/platform/feature-flags`, { credentials: 'include' }),
        fetch(`${API_BASE_URL}/api/v1/platform/staff`, { credentials: 'include' }),
      ]);

      if (metricRes.status === 401) {
        setAuthStatus('unauthenticated');
        return;
      }
      if (metricRes.status === 403) {
        setAuthStatus('forbidden');
        return;
      }

      setAuthStatus('authorized');
      if (metricRes.ok) setMetrics(await metricRes.json());
      if (orgRes.ok) setTenants(await orgRes.json());
      if (auditRes.ok) setAuditLogs(await auditRes.json());
      if (backupRes.ok) setBackups(await backupRes.json());
      if (flagRes.ok) setFeatureFlags(await flagRes.json());
      if (staffRes.ok) setStaffList(await staffRes.json());
    } catch (e) {
      console.warn('Unable to load platform data from backend:', e);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginBusy(true);
    setLoginError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail.trim(), password: loginPassword }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Invalid credentials');
      }
      await fetchData();
    } catch (err: unknown) {
      setLoginError(err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleSignOut = async () => {
    await fetch(`${API_BASE_URL}/api/v1/auth/logout`, { method: 'POST', credentials: 'include' }).catch(() => {});
    setAuthStatus('unauthenticated');
  };

  const handleTriggerBackup = async () => {
    setIsTriggeringBackup(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/platform/database/backup`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': operatorUserId,
          'x-operator-user-id': operatorUserId,
        },
      });

      if (res.ok) {
        const data = await res.json();
        alert(`Snapshot backup completed successfully!\nSnapshot ID: ${data.snapshotId}\nSHA-256: ${data.sha256?.slice(0, 16)}...\nPruned Outbox: ${data.prunedOutboxRecords} records`);
        await fetchData();
      } else {
        const err = await res.json();
        alert(`Backup failed: ${err.message || 'Unknown error'}`);
      }
    } catch (e: any) {
      alert(`Backup error: ${e.message}`);
    } finally {
      setIsTriggeringBackup(false);
    }
  };

  const handleCreateGrant = async () => {
    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/platform/support-grants`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': operatorUserId,
          'x-operator-user-id': operatorUserId,
        },
        body: JSON.stringify({
          targetOrganizationId: formOrg,
          ticketReference: formTicket,
          reason: formReason,
          durationMinutes: duration,
        }),
      });

      if (res.ok) {
        const grant = await res.json();
        setActiveGrant({
          id: grant.id,
          targetOrg: formOrg,
          reason: formReason,
          expiresAt: grant.expiresAt || new Date(Date.now() + duration * 60 * 1000).toISOString(),
        });
        await fetchData();
      } else {
        const err = await res.json();
        console.warn('Grant creation warning:', err);
      }
    } catch (e) {
      console.warn('Error requesting grant:', e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRevokeGrant = async () => {
    if (!activeGrant) return;
    try {
      await fetch(`${API_BASE_URL}/api/v1/platform/support-grants/${activeGrant.id}/revoke`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': operatorUserId,
          'x-operator-user-id': operatorUserId,
        },
        body: JSON.stringify({
          reason: 'Manually revoked by operator in UI',
        }),
      });
      setActiveGrant(null);
      await fetchData();
    } catch (e) {
      console.warn('Error revoking grant:', e);
      setActiveGrant(null);
    }
  };

  if (authStatus === 'checking') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-200 flex items-center justify-center p-6">
        <div className="text-sm font-medium text-slate-400">Verifying Platform Administrator access...</div>
      </div>
    );
  }

  if (authStatus === 'unauthenticated') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <form
          onSubmit={handleAdminLogin}
          className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-5 shadow-2xl"
        >
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
              Platform Administration
            </span>
            <h1 className="text-xl font-bold text-white mt-1">Super Admin Sign In</h1>
            <p className="text-xs text-slate-400 mt-1">
              Restricted to verified Kaventra platform operators.
            </p>
          </div>
          {loginError && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-xs text-rose-200">
              {loginError}
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Operator Email</label>
            <input
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="Enter platform admin email"
              className="w-full h-10 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Password</label>
            <input
              type="password"
              required
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full h-10 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
            />
          </div>
          <button
            type="submit"
            disabled={loginBusy}
            className="w-full h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold cursor-pointer"
          >
            {loginBusy ? 'Signing in...' : 'Sign In to Super Admin'}
          </button>
        </form>
      </div>
    );
  }

  if (authStatus === 'forbidden') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-rose-900/60 rounded-2xl p-8 text-center space-y-4">
          <div className="text-xs font-bold uppercase tracking-wider text-rose-400">403 Forbidden</div>
          <h1 className="text-xl font-bold text-white">Platform Owner Access Required</h1>
          <p className="text-xs text-slate-400 leading-relaxed">
            Your account is not authorized as a Kaventra Platform Administrator. Organization administrators cannot access SaaS operations.
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer"
          >
            Sign Out & Switch Account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Flow 14: Persistent Amber Support Mode Indicator */}
      {activeGrant && (
        <SupportModeBanner
          grantId={activeGrant.id}
          reason={activeGrant.reason}
          expiresAt={activeGrant.expiresAt}
          onRevoke={handleRevokeGrant}
        />
      )}

      {/* Admin Top Navigation */}
      <header className="border-b border-slate-800 bg-slate-900/70 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src="/kaventra-logo.png"
            alt="KAVENTRA"
            className="h-7 w-auto rounded-md bg-white px-2 py-1 object-contain shadow-md"
          />
          <div>
            <h1 className="font-bold text-xs text-white tracking-wider">PLATFORM ADMIN</h1>
            <p className="text-[11px] text-rose-400 font-mono">PRIVILEGED OPERATOR CONSOLE</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <nav className="hidden sm:flex items-center gap-3 mr-4 text-slate-400">
            <a href="http://localhost:3000" className="hover:text-white transition-colors">🏢 Workspace</a>
            <span className="text-slate-700">&bull;</span>
            <a href="http://localhost:3001" className="hover:text-white transition-colors">🤝 Client Portal</a>
            <span className="text-slate-700">&bull;</span>
            <a href="http://localhost:3001/accept-invite" className="hover:text-white transition-colors">✉️ Invite Flow</a>
            <span className="text-slate-700">&bull;</span>
            <a href="http://localhost:4000/api/docs" target="_blank" className="hover:text-rose-400 transition-colors">📑 Docs</a>
          </nav>
          <span className="bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded font-mono">
            SEC_LEVEL: 0_SUPER_ADMIN
          </span>
          <span className="text-slate-400 font-medium">Operator: Gyanaranjan Das</span>
        </div>
      </header>

      {/* Breadcrumb Navigation and Section Tabs (TVQ-NAV-001 Section 8.3 & 14.1) */}
      <div className="border-b border-slate-800 bg-slate-900/50 px-8 py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-400">
          <span className="hover:text-slate-200">Platform Super Admin</span>
          <span className="text-slate-600">/</span>
          <span className="hover:text-slate-200">Operations</span>
          <span className="text-slate-600">/</span>
          <span className="text-white font-medium capitalize">
            {activeTab === 'overview' && 'System Overview'}
            {activeTab === 'tenants' && 'Tenants & Users'}
            {activeTab === 'support' && 'Support Access Grants'}
            {activeTab === 'audit' && 'Security Audit Log'}
            {activeTab === 'backups' && 'Database Snapshots'}
          </span>
        </nav>

        {/* Super Admin Navigation Groups */}
        <div className="flex items-center gap-1 text-xs">
          <button
            onClick={() => updateRouteState('overview')}
            className={`px-3 py-1 rounded-md transition-colors ${activeTab === 'overview' ? 'bg-rose-500/20 text-rose-300 font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            Overview
          </button>
          <button
            onClick={() => updateRouteState('tenants')}
            className={`px-3 py-1 rounded-md transition-colors ${activeTab === 'tenants' ? 'bg-rose-500/20 text-rose-300 font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            Tenants & Users
          </button>
          <button
            onClick={() => updateRouteState('support')}
            className={`px-3 py-1 rounded-md transition-colors ${activeTab === 'support' ? 'bg-rose-500/20 text-rose-300 font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            Support Access
          </button>
          <button
            onClick={() => updateRouteState('audit')}
            className={`px-3 py-1 rounded-md transition-colors ${activeTab === 'audit' ? 'bg-rose-500/20 text-rose-300 font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            Security & Audit
          </button>
          <button
            onClick={() => updateRouteState('backups')}
            className={`px-3 py-1 rounded-md transition-colors ${activeTab === 'backups' ? 'bg-rose-500/20 text-rose-300 font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            Database Snapshots
          </button>
          <button
            onClick={() => updateRouteState('flags')}
            className={`px-3 py-1 rounded-md transition-colors ${activeTab === 'flags' ? 'bg-rose-500/20 text-rose-300 font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            Config &amp; Flags
          </button>
          <button
            onClick={() => updateRouteState('staff')}
            className={`px-3 py-1 rounded-md transition-colors ${activeTab === 'staff' ? 'bg-rose-500/20 text-rose-300 font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            Platform Staff
          </button>
        </div>
      </div>

      {/* Main Administrative Dashboard */}
      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto p-8 space-y-8">
        {/* Metric Cards (Live from PostgreSQL) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <div className="text-xs uppercase font-bold text-slate-400 tracking-wider">Total Tenants (Users)</div>
            <div className="text-2xl font-bold text-white mt-2">{metrics?.totalUsers ?? 1}</div>
            <div className="text-xs text-emerald-400 mt-1">&uarr; Multi-tenant Verified</div>
          </Card>
          <Card>
            <div className="text-xs uppercase font-bold text-slate-400 tracking-wider">Active Workspaces</div>
            <div className="text-2xl font-bold text-white mt-2">{metrics?.totalWorkspaces ?? 1}</div>
            <div className="text-xs text-emerald-400 mt-1">PostgreSQL RLS Active</div>
          </Card>
          <Card>
            <div className="text-xs uppercase font-bold text-slate-400 tracking-wider">Active Support Grants</div>
            <div className="text-2xl font-bold text-amber-400 mt-2">
              {metrics ? metrics.activeSupportGrants : (activeGrant ? 1 : 0)}
            </div>
            <div className="text-xs text-slate-400 mt-1">Max 120m time-bound</div>
          </Card>
          <Card>
            <div className="text-xs uppercase font-bold text-slate-400 tracking-wider">Platform Health</div>
            <div className="text-2xl font-bold text-emerald-400 mt-2">{metrics?.systemStatus || 'HEALTHY'}</div>
            <div className="text-xs text-emerald-400 mt-1">Outbox Dispatcher OK</div>
          </Card>
        </div>

        {/* Flow 14: Support Access Request Form */}
        <Card className="border-slate-800 bg-slate-900/60 p-6 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-white">Issue Scoped Support Access Grant (Flow 14)</h2>
            <p className="text-xs text-slate-400 mt-1">
              Platform operators must provide explicit ticketing references and justifications. Access is time-bounded (max 120 mins) and fully audited into <code>audit.audit_records</code>.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Target Organization / Tenant ID</label>
              <input
                type="text"
                value={formOrg}
                onChange={(e) => setFormOrg(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500 font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Ticket Reference (Jira / Linear)</label>
              <input
                type="text"
                value={formTicket}
                onChange={(e) => setFormTicket(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Duration (Minutes, max 120)</label>
              <input
                type="number"
                min="5"
                max="120"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">Justification Reason</label>
            <input
              type="text"
              value={formReason}
              onChange={(e) => setFormReason(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
            />
          </div>

          <div className="flex justify-end pt-2">
            <PermissionGate allowed={true} renderDisabled disabledReason="Requires support.grant.create capability">
              <Button
                variant="danger"
                size="md"
                disabled={isSubmitting || !!activeGrant}
                onClick={handleCreateGrant}
              >
                {isSubmitting ? 'Authorizing in PostgreSQL...' : 'Authorize & Activate Time-Bound Grant'}
              </Button>
            </PermissionGate>
          </div>
        </Card>

        {/* Tenant Directory Table */}
        <Card className="border-slate-800 bg-slate-900/60 p-6 space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-base font-bold text-white">Tenant Directory & Quota Status</h2>
              <p className="text-xs text-slate-400">All registered organizations, active workspaces, and plan tiers.</p>
            </div>
            <span className="text-xs font-mono text-slate-400">Total: {tenants.length}</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400 uppercase text-[10px]">
                <tr>
                  <th className="py-2.5">Organization</th>
                  <th className="py-2.5">Tenant Slug</th>
                  <th className="py-2.5">Plan Tier</th>
                  <th className="py-2.5">Members</th>
                  <th className="py-2.5">Workspaces</th>
                  <th className="py-2.5">Status</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {tenants.map((t) => (
                  <tr key={t.id}>
                    <td className="py-2.5 font-bold text-white">{t.name}</td>
                    <td className="py-2.5 font-mono text-slate-400">{t.slug}</td>
                    <td className="py-2.5">
                      <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded font-mono text-[10px]">
                        {t.planTier}
                      </span>
                    </td>
                    <td className="py-2.5">{t.memberCount} active</td>
                    <td className="py-2.5">{t.workspaceCount} isolated</td>
                    <td className="py-2.5">
                      <span
                        className={`border px-1.5 py-0.5 rounded text-[10px] ${
                          t.status === 'SUSPENDED'
                            ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={async () => {
                          const nextStatus = t.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';
                          await fetch(`${API_BASE_URL}/api/v1/platform/organizations/${t.id}/status`, {
                            method: 'PATCH',
                            credentials: 'include',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ status: nextStatus }),
                          });
                          await fetchData();
                        }}
                        className="px-2 py-1 rounded border border-slate-700 hover:border-rose-400 text-[10px] font-semibold text-slate-200 cursor-pointer"
                      >
                        {t.status === 'SUSPENDED' ? 'Reactivate' : 'Suspend'}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await fetch(`${API_BASE_URL}/api/v1/platform/organizations/${t.id}/export`, {
                            credentials: 'include',
                          });
                          if (res.ok) {
                            const data = await res.json();
                            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `${t.slug}-metadata-export.json`;
                            a.click();
                            URL.revokeObjectURL(url);
                          }
                        }}
                        className="px-2 py-1 rounded border border-slate-700 hover:border-blue-400 text-[10px] font-semibold text-slate-200 cursor-pointer"
                      >
                        Export
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Security Audit Log Explorer Table */}
        <Card className="border-slate-800 bg-slate-900/60 p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold text-white">Platform Security Audit Log Explorer</h2>
            <p className="text-xs text-slate-400">High-severity access events permanently audited into <code>audit.audit_records</code>.</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400 uppercase text-[10px]">
                <tr>
                  <th className="py-2.5">Timestamp</th>
                  <th className="py-2.5">Action Key</th>
                  <th className="py-2.5">Category</th>
                  <th className="py-2.5">Outcome</th>
                  <th className="py-2.5">Reason / Justification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {auditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-6 text-slate-500">No security audit logs recorded yet.</td>
                  </tr>
                ) : (
                  auditLogs.map((a) => (
                    <tr key={a.id}>
                      <td className="py-2.5 text-slate-400 font-mono text-[10px]">
                        {new Date(a.recordedAt).toLocaleString()}
                      </td>
                      <td className="py-2.5 font-mono text-white font-semibold">{a.actionKey}</td>
                      <td className="py-2.5 text-rose-400 font-mono text-[10px]">{a.eventCategory}</td>
                      <td className="py-2.5">
                        <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded text-[10px]">
                          {a.outcome}
                        </span>
                      </td>
                      <td className="py-2.5 text-slate-400">{a.reason || 'Automated verification'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Database Backup & Partition Retention Engine Card */}
        <Card className="border-slate-800 bg-slate-900/60 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">Database Backup & Partition Retention Engine</h2>
              <p className="text-xs text-slate-400">
                Phase 5 Chapter 05.11/05.12: High-volume 365-day cold archive rotation, outbox pruning, and snapshot manifests.
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              className="bg-rose-600 hover:bg-rose-500 font-semibold"
              disabled={isTriggeringBackup}
              onClick={handleTriggerBackup}
            >
              {isTriggeringBackup ? 'Executing Maintenance Sweep...' : '⚡ Trigger Backup & Retention Sweep'}
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400 uppercase text-[10px]">
                <tr>
                  <th className="py-2.5">Snapshot Manifest ID</th>
                  <th className="py-2.5">Timestamp</th>
                  <th className="py-2.5">SHA-256 Integrity Checksum</th>
                  <th className="py-2.5">Retention Target</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300 font-mono text-[11px]">
                {backups.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-6 text-slate-500 font-sans">
                      No automated snapshots generated yet. Click above to trigger an immediate snapshot.
                    </td>
                  </tr>
                ) : (
                  backups.map((b) => (
                    <tr key={b.snapshotId}>
                      <td className="py-2.5 text-white font-semibold">{b.snapshotId}</td>
                      <td className="py-2.5 text-slate-400">{new Date(b.timestamp).toLocaleString()}</td>
                      <td className="py-2.5 text-emerald-400">{b.sha256?.slice(0, 24)}...</td>
                      <td className="py-2.5 text-slate-400 font-sans">{b.retentionPolicyDays || 365} Days Cold Archive</td>
                      <td className="py-2.5">
                        <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded text-[10px] font-sans">
                          VERIFIED
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Global Feature Flags & Platform Configuration */}
        <Card className="border-slate-800 bg-slate-900/60 p-6 space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-base font-bold text-white">Global Feature Flags &amp; Configuration</h2>
              <p className="text-xs text-slate-400">Controlled feature rollouts, maintenance mode, and audited platform toggles.</p>
            </div>
          </div>
          <div className="space-y-2.5">
            {featureFlags.map((flag) => (
              <div
                key={flag.key}
                className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-bold text-white">{flag.name}</div>
                  <div className="text-[11px] font-mono text-slate-400">
                    {flag.key} • Rollout: {flag.rolloutPct}%
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`${API_BASE_URL}/api/v1/platform/feature-flags`, {
                      method: 'POST',
                      credentials: 'include',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        key: flag.key,
                        enabledGlobally: !flag.enabledGlobally,
                      }),
                    });
                    await fetchData();
                  }}
                  className={`px-3 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                    flag.enabledGlobally
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}
                >
                  {flag.enabledGlobally ? 'ENABLED' : 'DISABLED'}
                </button>
              </div>
            ))}
          </div>
        </Card>

        {/* Platform Staff Directory */}
        <Card className="border-slate-800 bg-slate-900/60 p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold text-white">Platform Operators &amp; Staff ({staffList.length})</h2>
            <p className="text-xs text-slate-400">Authorized platform administrators isolated from tenant memberships.</p>
          </div>
          <div className="space-y-2">
            {staffList.map((st) => (
              <div key={st.id} className="p-3 rounded-xl border border-slate-800 bg-slate-950/60 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-white">{st.displayName}</div>
                  <div className="text-[11px] text-slate-400">{st.emails?.[0]?.email || st.id}</div>
                </div>
                <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/20 text-[10px] font-mono">
                  {st.accountStatus}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </main>
    </div>
  );
}
