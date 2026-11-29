import type { Metadata } from 'next';
import { GuidesBrowser } from '@/components/guides-browser';

export const metadata: Metadata = {
  title: 'Guides',
  description:
    'Playbooks and tutorials for configuring KAVENTRA workspaces, workflows, and client approvals.',
};

export default function GuidesPage() {
  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6D3DF5]">Guides</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-[#15172A]">
            Playbooks for structured project &amp; client delivery.
          </h1>
          <p className="mt-3 text-base text-[#667085]">
            Learn how to configure workspaces, automate workflows, and collaborate with external
            clients.
          </p>
        </div>

        <GuidesBrowser />
      </div>
    </div>
  );
}
