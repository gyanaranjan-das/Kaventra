import React from 'react';
import { MarketingFooter, MarketingHeader } from '@/components/marketing-shell';
import { PageTransitionShell, ScrollProgressBar } from '@/components/motion-primitives';

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#171A2B]">
      <ScrollProgressBar />
      <MarketingHeader />
      <main id="main-content" className="flex-1">
        <PageTransitionShell>{children}</PageTransitionShell>
      </main>
      <MarketingFooter />
    </div>
  );
}
