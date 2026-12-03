'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { AuthCanvas, SocialAuthOptions } from '@/components/auth-canvas';
import { SITE_CONFIG } from '@/content/site';

export default function SignupPage() {
  const [step, setStep] = useState<'email' | 'details' | 'onboarding'>('email');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [organizationName, setOrganizationName] = useState('');
  const [workspaceName, setWorkspaceName] = useState('Core Workspace');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEmailContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setError(null);
    setStep('details');
  };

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
          displayName: fullName.trim(),
          email: email.trim(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.message || data?.detail || 'Registration failed.');
      } else {
        await fetch(`${SITE_CONFIG.apiBaseUrl}/api/v1/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            email: email.trim(),
            password,
          }),
        });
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
      const orgName = organizationName.trim() || 'My Organization';
      const orgRes = await fetch(`${SITE_CONFIG.apiBaseUrl}/api/v1/organizations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: orgName,
          workspaceName: workspaceName.trim() || 'Core Workspace',
          slug: orgName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        }),
      });
      if (!orgRes.ok) {
        const err = await orgRes.json().catch(() => ({}));
        setError(err?.message || err?.detail || 'Could not create organization.');
        setLoading(false);
        return;
      }
      window.location.href = '/workspace?tab=dashboard';
    } catch {
      setError('Unable to create organization. Please try again.');
      setLoading(false);
    }
  };

  const title =
    step === 'onboarding' ? 'Set up your workspace' : 'Sign up to continue';
  const subtitle =
    step === 'onboarding'
      ? 'Create your organization and first workspace to get started.'
      : undefined;

  return (
    <AuthCanvas title={title} subtitle={subtitle}>
      <AnimatePresence mode="wait" initial={false}>
        {step === 'email' && (
          <motion.form
            key="signup-email-step"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.18 }}
            onSubmit={handleEmailContinue}
            className="space-y-4"
          >
            <div>
              <label htmlFor="signup-email" className="mb-1.5 block text-[13px] font-bold text-[#17192B]">
                Email
              </label>
              <input
                id="signup-email"
                required
                autoFocus
                type="email"
                autoComplete="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-10 w-full rounded-[4px] border border-[#D4D8E3] bg-white px-3 text-[14px] text-[#17192B] placeholder:text-[#98A2B3] outline-none transition-colors focus:border-2 focus:border-[#7042F5]"
              />
            </div>

            <p className="text-[12px] leading-[1.45] text-[#667085]">
              By clicking &apos;Sign up&apos;, you acknowledge the{' '}
              <Link href="/privacy" className="text-[#7042F5] underline underline-offset-2">
                Kaventra Privacy Policy
              </Link>
              .
            </p>

            <button
              type="submit"
              className="h-10 w-full rounded-[4px] bg-[#7042F5] px-4 text-[14px] font-semibold text-white shadow-sm transition-colors hover:bg-[#5425DC]"
            >
              Sign up
            </button>
          </motion.form>
        )}

        {step === 'details' && (
          <motion.form
            key="signup-details-step"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.18 }}
            onSubmit={handleRegister}
            className="space-y-4"
          >
            <div className="flex items-center justify-between rounded-lg border border-[#E6E8EF] bg-[#FCFBFA] px-3 py-2 text-xs">
              <span className="truncate font-medium text-[#17192B]">{email}</span>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep('email');
                }}
                className="ml-2 shrink-0 font-semibold text-[#7042F5] hover:underline"
              >
                Change
              </button>
            </div>

            <div>
              <label htmlFor="signup-name" className="mb-1.5 block text-xs font-semibold text-[#17192B]">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="signup-name"
                required
                autoFocus
                type="text"
                autoComplete="name"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-[#D4D8E3] bg-white px-3.5 py-2.5 text-sm text-[#17192B] placeholder:text-[#98A2B3] outline-none transition-colors focus:border-[#7042F5] focus:ring-2 focus:ring-[#7042F5]/15"
              />
            </div>

            <div>
              <label htmlFor="signup-password" className="mb-1.5 block text-xs font-semibold text-[#17192B]">
                Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  required
                  minLength={8}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-[#D4D8E3] bg-white py-2.5 pl-3.5 pr-10 text-sm text-[#17192B] placeholder:text-[#98A2B3] outline-none transition-colors focus:border-[#7042F5] focus:ring-2 focus:ring-[#7042F5]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#667085] hover:text-[#17192B]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#667085] select-none">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-[#D4D8E3] text-[#7042F5] focus:ring-[#7042F5]"
              />
              <span>
                I accept the{' '}
                <Link href="/terms" className="text-[#7042F5] underline">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link href="/privacy" className="text-[#7042F5] underline">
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
              className="w-full rounded-lg bg-[#7042F5] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#5425DC] disabled:opacity-50"
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </motion.form>
        )}

        {step === 'onboarding' && (
          <motion.form
            key="signup-onboarding-step"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.18 }}
            onSubmit={handleOnboarding}
            className="space-y-4"
          >
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span className="truncate">Account created for {email}</span>
            </div>

            <div>
              <label htmlFor="org-name" className="mb-1.5 block text-xs font-semibold text-[#17192B]">
                Organization Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="org-name"
                required
                autoFocus
                type="text"
                placeholder="Enter your organization name"
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                className="w-full rounded-lg border border-[#D4D8E3] bg-white px-3.5 py-2.5 text-sm text-[#17192B] placeholder:text-[#98A2B3] outline-none transition-colors focus:border-[#7042F5] focus:ring-2 focus:ring-[#7042F5]/15"
              />
            </div>

            <div>
              <label htmlFor="workspace-name" className="mb-1.5 block text-xs font-semibold text-[#17192B]">
                First Workspace Name
              </label>
              <input
                id="workspace-name"
                required
                type="text"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                className="w-full rounded-lg border border-[#D4D8E3] bg-white px-3.5 py-2.5 text-sm text-[#17192B] outline-none transition-colors focus:border-[#7042F5] focus:ring-2 focus:ring-[#7042F5]/15"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#7042F5] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#5425DC] disabled:opacity-50"
            >
              {loading ? 'Launching workspace...' : 'Launch Workspace'}
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {step !== 'onboarding' && (
        <>
          <SocialAuthOptions />
          <p className="mt-5 text-center text-[12px]">
            <Link href="/login" className="font-medium text-[#7042F5] hover:text-[#5425DC]">
              Already have a KAVENTRA account? Log in
            </Link>
          </p>
        </>
      )}
    </AuthCanvas>
  );
}
