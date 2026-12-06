'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  API_BASE_URL,
  UnauthorizedPortalError,
  resolvePortalOrg,
  usePortalBootstrap,
} from '../lib/portal-data';

interface PortalShellProps {
  organizationSlug: string;
  children: React.ReactNode;
}

export function PortalShell({ organizationSlug, children }: PortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { data, isLoading, error } = usePortalBootstrap();

  useEffect(() => {
    if (error instanceof UnauthorizedPortalError) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname || '/select-organization')}`);
    }
  }, [error, pathname, router]);

  const organizations = data?.organizations || [];
  const hasMatchedOrg = organizations.some((o) => o.organizationSlug === organizationSlug);

  useEffect(() => {
    if (!isLoading && data && organizations.length > 0 && !hasMatchedOrg) {
      router.replace(`/o/${organizations[0].organizationSlug}/dashboard`);
    }
  }, [isLoading, data, organizations, hasMatchedOrg, router]);

  const org = resolvePortalOrg(organizations, organizationSlug);
  const currentUser = data?.user || {
    id: '',
    fullName: 'Client Reviewer',
    email: '',
    role: 'REVIEWER',
    clientAccount: org.clientAccountName,
  };
  const userInitials =
    currentUser.fullName
      .split(/\s+/)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'CR';
  const accent = org.branding.accentColor || '#7042F5';

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showOrgSwitcher, setShowOrgSwitcher] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const unreadNotifications = (data?.notifications || []).filter(
    (n) => n.organizationSlug === org.organizationSlug && !n.read,
  ).length;

  const handleSignOut = async () => {
    setShowProfileMenu(false);
    await fetch(`${API_BASE_URL}/api/v1/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    }).catch(() => {});
    router.replace('/login');
  };

  if (!isLoading && data && organizations.length === 0) {
    return (
      <div className="min-h-screen bg-[#F6F7F4] flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-white border border-[#E7EAE6] rounded-2xl p-8 text-center space-y-4 shadow-sm">
          <div className="w-11 h-11 rounded-2xl bg-[#EEF0EC] text-[#202522] font-bold text-sm flex items-center justify-center mx-auto">
            {userInitials}
          </div>
          <h1 className="text-lg font-bold text-[#202522]">No Client Portal Access</h1>
          <p className="text-xs text-[#59615C] leading-relaxed">
            Signed in as <span className="font-semibold text-[#202522]">{currentUser.email || currentUser.fullName}</span>, which has no active client project invitations yet.
          </p>
          <button
            onClick={handleSignOut}
            className="w-full py-2.5 rounded-xl bg-[#7042F5] hover:bg-[#5425DC] text-white text-xs font-semibold transition"
          >
            Sign in with a Client Account
          </button>
        </div>
      </div>
    );
  }

  const base = `/o/${org.organizationSlug}`;
  const navGroups: Array<{
    label: string;
    items: Array<{ label: string; href: string; icon: string; badge?: number }>;
  }> = [
    {
      label: 'WORKSPACE',
      items: [
        { label: 'Overview', href: `${base}/dashboard`, icon: 'home' },
        { label: 'Projects', href: `${base}/projects`, icon: 'folder' },
        { label: 'Milestones', href: `${base}/milestones`, icon: 'flag' },
      ],
    },
    {
      label: 'COLLABORATION',
      items: [
        { label: 'Discussions', href: `${base}/discussions`, icon: 'chat' },
        { label: 'Activity', href: `${base}/activity`, icon: 'activity' },
      ],
    },
    {
      label: 'RESOURCES',
      items: [{ label: 'Deliverables', href: `${base}/deliverables`, icon: 'file' }],
    },
    {
      label: 'ACCOUNT',
      items: [
        {
          label: 'Notifications',
          href: `${base}/notifications`,
          icon: 'bell',
          badge: unreadNotifications > 0 ? unreadNotifications : undefined,
        },
      ],
    },
  ];

  const renderIcon = (icon: string) => {
    switch (icon) {
      case 'home':
        return (
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        );
      case 'folder':
        return (
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
        );
      case 'flag':
        return (
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        );
      case 'chat':
        return (
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        );
      case 'file':
        return (
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        );
      case 'activity':
        return (
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      default:
        return (
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
        );
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`${base}/projects?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen flex bg-[#F6F7F4] text-[#202522] font-sans">
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-slate-900/30 z-30 md:hidden"
        />
      )}

      {/* Client Portal Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 md:sticky md:top-0 md:h-screen bg-white border-r border-[#E7EAE6] flex flex-col justify-between transition-all duration-200 shrink-0 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        } ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      >
        <div className="p-4 space-y-5 flex-1 overflow-y-auto min-h-0">
          {/* Organization Brand Header */}
          <div className={`flex items-center ${sidebarCollapsed ? 'flex-col gap-2' : 'justify-between'}`}>
            <Link href={`${base}/dashboard`} className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white text-xs shadow-sm shrink-0"
                style={{ backgroundColor: accent }}
              >
                {org.branding.logoInitials}
              </div>
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <div className="font-bold text-sm text-[#202522] truncate">{org.organizationName}</div>
                  <div className="text-[10px] text-[#7C857E] truncate">Client Portal</div>
                </div>
              )}
            </Link>
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="hidden md:inline-flex p-1.5 rounded-lg text-[#7C857E] hover:bg-[#F1F3F0] shrink-0"
              aria-label="Toggle sidebar"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
              </svg>
            </button>
          </div>

          {/* Client Navigation Groups */}
          <nav className="space-y-5 text-xs">
            {navGroups.map((group) => (
              <div key={group.label}>
                {!sidebarCollapsed && (
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#7C857E] px-3 mb-1.5">
                    {group.label}
                  </div>
                )}
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const isActive =
                      pathname === item.href ||
                      (item.href.endsWith('/projects') && pathname.startsWith(`${base}/projects/`));
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center justify-between px-3 py-2 rounded-xl transition ${
                          isActive
                            ? 'bg-[#202522] text-white font-semibold shadow-sm'
                            : 'text-[#59615C] hover:bg-[#F1F3F0] hover:text-[#202522] font-medium'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          {renderIcon(item.icon)}
                          {!sidebarCollapsed && <span>{item.label}</span>}
                        </span>
                        {!sidebarCollapsed && item.badge && (
                          <span
                            className="px-1.5 py-0.5 rounded-full text-[10px] font-bold text-white"
                            style={{ backgroundColor: accent }}
                          >
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* Sidebar Footer: Profile & Account */}
        <div className="p-4 border-t border-[#E7EAE6]">
          <Link
            href={`${base}/profile`}
            onClick={() => setMobileMenuOpen(false)}
            className={`flex items-center gap-2.5 p-2 rounded-xl transition ${
              pathname === `${base}/profile` ? 'bg-[#EEF0EC]' : 'hover:bg-[#F1F3F0]'
            }`}
          >
            <div className="w-8 h-8 rounded-full bg-[#EEF0EC] text-[#202522] font-bold text-xs flex items-center justify-center shrink-0">
              {userInitials}
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#202522] truncate">{currentUser.fullName}</div>
                <div className="text-[10px] text-[#7C857E] truncate">{org.clientAccountName}</div>
              </div>
            )}
          </Link>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Global Client Portal Header */}
        <header className="h-16 bg-white border-b border-[#E7EAE6] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-lg border border-[#D7DDD7] text-[#59615C]"
              aria-label="Open menu"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <span className="text-xs font-bold tracking-tight text-[#7C857E] hidden sm:inline">
              KAVENTRA CLIENT PORTAL
            </span>
            <span className="text-[#D7DDD7] hidden sm:inline">/</span>

            {/* Organization Switcher (shown when user has >1 membership) */}
            <div className="relative">
              {organizations.length > 1 ? (
                <button
                  onClick={() => setShowOrgSwitcher(!showOrgSwitcher)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#D7DDD7] bg-white hover:bg-[#F1F3F0] text-xs font-bold text-[#202522] transition"
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                  <span>{org.organizationName}</span>
                  <span className="text-[#7C857E]">⌄</span>
                </button>
              ) : (
                <div className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-[#202522]">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accent }} />
                  <span>{org.organizationName}</span>
                </div>
              )}

              {showOrgSwitcher && (
                <div className="absolute left-0 mt-1.5 w-64 bg-white border border-[#E7EAE6] rounded-2xl shadow-lg p-1.5 z-30 text-xs">
                  <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#7C857E]">
                    Authorized Organizations
                  </div>
                  {organizations.map((item) => (
                    <button
                      key={item.organizationSlug}
                      onClick={() => {
                        setShowOrgSwitcher(false);
                        router.push(`/o/${item.organizationSlug}/dashboard`);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between transition ${
                        item.organizationSlug === org.organizationSlug
                          ? 'bg-[#EEF0EC] font-bold text-[#202522]'
                          : 'text-[#59615C] hover:bg-[#F1F3F0]'
                      }`}
                    >
                      <div>
                        <div>{item.organizationName}</div>
                        <div className="text-[10px] text-[#7C857E]">{item.activeProjectsCount} Active Projects</div>
                      </div>
                      {item.organizationSlug === org.organizationSlug && <span>✓</span>}
                    </button>
                  ))}
                  <div className="border-t border-[#E7EAE6] mt-1 pt-1">
                    <Link
                      href="/select-organization"
                      onClick={() => setShowOrgSwitcher(false)}
                      className="block px-3 py-2 rounded-xl text-[#345CF5] font-semibold hover:bg-[#F1F3F0]"
                    >
                      All Workspaces →
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Search */}
            <form onSubmit={handleSearchSubmit} className="hidden md:block relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects..."
                className="pl-3 pr-3 py-1.5 rounded-xl border border-[#D7DDD7] bg-[#F6F7F4] text-xs text-[#202522] placeholder:text-[#7C857E] focus:outline-none focus:bg-white w-48"
              />
            </form>

            {/* Notifications Link */}
            <Link
              href={`${base}/notifications`}
              className="relative p-2 rounded-xl border border-[#E7EAE6] hover:bg-[#F1F3F0] text-[#59615C]"
              aria-label="Notifications"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {unreadNotifications > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#C43D42]" />
              )}
            </Link>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-[#E7EAE6] hover:bg-[#F1F3F0] text-xs font-semibold"
              >
                <span className="w-6 h-6 rounded-full bg-[#202522] text-white text-[10px] font-bold flex items-center justify-center">
                  {userInitials}
                </span>
                <span className="hidden sm:inline">{currentUser.fullName}</span>
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-1.5 w-52 bg-white border border-[#E7EAE6] rounded-2xl shadow-lg p-1.5 z-30 text-xs space-y-0.5">
                  <Link
                    href={`${base}/profile`}
                    onClick={() => setShowProfileMenu(false)}
                    className="block px-3 py-2 rounded-xl font-semibold text-[#202522] hover:bg-[#F1F3F0]"
                  >
                    Profile & Preferences
                  </Link>
                  <Link
                    href="/select-organization"
                    onClick={() => setShowProfileMenu(false)}
                    className="block px-3 py-2 rounded-xl font-medium text-[#59615C] hover:bg-[#F1F3F0]"
                  >
                    Switch Organization
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full text-left block px-3 py-2 rounded-xl font-medium text-[#C43D42] hover:bg-[#FFEBEE]"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main id="main-content" className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">
          {isLoading ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-24 rounded-2xl bg-white border border-[#E7EAE6]" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="h-32 rounded-2xl bg-white border border-[#E7EAE6]" />
                <div className="h-32 rounded-2xl bg-white border border-[#E7EAE6]" />
                <div className="h-32 rounded-2xl bg-white border border-[#E7EAE6]" />
              </div>
            </div>
          ) : error instanceof UnauthorizedPortalError ? (
            <div className="rounded-2xl bg-white border border-[#E7EAE6] p-8 text-center text-xs text-[#59615C]">
              Redirecting to sign in...
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
