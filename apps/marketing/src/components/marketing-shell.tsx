'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { HEADER_NAV, SITE_CONFIG } from '@/content/site';

export function MarketingHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname === '/login' || pathname === '/signup') {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#E9EAF0] bg-white">
      <div className="mx-auto flex h-[68px] w-full max-w-[1640px] items-center justify-between px-4 sm:px-8 lg:px-[4.2vw]">
        <Link href="/" className="flex items-center gap-2.5">
          <img
            src="/kaventra-icon.png"
            alt="KAVENTRA"
            className="h-9 w-9 object-contain"
          />
          <span className="text-base font-bold tracking-tight text-[#17192B]">
            KAVENTRA
          </span>
        </Link>

        <nav aria-label="Primary marketing navigation" className="hidden items-center gap-7 md:flex">
          {HEADER_NAV.primary.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition-colors duration-150 ${
                  active
                    ? 'text-[#7042F5]'
                    : 'text-[#17192B] hover:text-[#7042F5]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          <Link
            href="/about"
            className={`text-sm font-medium transition-colors duration-150 ${
              pathname === '/about' ? 'text-[#7042F5]' : 'text-[#667085] hover:text-[#7042F5]'
            }`}
          >
            About
          </Link>
          <Link
            href="/login"
            className="text-sm font-medium text-[#17192B] transition-colors duration-150 hover:text-[#7042F5]"
          >
            Log In
          </Link>
          <Link
            href="/signup"
            className="rounded-[10px] bg-[#7042F5] px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#5425DC]"
          >
            Get Started
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu"
          className="inline-flex items-center justify-center rounded-lg border border-[#E7E9F0] p-2 text-[#171A2B] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E7E9F0] bg-white px-4 py-4 md:hidden">
          <div className="space-y-1">
            {[
              ...HEADER_NAV.primary,
              { label: 'About', href: '/about' },
              { label: 'Contact', href: '/contact' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-[#171A2B] hover:bg-[#F7F8FC]"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-2 border-t border-[#E7E9F0] pt-4">
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg border border-[#E7E9F0] px-4 py-2 text-center text-sm font-medium text-[#171A2B]"
            >
              Log In
            </Link>
            <Link
              href="/signup"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg bg-[#6D3DF5] px-4 py-2 text-center text-sm font-semibold text-white"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export function MarketingFooter() {
  const pathname = usePathname();
  const [nlEmail, setNlEmail] = useState('');
  const [nlConsent, setNlConsent] = useState(false);
  const [nlMessage, setNlMessage] = useState<string | null>(null);
  const [nlBusy, setNlBusy] = useState(false);

  if (pathname === '/login' || pathname === '/signup') {
    return null;
  }
  const [nlConsent, setNlConsent] = useState(false);
  const [nlMessage, setNlMessage] = useState<string | null>(null);
  const [nlBusy, setNlBusy] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nlConsent) {
      setNlMessage('Please check the consent box first.');
      return;
    }
    setNlBusy(true);
    setNlMessage(null);
    try {
      const res = await fetch(`${SITE_CONFIG.apiBaseUrl}/api/public/newsletter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: nlEmail, consent: nlConsent }),
      });
      if (res.ok) {
        setNlMessage('Subscribed to KAVENTRA product updates.');
        setNlEmail('');
        setNlConsent(false);
      } else {
        setNlMessage('Unable to subscribe right now.');
      }
    } catch {
      setNlMessage('Network error. Please try again.');
    } finally {
      setNlBusy(false);
    }
  };

  return (
    <footer className="border-t border-[#E7E9F0] bg-[#F7F8FC]">
      <div className="mx-auto w-full max-w-[1680px] px-4 py-14 sm:px-8 lg:px-12 xl:px-16">
        <div className="grid gap-10 md:grid-cols-6">
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex flex-col items-center text-center">
              <img
                src="/kaventra-icon.png"
                alt="KAVENTRA"
                className="h-10 w-10 object-contain"
              />
              <span className="mt-1 text-sm font-bold leading-none tracking-[0.16em] text-[#15172A]">
                KAVENTRA
              </span>
              <span className="mt-1 block text-[8px] font-semibold uppercase leading-none tracking-[0.18em] text-[#667085]">
                CONNECTED WORKSPACES. CLEAR DELIVERY.
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm text-[#667085]">
              Every project. Every team. One connected workspace for internal execution and
              client delivery.
            </p>
            <form onSubmit={handleSubscribe} className="mt-5 max-w-xs space-y-2">
              <div className="flex gap-2">
                <input
                  required
                  type="email"
                  value={nlEmail}
                  onChange={(e) => setNlEmail(e.target.value)}
                  placeholder="Product updates email..."
                  className="min-w-0 flex-1 rounded-lg border border-[#E7E9F0] bg-white px-3 py-1.5 text-xs outline-none focus:border-[#6D3DF5]"
                />
                <button
                  type="submit"
                  disabled={nlBusy}
                  className="rounded-lg bg-[#15172A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#6D3DF5] disabled:opacity-50"
                >
                  Subscribe
                </button>
              </div>
              <label className="flex items-center gap-2 text-[11px] text-[#667085]">
                <input
                  type="checkbox"
                  checked={nlConsent}
                  onChange={(e) => setNlConsent(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-[#E7E9F0] text-[#6D3DF5]"
                />
                <span>Send me occasional KAVENTRA product updates</span>
              </label>
              {nlMessage && <p className="text-[11px] font-medium text-[#6D3DF5]">{nlMessage}</p>}
            </form>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#15172A]">
              Product
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#667085]">
              <li><Link href="/features" className="hover:text-[#171A2B]">Features</Link></li>
              <li><Link href="/solutions" className="hover:text-[#171A2B]">Solutions</Link></li>
              <li><Link href="/templates" className="hover:text-[#171A2B]">Templates</Link></li>
              <li><Link href="/pricing" className="hover:text-[#171A2B]">Pricing</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#15172A]">
              Resources
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#667085]">
              <li><Link href="/guides" className="hover:text-[#171A2B]">Guides</Link></li>
              <li><Link href="/resources" className="hover:text-[#171A2B]">Documentation</Link></li>
              <li><Link href="/resources#updates" className="hover:text-[#171A2B]">Product Updates</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#15172A]">
              Company
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#667085]">
              <li><Link href="/about" className="hover:text-[#171A2B]">About</Link></li>
              <li><Link href="/contact" className="hover:text-[#171A2B]">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#15172A]">
              Legal
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#667085]">
              <li><Link href="/privacy" className="hover:text-[#171A2B]">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-[#171A2B]">Terms of Service</Link></li>
              <li><Link href="/cookies" className="hover:text-[#171A2B]">Cookie Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#E7E9F0] pt-8 text-xs text-[#667085] sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} KAVENTRA. All rights reserved.</p>
          <p>Organization Workspace &middot; Client Portal &middot; Platform Administration</p>
        </div>
      </div>
    </footer>
  );
}
