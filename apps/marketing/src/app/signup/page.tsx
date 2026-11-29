'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { SITE_CONFIG } from '@/content/site';

export default function SignupPage() {
  const [step, setStep] = useState<'account' | 'onboarding'>('account');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [organizationName, setOrganizationName] = useState('');
  const [workspaceName, setWorkspaceName] = useState('Core Workspace');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!termsAccepted) {
      setError('Please accept the Terms of Service and Privacy Policy.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`${SITE_CONFIG.apiBaseUrl}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName: fullName,
          email,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.message || data?.detail || 'Registration failed.');
      } else {
        setStep('onboarding');
      }
    } catch {
      setError('Unable to reach identity service. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await fetch(`${SITE_CONFIG.apiBaseUrl}/api/v1/organizations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: organizationName.trim() || 'My Organization',
          workspaceName: workspaceName.trim() || 'Core Workspace',
        }),
      }).catch(() => {});
    } finally {
      setLoading(false);
      window.location.href = `${SITE_CONFIG.workspaceAppUrl}/?tab=dashboard`;
    }
  };

  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-md px-4 sm:px-6">
        <div className="rounded-2xl border border-[#E7E9F0] bg-white p-8 shadow-sm">
          {step === 'account' ? (
            <>
              <h1 className="text-2xl font-bold text-[#15172A]">Create your KAVENTRA account</h1>
              <p className="mt-1 text-sm text-[#667085]">
                Start by creating your identity, then set up your organization and first workspace.
              </p>

              <form onSubmit={handleRegister} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#171A2B]">
                    Full Name
                  </label>
                  <input
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-lg border border-[#E7E9F0] px-3 py-2 text-sm outline-none focus:border-[#6D3DF5]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#171A2B]">
                    Work Email
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-[#E7E9F0] px-3 py-2 text-sm outline-none focus:border-[#6D3DF5]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#171A2B]">
                    Password
                  </label>
                  <input
                    required
                    minLength={8}
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-[#E7E9F0] px-3 py-2 text-sm outline-none focus:border-[#6D3DF5]"
                  />
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[#667085]">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-[#E7E9F0] text-[#6D3DF5]"
                  />
                  <span>
                    I accept the{' '}
                    <Link href="/terms" className="text-[#6D3DF5] underline">
                      Terms of Service
                    </Link>{' '}
                    and{' '}
                    <Link href="/privacy" className="text-[#6D3DF5] underline">
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>

                {error && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-[#6D3DF5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5B2EE0] disabled:opacity-50"
                >
                  {loading ? 'Creating account...' : 'Get Started'}
                </button>
              </form>
            </>
          ) : (
            <form onSubmit={handleOnboarding} className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
                <CheckCircle2 className="h-5 w-5" />
                Account created for {email}
              </div>
              <h2 className="text-xl font-bold text-[#15172A]">
                Set up your organization &amp; workspace
              </h2>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#171A2B]">
                  Organization Name
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. EDYREX"
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                  className="w-full rounded-lg border border-[#E7E9F0] px-3 py-2 text-sm outline-none focus:border-[#6D3DF5]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#171A2B]">
                  First Workspace Name
                </label>
                <input
                  required
                  type="text"
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  className="w-full rounded-lg border border-[#E7E9F0] px-3 py-2 text-sm outline-none focus:border-[#6D3DF5]"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#6D3DF5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5B2EE0]"
              >
                Launch Organization Workspace
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
