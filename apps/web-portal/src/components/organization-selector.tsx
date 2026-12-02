'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  UnauthorizedPortalError,
  usePortalBootstrap,
} from '../lib/portal-data';

export function OrganizationSelectorView() {
  const router = useRouter();
  const { data, isLoading, error, refetch } = usePortalBootstrap();
  const memberships = data?.organizations || [];
  const userEmail = data?.user?.email || '';

  useEffect(() => {
    if (error instanceof UnauthorizedPortalError) {
      router.replace('/login?redirect=%2Fselect-organization');
    }
  }, [error, router]);

  // Scenario A: If client belongs to exactly 1 organization, auto-enter
  useEffect(() => {
    if (!isLoading && memberships.length === 1) {
      router.replace(`/o/${memberships[0].organizationSlug}/dashboard`);
    }
  }, [isLoading, memberships, router]);

  return (
    <div className="min-h-screen bg-[#F6F7F4] text-[#202522] font-sans flex flex-col">
      {/* Top Bar */}
      <header className="h-16 bg-white border-b border-[#E7EAE6] px-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img
            src="/kaventra-logo.png"
            alt="KAVENTRA"
            className="h-7 w-auto object-contain"
          />
          <span className="border-l border-[#E7EAE6] pl-2.5 text-xs font-semibold text-[#59615C]">
            Client Portal
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs">
          {userEmail && <span className="text-[#59615C] hidden sm:inline">{userEmail}</span>}
          <Link
            href="/login"
            className="px-3 py-1.5 rounded-xl border border-[#D7DDD7] text-[#59615C] hover:bg-[#F1F3F0] font-semibold"
          >
            Sign Out
          </Link>
        </div>
      </header>

      {/* Main Selection Grid */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-12 space-y-8">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold text-[#202522] tracking-tight">Choose your workspace</h1>
          <p className="text-sm text-[#59615C]">Select the organization you would like to work with.</p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2].map((n) => (
              <div key={n} className="h-56 bg-white border border-[#E7EAE6] rounded-2xl p-6 animate-pulse" />
            ))}
          </div>
        ) : memberships.length === 0 ? (
          <div className="bg-white border border-[#E7EAE6] rounded-2xl p-10 text-center space-y-4">
            <h2 className="text-lg font-bold text-[#202522]">No active client workspace</h2>
            <p className="text-xs text-[#59615C] max-w-md mx-auto leading-relaxed">
              No client workspaces are associated with your account yet. If you were invited by an organization, please open your invitation link or contact your project lead.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <Link
                href="/accept-invite"
                className="px-4 py-2 rounded-xl bg-[#345CF5] text-white text-xs font-semibold"
              >
                Check Invitation
              </Link>
              <button
                onClick={() => refetch()}
                className="px-4 py-2 rounded-xl border border-[#D7DDD7] text-xs font-semibold text-[#59615C]"
              >
                Refresh Memberships
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {memberships.map((org) => (
              <Link
                key={org.organizationId}
                href={`/o/${org.organizationSlug}/dashboard`}
                className="group bg-white border border-[#E7EAE6] hover:border-[#345CF5] rounded-2xl p-6 shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between space-y-6 focus:outline-none focus:ring-2 focus:ring-[#345CF5]"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div
                      className="w-11 h-11 rounded-xl text-white font-bold text-sm flex items-center justify-center shadow-xs"
                      style={{ backgroundColor: org.branding.accentColor }}
                    >
                      {org.branding.logoInitials}
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#EEF0EC] text-[#59615C]">
                      Client Workspace
                    </span>
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-[#202522] group-hover:text-[#345CF5] transition">
                      {org.organizationName}
                    </h2>
                    <p className="text-xs text-[#59615C] mt-0.5">{org.shortDescription}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="pt-4 border-t border-[#E7EAE6] flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#202522]">
                      {org.activeProjectsCount} Active Projects
                    </span>
                    <span className="text-[#7C857E]">{org.lastUpdatedLabel}</span>
                  </div>

                  <div className="flex items-center justify-between text-xs font-bold text-[#345CF5]">
                    <span>Open Workspace</span>
                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
