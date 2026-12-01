'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { CLIENT_ORGANIZATIONS } from '../../lib/portal-data';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export default function ClientPortalLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.message || data?.detail || 'Invalid email or password.');
        setIsLoading(false);
        return;
      }

      if (CLIENT_ORGANIZATIONS.length === 1) {
        router.push(`/o/${CLIENT_ORGANIZATIONS[0].organizationSlug}/dashboard`);
      } else {
        router.push('/select-organization');
      }
    } catch {
      setError('Unable to reach authentication service. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FCFBFA] flex items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full bg-white border border-[#E6E8EF] rounded-2xl p-8 shadow-[0_20px_50px_-15px_rgba(23,25,43,0.08)] space-y-6">
        <div className="space-y-3 text-center">
          <div className="flex justify-center">
            <img src="/kaventra-logo.png" alt="KAVENTRA" className="h-8 w-auto object-contain" />
          </div>
          <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-wider uppercase text-[#7042F5]">
            <span className="w-2 h-2 rounded-full bg-[#7042F5]" />
            Client Portal
          </div>
          <h1 className="text-2xl font-bold text-[#17192B] tracking-tight">Sign in to your portal</h1>
          <p className="text-xs text-[#667085]">
            Access your assigned projects, review milestones, and approve deliverables.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4 text-xs">
          <div>
            <label htmlFor="portal-email" className="block font-semibold text-[#17192B] mb-1.5">
              Work Email
            </label>
            <input
              id="portal-email"
              type="email"
              required
              autoComplete="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-10 px-3.5 rounded-lg border border-[#D4D8E3] text-[#17192B] placeholder:text-[#98A2B3] focus:outline-none focus:ring-2 focus:ring-[#7042F5]"
            />
          </div>
          <div>
            <label htmlFor="portal-password" className="block font-semibold text-[#17192B] mb-1.5">
              Password
            </label>
            <input
              id="portal-password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-10 px-3.5 rounded-lg border border-[#D4D8E3] text-[#17192B] placeholder:text-[#98A2B3] focus:outline-none focus:ring-2 focus:ring-[#7042F5]"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-10 rounded-lg bg-[#7042F5] hover:bg-[#5425DC] text-white font-semibold transition shadow-sm disabled:opacity-50"
          >
            {isLoading ? 'Signing in...' : 'Continue to Portal'}
          </button>
        </form>

        <div className="pt-4 border-t border-[#E6E8EF] flex items-center justify-between text-xs text-[#667085]">
          <Link href="/accept-invite" className="text-[#7042F5] font-semibold hover:underline">
            Have an invitation link?
          </Link>
          <span>Secured by KAVENTRA</span>
        </div>
      </div>
    </div>
  );
}
