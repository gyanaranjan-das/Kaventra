'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Calculator,
  Check,
  Code2,
  GitBranch,
  Minus,
  ShieldCheck,
  Webhook,
  X,
  Zap,
} from 'lucide-react';
import { SITE_CONFIG, TEMPLATES_CATALOG } from '@/content/site';
import { AnimatedCounter, MaskedTextReveal, ScrollFadeBand } from './motion-primitives';

interface AutomationPreset {
  id: string;
  label: string;
  trigger: string;
  guardrail: string;
  outboxEvent: string;
  payload: string;
}

const AUTOMATION_PRESETS: AutomationPreset[] = [
  {
    id: 'deliverable-ready',
    label: 'Deliverable Ready',
    trigger: 'task.status → READY_FOR_CLIENT',
    guardrail: 'S3 Quarantine = CLEAN && visibility = CLIENT',
    outboxEvent: 'deliverable.published',
    payload: `{
  "event": "deliverable.published",
  "tenant_isolation": "rls_verified",
  "portal_visibility": "client_approved_only",
  "signature": "hmac-sha256=9f84c2..."
}`,
  },
  {
    id: 'milestone-signoff',
    label: 'Client Sign-Off',
    trigger: 'portal.deliverable.approved',
    guardrail: 'All milestone items signed by client actor',
    outboxEvent: 'milestone.locked',
    payload: `{
  "event": "milestone.locked",
  "vault_state": "immutable_snapshot",
  "next_phase": "activated",
  "signature": "hmac-sha256=4b19e7..."
}`,
  },
  {
    id: 'capacity-risk',
    label: 'Capacity Overload',
    trigger: 'allocation.weekly > 90%',
    guardrail: 'Milestone due within 5 working days',
    outboxEvent: 'capacity.alert',
    payload: `{
  "event": "capacity.alert",
  "channel": "socket.io + slack",
  "rebalance_suggested": true,
  "signature": "hmac-sha256=7c30a1..."
}`,
  },
];

const COMPARISON_MATRIX = [
  {
    capability: 'External client isolation enforced at DB (RLS)',
    kaventra: true,
    genericPm: false,
    emailDrive: false,
  },
  {
    capability: 'Organization-branded Client Portal on custom domain',
    kaventra: true,
    genericPm: false,
    emailDrive: false,
  },
  {
    capability: 'Immutable deliverable sign-off & audit trail',
    kaventra: true,
    genericPm: 'Workaround',
    emailDrive: false,
  },
  {
    capability: 'Kanban, Gantt, Capacity Heatmap & Vault in one model',
    kaventra: true,
    genericPm: 'Add-ons',
    emailDrive: false,
  },
  {
    capability: 'Private S3 Vault with quarantine file scanning',
    kaventra: true,
    genericPm: false,
    emailDrive: 'Basic',
  },
  {
    capability: 'Transactional Outbox & HMAC-signed webhooks',
    kaventra: true,
    genericPm: 'Limited',
    emailDrive: false,
  },
  {
    capability: 'Unlimited free external client reviewers',
    kaventra: true,
    genericPm: 'Paid seats',
    emailDrive: true,
  },
];

const HOMEPAGE_PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    tagline: 'Single workspace for small delivery teams.',
    monthlyPrice: '$19',
    annualPrice: '$15',
    items: ['1 Workspace', 'Kanban & List Views', 'Core Team Chat', 'Free Client Reviewers'],
    href: '/signup',
    cta: 'Start Free',
    highlight: false,
  },
  {
    id: 'professional',
    name: 'Professional',
    tagline: 'Multi-workspace delivery with branded Client Portal.',
    monthlyPrice: '$49',
    annualPrice: '$39',
    items: ['Multiple Workspaces', 'Gantt & Capacity Heatmaps', 'Branded Client Portal', 'Workflow Automation Rules'],
    href: '/signup',
    cta: 'Start Free',
    highlight: true,
  },
  {
    id: 'business',
    name: 'Business',
    tagline: 'Formal client sign-off cycles and compliance exports.',
    monthlyPrice: '$99',
    annualPrice: '$79',
    items: ['Deliverable Approval Cycles', 'Role-Based Access Controls', 'Full Audit Trail Exports', 'Priority Onboarding'],
    href: '/contact',
    cta: 'Request Demo',
    highlight: false,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    tagline: 'Custom retention, dual-custody grants, and SLA.',
    monthlyPrice: 'Custom',
    annualPrice: 'Custom',
    items: ['Custom Retention Policies', 'Dual-Custody Support Grants', 'SSO & Passkey Enforcement', 'Dedicated Engineering'],
    href: '/contact',
    cta: 'Contact Sales',
    highlight: false,
  },
];

export function ObsidianEngineeringBand() {
  const [activeId, setActiveId] = useState<string>(AUTOMATION_PRESETS[0].id);
  const [inspectorTab, setInspectorTab] = useState<'outbox' | 'rls'>('outbox');
  const activePreset = AUTOMATION_PRESETS.find((p) => p.id === activeId) || AUTOMATION_PRESETS[0];

  return (
    <section className="border-b border-white/10 bg-[#0B0D17] py-24 text-white">
      <ScrollFadeBand className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
              Engineered For Isolation & Reliability
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
              <MaskedTextReveal text="Transactional automation and database-enforced tenancy." />
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Every status transition runs through a transactional outbox with HMAC-SHA256 webhooks,
              while PostgreSQL Row-Level Security guarantees internal tasks never cross into client queries.
            </p>
          </div>

          <div className="inline-flex flex-wrap gap-1.5 border border-white/10 bg-white/5 p-1">
            {AUTOMATION_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setActiveId(preset.id)}
                className={`px-3 py-1.5 font-mono text-[11px] font-semibold transition ${
                  activeId === preset.id
                    ? 'bg-[#7042F5] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Hairline Dark Grid */}
        <div className="mt-10 grid border border-white/10 lg:grid-cols-12">
          {/* Left: 3-stage pipeline */}
          <div className="divide-y divide-white/10 border-b border-white/10 lg:col-span-6 lg:border-r lg:border-b-0">
            <div className="p-6">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#A78BFA]">
                <Zap className="h-3.5 w-3.5" />
                01 · Trigger
              </div>
              <div className="mt-2 font-mono text-sm font-semibold text-white">
                {activePreset.trigger}
              </div>
            </div>

            <div className="p-6">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-emerald-400">
                <GitBranch className="h-3.5 w-3.5" />
                02 · Guardrail Check
              </div>
              <div className="mt-2 font-mono text-sm text-slate-200">{activePreset.guardrail}</div>
            </div>

            <div className="p-6">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#A78BFA]">
                <Webhook className="h-3.5 w-3.5" />
                03 · Guaranteed Outbox Dispatch
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <span className="border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-xs text-white">
                  {activePreset.outboxEvent}
                </span>
                <span className="font-mono text-xs text-slate-400">
                  WebAuthn Passkeys · Argon2id · S3 Private Vault
                </span>
              </div>
            </div>
          </div>

          {/* Right: Live Payload / RLS SQL Inspector */}
          <div className="flex flex-col justify-between bg-[#070810] p-6 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
                  <Code2 className="h-4 w-4 text-[#A78BFA]" />
                  <span>Runtime Inspector</span>
                </div>
                <div className="inline-flex border border-white/10 bg-white/5 p-0.5 font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={() => setInspectorTab('outbox')}
                    className={`px-2.5 py-1 transition ${
                      inspectorTab === 'outbox' ? 'bg-[#7042F5] text-white' : 'text-slate-400'
                    }`}
                  >
                    Outbox Payload
                  </button>
                  <button
                    type="button"
                    onClick={() => setInspectorTab('rls')}
                    className={`px-2.5 py-1 transition ${
                      inspectorTab === 'rls' ? 'bg-[#7042F5] text-white' : 'text-slate-400'
                    }`}
                  >
                    PostgreSQL RLS
                  </button>
                </div>
              </div>

              <pre className="mt-4 overflow-x-auto font-mono text-xs leading-relaxed text-slate-200">
                {inspectorTab === 'outbox'
                  ? activePreset.payload
                  : `CREATE POLICY client_portal_isolation ON deliverables
  FOR SELECT USING (
    organization_id = current_setting('app.org_id')::uuid
    AND visibility_scope = 'CLIENT_PORTAL'
    AND quarantine_status = 'CLEAN'
  );`}
              </pre>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 font-mono text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1.5 text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                Zero-leakage tenancy enforced at query level
              </span>
              <span>Amazon S3 · Slack · GitHub · REST v1</span>
            </div>
          </div>
        </div>
      </ScrollFadeBand>
    </section>
  );
}

export function CompetitiveComparisonSection() {
  const renderCell = (val: boolean | string) => {
    if (val === true) {
      return (
        <span className="inline-flex h-5 w-5 items-center justify-center bg-[#EDE7FF] text-[#7042F5]">
          <Check className="h-3.5 w-3.5 stroke-[2.75]" />
        </span>
      );
    }
    if (val === false) {
      return (
        <span className="inline-flex h-5 w-5 items-center justify-center bg-slate-100 text-slate-400">
          <X className="h-3.5 w-3.5" />
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 bg-amber-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-700">
        <Minus className="h-3 w-3" />
        {val}
      </span>
    );
  };

  return (
    <section className="border-b border-[#E6E8EF] bg-[#FCFBFA] py-20">
      <ScrollFadeBand className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
            Architecture Comparison
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-[#17192B] sm:text-4xl">
            <MaskedTextReveal
              text="Why delivery teams replace stitched-together stacks."
              highlightWords={['stitched-together']}
            />
          </h2>
        </div>

        <div className="mt-8 overflow-hidden border border-[#E6E8EF] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E6E8EF] bg-[#FAF9F6]">
                  <th className="px-6 py-3.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
                    Capability
                  </th>
                  <th className="bg-[#EDE7FF]/50 px-6 py-3.5 text-center font-mono text-[11px] font-bold uppercase tracking-wider text-[#5425DC]">
                    KAVENTRA
                  </th>
                  <th className="px-6 py-3.5 text-center font-mono text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
                    Generic PM (Asana / Linear)
                  </th>
                  <th className="px-6 py-3.5 text-center font-mono text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
                    Email & Shared Drives
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E8EF]">
                {COMPARISON_MATRIX.map((row) => (
                  <tr key={row.capability} className="transition hover:bg-[#FCFBFA]">
                    <td className="px-6 py-3.5 text-sm font-medium text-[#17192B]">{row.capability}</td>
                    <td className="bg-[#EDE7FF]/20 px-6 py-3.5 text-center">{renderCell(row.kaventra)}</td>
                    <td className="px-6 py-3.5 text-center">{renderCell(row.genericPm)}</td>
                    <td className="px-6 py-3.5 text-center">{renderCell(row.emailDrive)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </ScrollFadeBand>
    </section>
  );
}

export function TemplatesShowcaseSection() {
  return (
    <section className="border-b border-[#E6E8EF] bg-white py-20">
      <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
              Workflow Blueprints
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-[#17192B] sm:text-4xl">
              Start from structured delivery templates.
            </h2>
          </div>
          <Link href="/templates" className="text-sm font-semibold text-[#7042F5] hover:underline">
            All templates →
          </Link>
        </div>

        {/* Hairline 4-col shared border strip */}
        <div className="mt-8 grid divide-y divide-[#E6E8EF] border border-[#E6E8EF] sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
          {TEMPLATES_CATALOG.map((tpl) => (
            <Link
              key={tpl.slug}
              href={`/templates/${tpl.slug}`}
              className="group flex flex-col justify-between bg-white p-6 transition hover:bg-[#FCFBFA]"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="font-semibold text-[#7042F5]">{tpl.category}</span>
                  <span className="text-[#667085]">{tpl.duration}</span>
                </div>
                <h3 className="mt-3 text-base font-bold text-[#17192B] group-hover:text-[#7042F5]">
                  {tpl.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#667085]">{tpl.description}</p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-[#E6E8EF] pt-3 font-mono text-[11px] font-semibold text-[#17192B] group-hover:text-[#7042F5]">
                <span>{tpl.stages.length} stages</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function RoiCalculatorSection() {
  const [activeProjects, setActiveProjects] = useState(8);
  const [teamMembers, setTeamMembers] = useState(12);
  const [hoursPerProject, setHoursPerProject] = useState(3);

  const weeklyHoursSpent = activeProjects * hoursPerProject;
  const monthlyHoursSaved = Math.round(weeklyHoursSpent * 4.33 * 0.65);
  const meetingsAvoidedMonthly = Math.round(activeProjects * 2.5);
  const capacityUnlockedPct = Math.min(
    35,
    Math.round((monthlyHoursSaved / Math.max(1, teamMembers * 160)) * 100)
  );

  return (
    <section className="border-b border-[#E6E8EF] bg-[#FAF9F6] py-20">
      <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
        <div className="grid border border-[#E6E8EF] bg-white lg:grid-cols-12">
          <div className="border-b border-[#E6E8EF] p-7 sm:p-8 lg:col-span-5 lg:border-r lg:border-b-0">
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#7042F5]">
              <Calculator className="h-3.5 w-3.5" />
              Coordination Overhead Estimator
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-[-0.025em] text-[#17192B]">
              Measure hours lost to manual status follow-ups.
            </h2>

            <div className="mt-6 space-y-5">
              <div>
                <div className="flex justify-between text-xs font-semibold text-[#17192B]">
                  <label htmlFor="roi-projects">Active projects</label>
                  <span className="font-mono text-[#7042F5]">{activeProjects}</span>
                </div>
                <input
                  id="roi-projects"
                  name="roi-projects"
                  type="range"
                  min={2}
                  max={40}
                  value={activeProjects}
                  onChange={(e) => setActiveProjects(Number(e.target.value))}
                  className="mt-2 w-full accent-[#7042F5]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-[#17192B]">
                  <label htmlFor="roi-team">Internal team size</label>
                  <span className="font-mono text-[#7042F5]">{teamMembers}</span>
                </div>
                <input
                  id="roi-team"
                  name="roi-team"
                  type="range"
                  min={3}
                  max={50}
                  value={teamMembers}
                  onChange={(e) => setTeamMembers(Number(e.target.value))}
                  className="mt-2 w-full accent-[#7042F5]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-[#17192B]">
                  <label htmlFor="roi-hours">Weekly status chasing / project</label>
                  <span className="font-mono text-[#7042F5]">{hoursPerProject} hrs</span>
                </div>
                <input
                  id="roi-hours"
                  name="roi-hours"
                  type="range"
                  min={1}
                  max={8}
                  value={hoursPerProject}
                  onChange={(e) => setHoursPerProject(Number(e.target.value))}
                  className="mt-2 w-full accent-[#7042F5]"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between p-7 sm:p-8 lg:col-span-7">
            <div className="grid divide-y divide-[#E6E8EF] border border-[#E6E8EF] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="p-5">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#667085]">
                  Hours Reclaimed / mo
                </div>
                <div className="mt-2 font-mono text-3xl font-bold text-[#17192B]">
                  <AnimatedCounter value={monthlyHoursSaved} suffix="h" />
                </div>
              </div>
              <div className="p-5">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#667085]">
                  Check-ins Avoided
                </div>
                <div className="mt-2 font-mono text-3xl font-bold text-[#17192B]">
                  <AnimatedCounter value={meetingsAvoidedMonthly} suffix="/mo" />
                </div>
              </div>
              <div className="p-5">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#667085]">
                  Capacity Unlocked
                </div>
                <div className="mt-2 font-mono text-3xl font-bold text-[#7042F5]">
                  <AnimatedCounter value={capacityUnlockedPct} prefix="+" suffix="%" />
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col items-start justify-between gap-4 border border-[#E6E8EF] bg-[#FCFBFA] p-5 sm:flex-row sm:items-center">
              <p className="text-xs text-[#667085]">
                Estimate assumes 65% reduction in manual status emails and file chasing via self-serve Client Portal milestones.
              </p>
              <Link
                href="/signup"
                className="inline-flex shrink-0 items-center gap-1.5 bg-[#7042F5] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#5425DC]"
              >
                Start Free Workspace
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function MidPageConversionHook() {
  const router = useRouter();
  const [workEmail, setWorkEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = workEmail.trim()
      ? `/signup?email=${encodeURIComponent(workEmail.trim())}`
      : '/signup';
    router.push(target);
  };

  return (
    <section className="border-b border-[#E6E8EF] bg-white py-12">
      <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
        <div className="flex flex-col items-start justify-between gap-6 border border-[#E6E8EF] bg-[#FCFBFA] p-6 lg:flex-row lg:items-center">
          <div>
            <h3 className="text-lg font-bold text-[#17192B]">
              Launch your first Organization Workspace & Client Portal.
            </h3>
            <p className="mt-1 text-xs text-[#667085]">
              Unlimited free external client reviewers · No credit card required.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex w-full max-w-md flex-col gap-2 sm:flex-row">
            <label htmlFor="mid-cta-email" className="sr-only">
              Work email address
            </label>
            <input
              id="mid-cta-email"
              name="email"
              type="email"
              value={workEmail}
              onChange={(e) => setWorkEmail(e.target.value)}
              placeholder="Enter your work email"
              className="h-10 flex-1 border border-[#E6E8EF] bg-white px-3.5 text-sm text-[#17192B] outline-none focus:border-[#7042F5]"
            />
            <button
              type="submit"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 bg-[#7042F5] px-5 text-xs font-semibold text-white transition hover:bg-[#5425DC]"
            >
              Create Workspace
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export function HomepagePricingSection() {
  const [billing, setBilling] = useState<'monthly' | 'annual'>('annual');

  useEffect(() => {
    fetch(`${SITE_CONFIG.apiBaseUrl}/api/public/pricing`)
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => null);
  }, []);

  return (
    <section className="border-b border-[#E6E8EF] bg-[#FCFBFA] py-20">
      <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
              Pricing
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-[#17192B] sm:text-4xl">
              Predictable per-workspace tiers.
            </h2>
            <p className="mt-2 text-sm text-[#667085]">
              Every tier includes{' '}
              <span className="font-semibold text-[#17192B]">
                unlimited free external client reviewers
              </span>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center border border-[#E6E8EF] bg-white p-0.5">
              {(['monthly', 'annual'] as const).map((period) => (
                <button
                  key={period}
                  type="button"
                  onClick={() => setBilling(period)}
                  className={`px-3.5 py-1.5 font-mono text-[11px] font-semibold capitalize transition ${
                    billing === period
                      ? 'bg-[#7042F5] text-white'
                      : 'text-[#667085] hover:text-[#17192B]'
                  }`}
                >
                  {period}
                  {period === 'annual' ? ' (-20%)' : ''}
                </button>
              ))}
            </div>
            <Link href="/pricing" className="text-sm font-semibold text-[#7042F5] hover:underline">
              Full matrix →
            </Link>
          </div>
        </div>

        {/* Hairline 4-col pricing grid */}
        <div className="mt-8 grid divide-y divide-[#E6E8EF] border border-[#E6E8EF] bg-white sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
          {HOMEPAGE_PLANS.map((plan) => {
            const displayPrice = billing === 'annual' ? plan.annualPrice : plan.monthlyPrice;
            return (
              <div
                key={plan.id}
                className={`flex flex-col justify-between p-6 ${
                  plan.highlight ? 'bg-[#FAF8FF]' : 'bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-[#17192B]">{plan.name}</h3>
                    {plan.highlight && (
                      <span className="bg-[#7042F5] px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
                        POPULAR
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="font-mono text-3xl font-bold tracking-tight text-[#17192B]">
                      {displayPrice}
                    </span>
                    {displayPrice !== 'Custom' && (
                      <span className="font-mono text-[11px] text-[#667085]">/ workspace / mo</span>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-[#667085]">{plan.tagline}</p>
                  <ul className="mt-5 space-y-2">
                    {plan.items.map((feat) => (
                      <li key={feat} className="flex items-center gap-2 text-xs font-medium text-[#17192B]">
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#7042F5]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href={plan.href}
                  className={`mt-6 inline-flex items-center justify-center px-4 py-2.5 text-xs font-semibold transition ${
                    plan.highlight
                      ? 'bg-[#7042F5] text-white hover:bg-[#5425DC]'
                      : 'border border-[#E6E8EF] bg-[#FCFBFA] text-[#17192B] hover:border-[#7042F5]/40'
                  }`}
                >
                  {plan.cta} →
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
