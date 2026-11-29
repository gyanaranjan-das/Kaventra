import type { Metadata } from 'next';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { ProductPreview } from '@/components/product-preview';

export const metadata: Metadata = {
  title: 'Features',
  description:
    'Explore KAVENTRA Project Management, Kanban, Gantt, Capacity, Team Collaboration, Client Portal, and Automation.',
};

const FEATURE_SECTIONS = [
  {
    code: '01',
    title: 'Project & Task Management',
    problem: 'Replaces scattered spreadsheets and unclear ownership across initiatives.',
    description:
      'Organize multi-phase projects with structured sections, priorities, due dates, dependencies, and clear assignee accountability.',
    bullets: ['Multi-workspace project directory', 'Structured task priorities and subtasks', 'Project defaults and reusable templates'],
  },
  {
    code: '02',
    title: 'Kanban, Gantt & Capacity Views',
    problem: 'Connects daily board execution with long-horizon timeline planning.',
    description:
      'Switch between Kanban boards, Gantt timelines, and Capacity Heatmaps on the same live project data.',
    bullets: ['Drag-and-drop workflow columns', 'Milestone and schedule timelines', 'Team workload and capacity balancing'],
  },
  {
    code: '03',
    title: 'Team Collaboration & Files Vault',
    problem: 'Eliminates context switching between chat tools, file drives, and task trackers.',
    description:
      'Keep project discussions, task comments, and deliverable files in one permission-scoped workspace.',
    bullets: ['Workspace chat channels', 'Centralized Files & Vault storage', 'Versioned deliverable attachments'],
  },
  {
    code: '04',
    title: 'Client Portal & Deliverable Approvals',
    problem: 'Keeps external clients informed without exposing internal team drafts.',
    description:
      'Share approved milestones, deliverables, and discussions through an organization-branded portal.',
    bullets: ['Explicit client visibility rules', 'Structured review and approval cycles', 'Invitation-only client memberships'],
  },
  {
    code: '05',
    title: 'Automation Rules & Analytics',
    problem: 'Reduces manual status follow-ups and gives leadership live delivery metrics.',
    description:
      'Automate recurring workflow transitions and track completion velocity, milestones, and workspace KPIs.',
    bullets: ['Event-driven automation rules', 'Completion & review stage policies', 'Real-time workspace analytics'],
  },
  {
    code: '06',
    title: 'Security, Permissions & Integrations',
    problem: 'Protects multi-tenant data boundaries across workspaces and external tools.',
    description:
      'Enforce role-based permissions, passkey authentication, and scoped organization or workspace integrations.',
    bullets: ['Tenant-isolated workspaces', 'Role-based access control', 'Amazon S3, Slack, GitHub & Webhooks'],
  },
];

export default function FeaturesPage() {
  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6D3DF5]">Features</p>
          <h1 className="mt-2 text-4xl font-bold tracking-[-0.02em] text-[#15172A]">
            Every capability needed to plan, execute, and deliver client work.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#667085]">
            Explore how KAVENTRA connects internal project operations with controlled external
            client collaboration.
          </p>
        </div>

        <div className="mt-12">
          <ProductPreview />
        </div>

        <div className="mt-16 grid border-l border-t border-[#E7E9F0] md:grid-cols-2">
          {FEATURE_SECTIONS.map((sec) => (
            <section
              key={sec.title}
              className="border-b border-r border-[#E7E9F0] bg-white p-8"
            >
              <div className="font-mono text-xs font-semibold text-[#6D3DF5]">{sec.code}</div>
              <h2 className="mt-2 text-xl font-bold text-[#15172A]">{sec.title}</h2>
              <p className="mt-1 text-xs font-medium text-[#667085]">{sec.problem}</p>
              <p className="mt-3 text-sm leading-relaxed text-[#667085]">{sec.description}</p>
              <ul className="mt-5 space-y-2">
                {sec.bullets.map((b) => (
                  <li key={b} className="flex items-center gap-2 text-sm text-[#171A2B]">
                    <Check className="h-3.5 w-3.5 shrink-0 text-[#6D3DF5]" />
                    {b}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t-2 border-[#15172A] pt-8">
          <div>
            <h2 className="text-2xl font-bold text-[#15172A]">
              Bring your workflows into one connected workspace.
            </h2>
            <p className="mt-1 text-sm text-[#667085]">
              Start your organization workspace or browse reusable project templates.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/signup"
              className="rounded-lg bg-[#6D3DF5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5B2EE0]"
            >
              Get Started
            </Link>
            <Link
              href="/templates"
              className="rounded-lg border border-[#E7E9F0] bg-white px-5 py-2.5 text-sm font-semibold text-[#171A2B] hover:bg-[#F7F8FC]"
            >
              Browse Templates
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
