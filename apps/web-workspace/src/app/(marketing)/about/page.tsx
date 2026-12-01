import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About',
  description: 'The product philosophy and multi-tenant architecture behind KAVENTRA.',
};

export default function AboutPage() {
  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#6D3DF5]">About KAVENTRA</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-[#15172A]">
          Built around clear boundaries between internal execution and client delivery.
        </h1>
        <div className="mt-8 space-y-6 text-base leading-relaxed text-[#667085]">
          <p>
            KAVENTRA was designed to solve a structural problem in project-driven organizations:
            internal teams need deep operational control over tasks, capacity, and workflows, while
            external clients need a clean, trustworthy window into approved progress.
          </p>
          <p>
            Instead of forcing external clients into internal boards or maintaining separate tools,
            KAVENTRA unifies three purpose-built applications — the Organization Workspace, the
            Client Portal, and Platform Administration — on top of one multi-tenant architecture.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#E7E9F0] bg-white p-6">
            <h2 className="text-lg font-bold text-[#15172A]">Mission</h2>
            <p className="mt-2 text-sm text-[#667085]">
              Give organizations one structured platform to plan work, coordinate teams, and
              communicate approved deliverables clearly.
            </p>
          </div>
          <div className="rounded-2xl border border-[#E7E9F0] bg-white p-6">
            <h2 className="text-lg font-bold text-[#15172A]">Architecture Principle</h2>
            <p className="mt-2 text-sm text-[#667085]">
              Strict tenant isolation, explicit permission boundaries, and clean separation of
              organization-wide vs. workspace-level configuration.
            </p>
          </div>
        </div>

        <div className="mt-12">
          <Link
            href="/signup"
            className="inline-flex rounded-xl bg-[#6D3DF5] px-6 py-3 text-sm font-semibold text-white hover:bg-[#5B2EE0]"
          >
            Get Started with KAVENTRA
          </Link>
        </div>
      </div>
    </div>
  );
}
