'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { GUIDES_CATALOG } from '@/content/site';

const CATEGORIES = [
  'All',
  'Getting Started',
  'Project Management',
  'Client Collaboration',
  'Workflow Management',
];

export default function GuidesPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const filtered = useMemo(() => {
    return GUIDES_CATALOG.filter((g) => {
      const matchesCat = category === 'All' || g.category === category;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q || g.title.toLowerCase().includes(q) || g.excerpt.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [query, category]);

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

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  category === cat
                    ? 'border-[#6D3DF5] bg-[#6D3DF5] text-white'
                    : 'border-[#E7E9F0] bg-white text-[#667085] hover:text-[#171A2B]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#667085]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search guides..."
              className="w-full rounded-lg border border-[#E7E9F0] bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#6D3DF5]"
            />
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {filtered.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              className="flex flex-col justify-between rounded-2xl border border-[#E7E9F0] bg-white p-7 transition hover:border-[#6D3DF5]/40"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded-full bg-[#F7F8FC] px-3 py-1 font-semibold text-[#6D3DF5]">
                    {guide.category}
                  </span>
                  <span className="text-[#667085]">{guide.readingTime} min read</span>
                </div>
                <h2 className="mt-4 text-xl font-bold text-[#15172A]">{guide.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#667085]">{guide.excerpt}</p>
              </div>
              <div className="mt-6 text-xs font-semibold text-[#6D3DF5]">Read guide &rarr;</div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
