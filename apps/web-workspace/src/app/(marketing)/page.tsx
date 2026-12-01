import React from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Lock } from 'lucide-react';
import { DeliveryThreadHero } from '@/components/delivery-thread-hero';
import { EditorialMotionSections } from '@/components/editorial-motion-sections';
import { FaqAccordion } from '@/components/faq-accordion';

export default function HomePage() {
  return (
    <div className="bg-white">
      <DeliveryThreadHero />
      <EditorialMotionSections />

      {/* Security & Integrations */}
      <section className="border-b border-[#E6E8EF] bg-white py-24">
        <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#E6E8EF] bg-[#FCFBFA] p-8">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
                Ecosystem
              </p>
              <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#17192B]">
                Connected storage, webhooks, and team tools
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#667085]">
                Connect private S3 object storage, outbound HMAC-signed webhooks, REST endpoints,
                and real-time workspace notifications without brittle glue scripts.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {[
                  'Amazon S3 Vault',
                  'Slack',
                  'GitHub',
                  'HMAC Webhooks',
                  'REST API v1',
                  'Socket.IO Realtime',
                ].map((name) => (
                  <span
                    key={name}
                    className="rounded-lg border border-[#E6E8EF] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#17192B] shadow-2xs"
                  >
                    {name}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E6E8EF] bg-[#FCFBFA] p-8">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
                Security & Isolation
              </p>
              <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#17192B]">
                Zero-leakage tenancy enforced at the database layer
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#667085]">
                Multi-tenant boundaries are enforced with PostgreSQL Row-Level Security (RLS) so
                internal operations and external client visibility never cross.
              </p>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {[
                  'PostgreSQL Row-Level Security (RLS)',
                  'WebAuthn Passkeys & Argon2id auth',
                  'Private S3 vault with quarantine scan',
                  'Immutable compliance & audit trail',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs font-semibold text-[#17192B]">
                    <Lock className="h-3.5 w-3.5 shrink-0 text-[#7042F5]" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="border-b border-[#E6E8EF] bg-[#FCFBFA] py-24">
        <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
                Plans
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-[#17192B] sm:text-4xl">
                Plans built for how delivery teams actually work.
              </h2>
            </div>
            <Link href="/pricing" className="text-sm font-semibold text-[#7042F5] hover:underline">
              Compare all plans →
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                name: 'Starter',
                desc: 'For small teams organizing their first shared workspace.',
                items: ['1 Workspace', 'Kanban & List Views', 'Core Team Chat'],
                href: '/signup',
                cta: 'Get Started',
                highlight: false,
              },
              {
                name: 'Professional',
                desc: 'For growing teams running multi-project workflows and client portals.',
                items: ['Multiple Workspaces', 'Gantt & Capacity Heatmaps', 'Branded Client Portal'],
                href: '/signup',
                cta: 'Get Started',
                highlight: true,
              },
              {
                name: 'Business',
                desc: 'For organizations managing formal client approvals and governance.',
                items: ['Deliverable Approval Cycles', 'Role-Based Access Controls', 'Full Audit Trail Exports'],
                href: '/contact',
                cta: 'Request Demo',
                highlight: false,
              },
              {
                name: 'Enterprise',
                desc: 'For multi-org deployments needing custom retention and support.',
                items: ['Custom Retention Policies', 'Dual-Custody Support Grants', 'Dedicated Onboarding'],
                href: '/contact',
                cta: 'Contact Sales',
                highlight: false,
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`flex flex-col justify-between rounded-2xl border p-6 transition-all ${
                  plan.highlight
                    ? 'border-[#7042F5] bg-white shadow-[0_20px_50px_-15px_rgba(112,66,245,0.18)]'
                    : 'border-[#E6E8EF] bg-white hover:border-[#7042F5]/30'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-[#17192B]">{plan.name}</h3>
                    {plan.highlight && (
                      <span className="rounded-full bg-[#7042F5] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                        Popular
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-[#667085]">{plan.desc}</p>
                  <ul className="mt-5 space-y-2.5">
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
                  className={`mt-6 inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                    plan.highlight
                      ? 'bg-[#7042F5] text-white hover:bg-[#5425DC]'
                      : 'border border-[#E6E8EF] bg-[#FCFBFA] text-[#17192B] hover:border-[#7042F5]/40'
                  }`}
                >
                  {plan.cta} →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-b border-[#E6E8EF] bg-white py-24">
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#7042F5]">FAQ</p>
            <h2 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-[#17192B]">
              Common questions
            </h2>
          </div>
          <FaqAccordion />
        </div>
      </section>

      {/* High-Contrast Dark Editorial Finale CTA */}
      <section className="relative overflow-hidden bg-[#17192B] py-20 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-[420px] w-[620px] rounded-full opacity-50 blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(112, 66, 245, 0.35), transparent 70%)',
          }}
        />
        <div className="relative mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
                Get Started Today
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-white sm:text-4xl">
                Stop chasing status updates. Ship with clarity.
              </h2>
              <p className="mt-3 text-sm text-slate-300">
                Free workspace setup · No credit card required · Ready in 2 minutes.
              </p>
            </div>
            <div className="flex flex-wrap gap-3.5">
              <Link
                href="/signup"
                className="group inline-flex h-12 items-center gap-2 rounded-xl bg-[#7042F5] px-6 text-sm font-semibold text-white shadow-[0_12px_30px_-8px_rgba(112,66,245,0.6)] transition hover:bg-[#5425DC]"
              >
                <span>Start Free Workspace</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-12 items-center rounded-xl border border-white/15 bg-white/10 px-6 text-sm font-semibold text-white transition hover:bg-white/15"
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
