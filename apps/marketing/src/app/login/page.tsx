'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { Eye, EyeOff } from 'lucide-react';
import { AuthCanvas } from '@/components/auth-canvas';
import { SITE_CONFIG } from '@/content/site';

export default function LoginPage() {
  const [step, setStep] = useState<'email' | 'password'>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const prefillEmail = params.get('email');
    if (prefillEmail) {
      setEmail(prefillEmail);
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
      const res = await fetch(`${SITE_CONFIG.apiBaseUrl}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: email.trim(), password, rememberMe }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.message || data?.detail || 'Invalid email or password.');
      } else {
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
      subtitle="Enter your work email to access your KAVENTRA account."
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
              <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-[#17192B]">
                Email <span className="text-rose-500">*</span>
              </label>
              <input
                id="login-email"
                required
                autoFocus
                type="email"
                autoComplete="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-[#D4D8E3] bg-white px-3.5 py-2.5 text-sm text-[#17192B] placeholder:text-[#98A2B3] outline-none transition-colors focus:border-[#7042F5] focus:ring-2 focus:ring-[#7042F5]/15"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-[#667085] select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-[#D4D8E3] text-[#7042F5] focus:ring-[#7042F5]"
              />
              <span>Remember me</span>
            </label>

            <button
              type="submit"
              className="w-full rounded-lg bg-[#7042F5] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#5425DC]"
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
                <Link href="/forgot-password" className="text-xs font-medium text-[#7042F5] hover:underline">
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

      <div className="mt-5 flex items-center justify-center gap-2 text-xs text-[#667085]">
        <Link href="/forgot-password" className="text-[#7042F5] hover:underline">
          Can&apos;t log in?
        </Link>
        <span>•</span>
        <Link href="/signup" className="text-[#7042F5] hover:underline">
          Create an account
        </Link>
      </div>
    </AuthCanvas>
  );
}
