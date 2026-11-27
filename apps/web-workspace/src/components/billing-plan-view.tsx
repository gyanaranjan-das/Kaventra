'use client';

import React, { useState } from 'react';
import { PermissionGate } from '@tavryqo/ui';

export interface BillingInfoData {
  tier: string;
  status: string;
  limits: {
    maxMembers: number;
    maxProjects: number;
    storageBytes: number;
    clientPortalEnabled: boolean;
    automationsEnabled: boolean;
  };
  usage: {
    projects: number;
    members: number;
    files: number;
  };
}

interface BillingPlanViewProps {
  billing: BillingInfoData | null;
  canManageBilling: boolean;
  onUpgradePlan: (tier: string) => Promise<void> | void;
}

const PLANS = [
  {
    id: 'FREE',
    name: 'Basic plan',
    price: '$10',
    period: '/mth',
    subtitle: 'Includes up to 10 users and 20GB workspace storage.',
    features: [
      'Access to all core workspace features',
      'Basic project & task reporting',
      'Up to 10 team members',
      '20GB workspace storage',
      'Standard email support',
    ],
  },
  {
    id: 'PRO',
    name: 'Business plan',
    price: '$20',
    period: '/mth',
    subtitle: 'Includes up to 20 users and 40GB workspace storage.',
    features: [
      'Workflow automations & Client Portal',
      'Advanced analytics & capacity heatmaps',
      'Up to 20 team members',
      '40GB workspace storage',
      'Priority chat and email support',
    ],
  },
  {
    id: 'ENTERPRISE',
    name: 'Enterprise plan',
    price: '$40',
    period: '/mth',
    subtitle: 'Unlimited users, custom SLA, and dedicated support.',
    features: [
      'Unlimited projects & team members',
      'Full audit logs & compliance exports',
      'Custom SSO & hardware passkey policy',
      'Unlimited workspace storage',
      'Dedicated account & priority SLA',
    ],
  },
];

const INVOICES = [
  { id: 'INV-007', label: 'Invoice #007 – Nov 2026', plan: 'Basic plan', date: 'Nov 1, 2026', amount: 'USD $10.00', users: '5 users', status: 'Paid' },
  { id: 'INV-006', label: 'Invoice #006 – Oct 2026', plan: 'Basic plan', date: 'Oct 1, 2026', amount: 'USD $10.00', users: '5 users', status: 'Paid' },
  { id: 'INV-005', label: 'Invoice #005 – Sep 2026', plan: 'Basic plan', date: 'Sep 1, 2026', amount: 'USD $10.00', users: '4 users', status: 'Paid' },
  { id: 'INV-004', label: 'Invoice #004 – Aug 2026', plan: 'Basic plan', date: 'Aug 1, 2026', amount: 'USD $10.00', users: '4 users', status: 'Paid' },
];

export function BillingPlanView({
  billing,
  canManageBilling,
  onUpgradePlan,
}: BillingPlanViewProps) {
  const currentTier = billing?.tier || 'FREE';
  const [billingEmail, setBillingEmail] = useState('billing@acmecore.studio');
  const [companyAddress, setCompanyAddress] = useState('450 Market St, Suite 300, San Francisco, CA');
  const [cardLast4, setCardLast4] = useState('4242');
  const [editingBilling, setEditingBilling] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const projectsUsed = billing?.usage?.projects || 3;
  const projectsMax = billing?.limits?.maxProjects || 10;
  const membersUsed = billing?.usage?.members || 5;
  const membersMax = billing?.limits?.maxMembers || 10;

  const handleSelectPlan = async (tierId: string) => {
    if (!canManageBilling) return;
    await onUpgradePlan(tierId);
    setStatusMessage(`Subscription updated to ${tierId} plan.`);
    setTimeout(() => setStatusMessage(''), 3000);
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Billing & Plan</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Manage your organization subscription, usage limits, payment methods, and invoice history.
          </p>
        </div>

        <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          Subscription: {billing?.status || 'ACTIVE'}
        </span>
      </div>

      {statusMessage && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
          {statusMessage}
        </div>
      )}

      {/* 2. Current Subscription & Usage Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Current Subscription</div>
            <div className="text-2xl font-extrabold text-indigo-600 mt-1.5">
              {PLANS.find((p) => p.id === currentTier)?.name || currentTier}
            </div>
            <p className="text-xs text-slate-500 mt-1">Next billing date: Dec 1, 2026</p>
          </div>
          <div className="pt-3 mt-3 border-t border-slate-100 text-[11px] text-slate-500 flex justify-between">
            <span>Client Portal</span>
            <span className="font-bold text-slate-800">{billing?.limits?.clientPortalEnabled ? 'Included' : 'Pro+'}</span>
          </div>
        </div>

        <div className="md:col-span-2 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-4">
          <div className="text-xs font-bold text-slate-900">Usage Statistics</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Projects</span>
                <span className="font-bold text-slate-900">{projectsUsed} / {projectsMax}</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-indigo-600 h-1.5 rounded-full"
                  style={{ width: `${Math.min(100, Math.round((projectsUsed / projectsMax) * 100))}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Team Members</span>
                <span className="font-bold text-slate-900">{membersUsed} / {membersMax}</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-blue-600 h-1.5 rounded-full"
                  style={{ width: `${Math.min(100, Math.round((membersUsed / membersMax) * 100))}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Storage</span>
                <span className="font-bold text-slate-900">1.2 GB / 20 GB</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '12%' }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Available Plans (Matching Reference Image) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Available Plans</h2>
          {!canManageBilling && (
            <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full">
              Billing Administrator role required to change plans
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PLANS.map((plan) => {
            const isCurrent = currentTier === plan.id;
            return (
              <div
                key={plan.id}
                className={`bg-white rounded-2xl p-6 border transition flex flex-col justify-between ${
                  isCurrent ? 'border-indigo-600 ring-2 ring-indigo-100 shadow-sm' : 'border-slate-200/80 hover:border-slate-300'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">{plan.name}</span>
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${
                        isCurrent ? 'bg-indigo-600 text-white' : 'border border-slate-300 text-transparent'
                      }`}
                    >
                      ✓
                    </span>
                  </div>

                  <div>
                    <span className="text-3xl font-extrabold text-slate-900">{plan.price}</span>
                    <span className="text-xs font-semibold text-slate-500">{plan.period}</span>
                    <p className="text-[11px] text-slate-500 mt-1.5">{plan.subtitle}</p>
                  </div>

                  <ul className="space-y-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
                    {plan.features.map((feat, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <span className="text-indigo-600 font-bold">✓</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-5">
                  <PermissionGate
                    allowed={canManageBilling}
                    renderDisabled
                    disabledReason="Only Billing Administrators can change subscription plans"
                  >
                    <button
                      disabled={isCurrent}
                      onClick={() => handleSelectPlan(plan.id)}
                      className={`w-full py-2 rounded-xl text-xs font-bold transition ${
                        isCurrent
                          ? 'bg-indigo-50 text-indigo-700 cursor-default'
                          : 'bg-slate-900 hover:bg-slate-800 text-white shadow-xs'
                      }`}
                    >
                      {isCurrent ? 'Current Plan' : `Switch to ${plan.name}`}
                    </button>
                  </PermissionGate>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Billing Information & Payment Method */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Billing Information</h2>
            <PermissionGate allowed={canManageBilling} renderDisabled disabledReason="Billing Admin required">
              <button
                onClick={() => setEditingBilling(!editingBilling)}
                className="text-xs font-semibold text-indigo-600 hover:underline"
              >
                {editingBilling ? 'Save' : 'Edit'}
              </button>
            </PermissionGate>
          </div>
          {editingBilling ? (
            <div className="space-y-3 text-xs">
              <input
                type="email"
                value={billingEmail}
                onChange={(e) => setBillingEmail(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2"
              />
              <input
                type="text"
                value={companyAddress}
                onChange={(e) => setCompanyAddress(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2"
              />
            </div>
          ) : (
            <div className="space-y-2 text-xs text-slate-600">
              <div>
                <span className="text-slate-400 block text-[11px]">Billing Contact</span>
                <span className="font-semibold text-slate-900">{billingEmail}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Organization Address</span>
                <span className="font-semibold text-slate-900">{companyAddress}</span>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Payment Method</h2>
            <PermissionGate allowed={canManageBilling} renderDisabled disabledReason="Billing Admin required">
              <button
                onClick={() => {
                  setCardLast4(cardLast4 === '4242' ? '8819' : '4242');
                  setStatusMessage('Default payment method updated.');
                }}
                className="text-xs font-semibold text-indigo-600 hover:underline"
              >
                Update Card
              </button>
            </PermissionGate>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between text-xs">
            <div>
              <div className="font-bold text-slate-900">Visa ending in •••• {cardLast4}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Expires 08/2029 • Default method</div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
              Verified
            </span>
          </div>
        </div>
      </div>

      {/* 5. Billing / Invoice History (Matching Reference Image) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Billing History</h2>
            <p className="text-[11px] text-slate-400">Download previous invoices and payment receipts.</p>
          </div>
          <button
            onClick={() => setStatusMessage('Downloading all invoices archive (ZIP)...')}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition"
          >
            Download all
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-5">Invoice</th>
                <th className="py-3 px-4">Plan</th>
                <th className="py-3 px-4">Billing Date</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Users</th>
                <th className="py-3 px-5 text-right">Download</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {INVOICES.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/60">
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-2.5">
                      <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-600 text-[10px] font-bold border border-rose-200">
                        PDF
                      </span>
                      <span className="font-bold text-slate-900">{inv.label}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                        ✓ {inv.status}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">{inv.plan}</td>
                  <td className="py-3.5 px-4 text-slate-500">{inv.date}</td>
                  <td className="py-3.5 px-4 font-semibold text-slate-900">{inv.amount}</td>
                  <td className="py-3.5 px-4 text-slate-500">{inv.users}</td>
                  <td className="py-3.5 px-5 text-right">
                    <button
                      onClick={() => setStatusMessage(`Downloaded ${inv.label}.pdf`)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Download
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 6. Subscription Management */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-xs font-bold text-slate-900">Subscription Management</h3>
          <p className="text-[11px] text-slate-500">
            Cancellation takes effect at the end of the current billing cycle. Sensitive changes are restricted to Billing Administrators.
          </p>
        </div>
        <PermissionGate allowed={canManageBilling} renderDisabled disabledReason="Billing Admin required">
          <button
            onClick={() => setStatusMessage('Subscription management request logged for administrator confirmation.')}
            className="px-4 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold"
          >
            Cancel Subscription
          </button>
        </PermissionGate>
      </div>
    </div>
  );
}
