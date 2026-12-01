import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Solutions',
  description: 'How agencies, software teams, creative studios, and business teams use KAVENTRA.',
};

const SOLUTIONS = [
  {
    id: 'agencies',
    title: 'Agencies & Consulting Teams',
    audience: 'Multi-client service organizations',
    problem: 'Client status updates and deliverable approvals scattered across email threads.',
    workflow:
      'Manage internal delivery in Organization Workspaces and publish approved milestones to the Client Portal.',
  },
  {
    id: 'software',
    title: 'Software Teams',
    audience: 'Engineering and product delivery groups',
    problem: 'Sprints, backlog priorities, and capacity planning disconnected from leadership reporting.',
    workflow:
      'Coordinate tasks with Kanban boards, Gantt timelines, GitHub integration, and automated status rules.',
  },
  {
    id: 'studios',
    title: 'Creative Studios',
    audience: 'Design, brand, and production teams',
    problem: 'Deliverable feedback cycles slow down when files and review comments are not centralized.',
    workflow:
      'Store assets in Files & Vault, organize review stages, and capture explicit client approvals.',
  },
  {
    id: 'business',
    title: 'Business & Operations Teams',
    audience: 'Cross-functional internal departments',
    problem: 'Multiple workspaces lacking consistent governance, working calendars, or visibility.',
    workflow:
      'Isolate operational workspaces while maintaining organization-wide branding, retention, and access policies.',
  },
];

export default function SolutionsPage() {
  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6D3DF5]">Solutions</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-[#15172A]">
            Structured project delivery for every team model.
          </h1>
          <p className="mt-4 text-base text-[#667085]">
            Whether you deliver client engagements or coordinate internal roadmaps, KAVENTRA adapts
            to your workspace structure.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {SOLUTIONS.map((sol) => (
            <section
              key={sol.id}
              id={sol.id}
              className="rounded-2xl border border-[#E7E9F0] bg-white p-8"
            >
              <span className="text-xs font-semibold text-[#6D3DF5]">{sol.audience}</span>
              <h2 className="mt-2 text-2xl font-bold text-[#15172A]">{sol.title}</h2>
              <div className="mt-4 space-y-3 text-sm text-[#667085]">
                <p>
                  <strong className="text-[#171A2B]">Common challenge:</strong> {sol.problem}
                </p>
                <p>
                  <strong className="text-[#171A2B]">With KAVENTRA:</strong> {sol.workflow}
                </p>
              </div>
              <div className="mt-6 flex items-center gap-4">
                <Link
                  href={`/solutions/${sol.id === 'software' ? 'software-development' : sol.id === 'studios' ? 'creative-studios' : sol.id === 'business' ? 'business-operations' : sol.id}`}
                  className="text-xs font-semibold text-[#6D3DF5] hover:underline"
                >
                  Explore solution &rarr;
                </Link>
                <Link
                  href="/signup"
                  className="text-xs font-medium text-[#667085] hover:text-[#171A2B]"
                >
                  Get Started
                </Link>
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
