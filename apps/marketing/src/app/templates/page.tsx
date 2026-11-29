'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { TEMPLATES_CATALOG } from '@/content/site';

const TEMPLATE_CATEGORIES = [
  'All',
  'Software Development',
  'Website Development',
  'Client Onboarding',
  'Product Launch',
];

export default function TemplatesPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const filtered = useMemo(() => {
    return TEMPLATES_CATALOG.filter((tpl) => {
      const matchesCat = category === 'All' || tpl.category === category;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        tpl.title.toLowerCase().includes(q) ||
        tpl.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [query, category]);

  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6D3DF5]">Templates</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-[#15172A]">
            Reusable project &amp; workflow templates.
          </h1>
          <p className="mt-3 text-base text-[#667085]">
            Preview ready-to-use project stages, milestones, and starter tasks, then apply them
            to an authorized KAVENTRA workspace.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {TEMPLATE_CATEGORIES.map((cat) => (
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
              placeholder="Search templates..."
              className="w-full rounded-lg border border-[#E7E9F0] bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#6D3DF5]"
            />
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {filtered.map((tpl) => (
            <div
              key={tpl.slug}
              className="flex flex-col justify-between rounded-2xl border border-[#E7E9F0] bg-white p-7"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded-full bg-[#F7F8FC] px-3 py-1 font-semibold text-[#6D3DF5]">
                    {tpl.category}
                  </span>
                  <span className="text-[#667085]">
                    {tpl.complexity} &middot; {tpl.duration}
                  </span>
                </div>
                <h2 className="mt-4 text-xl font-bold text-[#15172A]">{tpl.title}</h2>
                <p className="mt-2 text-sm text-[#667085]">{tpl.description}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {tpl.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-[#E7E9F0] bg-[#F7F8FC] px-2 py-0.5 text-[11px] font-medium text-[#667085]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex items-center gap-3 border-t border-[#E7E9F0] pt-4">
                <Link
                  href={`/templates/${tpl.slug}`}
                  className="rounded-lg border border-[#E7E9F0] px-4 py-2 text-xs font-semibold text-[#171A2B] hover:bg-[#F7F8FC]"
                >
                  Preview Template
                </Link>
                <Link
                  href={`/login?next=/templates/${tpl.slug}`}
                  className="rounded-lg bg-[#6D3DF5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B2EE0]"
                >
                  Use Template
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
