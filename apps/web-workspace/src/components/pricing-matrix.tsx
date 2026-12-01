'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Minus } from 'lucide-react';
import { SITE_CONFIG } from '@/content/site';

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
    monthlyLabel: 'Monthly agreement',
    annualLabel: 'Annual agreement',
    highlighted: false,
    ctaLabel: 'Get Started',
    features: ['1 Workspace', 'Project & Task Management', 'Kanban Board & List Views', 'Core Team Collaboration'],
  },
  {
    id: 'professional',
    name: 'Professional',
    tagline: 'For growing delivery teams coordinating multi-project workflows.',
    monthlyLabel: 'Monthly agreement',
    annualLabel: 'Annual agreement',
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
    monthlyLabel: 'Monthly agreement',
    annualLabel: 'Annual agreement',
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
    monthlyLabel: 'Custom monthly',
    annualLabel: 'Custom annual',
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

const COMPARISON_ROWS = [
  { feature: 'Workspaces per Organization', starter: '1', pro: 'Multiple', biz: 'Multiple', ent: 'Unlimited' },
  { feature: 'Kanban, Gantt & Capacity Views', starter: 'Kanban', pro: 'All Views', biz: 'All Views', ent: 'All Views' },
  { feature: 'Client Portal & Deliverable Approvals', starter: false, pro: true, biz: true, ent: true },
  { feature: 'Workflow Automation Rules', starter: false, pro: true, biz: true, ent: true },
  { feature: 'Audit Trail & Governance Exports', starter: false, pro: false, biz: true, ent: true },
  { feature: 'Custom Retention & Dedicated Support', starter: false, pro: false, biz: false, ent: true },
];

export function PricingMatrix() {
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
    <div>
      <div className="mt-8 flex justify-center">
        <div className="inline-flex items-center rounded-xl border border-[#E7E9F0] bg-[#F7F8FC] p-1">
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
            className={`flex flex-col justify-between rounded-2xl border p-6 transition ${
              plan.highlighted
                ? 'border-[#6D3DF5] bg-white ring-2 ring-[#6D3DF5]/15'
                : 'border-[#E7E9F0] bg-white'
            }`}
          >
            <div>
              <h2 className="text-lg font-bold text-[#15172A]">{plan.name}</h2>
              <p className="mt-2 text-xs leading-relaxed text-[#667085]">{plan.tagline}</p>
              <div className="mt-5 border-y border-[#E7E9F0] py-4">
                <div className="text-base font-bold text-[#15172A]">
                  {billingPeriod === 'monthly' ? plan.monthlyLabel : plan.annualLabel}
                </div>
                <div className="mt-0.5 text-[11px] text-[#667085]">
                  {billingPeriod === 'annual' ? 'Billed annually · Contact for quote' : 'Billed monthly · Contact for quote'}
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

      {/* Feature Comparison Table */}
      <div className="mt-16 overflow-x-auto rounded-2xl border border-[#E7E9F0] bg-white">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead>
            <tr className="border-b border-[#E7E9F0] bg-[#F7F8FC] text-[#15172A]">
              <th className="px-5 py-3.5 font-semibold">Capability</th>
              <th className="px-4 py-3.5 font-semibold">Starter</th>
              <th className="px-4 py-3.5 font-semibold text-[#6D3DF5]">Professional</th>
              <th className="px-4 py-3.5 font-semibold">Business</th>
              <th className="px-4 py-3.5 font-semibold">Enterprise</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E9F0]">
            {COMPARISON_ROWS.map((row) => (
              <tr key={row.feature}>
                <td className="px-5 py-3.5 font-medium text-[#171A2B]">{row.feature}</td>
                {(['starter', 'pro', 'biz', 'ent'] as const).map((col) => {
                  const val = row[col];
                  return (
                    <td key={col} className="px-4 py-3.5 text-[#667085]">
                      {typeof val === 'boolean' ? (
                        val ? (
                          <CheckCircle2 className="h-4 w-4 text-[#6D3DF5]" />
                        ) : (
                          <Minus className="h-4 w-4 text-slate-300" />
                        )
                      ) : (
                        <span className="font-medium text-[#171A2B]">{val}</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
