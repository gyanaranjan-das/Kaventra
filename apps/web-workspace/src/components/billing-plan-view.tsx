'use client';

import React, { useEffect, useState } from 'react';
import { PermissionGate } from '@tavryqo/ui';

export interface BillingInvoiceItem {
  id: string;
  invoiceNumber: string;
  amountDue: number;
  amountPaid: number;
  currency: string;
  status: string;
  paidAt?: string | null;
  createdAt: string;
  lineItems?: Array<{ description?: string; amount?: number }>;
}

export interface BillingInfoData {
  tier: string;
  status: string;
  currentPeriodEnd?: string | null;
  billingEmail?: string | null;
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
    storageBytes?: number;
  };
  invoices?: BillingInvoiceItem[];
}

interface BillingPlanViewProps {
  billing: BillingInfoData | null;
  canManageBilling: boolean;
  onUpgradePlan: (tier: string) => Promise<void>;
  onCancelSubscription?: () => Promise<void>;
  onUpdateBillingEmail?: (email: string) => Promise<void>;
  onDownloadInvoice?: (invoiceId: string, invoiceNumber: string) => Promise<void>;
}

const PLANS = [
  {
    id: 'FREE',
    name: 'Free',
    price: '$0',
    period: '/mth',
    subtitle: 'Up to 5 team members, 3 projects, and 2 GB storage.',
    features: [
      'Core project & task workspace',
      'Up to 5 team members',
      'Up to 3 active projects',
      '2 GB workspace storage',
    ],
  },
  {
    id: 'STARTER',
    name: 'Starter',
    price: '$10',
    period: '/mth',
    subtitle: 'Up to 10 team members, 15 projects, and 20 GB storage.',
    features: [
      'Client Portal & Workflow Automations',
      'Up to 10 team members',
      'Up to 15 active projects',
      '20 GB workspace storage',
    ],
  },
  {
    id: 'PRO',
    name: 'Pro',
    price: '$20',
    period: '/mth',
    subtitle: 'Up to 25 team members, 50 projects, and 100 GB storage.',
    features: [
      'All Starter features + priority support',
      'Up to 25 team members',
      'Up to 50 active projects',
      '100 GB workspace storage',
    ],
  },
  {
    id: 'ENTERPRISE',
    name: 'Enterprise',
    price: '$49',
    period: '/mth',
    subtitle: 'Unlimited projects, up to 10,000 members, and 5 TB storage.',
    features: [
      'Unlimited active projects',
      'Full audit logs & compliance exports',
      'Custom SSO & hardware passkey policy',
      '5 TB workspace storage & SLA',
    ],
  },
];

function formatStorage(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  if (bytes < 1024 * 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  return `${(bytes / (1024 * 1024 * 1024 * 1024)).toFixed(1)} TB`;
}

export function BillingPlanView({
  billing,
  canManageBilling,
  onUpgradePlan,
  onCancelSubscription,
  onUpdateBillingEmail,
  onDownloadInvoice,
}: BillingPlanViewProps) {
  const currentTier = billing?.tier || 'FREE';
  const [billingEmail, setBillingEmail] = useState(billing?.billingEmail || '');
  const [editingBilling, setEditingBilling] = useState(false);
  const [savingEmail, setSavingEmail] = useState(false);
  const [busyTier, setBusyTier] = useState<string | null>(null);
  const [canceling, setCanceling] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setBillingEmail(billing?.billingEmail || '');
  }, [billing?.billingEmail]);

  const projectsUsed = billing?.usage?.projects ?? 0;
  const projectsMax = billing?.limits?.maxProjects ?? 3;
  const membersUsed = billing?.usage?.members ?? 0;
  const membersMax = billing?.limits?.maxMembers ?? 5;
  const storageUsed = billing?.usage?.storageBytes ?? 0;
  const storageMax = billing?.limits?.storageBytes ?? 2 * 1024 * 1024 * 1024;
  const storagePct = storageMax > 0 ? Math.min(100, Math.round((storageUsed / storageMax) * 100)) : 0;

  const invoices = billing?.invoices || [];
  const nextBillingDate = billing?.currentPeriodEnd
    ? new Date(billing.currentPeriodEnd).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'No active renewal';

  const handleSelectPlan = async (tierId: string) => {
    if (!canManageBilling) return;
    setBusyTier(tierId);
    setStatusMessage(null);
    try {
      await onUpgradePlan(tierId);
      setStatusMessage({ type: 'success', text: `Subscription updated to ${tierId} plan.` });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err?.message || 'Could not update subscription plan.' });
    } finally {
      setBusyTier(null);
    }
  };

  const handleSaveBillingInfo = async () => {
    if (!onUpdateBillingEmail || !billingEmail.trim()) {
      setEditingBilling(false);
      return;
    }
    setSavingEmail(true);
    setStatusMessage(null);
    try {
      await onUpdateBillingEmail(billingEmail.trim());
      setEditingBilling(false);
      setStatusMessage({ type: 'success', text: 'Billing contact email saved.' });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err?.message || 'Failed to save billing email.' });
    } finally {
      setSavingEmail(false);
    }
  };

  const handleCancel = async () => {
    if (!onCancelSubscription) return;
    setCanceling(true);
    setStatusMessage(null);
    try {
      await onCancelSubscription();
      setStatusMessage({ type: 'success', text: 'Subscription canceled.' });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err?.message || 'Could not cancel subscription.' });
    } finally {
      setCanceling(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Billing & Plan</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Manage your organization subscription, live usage limits, billing contact, and invoice receipts.
          </p>
        </div>

        <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          Subscription: {billing?.status || 'FREE_TIER'}
        </span>
      </div>

      {statusMessage && (
        <div
          className={`flex items-center justify-between p-3 rounded-xl border text-xs font-semibold ${
            statusMessage.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}
        >
          <span>{statusMessage.text}</span>
          <button onClick={() => setStatusMessage(null)} className="ml-3 opacity-70 hover:opacity-100">
            ✕
          </button>
        </div>
      )}

      {/* 2. Current Subscription & Live Usage Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Current Subscription</div>
            <div className="text-2xl font-extrabold text-indigo-600 mt-1.5">
              {PLANS.find((p) => p.id === currentTier)?.name || currentTier}
            </div>
            <p className="text-xs text-slate-500 mt-1">Next billing date: {nextBillingDate}</p>
          </div>
          <div className="pt-3 mt-3 border-t border-slate-100 text-[11px] text-slate-500 flex justify-between">
            <span>Client Portal & Automations</span>
            <span className="font-bold text-slate-800">
              {billing?.limits?.clientPortalEnabled ? 'Included' : 'Starter+'}
            </span>
          </div>
        </div>

        <div className="md:col-span-2 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-4">
          <div className="text-xs font-bold text-slate-900">Live Usage Statistics</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Projects</span>
                <span className="font-bold text-slate-900">
                  {projectsUsed} / {projectsMax >= 100000 ? '∞' : projectsMax}
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-indigo-600 h-1.5 rounded-full"
                  style={{ width: `${Math.min(100, Math.round((projectsUsed / Math.max(1, projectsMax)) * 100))}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Team Members</span>
                <span className="font-bold text-slate-900">
                  {membersUsed} / {membersMax >= 10000 ? '∞' : membersMax}
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-blue-600 h-1.5 rounded-full"
                  style={{ width: `${Math.min(100, Math.round((membersUsed / Math.max(1, membersMax)) * 100))}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Vault Storage</span>
                <span className="font-bold text-slate-900">
                  {formatStorage(storageUsed)} / {formatStorage(storageMax)}
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${storagePct}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Available Plans */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Available Plans</h2>
          {!canManageBilling && (
            <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full">
              Billing Administrator role required to change plans
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          {PLANS.map((plan) => {
            const isCurrent = currentTier === plan.id;
            return (
              <div
                key={plan.id}
                className={`bg-white rounded-2xl p-5 border transition flex flex-col h-full ${
                  isCurrent ? 'border-indigo-600 ring-2 ring-indigo-100 shadow-sm' : 'border-slate-200/80 hover:border-slate-300'
                }`}
              >
                <div className="flex-1 flex flex-col space-y-3.5">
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
                    <span className="text-2xl font-extrabold text-slate-900">{plan.price}</span>
                    <span className="text-xs font-semibold text-slate-500">{plan.period}</span>
                    <p className="text-[11px] text-slate-500 mt-1 min-h-[32px]">{plan.subtitle}</p>
                  </div>

                  <ul className="space-y-2 pt-3 border-t border-slate-100 text-xs text-slate-600 flex-1">
                    {plan.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-indigo-600 font-bold mt-0.5">✓</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-5 mt-auto">
                  <PermissionGate
                    allowed={canManageBilling}
                    renderDisabled
                    disabledReason="Only Billing Administrators can change subscription plans"
                    className="w-full block"
                  >
                    <button
                      disabled={isCurrent || busyTier === plan.id}
                      onClick={() => handleSelectPlan(plan.id)}
                      className={`w-full px-4 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                        isCurrent
                          ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/80 cursor-default'
                          : 'bg-slate-900 hover:bg-slate-800 text-white shadow-xs disabled:opacity-50 disabled:cursor-not-allowed'
                      }`}
                    >
                      {busyTier === plan.id
                        ? 'Updating...'
                        : isCurrent
                          ? 'Current Plan'
                          : `Switch to ${plan.name}`}
                    </button>
                  </PermissionGate>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Billing Information */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Billing Contact</h2>
            <p className="text-[11px] text-slate-400">Invoices and renewal receipts are sent to this address.</p>
          </div>
          <PermissionGate allowed={canManageBilling} renderDisabled disabledReason="Billing Admin required">
            {editingBilling ? (
              <div className="flex items-center gap-2">
                <button
                  disabled={savingEmail}
                  onClick={handleSaveBillingInfo}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold disabled:opacity-50"
                >
                  {savingEmail ? 'Saving...' : 'Save'}
                </button>
                <button
                  onClick={() => {
                    setBillingEmail(billing?.billingEmail || '');
                    setEditingBilling(false);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setEditingBilling(true)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
              >
                Edit
              </button>
            )}
          </PermissionGate>
        </div>

        {editingBilling ? (
          <input
            type="email"
            value={billingEmail}
            onChange={(e) => setBillingEmail(e.target.value)}
            placeholder="Enter billing email address"
            className="w-full max-w-md border border-slate-200 rounded-xl px-3 py-2 text-xs"
          />
        ) : (
          <div className="text-xs">
            <span className="font-semibold text-slate-900">
              {billing?.billingEmail || 'Not configured — click Edit to add a billing email'}
            </span>
          </div>
        )}
      </div>

      {/* 5. Billing / Invoice History */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Billing History</h2>
            <p className="text-[11px] text-slate-400">Download invoices and payment receipts from your account.</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-5">Invoice</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-5 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    No invoices generated yet. Paid plan upgrades create downloadable invoices here.
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold text-slate-900">{inv.invoiceNumber}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                          {inv.status}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">{inv.lineItems?.[0]?.description || 'Subscription'}</td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {new Date(inv.paidAt || inv.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900">
                      {inv.currency} ${Number(inv.amountPaid).toFixed(2)}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        onClick={() => onDownloadInvoice?.(inv.id, inv.invoiceNumber)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Download
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 6. Subscription Management */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-xs font-bold text-slate-900">Subscription Management</h3>
          <p className="text-[11px] text-slate-500">
            Canceling stops active paid entitlements for this organization. Restricted to Billing Administrators.
          </p>
        </div>
        <PermissionGate allowed={canManageBilling} renderDisabled disabledReason="Billing Admin required">
          <button
            disabled={canceling || billing?.status === 'CANCELED' || billing?.status === 'FREE_TIER'}
            onClick={handleCancel}
            className="px-4 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 disabled:opacity-40 text-xs font-semibold"
          >
            {canceling ? 'Canceling...' : 'Cancel Subscription'}
          </button>
        </PermissionGate>
      </div>
    </div>
  );
}
