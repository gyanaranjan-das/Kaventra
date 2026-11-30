'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';

interface AuthCanvasProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

/**
 * Shared distraction-free authentication shell with subtle corner editorial
 * illustrations and the unified KAVENTRA account footer.
 */
export function AuthCanvas({ title, subtitle, children }: AuthCanvasProps) {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#FCFBFA] px-4 py-10 sm:px-6">
      {/* Subtle ambient background grid & soft violet aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(112,66,245,0.07),transparent_55%)]"
      />

      {/* Bottom-left architectural workspace illustration */}
      <svg
        aria-hidden="true"
        viewBox="0 0 320 220"
        fill="none"
        className="pointer-events-none fixed bottom-0 left-0 hidden w-[260px] select-none opacity-95 lg:block xl:w-[320px]"
      >
        <path d="M0 165L125 110L235 165L110 220L0 165Z" fill="#EDE7FF" />
        <path d="M0 165L125 110V132L0 187V165Z" fill="#DDD3FF" />
        <rect x="78" y="68" width="94" height="70" rx="10" fill="#FFFFFF" stroke="#E6E8EF" strokeWidth="1.5" />
        <rect x="90" y="82" width="38" height="6" rx="3" fill="#7042F5" />
        <rect x="90" y="96" width="68" height="5" rx="2.5" fill="#E6E8EF" />
        <rect x="90" y="108" width="52" height="5" rx="2.5" fill="#E6E8EF" />
        <circle cx="152" cy="85" r="7" fill="#EDE7FF" stroke="#7042F5" strokeWidth="1.5" />
        <path d="M40 120L78 104" stroke="#7042F5" strokeWidth="2" strokeDasharray="4 4" />
        <circle cx="40" cy="120" r="6" fill="#7042F5" />
        <rect x="24" y="138" width="34" height="34" rx="8" fill="#17192B" fillOpacity="0.06" />
      </svg>

      {/* Bottom-right architectural delivery illustration */}
      <svg
        aria-hidden="true"
        viewBox="0 0 320 220"
        fill="none"
        className="pointer-events-none fixed bottom-0 right-0 hidden w-[260px] select-none opacity-95 lg:block xl:w-[320px]"
      >
        <path d="M85 165L205 108L320 165L200 220L85 165Z" fill="#EDE7FF" />
        <path d="M205 108L320 165V186L205 129V108Z" fill="#DDD3FF" />
        <rect x="148" y="58" width="96" height="82" rx="10" fill="#FFFFFF" stroke="#E6E8EF" strokeWidth="1.5" />
        <rect x="162" y="74" width="68" height="30" rx="6" fill="#F5F3FF" />
        <path d="M174 96L187 84L198 93L212 80L222 96H174Z" fill="#7042F5" fillOpacity="0.35" />
        <rect x="162" y="114" width="44" height="5" rx="2.5" fill="#17192B" fillOpacity="0.2" />
        <rect x="162" y="125" width="58" height="5" rx="2.5" fill="#E6E8EF" />
        <circle cx="256" cy="74" r="18" fill="#FFFFFF" stroke="#7042F5" strokeWidth="2.5" />
        <path d="M249 74L254 79L264 69" stroke="#16A36A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>

      {/* Centered auth card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-[400px] rounded-xl border border-[#E6E8EF] bg-white px-7 py-8 shadow-[0_12px_40px_rgba(23,25,43,0.08)] sm:px-9 sm:py-9"
      >
        <div className="flex flex-col items-center text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7042F5]"
          >
            <img src="/kaventra-icon.png" alt="KAVENTRA" className="h-8 w-8 object-contain" />
            <span className="text-lg font-extrabold tracking-[0.06em] text-[#17192B]">
              KAVENTRA
            </span>
          </Link>

          <h1 className="mt-5 text-[19px] font-bold tracking-tight text-[#17192B]">{title}</h1>
          {subtitle && (
            <p className="mt-1.5 text-xs leading-relaxed text-[#667085]">{subtitle}</p>
          )}
        </div>

        <div className="mt-6">{children}</div>

        {/* Unified account footer */}
        <div className="mt-6 border-t border-[#E6E8EF] pt-5 text-center">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.08em] text-[#667085]">
            <img src="/kaventra-icon.png" alt="" className="h-3.5 w-3.5 object-contain opacity-80" />
            <span>KAVENTRA</span>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[#667085]">
            One account for Organization Workspace, Client Portal, and more.
          </p>
          <div className="mt-2 flex items-center justify-center gap-2 text-[11px] text-[#667085]">
            <Link href="/privacy" className="hover:text-[#7042F5] hover:underline">
              Privacy Policy
            </Link>
            <span>•</span>
            <Link href="/terms" className="hover:text-[#7042F5] hover:underline">
              Terms of Service
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
