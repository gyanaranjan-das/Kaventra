'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { SITE_CONFIG } from '@/content/site';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [teamSize, setTeamSize] = useState('11-50');
  const [type, setType] = useState<'GENERAL' | 'DEMO' | 'SALES' | 'PARTNERSHIP' | 'SUPPORT'>('DEMO');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [websiteHp, setWebsiteHp] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const endpoint =
        type === 'DEMO'
          ? `${SITE_CONFIG.apiBaseUrl}/api/public/demo-requests`
          : `${SITE_CONFIG.apiBaseUrl}/api/public/contact`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          organizationName: organizationName || undefined,
          teamSize,
          type,
          message,
          consent,
          websiteHp,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.message || data?.detail || 'Unable to submit enquiry. Please check your inputs.');
      } else {
        setReferenceId(data.referenceId || 'submitted');
        setName('');
        setEmail('');
        setOrganizationName('');
        setMessage('');
        setConsent(false);
      }
    } catch {
      setError('Network error while connecting to KAVENTRA API. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#6D3DF5]">Contact</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-[#15172A]">
          Talk with the KAVENTRA team.
        </h1>
        <p className="mt-3 text-base text-[#667085]">
          Request a product walkthrough, discuss organization onboarding, or send a general enquiry.
        </p>

        {referenceId ? (
          <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
            <div className="flex items-center gap-2 text-base font-semibold text-emerald-800">
              <CheckCircle2 className="h-5 w-5" />
              Enquiry received
            </div>
            <p className="mt-2 text-sm text-emerald-700">
              Thank you for contacting KAVENTRA. Your reference ID is{' '}
              <code className="font-mono font-semibold">{referenceId}</code>.
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-5 rounded-2xl border border-[#E7E9F0] bg-white p-6 sm:p-8"
          >
            {/* Honeypot */}
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={websiteHp}
              onChange={(e) => setWebsiteHp(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#171A2B]">
                  Full Name *
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-[#E7E9F0] px-3 py-2 text-sm outline-none focus:border-[#6D3DF5]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#171A2B]">
                  Work Email *
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-[#E7E9F0] px-3 py-2 text-sm outline-none focus:border-[#6D3DF5]"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#171A2B]">
                  Organization Name
                </label>
                <input
                  type="text"
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                  className="w-full rounded-lg border border-[#E7E9F0] px-3 py-2 text-sm outline-none focus:border-[#6D3DF5]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#171A2B]">
                  Team Size
                </label>
                <select
                  value={teamSize}
                  onChange={(e) => setTeamSize(e.target.value)}
                  className="w-full rounded-lg border border-[#E7E9F0] px-3 py-2 text-sm outline-none focus:border-[#6D3DF5]"
                >
                  <option value="1-10">1–10</option>
                  <option value="11-50">11–50</option>
                  <option value="51-200">51–200</option>
                  <option value="201+">201+</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#171A2B]">
                  Enquiry Type
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as typeof type)}
                  className="w-full rounded-lg border border-[#E7E9F0] px-3 py-2 text-sm outline-none focus:border-[#6D3DF5]"
                >
                  <option value="DEMO">Request a Demo</option>
                  <option value="SALES">Sales</option>
                  <option value="GENERAL">General Enquiry</option>
                  <option value="PARTNERSHIP">Partnership</option>
                  <option value="SUPPORT">Support</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#171A2B]">
                Message *
              </label>
              <textarea
                required
                minLength={10}
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your team, workspaces, or client delivery workflow..."
                className="w-full rounded-lg border border-[#E7E9F0] px-3 py-2 text-sm outline-none focus:border-[#6D3DF5]"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#667085]">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-[#E7E9F0] text-[#6D3DF5]"
              />
              <span>
                I agree to KAVENTRA processing this enquiry in accordance with the{' '}
                <Link href="/privacy" className="text-[#6D3DF5] underline">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>

            {error && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#6D3DF5] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#5B2EE0] disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Enquiry'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
