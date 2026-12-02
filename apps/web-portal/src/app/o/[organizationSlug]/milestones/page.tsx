'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { resolvePortalOrg, usePortalBootstrap } from '../../../../lib/portal-data';

export default function ClientMilestonesPage({
  params,
}: {
  params: { organizationSlug: string };
}) {
  const { data } = usePortalBootstrap();
  const org = resolvePortalOrg(data?.organizations, params.organizationSlug);
  const accent = org.branding.accentColor || '#7042F5';
  const [filter, setFilter] = useState<'All' | 'Upcoming' | 'Awaiting Approval' | 'Completed'>('All');

  const milestones = (data?.milestones || []).filter((m) => m.organizationSlug === org.organizationSlug);
  const visible = milestones.filter((m) => filter === 'All' || m.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#202522] tracking-tight">Milestones</h1>
          <p className="text-xs text-[#59615C] mt-0.5">
            Consolidated timeline of published milestones across your {org.organizationName} projects.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 text-xs font-semibold">
        {(['All', 'Awaiting Approval', 'Upcoming', 'Completed'] as const).map((st) => (
          <button
            key={st}
            onClick={() => setFilter(st)}
            className={`px-3.5 py-1.5 rounded-full border transition ${
              filter === st
                ? 'bg-[#202522] text-white border-[#202522]'
                : 'bg-white text-[#59615C] border-[#D7DDD7] hover:bg-[#F1F3F0]'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="bg-white border border-[#E7EAE6] rounded-2xl p-10 text-center text-xs text-[#7C857E]">
          You&apos;re all caught up. There are no milestones matching this filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visible.map((m) => (
            <div key={m.id} className="bg-white border border-[#E7EAE6] rounded-2xl p-5 shadow-2xs flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-[#202522]">{m.title}</h2>
                    <div className="text-xs text-[#7C857E] mt-0.5">{m.projectName}</div>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                      m.status === 'Completed'
                        ? 'bg-[#E8F5E9] text-[#1F8754]'
                        : m.status === 'Awaiting Approval'
                        ? 'bg-[#E9EDFF] text-[#2446C9]'
                        : 'bg-[#EEF0EC] text-[#59615C]'
                    }`}
                  >
                    {m.status}
                  </span>
                </div>
                <p className="text-xs text-[#59615C]">{m.description}</p>
              </div>

              <div className="pt-3 border-t border-[#E7EAE6] flex items-center justify-between text-xs">
                <span className="text-[#7C857E]">Due: <strong className="text-[#202522]">{m.dueDate}</strong></span>
                <Link
                  href={`/o/${org.organizationSlug}/projects/${m.projectId}?tab=timeline`}
                  className="font-bold hover:underline"
                  style={{ color: accent }}
                >
                  View Project →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
