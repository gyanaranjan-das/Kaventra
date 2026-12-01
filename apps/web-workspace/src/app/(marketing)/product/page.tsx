import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2, Layers, Shield, Users } from 'lucide-react';
import { ProductPreview } from '@/components/product-preview';
import { CORE_CAPABILITIES } from '@/content/site';

export const metadata: Metadata = {
  title: 'Product',
  description:
    'Explore KAVENTRA Organization Workspace, Client Portal, workflow automation, and multi-tenant governance.',
};

export default function ProductPage() {
  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6D3DF5]">
            Platform Architecture
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-[#15172A]">
            One connected platform for internal execution and client delivery.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#667085]">
            KAVENTRA separates internal operations from external client visibility while keeping
            projects, milestones, files, and permissions synchronized.
          </p>
        </div>

        <div className="mt-12">
          <ProductPreview />
        </div>

        <div id="workspace" className="mt-20 grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#E7E9F0] bg-white p-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6D3DF5]/10 text-[#6D3DF5]">
              <Layers className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-2xl font-bold text-[#15172A]">Organization Workspace</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#667085]">
              Manage projects, Kanban boards, Gantt timelines, capacity heatmaps, team chat, vault
              documents, and workspace-scoped automation rules.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-[#171A2B]">
              {['Multi-workspace organization hierarchy', 'Configurable workflow stages & project defaults', 'Time tracking & operational reporting'].map(
                (pt) => (
                  <li key={pt} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#6D3DF5]" />
                    {pt}
                  </li>
                )
              )}
            </ul>
          </div>

          <div id="client-portal" className="rounded-2xl border border-[#E7E9F0] bg-white p-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6D3DF5]/10 text-[#6D3DF5]">
              <Users className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-2xl font-bold text-[#15172A]">Client Portal</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#667085]">
              Provide external clients with a branded, invitation-only workspace for approved
              projects, upcoming milestones, and deliverable sign-off.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-[#171A2B]">
              {['Organization-branded portal experience', 'Explicit client visibility rules per deliverable', 'Isolated client-facing discussions'].map(
                (pt) => (
                  <li key={pt} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#6D3DF5]" />
                    {pt}
                  </li>
                )
              )}
            </ul>
          </div>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CORE_CAPABILITIES.map((cap) => (
            <div key={cap.id} className="rounded-2xl border border-[#E7E9F0] bg-[#F7F8FC]/60 p-6">
              <h3 className="text-base font-semibold text-[#15172A]">{cap.title}</h3>
              <p className="mt-2 text-sm text-[#667085]">{cap.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E7E9F0] bg-[#15172A] p-8 text-white">
          <div className="flex items-start gap-3">
            <Shield className="mt-0.5 h-6 w-6 text-[#A78BFA]" />
            <div>
              <h3 className="text-lg font-semibold">Ready to configure your workspace?</h3>
              <p className="mt-1 text-sm text-slate-300">
                Create an organization account or request a guided walkthrough.
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Link
              href="/signup"
              className="rounded-xl bg-[#6D3DF5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5B2EE0]"
            >
              Get Started
            </Link>
            <Link
              href="/contact"
              className="rounded-xl border border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              Request Demo
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
