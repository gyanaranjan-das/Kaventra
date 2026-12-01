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
  MessageSquare,
  ShieldCheck,
  Users,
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

const SURFACE_PREVIEWS = [
  {
    id: 'workspace',
    label: 'Organization Workspace',
    url: 'app.kaventra.com/acme-core',
    metrics: [
      { k: 'Active Projects', v: '12' },
      { k: 'Sprint Velocity', v: '94%' },
      { k: 'Team Members', v: '24' },
    ],
    rows: ['Project Apollo · Kanban & Timeline', 'Design System v2 · Capacity 78%', 'Automation: Notify on In Review'],
  },
  {
    id: 'portal',
    label: 'Client Portal',
    url: 'portal.kaventra.com/acme-studio',
    metrics: [
      { k: 'Shared Projects', v: '3' },
      { k: 'Pending Sign-offs', v: '2' },
      { k: 'Approved Milestones', v: '9' },
    ],
    rows: ['Q4 Brand System · Ready for Approval', 'Portal Architecture Spec · Approved', 'Client Discussion · 2 new replies'],
  },
  {
    id: 'admin',
    label: 'Platform Administration',
    url: 'admin.kaventra.com',
    metrics: [
      { k: 'Tenant Orgs', v: '48' },
      { k: 'Plan Compliance', v: '100%' },
      { k: 'Audit Events', v: '1.2k' },
    ],
    rows: ['Acme Studio · Business Plan · Active', 'Support Grant #402 · 120m Audited', 'System SLO Health · 99.98%'],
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
      {/* Operating Model */}
      <section id="platform-overview" className="border-b border-[#E6E8EF] py-20">
        <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <div className="grid gap-12 lg:grid-cols-12">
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
              <h2 className="mt-3 text-3xl font-bold tracking-[-0.02em] text-[#17192B]">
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
              className="grid overflow-hidden rounded-xl border border-[#E6E8EF] sm:grid-cols-2 lg:col-span-7"
            >
              <div className="border-b border-[#E6E8EF] bg-[#F7F8FC]/60 p-7 sm:border-b-0 sm:border-r">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#667085]">
                  Fragmented Tools
                </div>
                <ul className="mt-4 space-y-3 text-sm text-[#667085]">
                  {[
                    'Task boards, timelines, and files live in separate apps',
                    'Clients ask for status updates over email threads',
                    'No workspace isolation between internal teams',
                    'Manual deliverable approvals with no audit trail',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-300" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white p-7">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#7042F5]">
                  With KAVENTRA
                </div>
                <ul className="mt-4 space-y-3 text-sm text-[#17192B]">
                  {[
                    'Kanban, Gantt, Capacity, and Vault share one data model',
                    'Branded Client Portal shows only approved milestones',
                    'Isolated workspaces under organization-wide governance',
                    'Explicit deliverable sign-off and permission boundaries',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#7042F5]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="border-b border-[#E6E8EF] py-20">
        <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
                Capabilities
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.02em] text-[#17192B]">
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

          <div className="mt-12 grid border-l border-t border-[#E6E8EF] sm:grid-cols-2 lg:grid-cols-4">
            {CORE_CAPABILITIES.map((cap, idx) => {
              const Icon = CAPABILITY_ICONS[idx % CAPABILITY_ICONS.length];
              return (
                <motion.div
                  key={cap.id}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35, delay: idx * 0.04 }}
                  className="group border-b border-r border-[#E6E8EF] bg-white p-6 transition-colors hover:bg-[#FAF9F6]"
                >
                  <Icon className="h-4 w-4 text-[#7042F5] transition-transform duration-200 group-hover:scale-110" />
                  <h3 className="mt-4 text-sm font-semibold text-[#17192B]">{cap.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#667085]">{cap.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Three Connected Applications */}
      <section className="border-b border-[#E6E8EF] bg-[#FAF9F6] py-20">
        <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
              Platform Architecture
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-[-0.02em] text-[#17192B]">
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
                    className={`relative w-full rounded-xl border p-5 text-left transition-all ${
                      isSelected
                        ? 'border-[#7042F5] bg-white shadow-sm'
                        : 'border-[#E6E8EF] bg-white/60 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-[#7042F5]">0{index + 1}</span>
                      <span className="font-medium text-[#667085]">{app.badge}</span>
                    </div>
                    <h3 className="mt-2 text-lg font-bold text-[#17192B]">{app.title}</h3>
                    <p className="mt-1 text-sm text-[#667085]">{app.description}</p>
                  </button>
                );
              })}
            </div>

            {/* Live Surface Preview */}
            <div className="rounded-2xl border border-[#E6E8EF] bg-white p-6 shadow-sm lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePreview.id}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="flex items-center justify-between border-b border-[#E6E8EF] pb-4">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-[#7042F5]" />
                      <span className="text-sm font-bold text-[#17192B]">{activePreview.label}</span>
                    </div>
                    <span className="font-mono text-xs text-[#667085]">{activePreview.url}</span>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-3">
                    {activePreview.metrics.map((m) => (
                      <div key={m.k} className="rounded-xl border border-[#E6E8EF] bg-[#FCFBFA] p-4">
                        <div className="text-[11px] text-[#667085]">{m.k}</div>
                        <div className="mt-1 text-2xl font-bold text-[#17192B]">{m.v}</div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 space-y-2">
                    {activePreview.rows.map((row) => (
                      <div
                        key={row}
                        className="flex items-center justify-between rounded-lg border border-[#E6E8EF] px-4 py-2.5 text-xs font-medium text-[#17192B]"
                      >
                        <span>{row}</span>
                        <span className="h-2 w-2 rounded-full bg-[#7042F5]" />
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* Scroll-Drawn 3-Step Workflow */}
      <section className="border-b border-[#E6E8EF] py-20">
        <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
            Workflow
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-[-0.02em] text-[#17192B]">
            From workspace setup to client sign-off.
          </h2>

          <div className="relative mt-12">
            <motion.div
              initial={shouldReduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'left' }}
              className="mb-8 hidden h-[2px] w-full bg-gradient-to-r from-[#7042F5] via-[#7042F5]/60 to-[#E6E8EF] md:block"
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
                  className="border-l-2 border-[#E6E8EF] pl-5"
                >
                  <div className="font-mono text-xs font-semibold text-[#7042F5]">
                    STEP {item.step}
                  </div>
                  <h3 className="mt-2 text-base font-bold text-[#17192B]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#667085]">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Role-Based Pathways */}
      <section className="border-b border-[#E6E8EF] bg-[#FAF9F6] py-20">
        <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
              Built For Every Role
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-[-0.02em] text-[#17192B]">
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
                className="rounded-2xl border border-[#E6E8EF] bg-white p-7"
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
