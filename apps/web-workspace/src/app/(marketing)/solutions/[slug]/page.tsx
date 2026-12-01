import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { SOLUTIONS_CATALOG } from '@/content/site';

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const sol = SOLUTIONS_CATALOG.find((s) => s.slug === params.slug);
  if (!sol) return { title: 'Solution Not Found' };
  return {
    title: `${sol.title} Solution`,
    description: sol.excerpt,
  };
}

export default function SolutionDetailPage({ params }: { params: { slug: string } }) {
  const sol = SOLUTIONS_CATALOG.find((s) => s.slug === params.slug);
  if (!sol) notFound();

  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Link href="/solutions" className="text-xs font-semibold text-[#6D3DF5] hover:underline">
          &larr; All Solutions
        </Link>

        <div className="mt-4">
          <span className="rounded-full bg-[#F7F8FC] px-3 py-1 text-xs font-semibold text-[#6D3DF5]">
            {sol.audience}
          </span>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-[#15172A]">{sol.title}</h1>
          <p className="mt-3 text-base text-[#667085]">{sol.excerpt}</p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[#E7E9F0] bg-white p-6">
            <h2 className="text-base font-bold text-[#15172A]">Operational Challenges</h2>
            <ul className="mt-4 space-y-2 text-sm text-[#667085]">
              {sol.challenges.map((ch) => (
                <li key={ch}>&bull; {ch}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#E7E9F0] bg-white p-6">
            <h2 className="text-base font-bold text-[#15172A]">How KAVENTRA Helps</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#667085]">{sol.howWeHelp}</p>
            <ul className="mt-4 space-y-2">
              {sol.workflow.map((step) => (
                <li key={step} className="flex items-center gap-2 text-sm text-[#171A2B]">
                  <CheckCircle2 className="h-4 w-4 text-[#6D3DF5]" />
                  {step}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10">
          <Link
            href="/signup"
            className="inline-flex rounded-xl bg-[#6D3DF5] px-6 py-3 text-sm font-semibold text-white hover:bg-[#5B2EE0]"
          >
            Get Started
          </Link>
        </div>
      </div>
    </div>
  );
}
