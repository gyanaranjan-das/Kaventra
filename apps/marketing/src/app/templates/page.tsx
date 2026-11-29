import type { Metadata } from 'next';
import { TemplatesBrowser } from '@/components/templates-browser';

export const metadata: Metadata = {
  title: 'Templates',
  description:
    'Explore reusable KAVENTRA project templates for sprints, website launches, and client onboarding.',
};

export default function TemplatesPage() {
  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6D3DF5]">Templates</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-[#15172A]">
            Reusable project &amp; workflow templates.
          </h1>
          <p className="mt-3 text-base text-[#667085]">
            Preview ready-to-use project stages, milestones, and starter tasks, then apply them
            to an authorized KAVENTRA workspace.
          </p>
        </div>

        <TemplatesBrowser />
      </div>
    </div>
  );
}
