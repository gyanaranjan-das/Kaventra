import React from 'react';
import Link from 'next/link';
import { Lock } from 'lucide-react';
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
              <h3 className="text-xl font-bold text-[#17192B]">Integrations</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#667085]">
                Connect organization-wide storage, transactional email, outbound webhooks, and
                workspace-level collaboration tools.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {[
                  'Amazon S3',
                  'Slack',
                  'GitHub',
                  'Google Calendar (Planned)',
                  'Webhooks',
                  'REST API',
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
              <h3 className="text-xl font-bold text-[#17192B]">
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
                Structured tiers aligned with backend entitlements.
              </h2>
            </div>
            <Link href="/pricing" className="text-sm font-semibold text-[#7042F5] hover:underline">
              Compare all plans &rarr;
            </Link>
          </div>

          <div className="mt-10 grid border-l border-t border-[#E6E8EF] sm:grid-cols-2 lg:grid-cols-4">
            {[
              { name: 'Starter', desc: 'Single workspace for small teams getting organized.' },
              { name: 'Professional', desc: 'Multiple workspaces, Gantt, Capacity, and Client Portal.' },
              { name: 'Business', desc: 'Deliverable approvals, RBAC policies, and audit exports.' },
              { name: 'Enterprise', desc: 'Custom governance, retention policies, and dedicated support.' },
            ].map((plan) => (
              <div key={plan.name} className="border-b border-r border-[#E6E8EF] bg-white p-6">
                <h3 className="text-base font-bold text-[#17192B]">{plan.name}</h3>
                <p className="mt-2 text-sm text-[#667085]">{plan.desc}</p>
                <Link
                  href="/pricing"
                  className="mt-5 inline-block text-xs font-semibold text-[#7042F5] hover:underline"
                >
                  View plan &rarr;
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
                Bring your entire project workflow together.
              </h2>
              <p className="mt-2 text-sm text-[#667085]">
                Create a connected workspace for your organization, your team, and your clients.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/signup"
                className="rounded-[10px] bg-[#7042F5] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5425DC]"
              >
                Get Started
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
