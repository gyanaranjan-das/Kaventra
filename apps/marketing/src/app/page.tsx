import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  Check,
  FolderLock,
  Kanban,
  Layers,
  Lock,
  MessageSquare,
  Users,
  Zap,
} from 'lucide-react';
import { CONNECTED_APPS, CORE_CAPABILITIES } from '@/content/site';
import { ProductPreview } from '@/components/product-preview';
import { FaqAccordion } from '@/components/faq-accordion';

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

export default function HomePage() {
  return (
    <div className="bg-white">
      {/* Editorial Hero */}
      <section className="border-b border-[#E7E9F0] pt-16 pb-20 sm:pt-24 sm:pb-28">
        <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="max-w-3xl">
            <h1 className="text-4xl font-bold tracking-[-0.03em] text-[#15172A] sm:text-6xl">
              Every project. Every team. One connected workspace.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#667085]">
              Plan projects, coordinate teams, manage workflows, and keep clients connected through
              one unified project management platform.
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
                href="/features"
                className="inline-flex items-center gap-2 rounded-lg border border-[#E7E9F0] bg-white px-5 py-2.5 text-sm font-semibold text-[#171A2B] transition hover:bg-[#F7F8FC]"
              >
                Explore Features
              </Link>
            </div>
          </div>

          <div className="mt-14">
            <ProductPreview />
          </div>
        </div>
      </section>

      {/* Problem vs. Solution (Hairline 2-Column Editorial Comparison) */}
      <section className="border-b border-[#E7E9F0] py-20">
        <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#6D3DF5]">
                The Operating Model
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-[-0.02em] text-[#15172A]">
                Internal execution and client delivery belong in separate, connected layers.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#667085]">
                Most teams either expose messy internal task boards to clients or waste hours
                copying status updates into emails. KAVENTRA separates the two surfaces while
                keeping the underlying project data unified.
              </p>
            </div>

            <div className="grid overflow-hidden rounded-xl border border-[#E7E9F0] sm:grid-cols-2 lg:col-span-7">
              <div className="border-b border-[#E7E9F0] bg-[#F7F8FC]/60 p-7 sm:border-b-0 sm:border-r">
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
                <div className="text-xs font-semibold uppercase tracking-wider text-[#6D3DF5]">
                  With KAVENTRA
                </div>
                <ul className="mt-4 space-y-3 text-sm text-[#171A2B]">
                  {[
                    'Kanban, Gantt, Capacity, and Vault share one data model',
                    'Branded Client Portal shows only approved milestones',
                    'Isolated workspaces under organization-wide governance',
                    'Explicit deliverable sign-off and permission boundaries',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#6D3DF5]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities (Hairline Grid — No Card Bloat) */}
      <section className="border-b border-[#E7E9F0] py-20">
        <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#6D3DF5]">
                Capabilities
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.02em] text-[#15172A]">
                Built for daily execution and milestone governance.
              </h2>
            </div>
            <Link
              href="/features"
              className="text-sm font-semibold text-[#6D3DF5] hover:underline"
            >
              See all features &rarr;
            </Link>
          </div>

          <div className="mt-12 grid border-l border-t border-[#E7E9F0] sm:grid-cols-2 lg:grid-cols-4">
            {CORE_CAPABILITIES.map((cap, idx) => {
              const Icon = CAPABILITY_ICONS[idx % CAPABILITY_ICONS.length];
              return (
                <div
                  key={cap.id}
                  className="border-b border-r border-[#E7E9F0] bg-white p-6 transition-colors hover:bg-[#F7F8FC]/60"
                >
                  <Icon className="h-4 w-4 text-[#6D3DF5]" />
                  <h3 className="mt-4 text-sm font-semibold text-[#15172A]">{cap.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#667085]">{cap.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Three Connected Applications */}
      <section className="border-b border-[#E7E9F0] bg-[#F7F8FC]/50 py-20">
        <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6D3DF5]">
              Platform Architecture
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-[-0.02em] text-[#15172A]">
              Three dedicated applications on one backend.
            </h2>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-3">
            {CONNECTED_APPS.map((app, index) => (
              <div
                key={app.title}
                className="flex flex-col justify-between border-t-2 border-[#15172A] bg-white p-7"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold text-[#6D3DF5]">0{index + 1}</span>
                    <span className="font-medium text-[#667085]">{app.badge}</span>
                  </div>
                  <h3 className="mt-4 text-xl font-bold text-[#15172A]">{app.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#667085]">{app.description}</p>
                  <ul className="mt-6 space-y-2 border-t border-[#E7E9F0] pt-5">
                    {app.points.map((pt) => (
                      <li key={pt} className="flex items-center gap-2 text-sm text-[#171A2B]">
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#6D3DF5]" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How KAVENTRA Works (Clean 3-Step Horizontal Strip) */}
      <section className="border-b border-[#E7E9F0] py-20">
        <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6D3DF5]">
            Workflow
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-[-0.02em] text-[#15172A]">
            From workspace setup to client sign-off.
          </h2>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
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
            ].map((item) => (
              <div key={item.step} className="border-l-2 border-[#E7E9F0] pl-5">
                <div className="font-mono text-xs font-semibold text-[#6D3DF5]">
                  STEP {item.step}
                </div>
                <h3 className="mt-2 text-base font-bold text-[#15172A]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#667085]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security & Integrations */}
      <section className="border-b border-[#E7E9F0] py-20">
        <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <h3 className="text-xl font-bold text-[#15172A]">Integrations</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#667085]">
                Connect organization-wide storage, transactional email, outbound webhooks, and
                workspace-level collaboration tools.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {['Amazon S3', 'Slack', 'GitHub', 'Google Calendar (Planned)', 'Webhooks', 'REST API'].map(
                  (name) => (
                    <span
                      key={name}
                      className="rounded-md border border-[#E7E9F0] bg-[#F7F8FC] px-3 py-1.5 text-xs font-medium text-[#171A2B]"
                    >
                      {name}
                    </span>
                  )
                )}
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold text-[#15172A]">
                Tenant Isolation &amp; Access Control
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#667085]">
                Multi-tenant boundaries are enforced at the API and database level so internal
                operations and external client visibility never cross.
              </p>
              <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {[
                  'Centralized session & passkey auth',
                  'Organization-level data isolation',
                  'Role-based access permissions',
                  'Controlled client deliverable visibility',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs font-medium text-[#171A2B]">
                    <Lock className="h-3.5 w-3.5 shrink-0 text-[#6D3DF5]" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="border-b border-[#E7E9F0] bg-[#F7F8FC]/50 py-20">
        <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#6D3DF5]">
                Plans
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.02em] text-[#15172A]">
                Structured tiers aligned with backend entitlements.
              </h2>
            </div>
            <Link href="/pricing" className="text-sm font-semibold text-[#6D3DF5] hover:underline">
              Compare all plans &rarr;
            </Link>
          </div>

          <div className="mt-10 grid border-l border-t border-[#E7E9F0] sm:grid-cols-2 lg:grid-cols-4">
            {[
              { name: 'Starter', desc: 'Single workspace for small teams getting organized.' },
              { name: 'Professional', desc: 'Multiple workspaces, Gantt, Capacity, and Client Portal.' },
              { name: 'Business', desc: 'Deliverable approvals, RBAC policies, and audit exports.' },
              { name: 'Enterprise', desc: 'Custom governance, retention policies, and dedicated support.' },
            ].map((plan) => (
              <div key={plan.name} className="border-b border-r border-[#E7E9F0] bg-white p-6">
                <h3 className="text-base font-bold text-[#15172A]">{plan.name}</h3>
                <p className="mt-2 text-sm text-[#667085]">{plan.desc}</p>
                <Link
                  href="/pricing"
                  className="mt-5 inline-block text-xs font-semibold text-[#6D3DF5] hover:underline"
                >
                  View plan &rarr;
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-b border-[#E7E9F0] py-20">
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6D3DF5]">FAQ</p>
            <h2 className="mt-2 text-3xl font-bold tracking-[-0.02em] text-[#15172A]">
              Common questions
            </h2>
          </div>
          <FaqAccordion />
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20">
        <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex flex-col items-start justify-between gap-6 border-t-2 border-[#15172A] pt-10 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#15172A] sm:text-3xl">
                Bring your entire project workflow together.
              </h2>
              <p className="mt-2 text-sm text-[#667085]">
                Create a connected workspace for your organization, your team, and your clients.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/signup"
                className="rounded-lg bg-[#6D3DF5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5B2EE0]"
              >
                Get Started
              </Link>
              <Link
                href="/contact"
                className="rounded-lg border border-[#E7E9F0] bg-white px-5 py-2.5 text-sm font-semibold text-[#171A2B] hover:bg-[#F7F8FC]"
              >
                Request a Demo
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
