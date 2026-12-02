'use client';

import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { Check, FileCheck2, Layers, ShieldCheck, Workflow } from 'lucide-react';
import { AnimatedCounter, MaskedTextReveal, ScrollFadeBand } from './motion-primitives';

const TELEMETRY_NUMBERS = [
  {
    value: 100,
    suffix: '%',
    label: 'Query-level tenant isolation',
    detail: 'Enforced by PostgreSQL Row-Level Security on every request.',
  },
  {
    value: 256,
    suffix: '-bit',
    label: 'Private S3 Vault encryption',
    detail: 'Every deliverable passes quarantine scanning before client access.',
  },
  {
    value: 0,
    suffix: '',
    label: 'Internal tasks exposed to clients',
    detail: 'Drafts, sprint chatter, and internal subtasks stay strictly scoped.',
  },
  {
    value: 50,
    prefix: '< ',
    suffix: 'ms',
    label: 'Realtime workspace state sync',
    detail: 'Socket.IO updates propagate across boards, timers, and portals.',
  },
];

const LIFECYCLE_STEPS = [
  {
    step: '01',
    id: 'scope',
    title: 'Structure workspaces & project defaults',
    summary:
      'Configure organization branding, working calendars, and isolated workspaces so every client engagement starts with repeatable guardrails.',
    badge: 'Workspace Setup',
    icon: Layers,
    previewTitle: 'Organization & Workspace Defaults',
    previewRows: [
      { k: 'Working Calendar', v: 'Mon–Fri · 09:00–18:00' },
      { k: 'Workflow Stages', v: 'Backlog → Active → Review → Done' },
      { k: 'Client Visibility', v: 'Explicit Opt-In Required' },
    ],
  },
  {
    step: '02',
    id: 'execute',
    title: 'Run sprints, Gantt timelines & capacity together',
    summary:
      'Teams move cards on Kanban while leads track critical-path dependencies on Gantt and spot overloaded assignees before deadlines slip.',
    badge: 'Internal Execution',
    icon: Workflow,
    previewTitle: 'Live Sprint & Capacity Telemetry',
    previewRows: [
      { k: 'Active Dependencies', v: 'DAG Critical Path Verified' },
      { k: 'Team Allocation', v: '78% Balanced Across Sprints' },
      { k: 'Task Timers', v: 'Synced to Project Ledger' },
    ],
  },
  {
    step: '03',
    id: 'vault',
    title: 'Quarantine & version-lock deliverables in S3 Vault',
    summary:
      'Upload release packages to private S3 storage. Automated scanning verifies file integrity before generating an immutable client snapshot.',
    badge: 'Deliverable Vault',
    icon: FileCheck2,
    previewTitle: 'S3 Quarantine & Snapshot Gate',
    previewRows: [
      { k: 'Artifact', v: 'release-package-v2.4.zip' },
      { k: 'Quarantine Status', v: 'CLEAN · SHA-256 Verified' },
      { k: 'Snapshot Lock', v: 'Immutable Client Reference' },
    ],
  },
  {
    step: '04',
    id: 'signoff',
    title: 'Capture formal sign-off in the Client Portal',
    summary:
      'External reviewers sign in to their branded portal, inspect approved milestones, and record formal approval with an immutable audit trail.',
    badge: 'Client Sign-Off',
    icon: ShieldCheck,
    previewTitle: 'Branded Client Portal Approval',
    previewRows: [
      { k: 'Portal Domain', v: 'portal.kaventra.com/client' },
      { k: 'Internal Noise', v: '0 Internal Tasks Visible' },
      { k: 'Audit Event', v: 'deliverable.approved · Recorded' },
    ],
  },
];

export function TelemetryNumberBand() {
  return (
    <section className="border-b border-[#E6E8EF] bg-white py-16">
      <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
        <ScrollFadeBand>
          <div className="grid divide-y divide-[#E6E8EF] border border-[#E6E8EF] sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
            {TELEMETRY_NUMBERS.map((item) => (
              <div key={item.label} className="bg-white p-7">
                <div className="font-mono text-4xl font-bold tracking-tight text-[#17192B] sm:text-5xl">
                  <AnimatedCounter
                    value={item.value}
                    prefix={item.prefix || ''}
                    suffix={item.suffix}
                    duration={1.1}
                  />
                </div>
                <div className="mt-2.5 text-sm font-bold text-[#17192B]">{item.label}</div>
                <p className="mt-1 text-xs leading-relaxed text-[#667085]">{item.detail}</p>
              </div>
            ))}
          </div>
        </ScrollFadeBand>
      </div>
    </section>
  );
}

export function ScrollytellingLifecycleSection() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start center', 'end center'],
  });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 180, damping: 28 });

  const activeStep = LIFECYCLE_STEPS[activeIndex] || LIFECYCLE_STEPS[0];
  const ActiveIcon = activeStep.icon;

  return (
    <section ref={containerRef} className="border-b border-[#E6E8EF] bg-[#FAF9F6] py-24">
      <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
        <div className="max-w-3xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
            Delivery Lifecycle
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-[#17192B] sm:text-5xl">
            <MaskedTextReveal
              text="From kickoff to formal client sign-off without context switching."
              highlightWords={['client', 'sign-off']}
            />
          </h2>
        </div>

        <div className="mt-14 grid items-start gap-12 lg:grid-cols-12">
          {/* Sticky Architectural Stage */}
          <div className="lg:sticky lg:top-28 lg:col-span-6">
            <div className="border border-[#E6E8EF] bg-[#0B0D17] p-7 text-white shadow-[0_30px_70px_-24px_rgba(11,13,23,0.45)]">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center bg-[#7042F5] text-white">
                    <ActiveIcon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-widest text-[#A78BFA]">
                      Phase {activeStep.step} · {activeStep.badge}
                    </div>
                    <div className="text-sm font-bold text-white">{activeStep.previewTitle}</div>
                  </div>
                </div>
                <span className="font-mono text-xs text-slate-400">
                  {activeIndex + 1} / {LIFECYCLE_STEPS.length}
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStep.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-5 divide-y divide-white/10 border border-white/10 bg-white/[0.03]"
                >
                  {activeStep.previewRows.map((row) => (
                    <div
                      key={row.k}
                      className="flex items-center justify-between gap-4 px-4 py-3.5 text-xs"
                    >
                      <span className="font-mono text-slate-400">{row.k}</span>
                      <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-white">
                        <Check className="h-3.5 w-3.5 text-[#A78BFA]" />
                        {row.v}
                      </span>
                    </div>
                  ))}
                </motion.div>
              </AnimatePresence>

              {/* Scroll-linked progress bar */}
              <div className="mt-6">
                <div className="mb-2 flex justify-between font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  <span>Scroll Progression</span>
                  <span>{activeStep.badge}</span>
                </div>
                <div className="h-1 w-full bg-white/10">
                  <motion.div
                    className="h-full origin-left bg-[#7042F5]"
                    style={{ scaleX: smoothProgress }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Scrollable Phase Narrative */}
          <div className="space-y-8 lg:col-span-6">
            {LIFECYCLE_STEPS.map((item, idx) => {
              const isActive = activeIndex === idx;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0.35, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ amount: 0.55 }}
                  onViewportEnter={() => setActiveIndex(idx)}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => setActiveIndex(idx)}
                  className={`cursor-pointer border p-7 transition-colors ${
                    isActive
                      ? 'border-[#7042F5] bg-white shadow-[0_18px_45px_-20px_rgba(112,66,245,0.22)]'
                      : 'border-[#E6E8EF] bg-white/60 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#7042F5]">
                      PHASE {item.step}
                    </span>
                    <span className="font-mono text-[11px] text-[#667085]">{item.badge}</span>
                  </div>
                  <h3 className="mt-3 text-xl font-bold tracking-tight text-[#17192B]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#667085]">{item.summary}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
