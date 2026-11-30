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
  FolderKanban,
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
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({
    c1: true,
    c2: true,
    c3: false,
  });
  const [replayToken, setReplayToken] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  // Gentle subtle 3D card parallax on mouse move
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const parallaxX = useSpring(rawX, { stiffness: 90, damping: 25 });
  const parallaxY = useSpring(rawY, { stiffness: 90, damping: 25 });

  const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx * 8);
    rawY.set(ny * 6);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const toggleCheck = (id: string) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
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
        className="relative overflow-hidden border-b border-[#E6E8EF] bg-[#FCFBFA] pt-12 pb-20 sm:pt-16 sm:pb-24 lg:min-h-[780px]"
      >
        {/* Layer 2: Subtle Ambient Violet Glow behind visualization */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[2%] top-[5%] h-[620px] w-[780px] rounded-full opacity-60 blur-3xl"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(112, 66, 245, 0.12), rgba(237, 231, 255, 0.08) 55%, transparent 75%)',
          }}
        />

        {/* Layer 3: Dotted Pattern bottom-right */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 h-72 w-[420px] opacity-40"
          style={{
            backgroundImage: 'radial-gradient(#C4B5FD 1px, transparent 1px)',
            backgroundSize: '18px 18px',
            maskImage: 'radial-gradient(circle at 80% 80%, black, transparent 72%)',
            WebkitMaskImage: 'radial-gradient(circle at 80% 80%, black, transparent 72%)',
          }}
        />

        <div className="relative mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Left Hero Content (~40%) */}
            <div className="lg:col-span-5">
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.35, delay: 0.1 }}
                className="text-[12px] font-semibold uppercase tracking-[2px] text-[#7042F5]"
              >
                PROJECT DELIVERY, CONNECTED
              </motion.div>

              <motion.h1
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.45, delay: 0.2 }}
                className="mt-5 max-w-[670px] text-[38px] font-bold leading-[1.05] tracking-[-0.03em] text-[#17192B] sm:text-[52px] xl:text-[64px]"
              >
                From the first task to
                <br className="hidden sm:inline" /> the final handoff.
              </motion.h1>

              <motion.p
                initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.4, delay: 0.35 }}
                className="mt-6 max-w-[630px] text-base leading-[1.58] text-[#667085] sm:text-[19px]"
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
                  className="group inline-flex h-12 min-w-[156px] items-center justify-center gap-2 rounded-[10px] bg-[#7042F5] px-6 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-[#5425DC] focus:outline-none focus:ring-2 focus:ring-[#7042F5] focus:ring-offset-2"
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-[3px]" />
                </Link>
                <a
                  href="#platform-overview"
                  className="inline-flex h-12 min-w-[190px] items-center justify-center rounded-[10px] border border-[#E6E8EF] bg-white px-6 text-[15px] font-semibold text-[#17192B] transition-colors duration-150 hover:border-[#7042F5]/40 hover:bg-[#EDE7FF]/40 focus:outline-none focus:ring-2 focus:ring-[#7042F5] focus:ring-offset-2"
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
                viewBox="0 0 960 580"
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 hidden h-[calc(100%+48px)] w-[calc(100%+48px)] lg:block"
              >
                <defs>
                  <linearGradient id="threadGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#7042F5" />
                    <stop offset="60%" stopColor="#8B5CF6" />
                    <stop offset="100%" stopColor="#7042F5" />
                  </linearGradient>
                </defs>

                {/* Base Path (faded lavender) */}
                <path
                  d="M 120 345 C 50 460, 260 545, 680 505 C 870 485, 930 255, 830 100 C 770 15, 510 35, 370 95"
                  fill="none"
                  stroke="#EDE7FF"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {/* Active Path (violet draw) */}
                <motion.path
                  d="M 120 345 C 50 460, 260 545, 680 505 C 870 485, 930 255, 830 100 C 770 15, 510 35, 370 95"
                  fill="none"
                  stroke="url(#threadGradient)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { duration: 1.25, delay: 0.6, ease: [0.22, 1, 0.36, 1] }
                  }
                />

                {/* Connection Points on the outer thread */}
                {[
                  { cx: 120, cy: 345 }, // Near Team
                  { cx: 410, cy: 516 }, // Bottom curve
                  { cx: 720, cy: 495 }, // Near Delivery
                  { cx: 830, cy: 100 }, // Near Client
                ].map((pt, i) => (
                  <motion.g
                    key={i}
                    initial={shouldReduceMotion ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={
                      shouldReduceMotion ? { duration: 0 } : { duration: 0.25, delay: 0.9 + i * 0.15 }
                    }
                  >
                    <circle cx={pt.cx} cy={pt.cy} r="8" fill="#EDE7FF" />
                    <circle cx={pt.cx} cy={pt.cy} r="4" fill="#7042F5" />
                  </motion.g>
                ))}
              </svg>

              {/* Floating Card 1: Team (middle-left edge) */}
              <motion.div
                style={shouldReduceMotion ? undefined : { x: parallaxX, y: parallaxY }}
                initial={shouldReduceMotion ? false : { opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.45, delay: 0.95 }}
                className={`relative z-20 mb-3 inline-flex items-center gap-2.5 rounded-full border bg-white px-3.5 py-1.5 shadow-[0_12px_28px_-6px_rgba(23,25,43,0.12)] transition-colors lg:absolute lg:-left-8 lg:top-[56%] lg:mb-0 ${
                  activeStage === 'execute' ? 'border-[#7042F5] ring-2 ring-[#7042F5]/20' : 'border-[#E6E8EF]'
                }`}
              >
                <img
                  src="/hero/avatar-team.png"
                  alt="Team"
                  className="h-7 w-7 rounded-full object-cover ring-1 ring-[#E6E8EF]"
                />
                <div className="leading-tight">
                  <div className="text-xs font-bold text-[#17192B]">Team</div>
                  <div className="text-[10px] text-[#667085]">Build &amp; Deliver</div>
                </div>
                <Code2 className="ml-0.5 h-3.5 w-3.5 text-[#7042F5]" />
              </motion.div>

              {/* Floating Card 2: Client (upper-right) */}
              <motion.div
                style={shouldReduceMotion ? undefined : { x: parallaxX, y: parallaxY }}
                initial={shouldReduceMotion ? false : { opacity: 0, y: -12, x: 12 }}
                animate={{ opacity: 1, y: 0, x: 0 }}
                transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.45, delay: 1.1 }}
                className={`relative z-20 mb-3 ml-2 inline-flex items-center gap-2.5 rounded-full border bg-white px-3.5 py-1.5 shadow-[0_12px_28px_-6px_rgba(23,25,43,0.12)] transition-colors lg:absolute lg:-top-3 lg:right-4 lg:mb-0 lg:ml-0 ${
                  activeStage === 'review' || perspective === 'client'
                    ? 'border-[#7042F5] ring-2 ring-[#7042F5]/20'
                    : 'border-[#E6E8EF]'
                }`}
              >
                <img
                  src="/hero/avatar-client.png"
                  alt="Client"
                  className="h-7 w-7 rounded-full object-cover ring-1 ring-[#E6E8EF]"
                />
                <div className="leading-tight">
                  <div className="text-xs font-bold text-[#17192B]">Client</div>
                  <div className="text-[10px] text-[#667085]">Review &amp; Approve</div>
                </div>
                <div className="flex h-4 w-4 items-center justify-center rounded-full bg-[#EDE7FF]">
                  <Check className="h-2.5 w-2.5 text-[#7042F5]" />
                </div>
              </motion.div>

              {/* Central Physical-Layered Project Apollo Interface */}
              <div className="relative z-10 lg:mx-6">
                {/* Layer 3 (deepest background card layer) */}
                <div
                  aria-hidden="true"
                  className="absolute -bottom-4 -right-3 left-4 top-4 rounded-[22px] border border-[#E6E8EF]/80 bg-white/60 shadow-sm"
                />
                {/* Layer 2 (middle background card layer) */}
                <div
                  aria-hidden="true"
                  className="absolute -bottom-2 -right-1.5 left-2 top-2 rounded-[22px] border border-[#E6E8EF] bg-white/85 shadow-md"
                />

                {/* Layer 1 (Front Primary Workspace Board) */}
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 14, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.55, delay: 0.35 }}
                  className="relative rounded-[22px] border border-[#E6E8EF] bg-white p-5 shadow-[0_24px_65px_-12px_rgba(23,25,43,0.1)] sm:p-7"
                >
                  {/* Project Context Identifier */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7042F5]">
                      {HERO_PROJECT_BRIEF.contextLabel}
                    </span>
                    <span className="text-[11px] font-medium text-[#667085]">
                      Stage {activeMeta.num} &middot; {activeMeta.label} ({activeMeta.description})
                    </span>
                  </div>

                  {/* Desktop 4-Stage Journey Sequence with Inner Wave Delivery Thread */}
                  <div className="relative mt-5 hidden sm:block">
                    <svg
                      viewBox="0 0 760 32"
                      aria-hidden="true"
                      className="pointer-events-none absolute left-0 right-0 top-6 h-8 w-full"
                    >
                      {/* Underlying wave thread */}
                      <path
                        d="M 65 16 Q 190 6, 285 16 T 475 16 T 665 16"
                        fill="none"
                        stroke="#EDE7FF"
                        strokeWidth="2.5"
                      />
                      {/* Active drawn wave thread */}
                      <motion.path
                        d="M 65 16 Q 190 6, 285 16 T 475 16 T 665 16"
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
                            className={`group relative flex h-[88px] flex-col items-center justify-center rounded-[16px] border px-2 text-center transition-all focus:outline-none focus:ring-2 focus:ring-[#7042F5] ${
                              isActive
                                ? 'border-[#7042F5] bg-[#EDE7FF]/40 shadow-sm'
                                : 'border-[#E6E8EF] bg-white hover:border-[#7042F5]/40 hover:bg-[#FCFBFA]'
                            }`}
                          >
                            {isActive && (
                              <motion.span
                                layoutId="stage-active-indicator"
                                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                                className="pointer-events-none absolute inset-0 rounded-[16px] ring-2 ring-[#7042F5]/25"
                              />
                            )}
                            <div
                              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                                isActive
                                  ? 'bg-[#7042F5] text-white shadow-sm'
                                  : isPast
                                  ? 'bg-[#EDE7FF] text-[#7042F5]'
                                  : 'bg-[#F7F8FC] text-[#667085]'
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                            </div>
                            <span className="mt-1 font-mono text-[10px] font-semibold text-[#667085]">
                              {stage.num}
                            </span>
                            <span className="text-xs font-bold text-[#17192B]">{stage.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Mobile Journey Tabs */}
                  <div className="mt-4 grid grid-cols-2 gap-2 sm:hidden">
                    {HERO_JOURNEY_STAGES.map((stage) => {
                      const isActive = activeStage === stage.id;
                      return (
                        <button
                          key={stage.id}
                          type="button"
                          onClick={() => setActiveStage(stage.id)}
                          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold ${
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

                  {/* Lower Section Split: Project Brief (Left) & Perspective Kanban/Portal (Right) */}
                  <div className="mt-6 grid gap-5 md:grid-cols-12">
                    {/* Lower-Left: Project Brief */}
                    <div className="relative overflow-hidden rounded-[16px] border border-[#E6E8EF] bg-[#FCFBFA] p-4 md:col-span-5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <FolderKanban className="h-3.5 w-3.5 text-[#7042F5]" />
                          <span className="text-[12px] font-bold text-[#17192B]">Project Brief</span>
                        </div>
                        <span className="rounded-full bg-[#EDE7FF] px-2.5 py-0.5 text-[10px] font-semibold text-[#5425DC]">
                          {activeMeta.label}
                        </span>
                      </div>

                      <div className="mt-2.5 text-[13px] font-bold leading-snug text-[#17192B]">
                        {HERO_PROJECT_BRIEF.title}
                      </div>

                      {/* Interactive Checklist matching reference */}
                      <div className="mt-3.5 space-y-2 pr-12">
                        {HERO_PROJECT_BRIEF.checklist.map((item) => {
                          const isDone = !!checkedItems[item.id];
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => toggleCheck(item.id)}
                              className="flex w-full items-center gap-2 text-left text-[11px] text-[#17192B] transition-opacity hover:opacity-85"
                            >
                              <span
                                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] transition-colors ${
                                  isDone
                                    ? 'bg-[#7042F5] text-white shadow-xs'
                                    : 'border border-[#D4D8E3] bg-white'
                                }`}
                              >
                                {isDone && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                              </span>
                              <span className={isDone ? 'font-medium' : 'text-[#667085]'}>
                                {item.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* 3D Folder Illustration positioned at lower right */}
                      <div className="pointer-events-none absolute bottom-1 right-2 w-14 opacity-90">
                        <img
                          src="/hero/folder-3d.png"
                          alt="Project Folder"
                          className="h-auto w-full object-contain drop-shadow-sm"
                        />
                      </div>
                    </div>

                    {/* Lower-Right: Perspective Switcher + Dynamic Preview */}
                    <div className="flex flex-col justify-between rounded-[16px] border border-[#E6E8EF] bg-[#FCFBFA] p-4 md:col-span-7">
                      {activeStage !== 'deliver' ? (
                        <>
                          {/* Perspective Switcher */}
                          <div className="flex items-center justify-center">
                            <div
                              role="group"
                              aria-label="Project perspective"
                              className="relative inline-flex rounded-full border border-[#E6E8EF] bg-white p-1"
                            >
                              {(['team', 'client'] as const).map((mode) => {
                                const selected = perspective === mode;
                                return (
                                  <button
                                    key={mode}
                                    type="button"
                                    onClick={() => setPerspective(mode)}
                                    aria-pressed={selected}
                                    className={`relative z-10 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                                      selected ? 'text-white' : 'text-[#667085] hover:text-[#17192B]'
                                    }`}
                                  >
                                    {selected && (
                                      <motion.span
                                        layoutId="perspective-pill"
                                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                        className="absolute inset-0 -z-10 rounded-full bg-[#7042F5] shadow-xs"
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
                          <div className="mt-3.5 overflow-hidden">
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
                                      className="rounded-[12px] border border-[#E6E8EF] bg-white p-2.5"
                                    >
                                      <div className="flex items-center justify-between text-[11px] font-bold text-[#17192B]">
                                        <span className="truncate">{col.title}</span>
                                        <span className="rounded-full bg-[#F7F8FC] px-1.5 py-0.2 text-[10px] text-[#667085]">
                                          {col.count}
                                        </span>
                                      </div>

                                      {/* Clean Task Bars matching reference */}
                                      <div className="mt-2 space-y-2">
                                        {col.tasks.map((task, i) => (
                                          <div
                                            key={i}
                                            className="group rounded-md border border-[#F0F2F6] bg-[#FCFBFA] p-2 transition hover:border-[#7042F5]/30 hover:bg-white"
                                          >
                                            <div className="h-2 rounded-full bg-[#E9EAF0]">
                                              <div
                                                className={`h-full rounded-full ${
                                                  col.accent === 'violet'
                                                    ? 'bg-[#7042F5]'
                                                    : col.accent === 'amber'
                                                    ? 'bg-[#E9A23B]'
                                                    : 'bg-[#C7CAD6]'
                                                } ${task.width}`}
                                              />
                                            </div>
                                            <div className="mt-1.5 flex items-center justify-between text-[9px] text-[#667085]">
                                              <span className="truncate">{task.title}</span>
                                              <span className="shrink-0 font-mono text-[8px] font-bold text-[#17192B]">
                                                {task.owner}
                                              </span>
                                            </div>
                                          </div>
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
                                    <span className="text-[11px] font-bold text-[#17192B]">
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
                                          className="flex flex-col justify-between rounded-xl border border-[#E6E8EF] bg-white p-2.5"
                                        >
                                          <div className="text-xs font-semibold text-[#17192B]">
                                            {item.title}
                                          </div>
                                          <div className="mt-2 flex items-center justify-between gap-1.5">
                                            <span
                                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-semibold ${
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
                                  <div className="flex items-center justify-between rounded-lg border border-[#E6E8EF] bg-white px-3 py-1.5 text-[11px]">
                                    <span className="font-medium text-[#17192B]">
                                      {CLIENT_PORTAL_PREVIEW.deliverable}
                                    </span>
                                    <span className="font-semibold text-[#7042F5]">Published</span>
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
                          className="flex h-full flex-col justify-between gap-3 rounded-xl border border-[#E6E8EF] bg-white p-3.5"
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
                          <div className="flex items-center justify-between border-t border-[#E6E8EF] pt-2.5">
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

              {/* Floating Card 3: Delivery (lower-right edge) */}
              <motion.div
                style={shouldReduceMotion ? undefined : { x: parallaxX, y: parallaxY }}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12, x: 12 }}
                animate={{ opacity: 1, y: 0, x: 0 }}
                transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.45, delay: 1.25 }}
                className={`relative z-20 mt-3 inline-flex items-center gap-2.5 rounded-full border bg-white px-3.5 py-1.5 shadow-[0_12px_28px_-6px_rgba(23,25,43,0.12)] transition-colors lg:absolute lg:-bottom-4 lg:right-10 lg:mt-0 ${
                  activeStage === 'deliver' ? 'border-[#16A36A] ring-2 ring-[#16A36A]/20' : 'border-[#E6E8EF]'
                }`}
              >
                <img
                  src="/hero/avatar-delivery.png"
                  alt="Delivery"
                  className="h-7 w-7 rounded-full object-cover ring-1 ring-[#E6E8EF]"
                />
                <div className="leading-tight">
                  <div className="text-xs font-bold text-[#17192B]">Delivery</div>
                  <div className="text-[10px] text-[#667085]">Final Handoff</div>
                </div>
                <div className="flex h-4 w-4 items-center justify-center rounded-full bg-[#EDE7FF]">
                  <Check className="h-2.5 w-2.5 text-[#7042F5]" />
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
