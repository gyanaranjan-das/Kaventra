'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ExternalLink, KeyRound } from 'lucide-react';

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
        className="relative z-10 w-full max-w-[400px] rounded-[6px] border border-[#E6E8EF]/80 bg-white px-8 py-8 shadow-[0_0_24px_rgba(23,25,43,0.08)] sm:px-10 sm:py-8"
      >
        <div className="flex flex-col items-center text-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7042F5]"
          >
            <img src="/kaventra-logo.png" alt="KAVENTRA" className="h-8 w-auto object-contain" />
          </Link>

          <h1 className="mt-5 text-[16px] font-semibold tracking-tight text-[#17192B]">{title}</h1>
          {subtitle && (
            <p className="mt-2 text-[12px] leading-[1.45] text-[#667085]">{subtitle}</p>
          )}
        </div>

        <div className="mt-5">{children}</div>

        {/* Unified account footer */}
        <div className="mt-6 border-t border-[#E6E8EF] pt-5 text-center">
          <div className="flex justify-center">
            <img src="/kaventra-logo.png" alt="KAVENTRA" className="h-[20px] w-auto object-contain opacity-90" />
          </div>
          <div className="mt-3 flex items-center justify-center gap-2 text-[11px] text-[#667085]">
            <Link href="/privacy" className="inline-flex items-center gap-1 underline underline-offset-2 hover:text-[#7042F5]">
              <span>Privacy Policy</span>
              <ExternalLink className="h-2.5 w-2.5" />
            </Link>
            <span>•</span>
            <Link href="/terms" className="inline-flex items-center gap-1 underline underline-offset-2 hover:text-[#7042F5]">
              <span>User Notice</span>
              <ExternalLink className="h-2.5 w-2.5" />
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

interface SocialAuthOptionsProps {
  showPasskey?: boolean;
}

export function SocialAuthOptions({ showPasskey = false }: SocialAuthOptionsProps) {
  const [notice, setNotice] = useState<string | null>(null);

  const handleProviderClick = (provider: string) => {
    setNotice(`${provider} sign-in is not configured in this local environment yet. Please continue with your email and password.`);
  };

  return (
    <div className="mt-4 space-y-4">
      {showPasskey && (
        <div className="space-y-2.5">
          <p className="text-center text-[12px] font-semibold text-[#667085]">Or log in with:</p>
          <button
            type="button"
            onClick={() => handleProviderClick('Passkey')}
            className="flex h-10 w-full items-center justify-center gap-2.5 rounded-[4px] border border-[#D4D8E3] bg-white px-4 text-[14px] font-semibold text-[#17192B] transition-colors hover:bg-[#F9FAFB]"
          >
            <KeyRound className="h-4 w-4 text-[#17192B]" />
            <span>Passkey</span>
          </button>
        </div>
      )}

      <div className="space-y-2.5">
        <p className="text-center text-[12px] font-semibold text-[#667085]">Or continue with:</p>
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => handleProviderClick('Google')}
            className="flex h-10 w-full items-center justify-center gap-2.5 rounded-[4px] border border-[#D4D8E3] bg-white px-4 text-[14px] font-semibold text-[#17192B] transition-colors hover:bg-[#F9FAFB]"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
              <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
            </svg>
            <span>Google</span>
          </button>

          <button
            type="button"
            onClick={() => handleProviderClick('Microsoft')}
            className="flex h-10 w-full items-center justify-center gap-2.5 rounded-[4px] border border-[#D4D8E3] bg-white px-4 text-[14px] font-semibold text-[#17192B] transition-colors hover:bg-[#F9FAFB]"
          >
            <svg viewBox="0 0 21 21" className="h-4 w-4" aria-hidden="true">
              <rect x="1" y="1" width="9" height="9" fill="#F25022" />
              <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
              <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
              <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
            </svg>
            <span>Microsoft</span>
          </button>

          <button
            type="button"
            onClick={() => handleProviderClick('Apple')}
            className="flex h-10 w-full items-center justify-center gap-2.5 rounded-[4px] border border-[#D4D8E3] bg-white px-4 text-[14px] font-semibold text-[#17192B] transition-colors hover:bg-[#F9FAFB]"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-[#17192B]" aria-hidden="true">
              <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43Zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45Z" />
            </svg>
            <span>Apple</span>
          </button>

          <button
            type="button"
            onClick={() => handleProviderClick('Slack')}
            className="flex h-10 w-full items-center justify-center gap-2.5 rounded-[4px] border border-[#D4D8E3] bg-white px-4 text-[14px] font-semibold text-[#17192B] transition-colors hover:bg-[#F9FAFB]"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
              <path fill="#E01E5A" d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52Zm1.271 0a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313Z" />
              <path fill="#36C5F0" d="M8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834Zm0 1.271a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312Z" />
              <path fill="#2EB67D" d="M18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834Zm-1.268 0a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.312Z" />
              <path fill="#ECB22E" d="M15.165 18.956a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52Zm0-1.268a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523h-6.313Z" />
            </svg>
            <span>Slack</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="rounded-lg border border-[#EDE7FF] bg-[#F5F3FF] px-3 py-2 text-center text-[11px] leading-relaxed text-[#5425DC]">
          {notice}
        </div>
      )}
    </div>
  );
}
