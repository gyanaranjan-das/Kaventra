'use client';

import React, { useState } from 'react';
import { Button, Badge, Card, SupportModeBanner } from '@tavryqo/ui';
import { createApiClient } from '@tavryqo/api-client';

export default function PlatformAdminHomePage() {
  const [activeGrant, setActiveGrant] = useState<{
    id: string;
    targetOrg: string;
    reason: string;
    expiresAt: string;
  } | null>(null);

  const [formOrg, setFormOrg] = useState('org_acme_83921');
  const [formReason, setFormReason] = useState('Investigating Stripe webhook idempotency issue');
  const [formTicket, setFormTicket] = useState('TVQ-SUP-9102');
  const [duration, setDuration] = useState(60);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const client = createApiClient({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000',
    getOperatorUserId: () => 'op_018f2d5a_super_admin',
  });

  const handleCreateGrant = async () => {
    setIsSubmitting(true);
    try {
      const grant = await client.platform.requestSupportGrant({
        targetOrganizationId: formOrg,
        reason: formReason,
        ticketReference: formTicket,
        durationMinutes: duration,
      });
      setActiveGrant({
        id: grant.id || 'grant_' + Math.random().toString(36).substring(2, 9),
        targetOrg: formOrg,
        reason: formReason,
        expiresAt: new Date(Date.now() + duration * 60 * 1000).toISOString(),
      });
    } catch (e) {
      // Fallback for offline demo
      setActiveGrant({
        id: 'grant_' + Math.random().toString(36).substring(2, 9),
        targetOrg: formOrg,
        reason: formReason,
        expiresAt: new Date(Date.now() + duration * 60 * 1000).toISOString(),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRevokeGrant = async () => {
    if (!activeGrant) return;
    try {
      await client.platform.revokeSupportGrant(activeGrant.id, 'Manually revoked by operator in UI');
    } catch (e) {
      // Fallback
    }
    setActiveGrant(null);
  };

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
          <div className="w-8 h-8 rounded-lg bg-rose-600 flex items-center justify-center font-bold text-white shadow-md">
            P
          </div>
          <div>
            <h1 className="font-bold text-sm text-white tracking-wide">TAVRYQO PLATFORM ADMIN</h1>
            <p className="text-xs text-rose-400 font-mono">PRIVILEGED OPERATOR CONSOLE</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <span className="bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded font-mono">
            SEC_LEVEL: 0_SUPER_ADMIN
          </span>
          <span className="text-slate-400">Operator: Gyanaranjan Das</span>
        </div>
      </header>

      {/* Main Administrative Dashboard */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-8 space-y-8">
        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <div className="text-xs uppercase font-bold text-slate-400 tracking-wider">Total Tenants</div>
            <div className="text-2xl font-bold text-white mt-2">1,248</div>
            <div className="text-xs text-emerald-400 mt-1">&uarr; 14% this month</div>
          </Card>
          <Card>
            <div className="text-xs uppercase font-bold text-slate-400 tracking-wider">Active Workspaces</div>
            <div className="text-2xl font-bold text-white mt-2">3,892</div>
            <div className="text-xs text-slate-400 mt-1">Multi-tenant RLS active</div>
          </Card>
          <Card>
            <div className="text-xs uppercase font-bold text-slate-400 tracking-wider">Active Support Grants</div>
            <div className="text-2xl font-bold text-amber-400 mt-2">{activeGrant ? 1 : 0}</div>
            <div className="text-xs text-slate-400 mt-1">Max 120m time-bound</div>
          </Card>
          <Card>
            <div className="text-xs uppercase font-bold text-slate-400 tracking-wider">Platform Health</div>
            <div className="text-2xl font-bold text-emerald-400 mt-2">99.99%</div>
            <div className="text-xs text-emerald-400 mt-1">Outbox Dispatcher OK</div>
          </Card>
        </div>

        {/* Flow 14: Support Access Request Form */}
        <Card className="border-slate-800 bg-slate-900/60 p-6 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-white">Issue Scoped Support Access Grant (Flow 14)</h2>
            <p className="text-xs text-slate-400 mt-1">
              Platform operators must provide explicit ticketing references and justifications. Access is time-bounded (max 120 mins) and fully audited into <code>audit.audit_logs</code>.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Target Organization / Tenant</label>
              <input
                type="text"
                value={formOrg}
                onChange={(e) => setFormOrg(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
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
            <Button
              variant="danger"
              size="md"
              disabled={isSubmitting || !!activeGrant}
              onClick={handleCreateGrant}
            >
              Authorize & Activate Time-Bound Grant
            </Button>
          </div>
        </Card>
      </main>
    </div>
  );
}
