'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  Code2,
  Eye,
  EyeOff,
  FileCheck2,
  GitBranch,
  Lock,
  ShieldCheck,
  Webhook,
  X,
  Zap,
} from 'lucide-react';
import { AnimatedCounter, MaskedTextReveal, ScrollFadeBand } from './motion-primitives';

const NAV_ITEMS = [
  { id: 'planning', code: '01', label: 'Planning & DAG' },
  { id: 'views', code: '02', label: 'Execution Views' },
  { id: 'portal', code: '03', label: 'Vault & Portal' },
  { id: 'automation', code: '04', label: 'Automation' },
  { id: 'matrix', code: '05', label: 'Permissions' },
  { id: 'security', code: '06', label: 'Security & API' },
];

const PERMISSION_MATRIX = [
  { capability: 'Create & reorder sprint tasks / subtasks', workspace: true, portal: false },
  { capability: 'View internal team chat & capacity heatmaps', workspace: true, portal: false },
  { capability: 'Configure automation rules & webhooks', workspace: true, portal: false },
  { capability: 'Inspect approved milestone progress', workspace: true, portal: true },
  { capability: 'Download quarantine-clean deliverables', workspace: true, portal: true },
  { capability: 'Record formal deliverable sign-off', workspace: false, portal: true },
];

const INTEGRATIONS = [
  'Amazon S3 Private Vault',
  'PostgreSQL Row-Level Security',
  'WebAuthn Passkeys',
  'HMAC-SHA256 Webhooks',
  'Socket.IO Realtime',
  'Slack Notifications',
  'GitHub PR Linking',
  'REST API v1',
];

export function FeaturesInteractiveShowcase() {
  const [delayDays, setDelayDays] = useState(0);
  const [activeView, setActiveView] = useState<'kanban' | 'gantt' | 'capacity'>('gantt');
  const [clientVisible, setClientVisible] = useState(true);
  const [vaultClean, setVaultClean] = useState(true);
  const [autoPreset, setAutoPreset] = useState<'publish' | 'approve'>('publish');

  const triggerVaultRescan = () => {
    setVaultClean(false);
    window.setTimeout(() => setVaultClean(true), 700);
  };

  return (
    <div>
      {/* Sticky Anchor Rail */}
      <div className="sticky top-[72px] z-30 border-y border-[#E6E8EF] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-[1640px] items-center gap-2 overflow-x-auto px-4 py-3 sm:px-8 lg:px-[4.2vw]">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="inline-flex shrink-0 items-center gap-1.5 border border-[#E6E8EF] bg-[#FCFBFA] px-3 py-1.5 font-mono text-[11px] font-semibold text-[#17192B] transition hover:border-[#7042F5] hover:text-[#7042F5]"
            >
              <span className="text-[#7042F5]">{item.code}</span>
              <span>{item.label}</span>
            </a>
          ))}
        </div>
      </div>

      {/* 01 · Planning & DAG Dependencies */}
      <section id="planning" className="scroll-mt-32 border-b border-[#E6E8EF] bg-[#FCFBFA] py-20">
        <ScrollFadeBand className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
                01 · Planning & DAG Dependencies
              </span>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-[#17192B]">
                <MaskedTextReveal text="Schedule dependencies that recalculate automatically." />
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#667085]">
                Model upstream blockers with directed acyclic dependencies. When a prerequisite shifts,
                downstream tasks and client milestone targets stay aligned without manual date edits.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setDelayDays((d) => (d === 0 ? 3 : 0))}
                  className="bg-[#7042F5] px-4 py-2 font-mono text-xs font-semibold text-white transition hover:bg-[#5425DC]"
                >
                  {delayDays === 0 ? 'Simulate +3d Blocker Shift' : 'Reset Schedule'}
                </button>
              </div>
            </div>

            <div className="border border-[#E6E8EF] bg-white p-6 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-[#E6E8EF] pb-3 font-mono text-[11px] text-[#667085]">
                <span>DAG Dependency Chain</span>
                <span className="text-[#7042F5]">
                  Shift: +<AnimatedCounter value={delayDays} suffix=" days" />
                </span>
              </div>
              <div className="mt-4 divide-y divide-[#E6E8EF] border border-[#E6E8EF]">
                {[
                  { task: '01. API Schema & Auth', baseDay: 1, duration: 4 },
                  { task: '02. Portal Sign-Off UI (Blocked by 01)', baseDay: 5, duration: 4 },
                  { task: '03. Client Release Snapshot (Blocked by 02)', baseDay: 9, duration: 2 },
                ].map((row) => (
                  <div key={row.task} className="flex items-center justify-between gap-4 px-4 py-3 text-xs">
                    <span className="font-medium text-[#17192B]">{row.task}</span>
                    <span className="shrink-0 font-mono text-[11px] text-[#7042F5]">
                      Day {row.baseDay + delayDays} → Day {row.baseDay + row.duration + delayDays}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ScrollFadeBand>
      </section>

      {/* 02 · Execution Views */}
      <section id="views" className="scroll-mt-32 border-b border-[#E6E8EF] bg-white py-20">
        <ScrollFadeBand className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
                02 · Execution Views
              </span>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-[#17192B]">
                <MaskedTextReveal text="Kanban, Gantt, and Capacity on one live dataset." />
              </h2>
            </div>
            <div className="inline-flex border border-[#E6E8EF] bg-[#FCFBFA] p-0.5 font-mono text-xs font-semibold">
              {(['gantt', 'kanban', 'capacity'] as const).map((view) => (
                <button
                  key={view}
                  type="button"
                  onClick={() => setActiveView(view)}
                  className={`px-3.5 py-1.5 capitalize transition ${
                    activeView === view
                      ? 'bg-[#7042F5] text-white'
                      : 'text-[#667085] hover:text-[#17192B]'
                  }`}
                >
                  {view}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 border border-[#E6E8EF] bg-[#FCFBFA] p-6">
            {activeView === 'gantt' && (
              <div className="space-y-3">
                {[
                  { label: 'Workspace Core', span: 'w-[45%] ml-0', color: 'bg-[#17192B]' },
                  { label: 'Client Portal Views', span: 'w-[45%] ml-[30%]', color: 'bg-[#7042F5]' },
                  { label: 'Deliverable QA', span: 'w-[25%] ml-[72%]', color: 'bg-[#16A36A]' },
                ].map((bar) => (
                  <div key={bar.label} className="grid grid-cols-12 items-center gap-3 text-xs">
                    <span className="col-span-4 font-medium text-[#17192B] sm:col-span-3">
                      {bar.label}
                    </span>
                    <div className="col-span-8 h-6 bg-[#ECEEF4] p-1 sm:col-span-9">
                      <div className={`h-full ${bar.span} ${bar.color}`} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeView === 'kanban' && (
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  { col: 'To Do', items: ['Finalize S3 bucket policy', 'Set sprint defaults'] },
                  { col: 'In Progress', items: ['Wire Socket.IO events', 'Build milestone cards'] },
                  { col: 'In Review', items: ['Deliverable Package v2.4'] },
                ].map((lane) => (
                  <div key={lane.col} className="border border-[#E6E8EF] bg-white p-4">
                    <div className="mb-3 font-mono text-xs font-bold text-[#17192B]">{lane.col}</div>
                    <div className="space-y-2">
                      {lane.items.map((t) => (
                        <div key={t} className="border border-[#E6E8EF] bg-[#FCFBFA] p-2.5 text-xs text-[#17192B]">
                          {t}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeView === 'capacity' && (
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  { team: 'Engineering', pct: 80, bar: 'bg-[#7042F5]' },
                  { team: 'Design', pct: 65, bar: 'bg-[#16A36A]' },
                  { team: 'QA & Release', pct: 90, bar: 'bg-amber-500' },
                ].map((t) => (
                  <div key={t.team} className="border border-[#E6E8EF] bg-white p-4">
                    <div className="flex justify-between font-mono text-xs font-semibold text-[#17192B]">
                      <span>{t.team}</span>
                      <span>{t.pct}%</span>
                    </div>
                    <div className="mt-3 h-2 w-full bg-[#ECEEF4]">
                      <div className={`h-full ${t.bar}`} style={{ width: `${t.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </ScrollFadeBand>
      </section>

      {/* 03 · Vault & Client Portal Boundary */}
      <section id="portal" className="scroll-mt-32 border-b border-[#E6E8EF] bg-[#FCFBFA] py-20">
        <ScrollFadeBand className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
                03 · Files Vault & Client Portal
              </span>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-[#17192B]">
                <MaskedTextReveal text="Explicit visibility rules between drafts and deliverables." />
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#667085]">
                Files uploaded to the private S3 Vault pass quarantine checks before becoming
                eligible for Client Portal sign-off. Toggle visibility at any time.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setClientVisible((v) => !v)}
                  className="inline-flex items-center gap-2 border border-[#E6E8EF] bg-white px-4 py-2 font-mono text-xs font-semibold text-[#17192B] hover:border-[#7042F5]"
                >
                  {clientVisible ? <Eye className="h-3.5 w-3.5 text-[#7042F5]" /> : <EyeOff className="h-3.5 w-3.5 text-slate-400" />}
                  {clientVisible ? 'Visibility: Client Portal' : 'Visibility: Internal Only'}
                </button>
                <button
                  type="button"
                  onClick={triggerVaultRescan}
                  className="bg-[#7042F5] px-4 py-2 font-mono text-xs font-semibold text-white hover:bg-[#5425DC]"
                >
                  Run Quarantine Scan
                </button>
              </div>
            </div>

            <div className="border border-[#E6E8EF] bg-white p-6 lg:col-span-6">
              <div className="flex items-center justify-between border-b border-[#E6E8EF] pb-3">
                <span className="inline-flex items-center gap-2 text-xs font-bold text-[#17192B]">
                  <FileCheck2 className="h-4 w-4 text-[#7042F5]" />
                  architecture-handoff-v2.pdf
                </span>
                <span className={`font-mono text-[11px] font-semibold ${vaultClean ? 'text-[#16A36A]' : 'text-amber-600'}`}>
                  {vaultClean ? 'CLEAN · AES-256' : 'SCANNING...'}
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between border border-[#E6E8EF] bg-[#FCFBFA] px-4 py-3 font-mono text-xs">
                <span className="text-[#667085]">Client Portal Exposure</span>
                <span className={clientVisible && vaultClean ? 'font-bold text-[#7042F5]' : 'text-[#667085]'}>
                  {clientVisible && vaultClean ? 'VISIBLE FOR SIGN-OFF' : 'BLOCKED FROM PORTAL'}
                </span>
              </div>
            </div>
          </div>
        </ScrollFadeBand>
      </section>

      {/* 04 · Automation & Outbox */}
      <section id="automation" className="scroll-mt-32 border-b border-[#E6E8EF] bg-white py-20">
        <ScrollFadeBand className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
                04 · Automation & Outbox
              </span>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-[#17192B]">
                <MaskedTextReveal text="Event-driven transitions with signed webhook delivery." />
              </h2>
            </div>
            <div className="inline-flex border border-[#E6E8EF] bg-[#FCFBFA] p-0.5 font-mono text-xs">
              <button
                type="button"
                onClick={() => setAutoPreset('publish')}
                className={`px-3 py-1.5 font-semibold ${autoPreset === 'publish' ? 'bg-[#7042F5] text-white' : 'text-[#667085]'}`}
              >
                Publish Rule
              </button>
              <button
                type="button"
                onClick={() => setAutoPreset('approve')}
                className={`px-3 py-1.5 font-semibold ${autoPreset === 'approve' ? 'bg-[#7042F5] text-white' : 'text-[#667085]'}`}
              >
                Sign-Off Rule
              </button>
            </div>
          </div>

          <div className="mt-8 grid divide-y divide-[#E6E8EF] border border-[#E6E8EF] lg:grid-cols-3 lg:divide-x lg:divide-y-0">
            <div className="p-6">
              <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-[#7042F5]">
                <Zap className="h-3.5 w-3.5" />
                TRIGGER
              </div>
              <div className="mt-2 font-mono text-sm font-bold text-[#17192B]">
                {autoPreset === 'publish' ? 'task.status → READY_FOR_CLIENT' : 'portal.deliverable.approved'}
              </div>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-[#16A36A]">
                <GitBranch className="h-3.5 w-3.5" />
                GUARDRAIL
              </div>
              <div className="mt-2 font-mono text-sm text-[#17192B]">
                {autoPreset === 'publish' ? 'Quarantine = CLEAN && Client Scoped' : 'Required reviewers signed off'}
              </div>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-[#7042F5]">
                <Webhook className="h-3.5 w-3.5" />
                OUTBOX DISPATCH
              </div>
              <div className="mt-2 font-mono text-sm text-[#17192B]">
                {autoPreset === 'publish' ? 'deliverable.published (HMAC-SHA256)' : 'milestone.locked + Slack alert'}
              </div>
            </div>
          </div>
        </ScrollFadeBand>
      </section>

      {/* 05 · Permissions Matrix */}
      <section id="matrix" className="scroll-mt-32 border-b border-[#E6E8EF] bg-[#FCFBFA] py-20">
        <ScrollFadeBand className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
            05 · Surface Permissions
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-[#17192B]">
            Workspace vs. Client Portal boundaries
          </h2>

          <div className="mt-8 overflow-x-auto border border-[#E6E8EF] bg-white">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E6E8EF] bg-[#FAF9F6]">
                  <th className="px-6 py-3.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
                    Action
                  </th>
                  <th className="px-6 py-3.5 text-center font-mono text-[11px] font-bold uppercase tracking-wider text-[#7042F5]">
                    Organization Workspace
                  </th>
                  <th className="px-6 py-3.5 text-center font-mono text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
                    Client Portal
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E8EF]">
                {PERMISSION_MATRIX.map((row) => (
                  <tr key={row.capability}>
                    <td className="px-6 py-3.5 font-medium text-[#17192B]">{row.capability}</td>
                    <td className="px-6 py-3.5 text-center">
                      {row.workspace ? (
                        <Check className="mx-auto h-4 w-4 text-[#7042F5]" />
                      ) : (
                        <X className="mx-auto h-4 w-4 text-slate-300" />
                      )}
                    </td>
                    <td className="px-6 py-3.5 text-center">
                      {row.portal ? (
                        <Check className="mx-auto h-4 w-4 text-[#16A36A]" />
                      ) : (
                        <X className="mx-auto h-4 w-4 text-slate-300" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ScrollFadeBand>
      </section>

      {/* 06 · Dark Obsidian Security & API */}
      <section id="security" className="scroll-mt-32 bg-[#0B0D17] py-20 text-white">
        <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
                <Lock className="h-3.5 w-3.5" />
                06 · Security & Integrations
              </span>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-white">
                Zero-leakage tenancy enforced at the database layer.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                PostgreSQL Row-Level Security, WebAuthn Passkeys, Argon2id hashing, and private S3
                object storage protect every workspace and client portal boundary.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {INTEGRATIONS.map((item) => (
                  <span
                    key={item}
                    className="border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-[11px] text-slate-200"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="border border-white/10 bg-[#070810] p-6 lg:col-span-6">
              <div className="flex items-center gap-2 border-b border-white/10 pb-3 font-mono text-xs text-[#A78BFA]">
                <Code2 className="h-4 w-4" />
                <span>PostgreSQL RLS Policy</span>
              </div>
              <pre className="mt-4 overflow-x-auto font-mono text-xs leading-relaxed text-slate-200">{`CREATE POLICY workspace_tenant_isolation ON tasks
  FOR ALL USING (
    organization_id = current_setting('app.org_id')::uuid
    AND workspace_id = current_setting('app.workspace_id')::uuid
  );`}</pre>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-400">
                  <ShieldCheck className="h-4 w-4" />
                  Ready for production teams
                </span>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1.5 bg-[#7042F5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5425DC]"
                >
                  Start Free Workspace
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
