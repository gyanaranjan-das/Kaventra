import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { FeaturesInteractiveShowcase } from '@/components/features-interactive-showcase';
import { MaskedTextReveal } from '@/components/motion-primitives';

export const metadata: Metadata = {
  title: 'Features',
  description:
    'Explore KAVENTRA Project Management, Kanban, Gantt, Capacity, Files Vault, Client Portal, and Automation.',
};

export default function FeaturesPage() {
  return (
    <div className="bg-white">
      <section className="py-16 sm:py-20">
        <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-8 lg:px-[4.2vw]">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#7042F5]">
              Platform Capabilities
            </p>
            <h1 className="mt-2 text-4xl font-bold tracking-[-0.03em] text-[#17192B] sm:text-5xl">
              <MaskedTextReveal
                text="Every capability needed to plan, execute, and deliver client work."
                highlightWords={['execute,', 'deliver']}
              />
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#667085]">
              Explore how KAVENTRA connects internal Organization Workspaces with a branded Client
              Portal on one unified data model.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 bg-[#7042F5] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5425DC]"
              >
                Start Free Workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/templates"
                className="inline-flex items-center border border-[#E6E8EF] bg-[#FCFBFA] px-5 py-2.5 text-sm font-semibold text-[#17192B] transition hover:border-[#7042F5]/40"
              >
                Browse Templates
              </Link>
            </div>
          </div>
        </div>
      </section>

      <FeaturesInteractiveShowcase />
    </div>
  );
}
