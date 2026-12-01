import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GUIDES_CATALOG } from '@/content/site';

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const guide = GUIDES_CATALOG.find((g) => g.slug === params.slug);
  if (!guide) return { title: 'Guide Not Found' };
  return {
    title: guide.title,
    description: guide.excerpt,
  };
}

export default function GuideDetailPage({ params }: { params: { slug: string } }) {
  const guide = GUIDES_CATALOG.find((g) => g.slug === params.slug);
  if (!guide) notFound();

  const related = GUIDES_CATALOG.filter((g) => g.slug !== guide.slug).slice(0, 2);

  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Link href="/guides" className="text-xs font-semibold text-[#6D3DF5] hover:underline">
          &larr; All Guides
        </Link>

        <div className="mt-4 flex items-center gap-3 text-xs text-[#667085]">
          <span className="rounded-full bg-[#F7F8FC] px-3 py-1 font-semibold text-[#6D3DF5]">
            {guide.category}
          </span>
          <span>{guide.publishedAt}</span>
          <span>&middot;</span>
          <span>{guide.readingTime} min read</span>
        </div>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#15172A] sm:text-4xl">
          {guide.title}
        </h1>
        <p className="mt-3 text-base text-[#667085]">{guide.excerpt}</p>

        {/* Table of Contents */}
        <div className="mt-8 rounded-xl border border-[#E7E9F0] bg-[#F7F8FC] p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#15172A]">
            In this guide
          </div>
          <ul className="mt-2.5 space-y-1.5 text-sm text-[#667085]">
            {guide.sections.map((sec) => (
              <li key={sec.heading}>{sec.heading}</li>
            ))}
          </ul>
        </div>

        <div className="mt-10 space-y-8">
          {guide.sections.map((sec) => (
            <section key={sec.heading}>
              <h2 className="text-xl font-bold text-[#15172A]">{sec.heading}</h2>
              <p className="mt-2 text-base leading-relaxed text-[#667085]">{sec.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-14 border-t border-[#E7E9F0] pt-10">
          <h3 className="text-lg font-bold text-[#15172A]">Related Guides</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/guides/${item.slug}`}
                className="rounded-xl border border-[#E7E9F0] bg-white p-5 hover:border-[#6D3DF5]/40"
              >
                <div className="text-xs font-semibold text-[#6D3DF5]">{item.category}</div>
                <div className="mt-1 font-semibold text-[#15172A]">{item.title}</div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
