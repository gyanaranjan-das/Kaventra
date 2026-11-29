'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, Menu, X } from 'lucide-react';
import { HEADER_NAV } from '@/content/site';

export function MarketingHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<'product' | 'resources' | null>(null);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E7E9F0] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6D3DF5] text-sm font-bold text-white">
              K
            </span>
            <span className="text-base font-bold tracking-tight text-[#15172A]">KAVENTRA</span>
          </Link>

          <nav aria-label="Primary marketing navigation" className="hidden items-center gap-1 md:flex">
            <div
              className="relative"
              onMouseEnter={() => setOpenMenu('product')}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <Link
                href="/product"
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  pathname === '/product'
                    ? 'text-[#6D3DF5]'
                    : 'text-[#171A2B] hover:bg-[#F7F8FC]'
                }`}
              >
                Product
                <ChevronDown className="h-3.5 w-3.5 text-[#667085]" />
              </Link>
              {openMenu === 'product' && (
                <div className="absolute left-0 top-full w-72 rounded-xl border border-[#E7E9F0] bg-white p-2 shadow-lg">
                  {HEADER_NAV.product.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpenMenu(null)}
                      className="block rounded-lg p-2.5 hover:bg-[#F7F8FC]"
                    >
                      <div className="text-sm font-semibold text-[#171A2B]">{item.label}</div>
                      <div className="text-xs text-[#667085]">{item.description}</div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/solutions"
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                pathname === '/solutions' ? 'text-[#6D3DF5]' : 'text-[#171A2B] hover:bg-[#F7F8FC]'
              }`}
            >
              Solutions
            </Link>

            <Link
              href="/pricing"
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                pathname === '/pricing' ? 'text-[#6D3DF5]' : 'text-[#171A2B] hover:bg-[#F7F8FC]'
              }`}
            >
              Pricing
            </Link>

            <div
              className="relative"
              onMouseEnter={() => setOpenMenu('resources')}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <Link
                href="/resources"
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  pathname === '/resources'
                    ? 'text-[#6D3DF5]'
                    : 'text-[#171A2B] hover:bg-[#F7F8FC]'
                }`}
              >
                Resources
                <ChevronDown className="h-3.5 w-3.5 text-[#667085]" />
              </Link>
              {openMenu === 'resources' && (
                <div className="absolute left-0 top-full w-72 rounded-xl border border-[#E7E9F0] bg-white p-2 shadow-lg">
                  {HEADER_NAV.resources.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpenMenu(null)}
                      className="block rounded-lg p-2.5 hover:bg-[#F7F8FC]"
                    >
                      <div className="text-sm font-semibold text-[#171A2B]">{item.label}</div>
                      <div className="text-xs text-[#667085]">{item.description}</div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/about"
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                pathname === '/about' ? 'text-[#6D3DF5]' : 'text-[#171A2B] hover:bg-[#F7F8FC]'
              }`}
            >
              About
            </Link>
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/login"
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-[#171A2B] hover:bg-[#F7F8FC]"
          >
            Log In
          </Link>
          <Link
            href="/signup"
            className="rounded-lg bg-[#6D3DF5] px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#5B2EE0]"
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
              { label: 'Product', href: '/product' },
              { label: 'Solutions', href: '/solutions' },
              { label: 'Pricing', href: '/pricing' },
              { label: 'Resources', href: '/resources' },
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
  return (
    <footer className="border-t border-[#E7E9F0] bg-[#F7F8FC]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-6">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6D3DF5] text-sm font-bold text-white">
                K
              </span>
              <span className="text-base font-bold tracking-tight text-[#15172A]">KAVENTRA</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm text-[#667085]">
              Every project. Every team. One connected workspace for internal execution and
              client delivery.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#15172A]">
              Product
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#667085]">
              <li><Link href="/product#workspace" className="hover:text-[#171A2B]">Organization Workspace</Link></li>
              <li><Link href="/product#client-portal" className="hover:text-[#171A2B]">Client Portal</Link></li>
              <li><Link href="/product" className="hover:text-[#171A2B]">Features</Link></li>
              <li><Link href="/pricing" className="hover:text-[#171A2B]">Pricing</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#15172A]">
              Solutions
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#667085]">
              <li><Link href="/solutions#agencies" className="hover:text-[#171A2B]">Agencies</Link></li>
              <li><Link href="/solutions#software" className="hover:text-[#171A2B]">Software Teams</Link></li>
              <li><Link href="/solutions#studios" className="hover:text-[#171A2B]">Creative Studios</Link></li>
              <li><Link href="/solutions#business" className="hover:text-[#171A2B]">Business Teams</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#15172A]">
              Resources
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#667085]">
              <li><Link href="/resources#docs" className="hover:text-[#171A2B]">Documentation</Link></li>
              <li><Link href="/resources" className="hover:text-[#171A2B]">Guides</Link></li>
              <li><Link href="/resources#updates" className="hover:text-[#171A2B]">Product Updates</Link></li>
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
