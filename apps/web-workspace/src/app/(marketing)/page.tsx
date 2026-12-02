import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { DeliveryThreadHero } from '@/components/delivery-thread-hero';
import { EditorialMotionSections } from '@/components/editorial-motion-sections';
import {
  ScrollytellingLifecycleSection,
  TelemetryNumberBand,
} from '@/components/scrollytelling-lifecycle';
import {
  CompetitiveComparisonSection,
  HomepagePricingSection,
  MidPageConversionHook,
  ObsidianEngineeringBand,
  RoiCalculatorSection,
  TemplatesShowcaseSection,
} from '@/components/homepage-conversion-sections';
import { FaqAccordion } from '@/components/faq-accordion';

export default function HomePage() {
  return (
    <div className="bg-white">
      <DeliveryThreadHero />
      <EditorialMotionSections />
      <TelemetryNumberBand />
      <ScrollytellingLifecycleSection />
      <ObsidianEngineeringBand />
      <CompetitiveComparisonSection />
      <TemplatesShowcaseSection />
      <RoiCalculatorSection />
      <MidPageConversionHook />
      <HomepagePricingSection />

      {/* FAQ */}
      <section className="border-b border-[#E6E8EF] bg-white py-20">
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
              FAQ
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-[#17192B]">
              Operational & architecture questions
            </h2>
          </div>
          <FaqAccordion />
        </div>
      </section>

      {/* High-Contrast Dark Editorial Finale */}
      <section className="relative overflow-hidden bg-[#0B0D17] py-20 text-white">
        <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
                Deploy KAVENTRA
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
                One workspace for execution. One portal for client sign-off.
              </h2>
              <p className="mt-3 font-mono text-xs text-slate-400">
                Free workspace setup · Unlimited client reviewers · PostgreSQL RLS isolation
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/signup"
                className="group inline-flex h-11 items-center gap-2 bg-[#7042F5] px-6 text-sm font-semibold text-white transition hover:bg-[#5425DC]"
              >
                <span>Start Free Workspace</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-11 items-center border border-white/15 bg-white/5 px-6 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Request a Demo
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
