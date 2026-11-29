'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import {
  ArrowRight,
  Check,
  ClipboardList,
  Code2,
  Eye,
  FileCheck2,
  GitBranch,
  Lock,
  PackageCheck,
  Play,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { BrandIntroduction } from './brand-introduction';
import {
  CLIENT_PORTAL_PREVIEW,
  DELIVERY_HANDOFF_PREVIEW,
  HERO_JOURNEY_STAGES,
  HERO_PROJECT_BRIEF,
  JourneyStageId,
  PerspectiveMode,
  TEAM_KANBAN_PREVIEW,
} from '@/data/hero-preview';
import { SITE_CONFIG } from '@/content/site';

const STAGE_ICONS: Record<JourneyStageId, React.ComponentType<{ className?: string }>> = {
  plan: ClipboardList,
  execute: GitBranch,
  review: Eye,
  deliver: PackageCheck,
};

export function DeliveryThreadHero() {
  const [activeStage, setActiveStage] = useState<JourneyStageId>('plan');
  const [perspective, setPerspective] = useState<PerspectiveMode>('team');
  const [clientApproved, setClientApproved] = useState(false);
  const [replayToken, setReplayToken] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const parallaxX = useSpring(rawX, { stiffness: 120, damping: 20 });
  const parallaxY = useSpring(rawY, { stiffness: 120, damping: 20 });

  const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx * 10);
    rawY.set(ny * 8);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const stageIndex = HERO_JOURNEY_STAGES.findIndex((s) => s.id === activeStage);
  const activeMeta = HERO_JOURNEY_STAGES[stageIndex] || HERO_JOURNEY_STAGES[0];
  const progressRatio = stageIndex / (HERO_JOURNEY_STAGES.length - 1);

  const transitionFast = shouldReduceMotion
    ? { duration: 0 }
    : { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <>
      <BrandIntroduction forceReplayToken={replayToken} />

      <section
        onMouseMove={handlePointerMove}
        onMouseLeave={handlePointerLeave}
        className="relative overflow-hidden border-b border-[#E6E8EF] bg-[#FCFBFA] pt-12 pb-20 sm:pt-16 sm:pb-24"
      >
        {/* Background Layer 2: Subtle Radial Violet Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[5%] top-[8%] h-[560px] w-[720px] rounded-full opacity-55 blur-3xl"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(112, 66, 245, 0.14), rgba(237, 231, 255, 0.08) 55%, transparent 75%)',
          }}
        />
        {/* Background Layer 3: Subtle Dotted Pattern bottom-right */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 h-64 w-96 opacity-40"
          style={{
            backgroundImage: 'radial-gradient(#C4B5FD 1px, transparent 1px)',
            backgroundSize: '18px 18px',
            maskImage: 'radial-gradient(circle at 80% 80%, black, transparent 72%)',
            WebkitMaskImage: 'radial-gradient(circle at 80% 80%, black, transparent 72%)',
          }}
        />

        <div className="relative mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Left Hero Copy (~40%) */}
            <div className="lg:col-span-5">
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.35, delay: 0.1 }}
                className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#7042F5]"
              >
                PROJECT DELIVERY, CONNECTED
              </motion.div>

              <motion.h1
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.45, delay: 0.2 }}
                className="mt-5 max-w-[660px] text-[40px] font-bold leading-[1.05] tracking-[-0.03em] text-[#17192B] sm:text-[52px] xl:text-[64px]"
              >
                From the first task to
                <br className="hidden sm:inline" /> the final handoff.
              </motion.h1>

              <motion.p
                initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.4, delay: 0.35 }}
                className="mt-6 max-w-[620px] text-base leading-[1.58] text-[#667085] sm:text-[19px]"
              >
                Connect the people doing the work with the people waiting on the result. Plan
                projects, coordinate teams, and deliver with clarity through one connected
                platform.
              </motion.p>

              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.4, delay: 0.48 }}
                className="mt-8 flex flex-wrap items-center gap-3.5"
              >
                <Link
                  href="/signup"
                  className="group inline-flex h-12 items-center gap-2 rounded-[10px] bg-[#7042F5] px-6 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-[#5425DC] focus:outline-none focus:ring-2 focus:ring-[#7042F5] focus:ring-offset-2"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-[3px]" />
                </Link>
                <a
                  href="#platform-overview"
                  className="inline-flex h-12 items-center justify-center rounded-[10px] border border-[#E6E8EF] bg-white px-6 text-[15px] font-semibold text-[#17192B] transition-colors duration-150 hover:border-[#7042F5]/40 hover:bg-[#EDE7FF]/40 focus:outline-none focus:ring-2 focus:ring-[#7042F5] focus:ring-offset-2"
                >
                  Explore the Platform
                </a>
              </motion.div>

              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.4, delay: 0.6 }}
                className="mt-9 flex flex-wrap items-center gap-4 border-t border-[#E6E8EF] pt-5 text-xs text-[#667085]"
              >
                <button
                  type="button"
                  onClick={() => setReplayToken((t) => t + 1)}
                  className="inline-flex items-center gap-1.5 font-medium transition hover:text-[#7042F5]"
                >
                  <Play className="h-3.5 w-3.5" />
                  Replay Introduction
                </button>
                <span className="text-[#D5D9E5]">|</span>
                <a
                  href={SITE_CONFIG.workspaceAppUrl}
                  className="font-medium transition hover:text-[#17192B]"
                >
                  Organization Workspace
                </a>
                <span>&middot;</span>
                <a
                  href={SITE_CONFIG.clientPortalUrl}
                  className="font-medium transition hover:text-[#17192B]"
                >
                  Client Portal
                </a>
              </motion.div>
            </div>

            {/* Right Interactive Visualization (~60%) */}
            <div className="relative lg:col-span-7 lg:py-6">
              {/* Outer Asymmetrical SVG Delivery Thread connecting Team, Client, Delivery */}
              <svg
                viewBox="0 0 920 560"
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 hidden h-[calc(100%+32px)] w-[calc(100%+32px)] lg:block"
              >
                <path
                  d="M 105 335 C 35 450, 260 535, 675 495 C 865 475, 905 245, 815 95 C 760 10, 495 30, 355 95"
                  fill="none"
                  stroke="#E6E8EF"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <motion.path
                  d="M 105 335 C 35 450, 260 535, 675 495 C 865 475, 905 245, 815 95 C 760 10, 495 30, 355 95"
                  fill="none"
                  stroke="#7042F5"
                  strokeWidth="2.25"
                  strokeLinecap="round"
                  initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { duration: 1.2, delay: 0.65, ease: [0.22, 1, 0.36, 1] }
                  }
                />
                {[
                  { cx: 105, cy: 335 },
                  { cx: 392, cy: 507 },
                  { cx: 675, cy: 495 },
                  { cx: 815, cy: 95 },
                ].map((pt, i) => (
                  <motion.g
                    key={i}
                    initial={shouldReduceMotion ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={
                      shouldReduceMotion ? { duration: 0 } : { duration: 0.25, delay: 0.9 + i * 0.15 }
                    }
                  >
                    <circle cx={pt.cx} cy={pt.cy} r="7" fill="#EDE7FF" />
                    <circle cx={pt.cx} cy={pt.cy} r="3.5" fill="#7042F5" />
                  </motion.g>
                ))}
              </svg>

              {/* Floating Card 1: Team (left-middle edge) */}
              <motion.div
                style={shouldReduceMotion ? undefined : { x: parallaxX, y: parallaxY }}
                initial={shouldReduceMotion ? false : { opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.45, delay: 0.95 }}
                className={`relative z-20 mb-3 inline-flex items-center gap-2.5 rounded-full border bg-white px-3.5 py-2 shadow-[0_10px_28px_-8px_rgba(23,25,43,0.12)] transition-colors lg:absolute lg:-left-10 lg:top-[56%] lg:mb-0 ${
                  activeStage === 'execute' ? 'border-[#7042F5]' : 'border-[#E6E8EF]'
                }`}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#17192B] text-[10px] font-bold text-white">
                  GD
                </span>
                <div className="leading-tight">
                  <div className="text-xs font-semibold text-[#17192B]">Team</div>
                  <div className="text-[10px] text-[#667085]">Build &amp; Deliver</div>
                </div>
                <Code2 className="ml-1 h-3.5 w-3.5 text-[#7042F5]" />
              </motion.div>

              {/* Floating Card 2: Client (upper-right) */}
              <motion.div
                style={shouldReduceMotion ? undefined : { x: parallaxX, y: parallaxY }}
                initial={shouldReduceMotion ? false : { opacity: 0, y: -12, x: 12 }}
                animate={{ opacity: 1, y: 0, x: 0 }}
                transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.45, delay: 1.1 }}
                className={`relative z-20 mb-3 ml-2 inline-flex items-center gap-2.5 rounded-full border bg-white px-3.5 py-2 shadow-[0_10px_28px_-8px_rgba(23,25,43,0.12)] transition-colors lg:absolute lg:-top-3 lg:right-4 lg:mb-0 lg:ml-0 ${
                  activeStage === 'review' || perspective === 'client'
                    ? 'border-[#7042F5]'
                    : 'border-[#E6E8EF]'
                }`}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EDE7FF] text-[10px] font-bold text-[#5425DC]">
                  SC
                </span>
                <div className="leading-tight">
                  <div className="text-xs font-semibold text-[#17192B]">Client</div>
                  <div className="text-[10px] text-[#667085]">Review &amp; Approve</div>
                </div>
                <Check className="ml-1 h-3.5 w-3.5 text-[#7042F5]" />
              </motion.div>

              {/* Central Layered Project Interface */}
              <div className="relative z-10 lg:mx-6">
                <div
                  aria-hidden="true"
                  className="absolute -bottom-2.5 left-3 right-3 h-full rounded-[20px] border border-[#E6E8EF] bg-white/75"
                />

                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 14, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.55, delay: 0.35 }}
                  className="relative rounded-[20px] border border-[#E6E8EF] bg-white p-5 shadow-[0_24px_60px_-15px_rgba(23,25,43,0.08)] sm:p-7"
                >
                  {/* Project Context Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7042F5]">
                      {HERO_PROJECT_BRIEF.contextLabel}
                    </span>
                    <span className="text-[11px] font-medium text-[#667085]">
                      {activeMeta.num} {activeMeta.label} &middot; {activeMeta.description}
                    </span>
                  </div>

                  {/* Desktop/Tablet 4-Stage Journey with Inner SVG Thread */}
                  <div className="relative mt-5 hidden sm:block">
                    <svg
                      viewBox="0 0 760 28"
                      aria-hidden="true"
                      className="pointer-events-none absolute left-0 right-0 top-7 h-7 w-full"
                    >
                      <path
                        d="M 70 14 Q 190 4, 290 14 T 490 14 T 690 14"
                        fill="none"
                        stroke="#E6E8EF"
                        strokeWidth="2"
                      />
                      <motion.path
                        d="M 70 14 Q 190 4, 290 14 T 490 14 T 690 14"
                        fill="none"
                        stroke="#7042F5"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        initial={{ pathLength: 0.1 }}
                        animate={{ pathLength: Math.max(0.08, progressRatio) }}
                        transition={transitionFast}
                      />
                    </svg>

                    <div className="relative grid grid-cols-4 gap-3">
                      {HERO_JOURNEY_STAGES.map((stage, idx) => {
                        const Icon = STAGE_ICONS[stage.id];
                        const isActive = activeStage === stage.id;
                        const isPast = idx < stageIndex;
                        return (
                          <button
                            key={stage.id}
                            type="button"
                            onClick={() => setActiveStage(stage.id)}
                            aria-pressed={isActive}
                            className={`relative flex h-[88px] flex-col items-center justify-center rounded-[14px] border px-2 text-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#7042F5] ${
                              isActive
                                ? 'border-[#7042F5] bg-[#EDE7FF]/35 shadow-sm'
                                : 'border-[#E6E8EF] bg-white hover:border-[#7042F5]/40'
                            }`}
                          >
                            {isActive && (
                              <motion.span
                                layoutId="stage-active-ring"
                                transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                                className="pointer-events-none absolute inset-0 rounded-[14px] ring-2 ring-[#7042F5]/25"
                              />
                            )}
                            <div
                              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                                isActive
                                  ? 'bg-[#7042F5] text-white'
                                  : isPast
                                  ? 'bg-[#EDE7FF] text-[#7042F5]'
                                  : 'bg-[#F7F8FC] text-[#667085]'
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                            </div>
                            <span className="mt-1.5 font-mono text-[10px] font-semibold text-[#667085]">
                              {stage.num}
                            </span>
                            <span className="text-xs font-bold text-[#17192B]">{stage.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Mobile Vertical Journey */}
                  <div className="mt-4 grid grid-cols-2 gap-2 sm:hidden">
                    {HERO_JOURNEY_STAGES.map((stage) => {
                      const isActive = activeStage === stage.id;
                      return (
                        <button
                          key={stage.id}
                          type="button"
                          onClick={() => setActiveStage(stage.id)}
                          className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold ${
                            isActive
                              ? 'border-[#7042F5] bg-[#EDE7FF]/40 text-[#17192B]'
                              : 'border-[#E6E8EF] bg-white text-[#667085]'
                          }`}
                        >
                          <span className="font-mono text-[11px] text-[#7042F5]">{stage.num}</span>
                          <span>{stage.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Lower Two-Column Split */}
                  <div className="mt-6 grid gap-5 md:grid-cols-12">
                    {/* Lower-Left: Project Brief */}
                    <div className="rounded-[14px] border border-[#E6E8EF] bg-[#FCFBFA] p-4 md:col-span-5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#17192B]">
                          Project Brief
                        </span>
                        <span className="rounded-md bg-[#EDE7FF] px-2 py-0.5 text-[10px] font-semibold text-[#5425DC]">
                          {activeMeta.label}
                        </span>
                      </div>
                      <div className="mt-2.5 text-[13px] font-bold leading-snug text-[#17192B]">
                        {HERO_PROJECT_BRIEF.title}
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-[#667085]">
                        {HERO_PROJECT_BRIEF.scope}
                      </p>

                      <div className="mt-3.5 space-y-2">
                        {HERO_PROJECT_BRIEF.milestones.map((ms) => (
                          <button
                            key={ms.id}
                            type="button"
                            onClick={() => setActiveStage(ms.stage)}
                            className="flex w-full items-center justify-between rounded-[10px] border border-[#E6E8EF] bg-white px-3 py-2 text-left transition hover:border-[#7042F5]/50 focus:outline-none focus:ring-2 focus:ring-[#7042F5]"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className={`flex h-4 w-4 items-center justify-center rounded ${
                                  ms.status === 'Completed'
                                    ? 'bg-[#7042F5] text-white'
                                    : 'border border-[#E6E8EF] bg-[#FCFBFA]'
                                }`}
                              >
                                {ms.status === 'Completed' && <Check className="h-2.5 w-2.5" />}
                              </span>
                              <span className="text-[11px] font-semibold text-[#17192B]">
                                {ms.title}
                              </span>
                            </div>
                            <span className="text-[10px] text-[#667085]">{ms.date}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Lower-Right: Perspective Switcher + Dynamic Preview */}
                    <div className="flex flex-col justify-between rounded-[14px] border border-[#E6E8EF] bg-[#FCFBFA] p-4 md:col-span-7">
                      {activeStage !== 'deliver' ? (
                        <>
                          {/* Spring-Animated Perspective Switcher */}
                          <div className="flex items-center justify-center">
                            <div
                              role="group"
                              aria-label="Project perspective"
                              className="relative inline-flex rounded-[10px] border border-[#E6E8EF] bg-white p-1"
                            >
                              {(['team', 'client'] as const).map((mode) => {
                                const selected = perspective === mode;
                                return (
                                  <button
                                    key={mode}
                                    type="button"
                                    onClick={() => setPerspective(mode)}
                                    aria-pressed={selected}
                                    className={`relative z-10 inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                      selected ? 'text-white' : 'text-[#667085] hover:text-[#17192B]'
                                    }`}
                                  >
                                    {selected && (
                                      <motion.span
                                        layoutId="perspective-pill"
                                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                        className="absolute inset-0 -z-10 rounded-lg bg-[#7042F5] shadow-sm"
                                      />
                                    )}
                                    {mode === 'team' ? (
                                      <Users className="h-3.5 w-3.5" />
                                    ) : (
                                      <ShieldCheck className="h-3.5 w-3.5" />
                                    )}
                                    {mode === 'team' ? 'Team View' : 'Client View'}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Perspective Panel Swap */}
                          <div className="mt-4 overflow-hidden">
                            <AnimatePresence mode="wait">
                              {perspective === 'team' ? (
                                <motion.div
                                  key="team-panel"
                                  initial={shouldReduceMotion ? false : { opacity: 0, x: -12 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={shouldReduceMotion ? undefined : { opacity: 0, x: 12 }}
                                  transition={transitionFast}
                                  className="grid gap-2.5 sm:grid-cols-3"
                                >
                                  {TEAM_KANBAN_PREVIEW.columns.map((col) => (
                                    <div
                                      key={col.title}
                                      className="rounded-xl border border-[#E6E8EF] bg-white p-2.5"
                                    >
                                      <div className="flex items-center justify-between text-[11px] font-semibold text-[#17192B]">
                                        <span className="truncate">{col.title}</span>
                                        <span className="rounded bg-[#F7F8FC] px-1.5 py-0.5 text-[10px] text-[#667085]">
                                          {col.count}
                                        </span>
                                      </div>
                                      <div className="mt-2.5 space-y-2">
                                        {col.tasks.map((task) => (
                                          <motion.div
                                            key={task.title}
                                            whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                                            className="rounded-lg border border-[#E6E8EF]/90 bg-[#FCFBFA] p-2 transition hover:border-[#7042F5]/40"
                                          >
                                            <div className="text-[11px] font-medium leading-snug text-[#17192B]">
                                              {task.title}
                                            </div>
                                            <div className="mt-2 flex items-center justify-between">
                                              <span
                                                className={`rounded px-1.5 py-0.5 text-[9px] font-semibold ${
                                                  col.accent === 'violet'
                                                    ? 'bg-[#EDE7FF] text-[#5425DC]'
                                                    : col.accent === 'amber'
                                                    ? 'bg-amber-50 text-[#B45309]'
                                                    : 'bg-slate-100 text-[#667085]'
                                                }`}
                                              >
                                                {task.priority}
                                              </span>
                                              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#17192B] text-[8px] font-bold text-white">
                                                {task.owner}
                                              </span>
                                            </div>
                                          </motion.div>
                                        ))}
                                      </div>
                                    </div>
                                  ))}
                                </motion.div>
                              ) : (
                                <motion.div
                                  key="client-panel"
                                  initial={shouldReduceMotion ? false : { opacity: 0, x: 12 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={shouldReduceMotion ? undefined : { opacity: 0, x: -12 }}
                                  transition={transitionFast}
                                  className="space-y-2.5"
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="text-[11px] font-semibold text-[#17192B]">
                                      {CLIENT_PORTAL_PREVIEW.headerLabel}
                                    </span>
                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EDE7FF] px-2 py-0.5 text-[10px] font-semibold text-[#5425DC]">
                                      <Lock className="h-2.5 w-2.5" />
                                      Approved Only
                                    </span>
                                  </div>
                                  <div className="grid gap-2 sm:grid-cols-2">
                                    {CLIENT_PORTAL_PREVIEW.milestones.map((item) => {
                                      const isFirst = item.id === 'del-1';
                                      const isApproved =
                                        item.initialStatus === 'Approved by Client' ||
                                        (isFirst && clientApproved);
                                      return (
                                        <div
                                          key={item.id}
                                          className="flex flex-col justify-between rounded-xl border border-[#E6E8EF] bg-white p-3"
                                        >
                                          <div className="text-xs font-semibold text-[#17192B]">
                                            {item.title}
                                          </div>
                                          <div className="mt-2 flex items-center justify-between gap-2">
                                            <span
                                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                                isApproved
                                                  ? 'bg-emerald-50 text-[#16A36A]'
                                                  : 'bg-amber-50 text-[#B45309]'
                                              }`}
                                            >
                                              <Check className="h-2.5 w-2.5" />
                                              {isApproved ? 'Approved by Client' : item.initialStatus}
                                            </span>
                                            {isFirst && (
                                              <button
                                                type="button"
                                                onClick={() => setClientApproved((prev) => !prev)}
                                                className="rounded-md border border-[#E6E8EF] px-2 py-0.5 text-[10px] font-semibold text-[#7042F5] transition hover:bg-[#EDE7FF]/50"
                                              >
                                                {clientApproved ? 'Reset' : 'Approve'}
                                              </button>
                                            )}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                  <div className="flex items-center justify-between rounded-lg border border-[#E6E8EF] bg-white px-3 py-2 text-[11px]">
                                    <span className="font-medium text-[#17192B]">
                                      {CLIENT_PORTAL_PREVIEW.deliverable}
                                    </span>
                                    <span className="text-[#7042F5]">Published</span>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </>
                      ) : (
                        <motion.div
                          key="deliver-panel"
                          initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={transitionFast}
                          className="flex h-full flex-col justify-between gap-4 rounded-xl border border-[#E6E8EF] bg-white p-4"
                        >
                          <div className="flex items-start gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#16A36A]">
                              <FileCheck2 className="h-5 w-5" />
                            </div>
                            <div>
                              <div className="text-xs font-bold text-[#17192B]">
                                {DELIVERY_HANDOFF_PREVIEW.fileName}
                              </div>
                              <div className="mt-0.5 text-[11px] text-[#667085]">
                                {DELIVERY_HANDOFF_PREVIEW.publishedAt}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center justify-between border-t border-[#E6E8EF] pt-3">
                            <span className="text-[11px] text-[#667085]">
                              Client Portal Sign-Off Verified
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#16A36A]">
                              <Check className="h-3 w-3" />
                              {DELIVERY_HANDOFF_PREVIEW.status}
                            </span>
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Floating Card 3: Delivery (lower-right) */}
              <motion.div
                style={shouldReduceMotion ? undefined : { x: parallaxX, y: parallaxY }}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12, x: 12 }}
                animate={{ opacity: 1, y: 0, x: 0 }}
                transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.45, delay: 1.25 }}
                className={`relative z-20 mt-3 inline-flex items-center gap-2.5 rounded-full border bg-white px-3.5 py-2 shadow-[0_10px_28px_-8px_rgba(23,25,43,0.12)] transition-colors lg:absolute lg:-bottom-3 lg:right-8 lg:mt-0 ${
                  activeStage === 'deliver' ? 'border-[#16A36A]' : 'border-[#E6E8EF]'
                }`}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-50 text-[10px] font-bold text-[#16A36A]">
                  AK
                </span>
                <div className="leading-tight">
                  <div className="text-xs font-semibold text-[#17192B]">Delivery</div>
                  <div className="text-[10px] text-[#667085]">Final Handoff</div>
                </div>
                <Check className="ml-1 h-3.5 w-3.5 text-[#16A36A]" />
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
