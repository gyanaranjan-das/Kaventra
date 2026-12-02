'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { resolvePortalOrg, usePortalBootstrap } from '../../../../lib/portal-data';

export default function ClientProjectsPage({
  params,
}: {
  params: { organizationSlug: string };
}) {
  const { data } = usePortalBootstrap();
  const org = resolvePortalOrg(data?.organizations, params.organizationSlug);
  const accent = org.branding.accentColor || '#7042F5';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'In Progress' | 'In Review' | 'Completed'>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const projects = (data?.projects || []).filter((p) => p.organizationSlug === org.organizationSlug);
  const filtered = projects.filter((p) => {
    const matchesSearch =
      search === '' ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Section 1: Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#202522] tracking-tight">Projects</h1>
          <p className="text-xs text-[#59615C] mt-0.5">
            Track the progress and deliverables of your projects with {org.organizationName}.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="px-3.5 py-2 rounded-xl border border-[#D7DDD7] bg-white text-xs text-[#202522] placeholder:text-[#7C857E] focus:outline-none w-52"
          />
          <div className="flex bg-[#EEF0EC] p-0.5 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-lg transition ${viewMode === 'grid' ? 'bg-white text-[#202522] shadow-2xs' : 'text-[#59615C]'}`}
            >
              Grid
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-lg transition ${viewMode === 'list' ? 'bg-white text-[#202522] shadow-2xs' : 'text-[#59615C]'}`}
            >
              List
            </button>
          </div>
        </div>
      </div>

      {/* Section 2: Project Filters */}
      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
        {(['All', 'In Progress', 'In Review', 'Completed'] as const).map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-3.5 py-1.5 rounded-full border transition ${
              statusFilter === status
                ? 'bg-[#202522] text-white border-[#202522]'
                : 'bg-white text-[#59615C] border-[#D7DDD7] hover:bg-[#F1F3F0]'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Section 3: Project Card Grid or List */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E7EAE6] rounded-2xl p-10 text-center text-xs text-[#7C857E]">
          No projects match your current search or filter.
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((proj) => (
            <Link
              key={proj.id}
              href={`/o/${org.organizationSlug}/projects/${proj.id}`}
              className="group bg-white border border-[#E7EAE6] hover:border-[#AEB8B0] rounded-2xl p-6 shadow-2xs hover:shadow-sm transition flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-base font-bold text-[#202522] group-hover:underline">{proj.name}</h2>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                      proj.status === 'Completed'
                        ? 'bg-[#E8F5E9] text-[#1F8754]'
                        : proj.status === 'In Review'
                        ? 'bg-[#E9EDFF] text-[#2446C9]'
                        : 'bg-[#EEF0EC] text-[#59615C]'
                    }`}
                  >
                    {proj.status}
                  </span>
                </div>

                <p className="text-xs text-[#59615C] leading-relaxed line-clamp-2">{proj.description}</p>

                <div className="pt-1">
                  <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider mb-1.5">
                    <span className="text-[#7C857E]">Project Progress</span>
                    <span className="text-[#202522]">{proj.progress}%</span>
                  </div>
                  <div className="w-full bg-[#EEF0EC] rounded-full h-2 overflow-hidden">
                    <div
                      className="h-2 rounded-full"
                      style={{ width: `${proj.progress}%`, backgroundColor: accent }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E7EAE6] space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#7C857E]">Next Milestone</span>
                  <span className="font-semibold text-[#202522]">{proj.nextMilestone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7C857E]">Due Date</span>
                  <span className="text-[#59615C]">{proj.dueDate}</span>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <span className="text-[11px] text-[#7C857E]">Updated {proj.lastUpdated}</span>
                  <span className="font-bold" style={{ color: accent }}>View Project →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#E7EAE6] rounded-2xl overflow-hidden shadow-2xs">
          <table className="w-full text-left text-xs text-[#59615C]">
            <thead className="bg-[#F6F7F4] text-[#59615C] font-bold border-b border-[#E7EAE6]">
              <tr>
                <th className="py-3.5 px-5">Project Name</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Progress</th>
                <th className="py-3.5 px-4">Next Milestone</th>
                <th className="py-3.5 px-4">Due Date</th>
                <th className="py-3.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7EAE6]">
              {filtered.map((proj) => (
                <tr key={proj.id} className="hover:bg-[#F6F7F4]/60">
                  <td className="py-3.5 px-5 font-bold text-[#202522]">{proj.name}</td>
                  <td className="py-3.5 px-4">{proj.status}</td>
                  <td className="py-3.5 px-4 font-semibold text-[#202522]">{proj.progress}%</td>
                  <td className="py-3.5 px-4">{proj.nextMilestone}</td>
                  <td className="py-3.5 px-4">{proj.dueDate}</td>
                  <td className="py-3.5 px-5 text-right">
                    <Link
                      href={`/o/${org.organizationSlug}/projects/${proj.id}`}
                      className="font-bold hover:underline"
                      style={{ color: accent }}
                    >
                      View Project →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
