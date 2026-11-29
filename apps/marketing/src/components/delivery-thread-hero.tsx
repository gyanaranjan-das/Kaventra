'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, FileCheck2, Lock, Play, ShieldCheck, Users } from 'lucide-react';
import { BrandIntroduction } from './brand-introduction';

type LifecycleStageId = 'plan' | 'execute' | 'review' | 'deliver';
type PerspectiveMode = 'team' | 'client';

const STAGES: Array<{
  id: LifecycleStageId;
  num: string;
  label: string;
  summary: string;
}> = [
  {
    id: 'plan',
    num: '01',
    label: 'Plan',
    summary: 'Project brief, scope, milestones, and target delivery date.',
  },
  {
    id: 'execute',
    num: '02',
    label: 'Execute',
    summary: 'Internal Kanban tasks, stage transitions, and team ownership.',
  },
  {
    id: 'review',
    num: '03',
    label: 'Review',
    summary: 'Switch between internal Team View and approved Client View.',
  },
  {
    id: 'deliver',
    num: '04',
    label: 'Deliver',
    summary: 'Published final deliverables, handoff status, and sign-off record.',
  },
];

export function DeliveryThreadHero() {
  const [activeStage, setActiveStage] = useState<LifecycleStageId>('review');
  const [perspective, setPerspective] = useState<PerspectiveMode>('team');
  const [replayToken, setReplayToken] = useState(0);

  const stageIndex = STAGES.findIndex((s) => s.id === activeStage);
  const activeMeta = STAGES[stageIndex] || STAGES[0];
  // SVG thread progress across 4 nodes (0%, 33%, 66%, 100%)
  const progressRatio = stageIndex / (STAGES.length - 1);
  const pathLength = 600;
  const dashOffset = Math.round(pathLength * (1 - progressRatio));

  return (
    <>
      <BrandIntroduction forceReplayToken={replayToken} />

      <section className="border-b border-[#E7E9F0] bg-[#FAF9F6] pt-14 pb-20 sm:pt-20 sm:pb-24">
        <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Left Editorial Copy */}
            <div className="lg:col-span-5 lg:pt-4">
              <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6D3DF5]">
                PROJECT DELIVERY, CONNECTED
              </div>

              <h1 className="mt-4 text-4xl font-bold tracking-[-0.03em] text-[#15172A] sm:text-5xl xl:text-[56px] xl:leading-[1.06]">
                From the first task to the final handoff.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#667085] sm:text-lg">
                Connect the people doing the work with the people waiting on the result. Plan
                projects, coordinate teams, and deliver with clarity through one connected
                platform.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#6D3DF5] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5B2EE0]"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/product"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#E7E9F0] bg-white px-5 py-2.5 text-sm font-semibold text-[#171A2B] transition hover:bg-[#F7F8FC]"
                >
                  Explore the Platform
                </Link>
              </div>

              <div className="mt-8 flex items-center gap-4 border-t border-[#E7E9F0] pt-5">
                <button
                  type="button"
                  onClick={() => setReplayToken((t) => t + 1)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#667085] transition hover:text-[#6D3DF5]"
                >
                  <Play className="h-3 w-3" />
                  Replay brand introduction
                </button>
                <span className="text-xs text-[#D5D9E5]">|</span>
                <span className="text-xs text-[#667085]">
                  Organization Workspace &middot; Client Portal
                </span>
              </div>
            </div>

            {/* Right Interactive Delivery Thread */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-[#E7E9F0] bg-white p-5 sm:p-7">
                {/* Thread Header + Perspective Shift Control */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E9F0] pb-4">
                  <div>
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#667085]">
                      PROJECT JOURNEY &middot; PROJECT APOLLO
                    </div>
                    <div className="mt-0.5 text-sm font-semibold text-[#15172A]">
                      {activeMeta.num} {activeMeta.label} — {activeMeta.summary}
                    </div>
                  </div>

                  {activeStage === 'review' && (
                    <div
                      role="group"
                      aria-label="Project perspective"
                      className="inline-flex items-center rounded-lg border border-[#E7E9F0] bg-[#FAF9F6] p-1"
                    >
                      <button
                        type="button"
                        onClick={() => setPerspective('team')}
                        aria-pressed={perspective === 'team'}
                        className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition ${
                          perspective === 'team'
                            ? 'bg-[#15172A] text-white'
                            : 'text-[#667085] hover:text-[#171A2B]'
                        }`}
                      >
                        TEAM VIEW
                      </button>
                      <button
                        type="button"
                        onClick={() => setPerspective('client')}
                        aria-pressed={perspective === 'client'}
                        className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition ${
                          perspective === 'client'
                            ? 'bg-[#6D3DF5] text-white'
                            : 'text-[#667085] hover:text-[#171A2B]'
                        }`}
                      >
                        CLIENT VIEW
                      </button>
                    </div>
                  )}
                </div>

                {/* Desktop/Tablet Horizontal SVG Delivery Thread */}
                <div className="relative mt-6 hidden sm:block">
                  <svg
                    viewBox="0 0 600 44"
                    className="h-11 w-full overflow-visible"
                    aria-hidden="true"
                  >
                    {/* Base neutral track */}
                    <path
                      d="M 40 22 C 140 8, 180 36, 226 22 C 290 4, 330 38, 386 22 C 450 6, 490 36, 560 22"
                      fill="none"
                      stroke="#E7E9F0"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    {/* Active violet Delivery Thread */}
                    <path
                      d="M 40 22 C 140 8, 180 36, 226 22 C 290 4, 330 38, 386 22 C 450 6, 490 36, 560 22"
                      fill="none"
                      stroke="#6D3DF5"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      style={{
                        strokeDasharray: pathLength,
                        strokeDashoffset: dashOffset,
                        transition: 'stroke-dashoffset 500ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    />
                  </svg>

                  <div className="mt-1 grid grid-cols-4 gap-2">
                    {STAGES.map((stage, idx) => {
                      const isActive = activeStage === stage.id;
                      const isCompleted = idx <= stageIndex;
                      return (
                        <button
                          key={stage.id}
                          type="button"
                          onClick={() => setActiveStage(stage.id)}
                          className={`group flex flex-col items-start rounded-xl border p-3 text-left transition-all ${
                            isActive
                              ? 'border-[#6D3DF5] bg-[#F7F8FC]'
                              : 'border-[#E7E9F0] bg-white hover:border-[#D5D9E5]'
                          }`}
                        >
                          <div className="flex w-full items-center justify-between">
                            <span
                              className={`font-mono text-[11px] font-semibold ${
                                isActive ? 'text-[#6D3DF5]' : 'text-[#667085]'
                              }`}
                            >
                              {stage.num}
                            </span>
                            <span
                              className={`h-2.5 w-2.5 rounded-full transition-colors ${
                                isActive
                                  ? 'bg-[#6D3DF5] ring-4 ring-[#6D3DF5]/15'
                                  : isCompleted
                                  ? 'bg-[#6D3DF5]'
                                  : 'bg-[#E7E9F0]'
                              }`}
                            />
                          </div>
                          <span className="mt-1.5 text-xs font-bold text-[#15172A]">
                            {stage.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Mobile Vertical Delivery Thread */}
                <div className="mt-4 flex flex-col gap-2 sm:hidden">
                  {STAGES.map((stage) => {
                    const isActive = activeStage === stage.id;
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() => setActiveStage(stage.id)}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                          isActive
                            ? 'border-[#6D3DF5] bg-[#F7F8FC]'
                            : 'border-[#E7E9F0] bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-xs font-semibold text-[#6D3DF5]">
                            {stage.num}
                          </span>
                          <span className="text-xs font-bold text-[#15172A]">{stage.label}</span>
                        </div>
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isActive ? 'bg-[#6D3DF5]' : 'bg-[#E7E9F0]'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Authentic Stage Interface Fragment */}
                <div
                  key={`${activeStage}-${perspective}`}
                  className="animate-fade-in-up mt-6 rounded-xl border border-[#E7E9F0] bg-[#FAF9F6] p-4 sm:p-5"
                >
                  {/* STAGE 01: PLAN */}
                  {activeStage === 'plan' && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E7E9F0] pb-3">
                        <div>
                          <div className="text-[11px] font-medium text-[#667085]">
                            PROJECT BRIEF
                          </div>
                          <div className="text-sm font-bold text-[#15172A]">
                            Project Apollo — Q4 Brand &amp; Portal Launch
                          </div>
                        </div>
                        <span className="rounded-md border border-[#E7E9F0] bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-[#171A2B]">
                          Due Dec 18
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-[#667085]">
                        Scope: Align internal engineering sprints with client-ready milestone
                        deliverables and branded Client Portal sign-off.
                      </p>
                      <div className="grid gap-2.5 sm:grid-cols-3">
                        {[
                          { m: 'M1 · Architecture Spec', date: 'Nov 28', status: 'Completed' },
                          { m: 'M2 · Workspace Build', date: 'Dec 08', status: 'Scheduled' },
                          { m: 'M3 · Client Handoff', date: 'Dec 18', status: 'Planned' },
                        ].map((ms) => (
                          <div
                            key={ms.m}
                            className="rounded-lg border border-[#E7E9F0] bg-white p-3"
                          >
                            <div className="text-xs font-semibold text-[#15172A]">{ms.m}</div>
                            <div className="mt-1 flex items-center justify-between text-[11px] text-[#667085]">
                              <span>{ms.date}</span>
                              <span className="text-[#6D3DF5]">{ms.status}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* STAGE 02: EXECUTE */}
                  {activeStage === 'execute' && (
                    <div className="grid gap-2.5 sm:grid-cols-4">
                      {[
                        { col: 'To Do', tasks: [{ t: 'Define API schema', who: 'GD' }] },
                        { col: 'In Progress', tasks: [{ t: 'Build portal header', who: 'EH' }] },
                        { col: 'In Review', tasks: [{ t: 'QA milestone flow', who: 'KM' }] },
                        { col: 'Done', tasks: [{ t: 'Setup workspace', who: 'GD' }] },
                      ].map((col) => (
                        <div
                          key={col.col}
                          className="rounded-lg border border-[#E7E9F0] bg-white p-2.5"
                        >
                          <div className="mb-2 flex items-center justify-between text-[11px] font-semibold text-[#171A2B]">
                            <span>{col.col}</span>
                            <span className="text-[#667085]">{col.tasks.length}</span>
                          </div>
                          {col.tasks.map((task) => (
                            <div
                              key={task.t}
                              className="rounded-md border border-[#E7E9F0] bg-[#FAF9F6] p-2"
                            >
                              <div className="text-xs font-medium text-[#15172A]">{task.t}</div>
                              <div className="mt-2 flex items-center justify-between">
                                <span className="h-1.5 w-6 rounded-full bg-[#6D3DF5]/30" />
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#15172A] text-[9px] font-bold text-white">
                                  {task.who}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* STAGE 03: REVIEW (PERSPECTIVE SHIFT) */}
                  {activeStage === 'review' && (
                    <div>
                      {perspective === 'team' ? (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15172A]">
                              <Users className="h-3.5 w-3.5 text-[#15172A]" />
                              Internal Team View — Execution &amp; WIP
                            </span>
                            <span className="rounded bg-slate-200/70 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#15172A]">
                              INTERNAL ONLY
                            </span>
                          </div>
                          <div className="grid gap-2.5 sm:grid-cols-3">
                            {[
                              { task: 'Refactor auth middleware', stage: 'In Progress', note: '2 subtasks remaining' },
                              { task: 'Verify deliverable checksum', stage: 'In Review', note: 'Assigned to @esther' },
                              { task: 'Internal QA checklist', stage: 'In Review', note: 'Private team thread' },
                            ].map((row) => (
                              <div
                                key={row.task}
                                className="rounded-lg border border-[#E7E9F0] bg-white p-3"
                              >
                                <div className="text-xs font-semibold text-[#15172A]">{row.task}</div>
                                <div className="mt-1 text-[11px] text-[#6D3DF5]">{row.stage}</div>
                                <div className="mt-1 text-[11px] text-[#667085]">{row.note}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15172A]">
                              <ShieldCheck className="h-3.5 w-3.5 text-[#6D3DF5]" />
                              External Client View — Approved Deliverables Only
                            </span>
                            <span className="inline-flex items-center gap-1 rounded bg-[#6D3DF5]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#6D3DF5]">
                              <Lock className="h-2.5 w-2.5" />
                              CLIENT PORTAL
                            </span>
                          </div>
                          <div className="grid gap-2.5 sm:grid-cols-2">
                            {[
                              {
                                title: 'Q4 Brand System & UI Kit',
                                milestone: 'Milestone 2 · Published',
                                status: 'Ready for Approval',
                              },
                              {
                                title: 'Portal Architecture Specification',
                                milestone: 'Milestone 1 · Published',
                                status: 'Approved by Client',
                              },
                            ].map((del) => (
                              <div
                                key={del.title}
                                className="rounded-lg border border-[#E7E9F0] bg-white p-3.5"
                              >
                                <div className="text-xs font-semibold text-[#15172A]">{del.title}</div>
                                <div className="mt-1 text-[11px] text-[#667085]">{del.milestone}</div>
                                <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                                  <Check className="h-3 w-3" />
                                  {del.status}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* STAGE 04: DELIVER */}
                  {activeStage === 'deliver' && (
                    <div className="flex flex-col justify-between gap-4 rounded-lg border border-[#E7E9F0] bg-white p-4 sm:flex-row sm:items-center">
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                          <FileCheck2 className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-[#15172A]">
                            Q4_Final_Handoff_Package.pdf
                          </div>
                          <div className="mt-0.5 text-[11px] text-[#667085]">
                            Approved deliverable published to Client Portal &middot; Dec 18, 2026 at
                            16:30 UTC
                          </div>
                        </div>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        <Check className="h-3.5 w-3.5" />
                        Handoff Complete
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
