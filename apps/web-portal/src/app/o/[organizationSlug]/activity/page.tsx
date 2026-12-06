'use client';

import React, { use } from 'react';
import { PortalShell } from '../../../../components/portal-shell';
import { usePortalBootstrap } from '../../../../lib/portal-data';

export default function PortalActivityPage({
  params,
}: {
  params: Promise<{ organizationSlug: string }>;
}) {
  const { organizationSlug } = use(params);
  const { data, isLoading } = usePortalBootstrap();

  const activities = (data?.activities || []).filter(
    (a) => a.organizationSlug === organizationSlug,
  );

  return (
    <PortalShell organizationSlug={organizationSlug}>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-bold text-[#202522]">Client Activity History</h1>
          <p className="text-xs text-[#59615C] mt-1">
            Approved milestones, deliverable submissions, and client-visible project updates.
          </p>
        </div>

        <div className="bg-white border border-[#E7EAE6] rounded-2xl p-6 shadow-2xs">
          {isLoading ? (
            <p className="text-xs text-[#59615C]">Loading activity history...</p>
          ) : activities.length === 0 ? (
            <p className="text-xs text-[#59615C] py-6 text-center">
              No client-visible activity events recorded yet.
            </p>
          ) : (
            <div className="space-y-3">
              {activities.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl border border-[#E7EAE6] flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-[#EEF0EC] text-[#202522] text-[10px] font-bold">
                        {item.category}
                      </span>
                      <span className="text-xs font-bold text-[#202522]">{item.title}</span>
                    </div>
                    <p className="text-xs text-[#59615C]">
                      {item.projectName} • {item.description}
                    </p>
                  </div>
                  <span className="text-[11px] text-[#59615C] shrink-0">{item.occurredAt}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PortalShell>
  );
}
