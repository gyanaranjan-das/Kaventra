import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FolderLock,
  GitBranch,
  Kanban,
  Layers,
  Lock,
  MessageSquare,
  ShieldCheck,
  Users,
  Zap,
} from 'lucide-react';
import { CONNECTED_APPS, CORE_CAPABILITIES } from '@/content/site';
import { ProductPreview } from '@/components/product-preview';
import { FaqAccordion } from '@/components/faq-accordion';

const CAPABILITY_ICONS = [
  Layers,
  CheckCircle2,
  MessageSquare,
  Kanban,
  Zap,
  Users,
  FolderLock,
  BarChart3,
];

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="border-b border-[#E7E9F0] bg-gradient-to-b from-[#F7F8FC] to-white py-20 sm:py-24">
        <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E7E9F0] bg-white px-3.5 py-1 text-xs font-semibold text-[#6D3DF5]">
              Multi-Tenant Project &amp; Client Delivery Platform
            </span>
            <h1 className="mt-6 text-4xl font-bold tracking-tight text-[#15172A] sm:text-5xl lg:text-6xl">
              Every project. Every team. One connected workspace.
            </h1>
            <p className="mt-6 text-base leading-relaxed text-[#667085] sm:text-lg">
              Plan projects, coordinate teams, manage workflows, and keep clients connected through
              one unified project management platform.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-xl bg-[#6D3DF5] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5B2EE0]"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/features"
                className="inline-flex items-center gap-2 rounded-xl border border-[#E7E9F0] bg-white px-6 py-3 text-sm font-semibold text-[#171A2B] transition hover:bg-[#F7F8FC]"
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

      {/* Problem & Solution */}
      <section className="py-20">
        <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6D3DF5]">
                Why KAVENTRA
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#15172A]">
                Replace fragmented tools with one structured operating model.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#667085]">
                Teams lose momentum when project plans, internal discussions, files, and client
                approvals live in disconnected systems. KAVENTRA brings internal execution and
                external client visibility together without compromising tenant boundaries.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                'Disconnected project information',
                'Fragmented team collaboration',
                'Poor delivery visibility',
                'Scattered files and documents',
                'Manual status workflows',
                'Uncontrolled client visibility',
              ].map((problem) => (
                <div
                  key={problem}
                  className="rounded-xl border border-[#E7E9F0] bg-[#F7F8FC]/60 p-4 text-sm font-medium text-[#171A2B]"
                >
                  <span className="mr-2 text-[#6D3DF5]">&bull;</span>
                  {problem}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="border-y border-[#E7E9F0] bg-[#F7F8FC]/60 py-20">
        <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6D3DF5]">
              Core Capabilities
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#15172A]">
              Built for structured planning, execution, and client review.
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CORE_CAPABILITIES.map((cap, idx) => {
              const Icon = CAPABILITY_ICONS[idx % CAPABILITY_ICONS.length];
              return (
                <div
                  key={cap.id}
                  className="rounded-2xl border border-[#E7E9F0] bg-white p-6 transition hover:border-[#6D3DF5]/40"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6D3DF5]/10 text-[#6D3DF5]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[#15172A]">{cap.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#667085]">{cap.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Three Connected Applications */}
      <section className="py-20">
        <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6D3DF5]">
              Three Connected Applications
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#15172A]">
              Purpose-built surfaces for every role.
            </h2>
            <p className="mt-3 text-base text-[#667085]">
              Internal teams, external clients, and platform operators each work in a dedicated
              application backed by one shared data model.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {CONNECTED_APPS.map((app) => (
              <div
                key={app.title}
                className="flex flex-col justify-between rounded-2xl border border-[#E7E9F0] bg-white p-7"
              >
                <div>
                  <span className="inline-block rounded-full bg-[#F7F8FC] px-3 py-1 text-xs font-semibold text-[#6D3DF5]">
                    {app.badge}
                  </span>
                  <h3 className="mt-4 text-xl font-bold text-[#15172A]">{app.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#667085]">{app.description}</p>
                  <ul className="mt-5 space-y-2.5">
                    {app.points.map((pt) => (
                      <li key={pt} className="flex items-center gap-2 text-sm text-[#171A2B]">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#6D3DF5]" />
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

      {/* How KAVENTRA Works */}
      <section className="border-y border-[#E7E9F0] bg-[#15172A] py-20 text-white">
        <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A78BFA]">
              How KAVENTRA Works
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">
              From workspace setup to client approval in three steps.
            </h2>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Create your organization and workspace',
                desc: 'Establish your organization identity, configure workspace schedules, and set project defaults.',
              },
              {
                step: '02',
                title: 'Plan and manage projects with your team',
                desc: 'Run Kanban boards, Gantt timelines, capacity heatmaps, and automated workflows.',
              },
              {
                step: '03',
                title: 'Share approved progress with clients',
                desc: 'Invite clients to your branded Client Portal for structured milestone and deliverable sign-off.',
              },
            ].map((item) => (
              <div key={item.step} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <div className="text-xs font-bold text-[#A78BFA]">STEP {item.step}</div>
                <h3 className="mt-3 text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Integrations & Security */}
      <section className="py-20">
        <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid gap-10 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#E7E9F0] bg-white p-8">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6D3DF5]/10 text-[#6D3DF5]">
                <GitBranch className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-2xl font-bold text-[#15172A]">
                Connected External Services
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#667085]">
                Connect organization-wide storage, transactional email, outbound webhooks, and
                workspace-level collaboration tools.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {['Amazon S3', 'Slack', 'GitHub', 'Google Calendar (Planned)', 'Webhooks', 'REST API'].map(
                  (name) => (
                    <span
                      key={name}
                      className="rounded-lg border border-[#E7E9F0] bg-[#F7F8FC] px-3 py-1.5 text-xs font-medium text-[#171A2B]"
                    >
                      {name}
                    </span>
                  )
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E7E9F0] bg-white p-8">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6D3DF5]/10 text-[#6D3DF5]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-2xl font-bold text-[#15172A]">
                Tenant Isolation &amp; Access Control
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#667085]">
                Built with strict multi-tenant boundaries so internal operations and external client
                visibility never cross unintentionally.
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
      <section className="border-y border-[#E7E9F0] bg-[#F7F8FC]/60 py-20">
        <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6D3DF5]">
                Plans &amp; Packaging
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#15172A]">
                Structured plans for every stage of delivery.
              </h2>
            </div>
            <Link href="/pricing" className="text-sm font-semibold text-[#6D3DF5] hover:underline">
              Compare all plans &rarr;
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { name: 'Starter', desc: 'Single workspace for small teams getting organized.' },
              { name: 'Professional', desc: 'Multiple workspaces, Gantt, Capacity, and Client Portal.' },
              { name: 'Business', desc: 'Deliverable approvals, RBAC policies, and audit exports.' },
              { name: 'Enterprise', desc: 'Custom governance, retention policies, and dedicated support.' },
            ].map((plan) => (
              <div key={plan.name} className="rounded-2xl border border-[#E7E9F0] bg-white p-6">
                <h3 className="text-lg font-bold text-[#15172A]">{plan.name}</h3>
                <p className="mt-2 text-sm text-[#667085]">{plan.desc}</p>
                <Link
                  href="/pricing"
                  className="mt-5 inline-block text-xs font-semibold text-[#6D3DF5] hover:underline"
                >
                  View plan details &rarr;
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6D3DF5]">FAQ</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#15172A]">
              Common questions about KAVENTRA
            </h2>
          </div>
          <FaqAccordion />
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-[#E7E9F0] bg-[#F7F8FC] py-20">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-tight text-[#15172A] sm:text-4xl">
            Bring your entire project workflow together.
          </h2>
          <p className="mt-4 text-base text-[#667085]">
            Create a connected workspace for your organization, your team, and your clients.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/signup"
              className="rounded-xl bg-[#6D3DF5] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#5B2EE0]"
            >
              Get Started
            </Link>
            <Link
              href="/contact"
              className="rounded-xl border border-[#E7E9F0] bg-white px-6 py-3 text-sm font-semibold text-[#171A2B] hover:bg-slate-50"
            >
              Request a Demo
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
