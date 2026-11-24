'use client';

import React, { useState } from 'react';
import { Button, Badge, Card } from '@tavryqo/ui';

export default function WorkspaceHomePage() {
  const [activeTimer, setActiveTimer] = useState<boolean>(false);
  const [timerSeconds, setTimerSeconds] = useState<number>(0);

  const toggleTimer = () => {
    setActiveTimer(!activeTimer);
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Sidebar Shell */}
      <aside className="w-64 border-r border-slate-800 bg-slate-900/60 p-4 flex flex-col justify-between">
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white shadow-md">
              T
            </div>
            <div>
              <div className="font-bold text-sm tracking-wide text-white">TAVRYQO</div>
              <div className="text-xs text-slate-400">Ediyrex Engineering</div>
            </div>
          </div>

          <div className="px-2">
            <div className="text-xs uppercase font-bold text-slate-400 tracking-wider mb-2">Workspace</div>
            <select className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none">
              <option>Acme Delivery Operations</option>
              <option>Personal Workspace</option>
            </select>
          </div>

          <nav className="space-y-1 text-sm font-medium">
            <a href="#overview" className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600/10 text-blue-400">
              Projects & Tasks
            </a>
            <a href="#board" className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800/60">
              Kanban Board
            </a>
            <a href="#resources" className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800/60">
              Resources & Timesheets
            </a>
            <a href="#clients" className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800/60">
              Clients & Portal
            </a>
            <a href="#settings" className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800/60">
              Settings & Billing
            </a>
          </nav>
        </div>

        {/* User context footer */}
        <div className="pt-4 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
          <span>Gyanaranjan Das</span>
          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded text-[10px]">
            ONLINE
          </span>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-800 bg-slate-900/40 px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold text-white">Project Apollo: Q4 Deliverables</h1>
            <Badge status="ACTIVE" />
          </div>

          <div className="flex items-center gap-4">
            {/* Real-time Task Timer */}
            <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-xs">
              <span className={`w-2 h-2 rounded-full ${activeTimer ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`} />
              <span className="font-mono text-slate-300">
                {activeTimer ? '01:24:19' : '00:00:00'}
              </span>
              <Button size="sm" variant={activeTimer ? 'danger' : 'primary'} onClick={toggleTimer}>
                {activeTimer ? 'Stop Timer' : 'Start Timer'}
              </Button>
            </div>

            <Button size="sm" variant="primary">
              + New Task
            </Button>
          </div>
        </header>

        {/* Dashboard / Kanban View */}
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Column 1: Backlog / To Do */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">To Do (2)</span>
                <span className="text-xs text-slate-500">60% target</span>
              </div>
              <Card className="hover:border-slate-700 transition-colors">
                <div className="flex items-start justify-between">
                  <h3 className="font-semibold text-sm text-white">Setup S3 Multipart Vault</h3>
                  <Badge status="PENDING" />
                </div>
                <p className="text-xs text-slate-400 mt-2">
                  Configure KMS envelope encryption and private presigned URLs for client deliverable uploads.
                </p>
                <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                  <span>Priority: HIGH</span>
                  <span>Due: Nov 28</span>
                </div>
              </Card>

              <Card className="hover:border-slate-700 transition-colors">
                <div className="flex items-start justify-between">
                  <h3 className="font-semibold text-sm text-white">Audit Trail Retention Job</h3>
                  <Badge status="PENDING" />
                </div>
                <p className="text-xs text-slate-400 mt-2">
                  Implement pg_cron trigger for 365-day cold archive partitioning.
                </p>
                <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                  <span>Priority: MED</span>
                  <span>Due: Dec 01</span>
                </div>
              </Card>
            </div>

            {/* Column 2: In Progress */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-bold text-blue-400 tracking-wider">In Progress (1)</span>
                <span className="text-xs text-slate-500">Active</span>
              </div>
              <Card className="border-blue-500/30 hover:border-blue-500/50 transition-colors">
                <div className="flex items-start justify-between">
                  <h3 className="font-semibold text-sm text-white">Client Portal Grant Flow</h3>
                  <Badge status="IN_REVIEW" />
                </div>
                <p className="text-xs text-slate-400 mt-2">
                  Wire TVQ-FE-004 approval chain with single-decision resolution and client review tokens.
                </p>
                <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                  <span>Assignee: Gyanaranjan</span>
                  <span className="text-blue-400 font-mono text-[11px]">8h logged</span>
                </div>
              </Card>
            </div>

            {/* Column 3: Done / Approved */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-bold text-teal-400 tracking-wider">Completed (2)</span>
                <span className="text-xs text-slate-500">100% verified</span>
              </div>
              <Card className="hover:border-slate-700 transition-colors opacity-90">
                <div className="flex items-start justify-between">
                  <h3 className="font-semibold text-sm text-white">187-Table Schema Baseline</h3>
                  <Badge status="APPROVED" />
                </div>
                <p className="text-xs text-slate-400 mt-2">
                  13 PostgreSQL domain schemas with UUIDv7 and transaction-local RLS applied.
                </p>
                <div className="mt-4 text-xs text-teal-400 font-semibold">
                  Verified & Locked
                </div>
              </Card>

              <Card className="hover:border-slate-700 transition-colors opacity-90">
                <div className="flex items-start justify-between">
                  <h3 className="font-semibold text-sm text-white">Argon2id Session Token Auth</h3>
                  <Badge status="APPROVED" />
                </div>
                <p className="text-xs text-slate-400 mt-2">
                  Cryptographically secure token split with SHA-256 verifier persisted.
                </p>
                <div className="mt-4 text-xs text-teal-400 font-semibold">
                  Verified & Locked
                </div>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
