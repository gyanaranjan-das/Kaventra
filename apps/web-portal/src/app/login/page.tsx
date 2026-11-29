'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { CLIENT_ORGANIZATIONS } from '../../lib/portal-data';

export default function ClientPortalLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('sarah.jenkins@abctech.com');
  const [password, setPassword] = useState('••••••••••••');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Scenario A vs B: auto-enter if 1 org, otherwise show organization selection
    if (CLIENT_ORGANIZATIONS.length === 1) {
      router.push(`/o/${CLIENT_ORGANIZATIONS[0].organizationSlug}/dashboard`);
    } else {
      router.push('/select-organization');
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F7F4] flex items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full bg-white border border-[#E7EAE6] rounded-2xl p-8 shadow-sm space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-[#345CF5]">
            <span className="w-2 h-2 rounded-full bg-[#345CF5]" />
            KAVENTRA Client Portal
          </div>
          <h1 className="text-2xl font-bold text-[#202522] tracking-tight">Sign in to your portal</h1>
          <p className="text-xs text-[#59615C]">
            Access your assigned projects, review milestones, and approve deliverables.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-[#59615C] mb-1.5">Work Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl border border-[#D7DDD7] text-[#202522] focus:outline-none focus:ring-2 focus:ring-[#345CF5]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#59615C] mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl border border-[#D7DDD7] text-[#202522] focus:outline-none focus:ring-2 focus:ring-[#345CF5]"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-10 rounded-xl bg-[#345CF5] hover:bg-[#2949D5] text-white font-semibold transition shadow-xs"
          >
            {isLoading ? 'Signing in...' : 'Continue to Portal'}
          </button>
        </form>

        <div className="pt-4 border-t border-[#E7EAE6] flex items-center justify-between text-xs text-[#7C857E]">
          <Link href="/accept-invite" className="text-[#345CF5] font-semibold hover:underline">
            Have an invitation link?
          </Link>
          <span>Secured by KAVENTRA</span>
        </div>
      </div>
    </div>
  );
}
