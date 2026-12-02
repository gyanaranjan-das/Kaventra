'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ClientNotification,
  resolvePortalOrg,
  usePortalBootstrap,
} from '../../../../lib/portal-data';

export default function ClientNotificationsPage({
  params,
}: {
  params: { organizationSlug: string };
}) {
  const { data } = usePortalBootstrap();
  const org = resolvePortalOrg(data?.organizations, params.organizationSlug);
  const accent = org.branding.accentColor || '#7042F5';

  const storageKey = `kaventra_portal_read_${org.organizationSlug}`;
  const [readIds, setReadIds] = useState<Record<string, boolean>>({});

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) setReadIds(JSON.parse(raw));
    } catch {}
  }, [storageKey]);

  const items: ClientNotification[] = (data?.notifications || [])
    .filter((n) => n.organizationSlug === org.organizationSlug)
    .map((n) => (readIds[n.id] ? { ...n, read: true } : n));
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');

  const visible = items.filter((n) =>
    filter === 'all' ? true : filter === 'unread' ? !n.read : n.read
  );

  const persistRead = (next: Record<string, boolean>) => {
    setReadIds(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {}
  };

  const markRead = (id: string) => {
    persistRead({ ...readIds, [id]: true });
  };

  const markAllRead = () => {
    const next: Record<string, boolean> = { ...readIds };
    items.forEach((n) => {
      next[n.id] = true;
    });
    persistRead(next);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#202522] tracking-tight">Notifications</h1>
          <p className="text-xs text-[#59615C] mt-0.5">
            Project updates, milestone changes, deliverable submissions, and discussion replies.
          </p>
        </div>

        <button
          onClick={markAllRead}
          className="text-xs font-semibold hover:underline self-start sm:self-auto"
          style={{ color: accent }}
        >
          Mark all as read
        </button>
      </div>

      <div className="flex gap-2 text-xs font-semibold">
        {(['all', 'unread', 'read'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-3.5 py-1.5 rounded-full border capitalize transition ${
              filter === tab
                ? 'bg-[#202522] text-white border-[#202522]'
                : 'bg-white text-[#59615C] border-[#D7DDD7] hover:bg-[#F1F3F0]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="bg-white border border-[#E7EAE6] rounded-2xl divide-y divide-[#E7EAE6] overflow-hidden">
        {visible.length === 0 ? (
          <div className="p-10 text-center text-xs text-[#7C857E]">
            No notifications in this category.
          </div>
        ) : (
          visible.map((n) => (
            <div
              key={n.id}
              className={`p-4 flex flex-wrap items-center justify-between gap-4 transition ${
                !n.read ? 'bg-[#F6F7F4]/70' : 'bg-white'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!n.read && <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accent }} />}
                  <span className="text-xs font-bold text-[#202522]">{n.title}</span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#EEF0EC] text-[#59615C]">
                    {n.category}
                  </span>
                </div>
                <p className="text-xs text-[#59615C]">{n.description}</p>
                <div className="text-[10px] text-[#7C857E]">
                  {n.projectName} • {n.time}
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs">
                {!n.read && (
                  <button onClick={() => markRead(n.id)} className="text-[#59615C] hover:text-[#202522] font-semibold">
                    Mark read
                  </button>
                )}
                <Link
                  href={n.href}
                  onClick={() => markRead(n.id)}
                  className="font-bold hover:underline"
                  style={{ color: accent }}
                >
                  Open →
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
