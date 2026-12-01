'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  BarChart3,
  Check,
  FolderLock,
  Kanban,
  Layers,
  Lock,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { CONNECTED_APPS, CORE_CAPABILITIES } from '@/content/site';

const CAPABILITY_ICONS = [
  Layers,
  Check,
  MessageSquare,
  Kanban,
  Zap,
  Users,
  FolderLock,
  BarChart3,
];

const ARCHITECTURE_PILLARS = [
  'PostgreSQL Row-Level Security',
  'WebAuthn Passkeys & Argon2id',
  'Socket.IO Realtime Sync',
  'Private S3 Quarantine Vault',
  'Transactional Outbox Engine',
  'Zero-Leakage Client Portal',
];

const SURFACE_PREVIEWS = [
  {
    id: 'workspace',
    label: 'Organization Workspace',
    url: 'https://app.kaventra.com/your-org',
    badge: 'Internal Execution',
    metrics: [
      { k: 'Boards', v: 'Kanban' },
      { k: 'Timelines', v: 'Gantt' },
      { k: 'Storage', v: 'S3 Vault' },
    ],
    rows: [
      { title: 'Sprint Board · Kanban & DAG Subtasks', tag: 'Realtime' },
      { title: 'Resource Capacity · Workload Heatmaps', tag: 'Live' },
      { title: 'Automation · HMAC Webhook & Status Rules', tag: 'Outbox' },
    ],
  },
  {
    id: 'portal',
    label: 'Client Portal',
    url: 'https://portal.kaventra.com/your-org',
    badge: 'External Stakeholders',
    metrics: [
      { k: 'Isolation', v: 'RLS' },
      { k: 'Approvals', v: 'Sign-off' },
      { k: 'Files', v: 'Scanned' },
    ],
    rows: [
      { title: 'Deliverable Snapshot · Ready for Client Approval', tag: 'Immutable' },
      { title: 'Milestone Progress · Client-Safe Projection', tag: 'Zero-Leak' },
      { title: 'Portal Discussion · Scoped Stakeholder Threads', tag: 'Isolated' },
    ],
  },
  {
    id: 'admin',
    label: 'Platform Administration',
    url: 'https://admin.kaventra.com',
    badge: 'Operator Plane',
    metrics: [
      { k: 'Tenancy', v: 'Isolated' },
      { k: 'Support', v: 'Audited' },
      { k: 'Events', v: 'Outbox' },
    ],
    rows: [
      { title: 'Tenant Directory · Organization Plan Governance', tag: 'Active' },
      { title: 'Support Grant · Time-Bounded Dual-Custody Access', tag: '120m Max' },
      { title: 'Audit Trail · Immutable Compliance Event Log', tag: 'Verified' },
    ],
  },
];

export function EditorialMotionSections() {
  const [selectedSurface, setSelectedSurface] = useState(0);
  const [hasMounted, setHasMounted] = useState(false);
  const rawReducedMotion = useReducedMotion();

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const shouldReduceMotion = hasMounted && Boolean(rawReducedMotion);
  const activePreview = SURFACE_PREVIEWS[selectedSurface];

  return (
    <>
      {/* Architectural Proof Strip */}
      <section className="border-b border-[#E6E8EF] bg-white py-5">
        <div className="mx-auto flex w-full max-w-[1640px] flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 sm:px-8 lg:px-[4.2vw]">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#667085]">
            Engineered For Production
          </span>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {ARCHITECTURE_PILLARS.map((pillar) => (
              <div
                key={pillar}
                className="inline-flex items-center gap-2 text-xs font-medium text-[#17192B]/80"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#7042F5]" />
                <span>{pillar}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Operating Model — High-Contrast Comparison */}
      <section id="platform-overview" className="relative overflow-hidden border-b border-[#E6E8EF] bg-[#FCFBFA] py-24">
        <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-5"
            >
              <p className="text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
                The Operating Model
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-[#17192B] sm:text-4xl">
                Internal execution and client delivery belong in separate, connected layers.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#667085]">
                Most teams either expose messy internal task boards to clients or waste hours
                copying status updates into emails. KAVENTRA separates the two surfaces while
                keeping the underlying project data unified.
              </p>
            </motion.div>

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="grid gap-4 sm:grid-cols-2 lg:col-span-7"
            >
              {/* Fragmented Stack */}
              <div className="rounded-2xl border border-[#E6E8EF] bg-white/60 p-7">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#667085]">
                    Fragmented Tools
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-500">
                    Legacy
                  </span>
                </div>
                <ul className="mt-5 space-y-3.5 text-sm text-[#667085]">
                  {[
                    'Task boards, timelines, and files live in separate apps',
                    'Clients ask for status updates over email threads',
                    'No workspace isolation between internal teams',
                    'Manual deliverable approvals with no audit trail',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* With KAVENTRA */}
              <div className="relative rounded-2xl border border-[#7042F5]/40 bg-white p-7 shadow-[0_20px_50px_-15px_rgba(112,66,245,0.16)]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#7042F5]">
                    With KAVENTRA
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#EDE7FF] px-2.5 py-0.5 text-[10px] font-semibold text-[#5425DC]">
                    <Sparkles className="h-3 w-3" />
                    Unified
                  </span>
                </div>
                <ul className="mt-5 space-y-3.5 text-sm font-medium text-[#17192B]">
                  {[
                    'Kanban, Gantt, Capacity, and Vault share one data model',
                    'Branded Client Portal shows only approved milestones',
                    'Isolated workspaces under organization-wide governance',
                    'Explicit deliverable sign-off and permission boundaries',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#7042F5] text-white">
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Core Capabilities — Tactile Bento Grid */}
      <section className="border-b border-[#E6E8EF] bg-white py-24">
        <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
                Capabilities
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-[#17192B] sm:text-4xl">
                One data model from sprint planning to final handoff.
              </h2>
            </div>
            <Link
              href="/features"
              className="text-sm font-semibold text-[#7042F5] hover:underline"
            >
              See all features →
            </Link>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CORE_CAPABILITIES.map((cap, idx) => {
              const Icon = CAPABILITY_ICONS[idx % CAPABILITY_ICONS.length];
              return (
                <motion.div
                  key={cap.id}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35, delay: idx * 0.04 }}
                  className="group relative flex flex-col justify-between rounded-2xl border border-[#E6E8EF] bg-[#FCFBFA]/60 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#7042F5]/40 hover:bg-white hover:shadow-[0_16px_40px_-14px_rgba(112,66,245,0.16)]"
                >
                  <div>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E6E8EF] bg-white text-[#7042F5] transition-colors group-hover:border-[#7042F5]/30 group-hover:bg-[#7042F5] group-hover:text-white">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="mt-4 text-sm font-bold text-[#17192B]">{cap.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#667085]">{cap.description}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Three Connected Applications — Browser-Framed Stage */}
      <section className="border-b border-[#E6E8EF] bg-[#FAF9F6] py-24">
        <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
              Platform Architecture
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-[#17192B] sm:text-4xl">
              Three dedicated applications on one backend.
            </h2>
          </div>

          <div className="mt-10 grid items-start gap-8 lg:grid-cols-12">
            {/* Selectable Surface List */}
            <div className="space-y-3 lg:col-span-5">
              {CONNECTED_APPS.map((app, index) => {
                const isSelected = selectedSurface === index;
                return (
                  <button
                    key={app.title}
                    type="button"
                    onClick={() => setSelectedSurface(index)}
                    className={`relative w-full rounded-2xl border p-5 text-left transition-all ${
                      isSelected
                        ? 'border-[#7042F5] bg-white shadow-[0_12px_32px_-10px_rgba(112,66,245,0.18)]'
                        : 'border-[#E6E8EF] bg-white/60 hover:bg-white'
                    }`}
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="surface-active-bar"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                        className="absolute left-0 top-4 bottom-4 w-1 rounded-r-full bg-[#7042F5]"
                      />
                    )}
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-[#7042F5]">0{index + 1}</span>
                      <span className="rounded-full bg-[#F7F8FC] px-2.5 py-0.5 text-[11px] font-medium text-[#667085]">
                        {app.badge}
                      </span>
                    </div>
                    <h3 className="mt-2 text-lg font-bold text-[#17192B]">{app.title}</h3>
                    <p className="mt-1 text-sm text-[#667085]">{app.description}</p>
                  </button>
                );
              })}
            </div>

            {/* Browser-Framed Interactive Surface Stage */}
            <div className="overflow-hidden rounded-2xl border border-[#E6E8EF] bg-white shadow-[0_24px_60px_-15px_rgba(23,25,43,0.12)] lg:col-span-7">
              {/* Browser Chrome Bar */}
              <div className="flex items-center justify-between border-b border-[#E6E8EF] bg-[#FCFBFA] px-5 py-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E2E5EE]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E2E5EE]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E2E5EE]" />
                </div>
                <div className="flex items-center gap-1.5 rounded-md border border-[#E6E8EF] bg-white px-3 py-1 font-mono text-[11px] text-[#667085]">
                  <Lock className="h-3 w-3 text-[#7042F5]" />
                  <span>{activePreview.url}</span>
                </div>
                <span className="hidden rounded-full bg-[#EDE7FF] px-2.5 py-0.5 text-[10px] font-semibold text-[#5425DC] sm:inline-block">
                  {activePreview.badge}
                </span>
              </div>

              <div className="p-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePreview.id}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                  >
                    <div className="flex items-center justify-between pb-4">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 text-[#7042F5]" />
                        <span className="text-sm font-bold text-[#17192B]">{activePreview.label}</span>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#16A36A]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#16A36A]" />
                        Connected
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      {activePreview.metrics.map((m) => (
                        <div key={m.k} className="rounded-xl border border-[#E6E8EF] bg-[#FCFBFA] p-4">
                          <div className="text-[11px] text-[#667085]">{m.k}</div>
                          <div className="mt-1 text-xl font-bold text-[#17192B] sm:text-2xl">{m.v}</div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 space-y-2.5">
                      {activePreview.rows.map((row) => (
                        <div
                          key={row.title}
                          className="flex items-center justify-between rounded-xl border border-[#E6E8EF] px-4 py-3 text-xs font-medium text-[#17192B] transition hover:border-[#7042F5]/30 hover:bg-[#FCFBFA]"
                        >
                          <span>{row.title}</span>
                          <span className="rounded-full bg-[#EDE7FF] px-2.5 py-0.5 text-[10px] font-semibold text-[#5425DC]">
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

      {/* Scroll-Drawn 3-Step Workflow */}
      <section className="border-b border-[#E6E8EF] bg-white py-24">
        <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
            Workflow
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-[#17192B] sm:text-4xl">
            From workspace setup to client sign-off.
          </h2>

          <div className="relative mt-12">
            <motion.div
              initial={shouldReduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'left' }}
              className="mb-10 hidden h-[2px] w-full bg-gradient-to-r from-[#7042F5] via-[#8B5CF6] to-[#E6E8EF] md:block"
            />
            <div className="grid gap-8 md:grid-cols-3">
              {[
                {
                  step: '01',
                  title: 'Create your organization and workspace',
                  desc: 'Set organization branding, working calendars, project defaults, and workflow stages.',
                },
                {
                  step: '02',
                  title: 'Coordinate execution with your team',
                  desc: 'Run Kanban boards, Gantt timelines, capacity heatmaps, and automated status rules.',
                },
                {
                  step: '03',
                  title: 'Share approved work in the Client Portal',
                  desc: 'Invite external clients to review milestones and approve deliverables with full isolation.',
                },
              ].map((item, idx) => (
                <motion.div
                  key={item.step}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.35, delay: idx * 0.1 }}
                  className="rounded-2xl border border-[#E6E8EF] bg-[#FCFBFA]/60 p-6"
                >
                  <div className="inline-flex h-7 items-center rounded-full bg-[#EDE7FF] px-3 font-mono text-xs font-bold text-[#7042F5]">
                    STEP {item.step}
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#17192B]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#667085]">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Role-Based Pathways */}
      <section className="border-b border-[#E6E8EF] bg-[#FAF9F6] py-24">
        <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
              Built For Every Role
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-[#17192B] sm:text-4xl">
              Clarity for teams doing the work and clients waiting on the result.
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                role: 'Delivery Teams & Engineers',
                headline: 'Ship tasks without status-meeting overhead',
                points: [
                  'Fluid Kanban boards with DAG subtask dependencies',
                  'Built-in task timer and private S3 file vault',
                  'Real-time channel threads tied directly to projects',
                ],
              },
              {
                role: 'Project Leads & Operations',
                headline: 'Spot bottlenecks before deadlines slip',
                points: [
                  'Gantt timelines and team capacity heatmaps',
                  'Event-driven automation rules on status changes',
                  'Controlled milestone publication to external portals',
                ],
              },
              {
                role: 'Clients & External Reviewers',
                headline: 'Review deliverables without internal noise',
                points: [
                  'Branded Client Portal with zero internal chatter',
                  'Version-locked deliverables with formal sign-off',
                  'Clear milestone progress and verified downloads',
                ],
              },
            ].map((card, idx) => (
              <motion.div
                key={card.role}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                className="rounded-2xl border border-[#E6E8EF] bg-white p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#7042F5]/35 hover:shadow-[0_18px_45px_-15px_rgba(23,25,43,0.1)]"
              >
                <div className="text-xs font-semibold uppercase tracking-wider text-[#7042F5]">
                  {card.role}
                </div>
                <h3 className="mt-2 text-lg font-bold text-[#17192B]">{card.headline}</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-[#667085]">
                  {card.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#7042F5]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
