import React from 'react';
import Link from 'next/link';
import { Check, Lock } from 'lucide-react';
import { DeliveryThreadHero } from '@/components/delivery-thread-hero';
import { EditorialMotionSections } from '@/components/editorial-motion-sections';
import { FaqAccordion } from '@/components/faq-accordion';

export default function HomePage() {
  return (
    <div className="bg-white">
      <DeliveryThreadHero />
      <EditorialMotionSections />

      {/* Security & Integrations */}
      <section className="border-b border-[#E6E8EF] py-20">
        <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
                Ecosystem
              </p>
              <h3 className="mt-2 text-xl font-bold text-[#17192B]">
                Connected storage, webhooks, and team tools
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#667085]">
                Connect private S3 object storage, outbound HMAC-signed webhooks, REST endpoints,
                and real-time workspace notifications without brittle glue scripts.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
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
                    className="rounded-md border border-[#E6E8EF] bg-[#FCFBFA] px-3 py-1.5 text-xs font-medium text-[#17192B]"
                  >
                    {name}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
                Security & Isolation
              </p>
              <h3 className="mt-2 text-xl font-bold text-[#17192B]">
                Zero-leakage tenancy enforced at the database layer
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#667085]">
                Multi-tenant boundaries are enforced with PostgreSQL Row-Level Security (RLS) so
                internal operations and external client visibility never cross.
              </p>
              <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {[
                  'PostgreSQL Row-Level Security (RLS)',
                  'WebAuthn Passkeys & Argon2id auth',
                  'Private S3 vault with quarantine scan',
                  'Immutable compliance & audit trail',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs font-medium text-[#17192B]">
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
      <section className="border-b border-[#E6E8EF] bg-[#FCFBFA] py-20">
        <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
                Plans
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.02em] text-[#17192B]">
                Plans built for how delivery teams actually work.
              </h2>
            </div>
            <Link href="/pricing" className="text-sm font-semibold text-[#7042F5] hover:underline">
              Compare all plans →
            </Link>
          </div>

          <div className="mt-10 grid border-l border-t border-[#E6E8EF] sm:grid-cols-2 lg:grid-cols-4">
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
                className={`flex flex-col justify-between border-b border-r border-[#E6E8EF] p-6 ${
                  plan.highlight ? 'bg-[#F8F5FF]' : 'bg-white'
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
                  <ul className="mt-4 space-y-2">
                    {plan.items.map((feat) => (
                      <li key={feat} className="flex items-center gap-2 text-xs text-[#17192B]">
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#7042F5]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href={plan.href}
                  className="mt-6 inline-block text-xs font-semibold text-[#7042F5] hover:underline"
                >
                  {plan.cta} →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-b border-[#E6E8EF] py-20">
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#7042F5]">FAQ</p>
            <h2 className="mt-2 text-3xl font-bold tracking-[-0.02em] text-[#17192B]">
              Common questions
            </h2>
          </div>
          <FaqAccordion />
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20">
        <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <div className="flex flex-col items-start justify-between gap-6 border-t-2 border-[#17192B] pt-10 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#17192B] sm:text-3xl">
                Stop chasing status updates. Ship with clarity.
              </h2>
              <p className="mt-2 text-sm text-[#667085]">
                Free workspace setup · No credit card required · Ready in 2 minutes.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/signup"
                className="rounded-[10px] bg-[#7042F5] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5425DC]"
              >
                Start Free Workspace
              </Link>
              <Link
                href="/contact"
                className="rounded-[10px] border border-[#E6E8EF] bg-white px-5 py-2.5 text-sm font-semibold text-[#17192B] transition hover:bg-[#F7F8FC]"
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
