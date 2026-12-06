'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { Eye, EyeOff } from 'lucide-react';
import { AuthCanvas, SocialAuthOptions } from '@/components/auth-canvas';
import { SITE_CONFIG } from '@/content/site';

export default function LoginPage() {
  const [step, setStep] = useState<'email' | 'password'>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showRememberInfo, setShowRememberInfo] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const prefillEmail = params.get('email');
    if (prefillEmail) {
      setEmail(prefillEmail);
    } else {
      try {
        const savedEmail = localStorage.getItem('kaventra:remembered-email');
        if (savedEmail) {
          setEmail(savedEmail);
          setRememberMe(true);
        }
      } catch {}
    }

    if (params.get('switch') !== '1') {
      fetch('/api/v1/auth/session', { credentials: 'include' })
        .then((r) => (r.ok ? r.json() : null))
        .then((sessionData) => {
          if (sessionData?.authenticated) {
            const redirect = params.get('redirect');
            window.location.href = redirect || SITE_CONFIG.workspaceAppUrl;
          }
        })
        .catch(() => {});
    }
  }, []);

  const handleEmailContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setError(null);
    setStep('password');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: email.trim(), password, rememberMe }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.message || data?.detail || 'Invalid email or password.');
      } else {
        try {
          if (rememberMe) {
            localStorage.setItem('kaventra:remembered-email', email.trim());
          } else {
            localStorage.removeItem('kaventra:remembered-email');
          }
        } catch {}
        const params = new URLSearchParams(window.location.search);
        const tpl = params.get('template');
        const redirect = params.get('redirect');
        const target = redirect
          ? redirect
          : tpl
          ? `${SITE_CONFIG.workspaceAppUrl}/?tab=projects&template=${encodeURIComponent(tpl)}`
          : SITE_CONFIG.workspaceAppUrl;
        window.location.href = target;
      }
    } catch {
      setError('Unable to reach authentication service. Please verify the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCanvas
      title="Log in to continue"
      subtitle="It looks like you've already got an account associated with this email. Log in instead or reset your password if you've forgotten it"
    >
      <AnimatePresence mode="wait" initial={false}>
        {step === 'email' ? (
          <motion.form
            key="login-email-step"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.18 }}
            onSubmit={handleEmailContinue}
            className="space-y-4"
          >
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-[13px] font-bold text-[#17192B]">
                Email <span className="text-rose-500">*</span>
              </label>
              <input
                id="login-email"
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

            <div className="relative flex items-center gap-2">
              <label htmlFor="login-remember" className="flex items-center gap-2 text-[13px] text-black select-none cursor-pointer">
                <input
                  id="login-remember"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 cursor-pointer rounded border-[#D4D8E3] accent-[#7042F5] focus:ring-[#7042F5]"
                />
                <span className="font-normal text-black">Remember me</span>
              </label>

              <div
                className="relative inline-flex items-center"
                onMouseEnter={() => setShowRememberInfo(true)}
                onMouseLeave={() => setShowRememberInfo(false)}
              >
                <button
                  type="button"
                  aria-label="Remember me information"
                  onClick={() => setShowRememberInfo((prev) => !prev)}
                  className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#7042F5] text-white transition-colors hover:bg-[#5425DC] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7042F5]"
                >
                  <svg viewBox="0 0 16 16" fill="currentColor" className="h-3 w-3" aria-hidden="true">
                    <circle cx="8" cy="4.4" r="1.15" />
                    <rect x="7.1" y="6.8" width="1.8" height="5.2" rx="0.9" />
                  </svg>
                </button>

                {showRememberInfo && (
                  <div
                    role="tooltip"
                    className="absolute bottom-full left-1/2 z-30 mb-2 w-60 -translate-x-1/2 rounded-lg border border-[#E6E8EF] bg-[#17192B] px-3 py-2 text-[11px] leading-relaxed text-white shadow-lg"
                  >
                    We remember your account information for the next time you log in.
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="h-10 w-full rounded-[4px] bg-[#7042F5] px-4 text-[14px] font-semibold text-white shadow-sm transition-colors hover:bg-[#5425DC]"
            >
              Continue
            </button>
          </motion.form>
        ) : (
          <motion.form
            key="login-password-step"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.18 }}
            onSubmit={handleLogin}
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
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="login-password" className="text-xs font-semibold text-[#17192B]">
                  Password <span className="text-rose-500">*</span>
                </label>
                <Link href="/forgot-password" className="text-xs font-medium text-[#7042F5] underline underline-offset-2">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  required
                  autoFocus
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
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
              {loading ? 'Logging in...' : 'Log in'}
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      <SocialAuthOptions showPasskey />

      <div className="mt-5 flex items-center justify-center gap-2 text-[12px] text-[#667085]">
        <Link href="/forgot-password" className="text-[#7042F5] hover:text-[#5425DC] hover:underline">
          Can&apos;t log in?
        </Link>
        <span>•</span>
        <Link href="/signup" className="text-[#7042F5] hover:text-[#5425DC] hover:underline">
          Create an account
        </Link>
      </div>
    </AuthCanvas>
  );
}
