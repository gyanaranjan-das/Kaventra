'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  API_BASE_URL,
  resolvePortalOrg,
  usePortalBootstrap,
} from '../../../../lib/portal-data';

export default function ClientDeliverablesPage({
  params,
}: {
  params: { organizationSlug: string };
}) {
  const { data } = usePortalBootstrap();
  const org = resolvePortalOrg(data?.organizations, params.organizationSlug);
  const accent = org.branding.accentColor || '#7042F5';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Awaiting Review' | 'Approved' | 'Changes Requested'>('All');
  const [notice, setNotice] = useState('');

  const deliverables = (data?.deliverables || []).filter((d) => d.organizationSlug === org.organizationSlug);
  const filtered = deliverables.filter((d) => {
    const matchesSearch =
      search === '' ||
      d.title.toLowerCase().includes(search.toLowerCase()) ||
      d.projectName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || d.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const pendingCount = deliverables.filter((d) => d.status === 'Awaiting Review').length;
  const approvedCount = deliverables.filter((d) => d.status === 'Approved').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#202522] tracking-tight">Deliverables</h1>
          <p className="text-xs text-[#59615C] mt-0.5">
            Review submitted deliverables and download approved project files.
          </p>
        </div>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search deliverables..."
          className="px-3.5 py-2 rounded-xl border border-[#D7DDD7] bg-white text-xs text-[#202522] placeholder:text-[#7C857E] focus:outline-none w-60"
        />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E7EAE6] rounded-2xl p-4">
          <div className="text-xs text-[#59615C] font-semibold">Pending Review</div>
          <div className="text-2xl font-extrabold mt-1" style={{ color: accent }}>{pendingCount}</div>
        </div>
        <div className="bg-white border border-[#E7EAE6] rounded-2xl p-4">
          <div className="text-xs text-[#59615C] font-semibold">Approved Deliverables</div>
          <div className="text-2xl font-extrabold text-[#1F8754] mt-1">{approvedCount}</div>
        </div>
        <div className="bg-white border border-[#E7EAE6] rounded-2xl p-4 col-span-2 sm:col-span-1">
          <div className="text-xs text-[#59615C] font-semibold">Total Published</div>
          <div className="text-2xl font-extrabold text-[#202522] mt-1">{deliverables.length}</div>
        </div>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-[#E8F5E9] border border-[#C8E6C9] text-[#1F8754] text-xs font-semibold">
          {notice}
        </div>
      )}

      <div className="flex flex-wrap gap-2 text-xs font-semibold">
        {(['All', 'Awaiting Review', 'Approved', 'Changes Requested'] as const).map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded-full border transition ${
              statusFilter === st
                ? 'bg-[#202522] text-white border-[#202522]'
                : 'bg-white text-[#59615C] border-[#D7DDD7] hover:bg-[#F1F3F0]'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E7EAE6] rounded-2xl p-10 text-center text-xs text-[#7C857E]">
          No deliverables have been published for your projects matching this filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((d) => (
            <div key={d.id} className="bg-white border border-[#E7EAE6] rounded-2xl p-5 shadow-2xs flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-[#202522]">{d.title}</h2>
                    <div className="text-[11px] text-[#7C857E] mt-0.5">
                      {d.projectName} • {d.version} • {d.fileType} ({d.fileSize})
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                      d.status === 'Approved'
                        ? 'bg-[#E8F5E9] text-[#1F8754]'
                        : d.status === 'Changes Requested'
                        ? 'bg-[#FFEBEE] text-[#C43D42]'
                        : 'bg-[#E9EDFF] text-[#2446C9]'
                    }`}
                  >
                    {d.status}
                  </span>
                </div>
                <p className="text-xs text-[#59615C]">{d.notes}</p>
              </div>

              <div className="pt-3 border-t border-[#E7EAE6] flex items-center justify-between text-xs">
                <button
                  onClick={async () => {
                    try {
                      const res = await fetch(`${API_BASE_URL}/api/v1/client/deliverables/${d.id}/download`, {
                        credentials: 'include',
                      });
                      if (!res.ok) {
                        setNotice('Unable to download this deliverable.');
                        return;
                      }
                      const blob = await res.blob();
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `${d.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
                      document.body.appendChild(a);
                      a.click();
                      a.remove();
                      URL.revokeObjectURL(url);
                      setNotice(`Downloaded ${d.title}`);
                      setTimeout(() => setNotice(''), 3000);
                    } catch {
                      setNotice('Download failed.');
                    }
                  }}
                  className="font-semibold text-[#59615C] hover:text-[#202522]"
                >
                  Download
                </button>
                <Link
                  href={`/o/${org.organizationSlug}/projects/${d.projectId}?tab=deliverables`}
                  className="font-bold hover:underline"
                  style={{ color: accent }}
                >
                  {d.status === 'Awaiting Review' ? 'Review Deliverable →' : 'View in Project →'}
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
