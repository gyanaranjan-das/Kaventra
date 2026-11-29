import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { TEMPLATES_CATALOG } from '@/content/site';

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const tpl = TEMPLATES_CATALOG.find((t) => t.slug === params.slug);
  if (!tpl) return { title: 'Template Not Found' };
  return {
    title: `${tpl.title} Template`,
    description: tpl.description,
  };
}

export default function TemplateDetailPage({ params }: { params: { slug: string } }) {
  const tpl = TEMPLATES_CATALOG.find((t) => t.slug === params.slug);
  if (!tpl) notFound();

  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Link href="/templates" className="text-xs font-semibold text-[#6D3DF5] hover:underline">
          &larr; All Templates
        </Link>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="rounded-full bg-[#F7F8FC] px-3 py-1 text-xs font-semibold text-[#6D3DF5]">
              {tpl.category}
            </span>
            <h1 className="mt-3 text-3xl font-bold text-[#15172A]">{tpl.title}</h1>
            <p className="mt-2 text-base text-[#667085]">{tpl.description}</p>
          </div>

          <Link
            href={`/login?template=${tpl.slug}`}
            className="rounded-xl bg-[#6D3DF5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5B2EE0]"
          >
            Use Template
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[#E7E9F0] bg-white p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#15172A]">
              Included Workflow Stages
            </h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {tpl.stages.map((stage) => (
                <span
                  key={stage}
                  className="rounded-lg border border-[#E7E9F0] bg-[#F7F8FC] px-3 py-1.5 text-xs font-semibold text-[#171A2B]"
                >
                  {stage}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E7E9F0] bg-white p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#15172A]">
              Milestones ({tpl.duration})
            </h2>
            <ul className="mt-4 space-y-2">
              {tpl.milestones.map((m) => (
                <li key={m} className="flex items-center gap-2 text-sm text-[#171A2B]">
                  <CheckCircle2 className="h-4 w-4 text-[#6D3DF5]" />
                  {m}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-[#E7E9F0] bg-white p-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#15172A]">
            Starter Tasks
          </h2>
          <ul className="mt-4 space-y-2.5">
            {tpl.tasks.map((task) => (
              <li key={task} className="text-sm text-[#667085]">
                &bull; {task}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-[#667085]">
            Note: Applying a template requires signing in and selecting an authorized organization
            and workspace.
          </p>
        </div>
      </div>
    </div>
  );
}
