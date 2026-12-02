'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Command,
  Eye,
  EyeOff,
  FileCheck2,
  Lock,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { CONNECTED_APPS } from '@/content/site';

const ARCHITECTURE_SPECS = [
  'PostgreSQL RLS Tenancy',
  'WebAuthn Passkeys + Argon2id',
  'Socket.IO Realtime Sync',
  'S3 Quarantine Vault',
  'Transactional Outbox',
  'Client Portal Isolation',
];

const COMMAND_ACTIONS = [
  {
    id: 'publish',
    shortcut: '⌘ P',
    label: 'Publish Deliverable v2.4 to Client Portal',
    scope: 'Client Portal',
    status: 'Exposed to client reviewers · Internal tasks remain hidden',
    clientVisible: true,
  },
  {
    id: 'internal',
    shortcut: '⌘ I',
    label: 'Mark "Refactor RLS Policy" as Internal-Only',
    scope: 'Workspace',
    status: 'Blocked from Client Portal at database query layer',
    clientVisible: false,
  },
  {
    id: 'capacity',
    shortcut: '⌘ L',
    label: 'Rebalance Q4 Sprint Capacity (91% → 78%)',
    scope: 'Capacity',
    status: '2 tasks shifted across workspace business calendar',
    clientVisible: false,
  },
  {
    id: 'webhook',
    shortcut: '⌘ H',
    label: 'Dispatch Signed deliverable.approved Webhook',
    scope: 'Outbox',
    status: 'HMAC-SHA256 payload queued with idempotency key',
    clientVisible: true,
  },
];

const SURFACE_PREVIEWS = [
  {
    id: 'workspace',
    label: 'Organization Workspace',
    url: 'app.kaventra.com/workspace',
    badge: 'Internal Execution',
    rows: [
      { title: 'Sprint Board · Kanban & DAG Subtasks', tag: 'Realtime' },
      { title: 'Resource Capacity · Workload Heatmaps', tag: 'Live' },
      { title: 'Automation · HMAC Webhook & Status Rules', tag: 'Outbox' },
    ],
  },
  {
    id: 'portal',
    label: 'Client Portal',
    url: 'portal.kaventra.com/acme-co',
    badge: 'External Reviewers',
    rows: [
      { title: 'Deliverable Snapshot · Ready for Client Approval', tag: 'Immutable' },
      { title: 'Milestone Progress · Client-Safe Projection', tag: 'Zero-Leak' },
      { title: 'Portal Discussion · Scoped Stakeholder Threads', tag: 'Isolated' },
    ],
  },
  {
    id: 'admin',
    label: 'Platform Administration',
    url: 'admin.kaventra.com',
    badge: 'Operator Plane',
    rows: [
      { title: 'Tenant Directory · Organization Plan Governance', tag: 'Active' },
      { title: 'Support Grant · Time-Bounded Dual-Custody Access', tag: '120m Max' },
      { title: 'Audit Trail · Immutable Compliance Event Log', tag: 'Verified' },
    ],
  },
];

export function EditorialMotionSections() {
  const [selectedCommand, setSelectedCommand] = useState(COMMAND_ACTIONS[0]);
  const [selectedSurface, setSelectedSurface] = useState(0);
  const [workspaceView, setWorkspaceView] = useState<'gantt' | 'capacity' | 'kanban'>('gantt');
  const [portalDecision, setPortalDecision] = useState<'pending' | 'approved' | 'changes'>('pending');
  const [vaultState, setVaultState] = useState<'scanning' | 'verified'>('verified');
  const [hasMounted, setHasMounted] = useState(false);
  const rawReducedMotion = useReducedMotion();

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const shouldReduceMotion = hasMounted && Boolean(rawReducedMotion);
  const activePreview = SURFACE_PREVIEWS[selectedSurface];

  const triggerVaultScan = () => {
    setVaultState('scanning');
    window.setTimeout(() => setVaultState('verified'), 900);
  };

  return (
    <>
      {/* 1px Hairline Architecture Spec Bar */}
      <section className="border-b border-[#E6E8EF] bg-white py-4">
        <div className="mx-auto flex w-full max-w-[1640px] flex-wrap items-center justify-between gap-x-8 gap-y-2 px-4 sm:px-8 lg:px-[4.2vw]">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#667085]">
            System Primitives
          </span>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5">
            {ARCHITECTURE_SPECS.map((spec) => (
              <div key={spec} className="inline-flex items-center gap-2 font-mono text-[11px] text-[#17192B]/80">
                <span className="h-1.5 w-1.5 rounded-full bg-[#7042F5]" />
                <span>{spec}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Asymmetric Hairline Bento — Product as the Graphic */}
      <section id="platform-overview" className="border-b border-[#E6E8EF] bg-[#FCFBFA] py-20">
        <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
                Unified Data Model
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-[#17192B] sm:text-4xl">
                Internal execution and client delivery, separated by policy—not spreadsheets.
              </h2>
            </div>
            <Link href="/features" className="text-sm font-semibold text-[#7042F5] hover:underline">
              Explore architecture →
            </Link>
          </div>

          {/* True Shared-Border 4-Col Hairline Bento */}
          <div className="mt-10 grid border border-[#E6E8EF] bg-white lg:grid-cols-4">
            {/* 2x2 Anchor Cell: Interactive Command & Boundary Simulator */}
            <div className="flex flex-col justify-between border-b border-[#E6E8EF] p-6 sm:p-8 lg:col-span-2 lg:row-span-2 lg:border-r lg:border-b-0">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#7042F5]">
                    <Command className="h-3.5 w-3.5" />
                    Interactive Command Boundary
                  </span>
                  <span className="rounded border border-[#E6E8EF] bg-[#FCFBFA] px-2 py-0.5 font-mono text-[10px] text-[#667085]">
                    Click an action
                  </span>
                </div>
                <h3 className="mt-3 text-xl font-bold tracking-tight text-[#17192B]">
                  Control what stays internal vs. what crosses into the Client Portal.
                </h3>

                <div className="mt-5 divide-y divide-[#E6E8EF] border border-[#E6E8EF] bg-[#FCFBFA]">
                  {COMMAND_ACTIONS.map((cmd) => {
                    const active = selectedCommand.id === cmd.id;
                    return (
                      <button
                        key={cmd.id}
                        type="button"
                        onClick={() => setSelectedCommand(cmd)}
                        className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition ${
                          active ? 'bg-white' : 'hover:bg-white/70'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`h-2 w-2 rounded-full ${
                              active ? 'bg-[#7042F5]' : 'bg-[#D0D5DD]'
                            }`}
                          />
                          <span className={`text-xs font-medium ${active ? 'text-[#17192B]' : 'text-[#667085]'}`}>
                            {cmd.label}
                          </span>
                        </div>
                        <kbd className="shrink-0 rounded border border-[#E6E8EF] bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#667085]">
                          {cmd.shortcut}
                        </kbd>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border border-[#E6E8EF] bg-[#17192B] px-4 py-3 text-white">
                <div className="flex items-center gap-2.5 text-xs">
                  {selectedCommand.clientVisible ? (
                    <Eye className="h-4 w-4 text-[#A78BFA]" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-slate-400" />
                  )}
                  <span className="font-mono text-[11px]">{selectedCommand.status}</span>
                </div>
                <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] text-[#A78BFA]">
                  {selectedCommand.scope}
                </span>
              </div>
            </div>

            {/* 2x1 Wide Cell: Live Gantt & Milestone Dependency Bar */}
            <div className="border-b border-[#E6E8EF] p-6 sm:p-7 lg:col-span-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#7042F5]">
                  01 · Gantt & DAG Dependencies
                </span>
                <span className="font-mono text-[11px] text-[#667085]">Critical Path</span>
              </div>
              <p className="mt-1.5 text-sm text-[#667085]">
                Shift a dependency and downstream sprint dates and client milestones recalculate automatically.
              </p>
              <div className="mt-4 space-y-2 border border-[#E6E8EF] bg-[#FCFBFA] p-3.5">
                {[
                  { name: 'Schema & RLS Policies', span: 'w-[42%] ml-0', color: 'bg-[#17192B]' },
                  { name: 'Client Portal Sign-Off UI', span: 'w-[46%] ml-[28%]', color: 'bg-[#7042F5]' },
                  { name: 'Release & Deliverable Lock', span: 'w-[30%] ml-[68%]', color: 'bg-[#16A36A]' },
                ].map((row) => (
                  <div key={row.name} className="grid grid-cols-12 items-center gap-2 text-[11px]">
                    <span className="col-span-5 truncate font-medium text-[#17192B]">{row.name}</span>
                    <div className="col-span-7 h-5 bg-[#ECEEF4] p-0.5">
                      <div className={`h-full ${row.span} ${row.color} transition-all duration-300`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 1x1 Cell: Capacity Heatmap */}
            <div className="border-b border-[#E6E8EF] p-6 sm:p-7 lg:border-r lg:border-b-0">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#7042F5]">
                02 · Capacity
              </span>
              <h3 className="mt-1.5 text-base font-bold text-[#17192B]">Spot overload early</h3>
              <div className="mt-4 space-y-2.5">
                {[
                  { team: 'Engineering', pct: 82, bar: 'bg-[#7042F5]' },
                  { team: 'Design', pct: 64, bar: 'bg-[#16A36A]' },
                  { team: 'QA Ops', pct: 91, bar: 'bg-amber-500' },
                ].map((t) => (
                  <div key={t.team} className="space-y-1">
                    <div className="flex justify-between font-mono text-[11px]">
                      <span className="text-[#17192B]">{t.team}</span>
                      <span className="text-[#667085]">{t.pct}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-[#ECEEF4]">
                      <div className={`h-full ${t.bar}`} style={{ width: `${t.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 1x1 Cell: S3 Quarantine Vault */}
            <div className="p-6 sm:p-7">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#7042F5]">
                  03 · S3 Vault
                </span>
                <button
                  type="button"
                  onClick={triggerVaultScan}
                  className="font-mono text-[10px] font-semibold text-[#7042F5] underline-offset-2 hover:underline"
                >
                  Re-scan
                </button>
              </div>
              <h3 className="mt-1.5 text-base font-bold text-[#17192B]">Quarantine before share</h3>
              <div className="mt-4 border border-[#E6E8EF] bg-[#FCFBFA] p-3">
                <div className="flex items-center justify-between text-xs font-medium text-[#17192B]">
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <FileCheck2 className="h-3.5 w-3.5 text-[#7042F5]" />
                    release-spec-v2.pdf
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between font-mono text-[10px]">
                  <span className="text-[#667085]">AES-256 · Private S3</span>
                  <span
                    className={
                      vaultState === 'scanning' ? 'text-amber-600' : 'font-semibold text-[#16A36A]'
                    }
                  >
                    {vaultState === 'scanning' ? 'Scanning...' : 'Clean · Shareable'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three Connected Surfaces — Browser-Framed Stage */}
      <section className="border-b border-[#E6E8EF] bg-white py-20">
        <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
              Three Isolated Surfaces
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-[#17192B] sm:text-4xl">
              One backend. Zero cross-surface leakage.
            </h2>
          </div>

          <div className="mt-10 grid items-start gap-8 lg:grid-cols-12">
            {/* Selectable Surface List */}
            <div className="divide-y divide-[#E6E8EF] border border-[#E6E8EF] bg-white lg:col-span-5">
              {CONNECTED_APPS.map((app, index) => {
                const isSelected = selectedSurface === index;
                return (
                  <button
                    key={app.title}
                    type="button"
                    onClick={() => setSelectedSurface(index)}
                    className={`relative w-full p-5 text-left transition ${
                      isSelected ? 'bg-[#FCFBFA]' : 'bg-white hover:bg-[#FCFBFA]/60'
                    }`}
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="surface-active-bar"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute left-0 top-0 bottom-0 w-1 bg-[#7042F5]"
                      />
                    )}
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-[#7042F5]">0{index + 1}</span>
                      <span className="font-mono text-[11px] text-[#667085]">{app.badge}</span>
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-[#17192B]">{app.title}</h3>
                    <p className="mt-1 text-sm text-[#667085]">{app.description}</p>
                  </button>
                );
              })}
            </div>

            {/* Browser-Framed Interactive Surface Stage */}
            <div className="overflow-hidden border border-[#E6E8EF] bg-white shadow-[0_24px_60px_-20px_rgba(23,25,43,0.12)] lg:col-span-7">
              <div className="flex items-center justify-between border-b border-[#E6E8EF] bg-[#FCFBFA] px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#D0D5DD]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#D0D5DD]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#D0D5DD]" />
                </div>
                <div className="flex items-center gap-1.5 border border-[#E6E8EF] bg-white px-3 py-1 font-mono text-[11px] text-[#667085]">
                  <Lock className="h-3 w-3 text-[#7042F5]" />
                  <span>{activePreview.url}</span>
                </div>
                <span className="hidden font-mono text-[10px] font-semibold text-[#7042F5] sm:inline-block">
                  {activePreview.badge}
                </span>
              </div>

              <div className="p-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePreview.id}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 text-[#7042F5]" />
                        <span className="text-sm font-bold text-[#17192B]">{activePreview.label}</span>
                      </div>
                      {activePreview.id === 'workspace' ? (
                        <div className="inline-flex border border-[#E6E8EF] bg-[#FCFBFA] p-0.5 text-[11px] font-semibold">
                          {(
                            [
                              { id: 'gantt', label: 'Gantt' },
                              { id: 'capacity', label: 'Capacity' },
                              { id: 'kanban', label: 'Kanban' },
                            ] as const
                          ).map((tab) => (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => setWorkspaceView(tab.id)}
                              className={`px-2.5 py-1 transition ${
                                workspaceView === tab.id
                                  ? 'bg-[#7042F5] text-white'
                                  : 'text-[#667085] hover:text-[#17192B]'
                              }`}
                            >
                              {tab.label}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#16A36A]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#16A36A]" />
                          Connected
                        </span>
                      )}
                    </div>

                    {activePreview.id === 'workspace' && (
                      <div className="space-y-4">
                        {workspaceView === 'gantt' && (
                          <div className="border border-[#E6E8EF] bg-[#FCFBFA] p-4">
                            <div className="mb-3 grid grid-cols-5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#667085]">
                              <span className="col-span-2">Workstream</span>
                              <span className="text-center">W1</span>
                              <span className="text-center">W2</span>
                              <span className="text-center">W3</span>
                            </div>
                            <div className="space-y-2.5">
                              {[
                                { name: 'API & RLS Schema', start: 'col-start-1 col-span-2', color: 'bg-[#7042F5]', pct: '100%' },
                                { name: 'Portal UI & Auth', start: 'col-start-1 col-span-3', color: 'bg-[#17192B]', pct: '74%' },
                                { name: 'Deliverable QA', start: 'col-start-2 col-span-2', color: 'bg-[#16A36A]', pct: '40%' },
                              ].map((bar) => (
                                <div key={bar.name} className="grid grid-cols-5 items-center gap-2 text-xs">
                                  <span className="col-span-2 truncate font-medium text-[#17192B]">{bar.name}</span>
                                  <div className="col-span-3 grid grid-cols-3 bg-[#ECEEF4] p-0.5">
                                    <div className={`${bar.start} flex items-center justify-between px-2 py-0.5 font-mono text-[10px] font-semibold text-white ${bar.color}`}>
                                      <span>{bar.pct}</span>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {workspaceView === 'capacity' && (
                          <div className="border border-[#E6E8EF] bg-[#FCFBFA] p-4">
                            <div className="mb-3 flex items-center justify-between font-mono text-[11px] font-semibold text-[#667085]">
                              <span>Weekly Allocation</span>
                              <span>Target: 75–85%</span>
                            </div>
                            <div className="space-y-2.5">
                              {[
                                { role: 'Product Engineering', load: 82, tone: 'bg-[#7042F5]' },
                                { role: 'Design & Experience', load: 64, tone: 'bg-[#16A36A]' },
                                { role: 'QA & Release Ops', load: 91, tone: 'bg-amber-500' },
                              ].map((team) => (
                                <div key={team.role} className="space-y-1">
                                  <div className="flex justify-between text-xs font-medium text-[#17192B]">
                                    <span>{team.role}</span>
                                    <span className="font-mono text-[11px] text-[#667085]">{team.load}%</span>
                                  </div>
                                  <div className="h-1.5 w-full bg-[#ECEEF4]">
                                    <div className={`h-full ${team.tone}`} style={{ width: `${team.load}%` }} />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {workspaceView === 'kanban' && (
                          <div className="grid grid-cols-3 gap-2.5">
                            {[
                              { col: 'To Do', count: 2, items: ['Scope milestones', 'Configure S3 rules'] },
                              { col: 'In Progress', count: 2, items: ['Build client portal', 'Wire HMAC outbox'] },
                              { col: 'In Review', count: 1, items: ['Deliverable v2.4'] },
                            ].map((lane) => (
                              <div key={lane.col} className="border border-[#E6E8EF] bg-[#FCFBFA] p-3">
                                <div className="mb-2 flex items-center justify-between text-[11px] font-bold text-[#17192B]">
                                  <span>{lane.col}</span>
                                  <span className="font-mono text-[10px] text-[#667085]">{lane.count}</span>
                                </div>
                                <div className="space-y-2">
                                  {lane.items.map((item) => (
                                    <div key={item} className="border border-[#E6E8EF] bg-white p-2 text-[11px] font-medium text-[#17192B]">
                                      {item}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {activePreview.id === 'portal' && (
                      <div className="border border-[#7042F5]/30 bg-[#FCFBFA] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#7042F5]">
                              Deliverable Snapshot · v2.4
                            </span>
                            <h4 className="mt-0.5 text-sm font-bold text-[#17192B]">
                              Branded Portal Architecture & Sign-off Package
                            </h4>
                          </div>
                          <span
                            className={`px-2 py-0.5 font-mono text-[10px] font-semibold ${
                              portalDecision === 'approved'
                                ? 'bg-emerald-100 text-emerald-700'
                                : portalDecision === 'changes'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-[#EDE7FF] text-[#5425DC]'
                            }`}
                          >
                            {portalDecision === 'approved'
                              ? 'Approved by Client'
                              : portalDecision === 'changes'
                                ? 'Changes Requested'
                                : 'Awaiting Sign-off'}
                          </span>
                        </div>
                        <p className="mt-2 text-xs text-[#667085]">
                          Internal sprint chatter and private tasks remain hidden. Only verified deliverables appear here.
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setPortalDecision('approved')}
                            className="inline-flex items-center gap-1.5 bg-[#7042F5] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#5425DC]"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Approve Deliverable
                          </button>
                          <button
                            type="button"
                            onClick={() => setPortalDecision('changes')}
                            className="border border-[#E6E8EF] bg-white px-3 py-1.5 text-xs font-semibold text-[#17192B] transition hover:border-[#7042F5]/40"
                          >
                            Request Changes
                          </button>
                        </div>
                      </div>
                    )}

                    {activePreview.id === 'admin' && (
                      <div className="border border-[#E6E8EF] bg-[#17192B] p-4 font-mono text-xs text-slate-200">
                        <div className="flex items-center gap-2 text-[#A78BFA]">
                          <Terminal className="h-3.5 w-3.5" />
                          <span>support_grant_issued · dual-custody · ttl=120m</span>
                        </div>
                        <div className="mt-2 text-[11px] text-slate-400">
                          Every operator action is scoped to an explicit tenant grant and logged immutably.
                        </div>
                      </div>
                    )}

                    <div className="mt-4 divide-y divide-[#E6E8EF] border border-[#E6E8EF]">
                      {activePreview.rows.map((row) => (
                        <div
                          key={row.title}
                          className="flex items-center justify-between px-4 py-2.5 text-xs font-medium text-[#17192B]"
                        >
                          <span>{row.title}</span>
                          <span className="font-mono text-[10px] font-semibold text-[#7042F5]">
                            {row.tag}
                          </span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
