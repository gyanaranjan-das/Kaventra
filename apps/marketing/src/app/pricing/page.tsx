'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { SITE_CONFIG } from '@/content/site';
import { FaqAccordion } from '@/components/faq-accordion';

interface PricingPlan {
  id: string;
  name: string;
  tagline: string;
  monthlyLabel: string;
  annualLabel: string;
  highlighted: boolean;
  ctaLabel: string;
  features: string[];
}

const FALLBACK_PLANS: PricingPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    tagline: 'For small teams organizing their first shared workspace.',
    monthlyLabel: 'Contact for pricing',
    annualLabel: 'Contact for pricing',
    highlighted: false,
    ctaLabel: 'Get Started',
    features: ['1 Workspace', 'Project & Task Management', 'Kanban Board & List Views', 'Core Team Collaboration'],
  },
  {
    id: 'professional',
    name: 'Professional',
    tagline: 'For growing delivery teams coordinating multi-project workflows.',
    monthlyLabel: 'Contact for pricing',
    annualLabel: 'Contact for pricing',
    highlighted: true,
    ctaLabel: 'Get Started',
    features: [
      'Multiple Workspaces',
      'Gantt / Timeline & Capacity Views',
      'Workflow Automation Rules',
      'Organization-Branded Client Portal',
    ],
  },
  {
    id: 'business',
    name: 'Business',
    tagline: 'For organizations managing external clients and governance.',
    monthlyLabel: 'Contact for pricing',
    annualLabel: 'Contact for pricing',
    highlighted: false,
    ctaLabel: 'Request Demo',
    features: [
      'Deliverable Review & Approval Cycles',
      'Role-Based Access & Policy Controls',
      'Audit Trail & Data Export',
      'Priority Onboarding Support',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    tagline: 'Custom governance, dedicated support, and deployment controls.',
    monthlyLabel: 'Custom',
    annualLabel: 'Custom',
    highlighted: false,
    ctaLabel: 'Contact Sales',
    features: [
      'Dedicated Organization Governance',
      'Custom Retention & Compliance Policies',
      'SSO / Passkey Security Controls',
      'Dedicated Account Engineering',
    ],
  },
];

export default function PricingPage() {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'annual'>('annual');
  const [plans, setPlans] = useState<PricingPlan[]>(FALLBACK_PLANS);

  useEffect(() => {
    fetch(`${SITE_CONFIG.apiBaseUrl}/api/public/pricing`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.plans?.length) {
          setPlans(data.plans);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6D3DF5]">Pricing</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-[#15172A]">
            Plans aligned with your organization&apos;s delivery model.
          </h1>
          <p className="mt-4 text-base text-[#667085]">
            Commercial tiers map directly to KAVENTRA&apos;s backend plan entitlements. Contact our
            team for tailored organization quotes.
          </p>

          <div className="mt-8 inline-flex rounded-xl border border-[#E7E9F0] bg-[#F7F8FC] p-1">
            {(['monthly', 'annual'] as const).map((period) => (
              <button
                key={period}
                type="button"
                onClick={() => setBillingPeriod(period)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold capitalize transition ${
                  billingPeriod === period
                    ? 'bg-white text-[#15172A] shadow-sm'
                    : 'text-[#667085] hover:text-[#171A2B]'
                }`}
              >
                {period} billing
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`flex flex-col justify-between rounded-2xl border p-6 ${
                plan.highlighted
                  ? 'border-[#6D3DF5] bg-white ring-2 ring-[#6D3DF5]/15'
                  : 'border-[#E7E9F0] bg-white'
              }`}
            >
              <div>
                <h2 className="text-lg font-bold text-[#15172A]">{plan.name}</h2>
                <p className="mt-2 text-xs leading-relaxed text-[#667085]">{plan.tagline}</p>
                <div className="mt-5 border-y border-[#E7E9F0] py-4">
                  <div className="text-lg font-bold text-[#15172A]">
                    {billingPeriod === 'monthly' ? plan.monthlyLabel : plan.annualLabel}
                  </div>
                </div>
                <ul className="mt-5 space-y-2.5">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-xs text-[#171A2B]">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6D3DF5]" />
                      {feat}
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={plan.id === 'starter' || plan.id === 'professional' ? '/signup' : '/contact'}
                className={`mt-6 block rounded-xl px-4 py-2.5 text-center text-xs font-semibold transition ${
                  plan.highlighted
                    ? 'bg-[#6D3DF5] text-white hover:bg-[#5B2EE0]'
                    : 'border border-[#E7E9F0] bg-[#F7F8FC] text-[#171A2B] hover:bg-slate-100'
                }`}
              >
                {plan.ctaLabel}
              </Link>
            </div>
          ))}
        </div>

        <div className="mx-auto mt-20 max-w-3xl">
          <h2 className="mb-6 text-center text-2xl font-bold text-[#15172A]">
            Subscription &amp; Billing FAQ
          </h2>
          <FaqAccordion />
        </div>
      </div>
    </div>
  );
}
