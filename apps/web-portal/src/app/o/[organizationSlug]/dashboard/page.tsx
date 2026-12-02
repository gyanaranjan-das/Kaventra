'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  resolvePortalOrg,
  usePortalBootstrap,
} from '../../../../lib/portal-data';

export default function ClientDashboardPage({
  params,
}: {
  params: { organizationSlug: string };
}) {
  const { data } = usePortalBootstrap();
  const org = resolvePortalOrg(data?.organizations, params.organizationSlug);
  const currentUser = data?.user || { fullName: 'Client Reviewer', email: '', role: 'REVIEWER', clientAccount: org.clientAccountName, id: '' };
  const CLIENT_USER = currentUser;
  const accent = org.branding.accentColor || '#7042F5';
  const [todayLabel, setTodayLabel] = useState('');

  useEffect(() => {
    setTodayLabel(
      new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    );
  }, []);

  const projects = (data?.projects || []).filter((p) => p.organizationSlug === org.organizationSlug);
  const milestones = (data?.milestones || []).filter(
    (m) => m.organizationSlug === org.organizationSlug && m.status !== 'Completed'
  );
  const awaitingReview = (data?.deliverables || []).filter(
    (d) => d.organizationSlug === org.organizationSlug && d.status === 'Awaiting Review'
  );
  const updates = (data?.notifications || []).filter((n) => n.organizationSlug === org.organizationSlug);

  return (
    <div className="space-y-8">
      {/* Section 1: Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#7C857E] mb-1">
            <span className="font-bold text-[#202522]">{org.organizationName}</span>
            <span>•</span>
            <span>{org.clientAccountName}</span>
            {todayLabel && (
              <>
                <span>•</span>
                <span>{todayLabel}</span>
              </>
            )}
          </div>
          <h1 className="text-2xl font-bold text-[#202522] tracking-tight">
            Welcome back, {CLIENT_USER.fullName.split(' ')[0]}
          </h1>
          <p className="text-xs text-[#59615C] mt-0.5">
            Here&apos;s the latest progress across your projects with {org.organizationName}.
          </p>
        </div>

        <Link
          href={`/o/${org.organizationSlug}/deliverables`}
          className="px-4 py-2.5 rounded-xl text-white text-xs font-semibold shadow-xs transition self-start sm:self-auto"
          style={{ backgroundColor: accent }}
        >
          Review Deliverables ({awaitingReview.length})
        </Link>
      </div>

      {/* Section 2: Overview Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E7EAE6] rounded-2xl p-5 shadow-2xs">
          <div className="text-xs font-semibold text-[#59615C]">Active Projects</div>
          <div className="text-3xl font-extrabold text-[#202522] mt-1">
            {projects.filter((p) => p.status !== 'Completed').length}
          </div>
        </div>
        <div className="bg-white border border-[#E7EAE6] rounded-2xl p-5 shadow-2xs">
          <div className="text-xs font-semibold text-[#59615C]">Awaiting Review</div>
          <div className="text-3xl font-extrabold mt-1" style={{ color: accent }}>
            {awaitingReview.length}
          </div>
        </div>
        <div className="bg-white border border-[#E7EAE6] rounded-2xl p-5 shadow-2xs">
          <div className="text-xs font-semibold text-[#59615C]">Upcoming Milestones</div>
          <div className="text-3xl font-extrabold text-[#202522] mt-1">{milestones.length}</div>
        </div>
        <div className="bg-white border border-[#E7EAE6] rounded-2xl p-5 shadow-2xs">
          <div className="text-xs font-semibold text-[#59615C]">Recent Updates</div>
          <div className="text-3xl font-extrabold text-[#1F8754] mt-1">{updates.length}</div>
        </div>
      </div>

      {/* Section 3: My Projects (Highest visual priority) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#202522]">My Projects</h2>
          <Link
            href={`/o/${org.organizationSlug}/projects`}
            className="text-xs font-semibold hover:underline"
            style={{ color: accent }}
          >
            View All Projects →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((proj) => (
            <Link
              key={proj.id}
              href={`/o/${org.organizationSlug}/projects/${proj.id}`}
              className="group bg-white border border-[#E7EAE6] hover:border-[#AEB8B0] rounded-2xl p-5 shadow-2xs hover:shadow-sm transition flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-[#202522] group-hover:underline">{proj.name}</h3>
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

                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span className="text-[#59615C]">Progress</span>
                    <span className="text-[#202522]">{proj.progress}%</span>
                  </div>
                  <div className="w-full bg-[#EEF0EC] rounded-full h-1.5 overflow-hidden">
                    <div
                      className="h-1.5 rounded-full transition-all"
                      style={{ width: `${proj.progress}%`, backgroundColor: accent }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E7EAE6] space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#7C857E]">Next Milestone</span>
                  <span className="font-semibold text-[#202522]">{proj.nextMilestone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7C857E]">Target Date</span>
                  <span className="text-[#59615C]">{proj.nextMilestoneDue}</span>
                </div>
                <div className="pt-1 font-bold flex items-center justify-between" style={{ color: accent }}>
                  <span>View Project</span>
                  <span>→</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Bottom Grid: Upcoming Milestones, Recent Updates & Pending Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Section 4: Upcoming Milestones */}
        <div className="bg-white border border-[#E7EAE6] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#202522]">Upcoming Milestones</h2>
            <Link href={`/o/${org.organizationSlug}/milestones`} className="text-xs font-semibold" style={{ color: accent }}>
              All
            </Link>
          </div>
          {milestones.length === 0 ? (
            <p className="text-xs text-[#7C857E] py-4">You&apos;re all caught up. No upcoming milestones.</p>
          ) : (
            <div className="space-y-3">
              {milestones.map((m) => (
                <div key={m.id} className="p-3.5 rounded-xl bg-[#F6F7F4] border border-[#E7EAE6] space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#202522]">{m.title}</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-[#D7DDD7] text-[#59615C]">
                      {m.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#59615C]">
                    {m.projectName} • Due {m.dueDate}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Section 5: Recent Project Updates */}
        <div className="bg-white border border-[#E7EAE6] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#202522]">Recent Project Updates</h2>
            <Link href={`/o/${org.organizationSlug}/notifications`} className="text-xs font-semibold" style={{ color: accent }}>
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {updates.map((u) => (
              <Link
                key={u.id}
                href={u.href}
                className="block p-3.5 rounded-xl border border-[#E7EAE6] hover:bg-[#F6F7F4] transition space-y-1"
              >
                <div className="text-xs font-bold text-[#202522]">{u.title}</div>
                <div className="text-[11px] text-[#59615C]">{u.description}</div>
                <div className="text-[10px] text-[#7C857E]">
                  {u.projectName} • {u.time}
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Section 6: Pending Client Actions */}
        <div className="bg-white border border-[#E7EAE6] rounded-2xl p-5 space-y-4">
          <h2 className="text-sm font-bold text-[#202522]">Pending Actions</h2>
          {awaitingReview.length === 0 ? (
            <p className="text-xs text-[#7C857E] py-4">No deliverables awaiting your review.</p>
          ) : (
            <div className="space-y-3">
              {awaitingReview.map((d) => (
                <div key={d.id} className="p-3.5 rounded-xl border border-[#E7EAE6] space-y-2">
                  <div className="text-xs font-bold text-[#202522]">{d.title}</div>
                  <div className="text-[11px] text-[#59615C]">
                    {d.projectName} • {d.version}
                  </div>
                  <Link
                    href={`/o/${org.organizationSlug}/projects/${d.projectId}?tab=deliverables`}
                    className="inline-block text-xs font-bold hover:underline"
                    style={{ color: accent }}
                  >
                    Review Deliverable →
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
