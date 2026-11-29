'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { SITE_CONFIG } from '@/content/site';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [destination, setDestination] = useState<'workspace' | 'portal'>('workspace');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`${SITE_CONFIG.apiBaseUrl}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.message || data?.detail || 'Invalid credentials.');
      } else {
        const params = new URLSearchParams(window.location.search);
        const tpl = params.get('template');
        const target =
          destination === 'portal'
            ? SITE_CONFIG.clientPortalUrl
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
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-md px-4 sm:px-6">
        <div className="rounded-2xl border border-[#E7E9F0] bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-[#15172A]">Sign in to KAVENTRA</h1>
          <p className="mt-1 text-sm text-[#667085]">
            Authenticate with your centralized KAVENTRA account.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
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
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-semibold text-[#171A2B]">Password</label>
                <Link href="/forgot-password" className="text-xs text-[#6D3DF5] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-[#E7E9F0] px-3 py-2 text-sm outline-none focus:border-[#6D3DF5]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#171A2B]">
                Application Destination
              </label>
              <select
                value={destination}
                onChange={(e) => setDestination(e.target.value as 'workspace' | 'portal')}
                className="w-full rounded-lg border border-[#E7E9F0] px-3 py-2 text-sm outline-none focus:border-[#6D3DF5]"
              >
                <option value="workspace">Organization Workspace</option>
                <option value="portal">Client Portal</option>
              </select>
            </div>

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
              {loading ? 'Signing in...' : 'Log In'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#667085]">
            New to KAVENTRA?{' '}
            <Link href="/signup" className="font-semibold text-[#6D3DF5] hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
