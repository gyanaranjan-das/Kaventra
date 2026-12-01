import type { Metadata } from 'next';
import Link from 'next/link';
import { RESOURCES_ARTICLES } from '@/content/site';

export const metadata: Metadata = {
  title: 'Resources',
  description: 'Guides, product documentation, and release updates for KAVENTRA.',
};

export default function ResourcesPage() {
  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6D3DF5]">Resources</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-[#15172A]">
            Guides, documentation, and product updates.
          </h1>
          <p className="mt-4 text-base text-[#667085]">
            Practical references for structuring workspaces, configuring workflows, and onboarding
            clients onto KAVENTRA.
          </p>
        </div>

        <div id="docs" className="mt-12 grid gap-6 md:grid-cols-3">
          {RESOURCES_ARTICLES.map((article) => (
            <article
              key={article.slug}
              id={article.category === 'Product Update' ? 'updates' : undefined}
              className="flex flex-col justify-between rounded-2xl border border-[#E7E9F0] bg-white p-6"
            >
              <div>
                <span className="inline-block rounded-full bg-[#F7F8FC] px-3 py-1 text-xs font-semibold text-[#6D3DF5]">
                  {article.category}
                </span>
                <h2 className="mt-4 text-lg font-bold text-[#15172A]">{article.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#667085]">{article.summary}</p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-[#E7E9F0] pt-4 text-xs text-[#667085]">
                <span>{article.publishedAt}</span>
                <span>{article.readTime}</span>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-[#E7E9F0] bg-[#F7F8FC] p-6 text-sm text-[#667085]">
          Need implementation guidance or architecture documentation?{' '}
          <Link href="/contact" className="font-semibold text-[#6D3DF5] hover:underline">
            Contact our engineering team &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
