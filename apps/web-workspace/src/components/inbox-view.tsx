'use client';

import React, { useMemo, useState } from 'react';

export interface InboxNotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  type?: 'mention' | 'assignment' | 'comment' | 'update';
  targetTab?: 'dashboard' | 'projects' | 'tasks' | 'my-tasks' | 'chat' | 'vault';
}

interface InboxViewProps {
  notifications: InboxNotificationItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onNavigate?: (tab: 'dashboard' | 'projects' | 'tasks' | 'my-tasks' | 'chat' | 'vault') => void;
}

export function InboxView({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onNavigate,
}: InboxViewProps) {
  const [filter, setFilter] = useState<'all' | 'unread' | 'mention' | 'assignment' | 'update'>('all');

  const inferType = (n: InboxNotificationItem): 'mention' | 'assignment' | 'comment' | 'update' => {
    if (n.type) return n.type;
    const text = `${n.title} ${n.body}`.toLowerCase();
    if (text.includes('mention') || text.includes('@')) return 'mention';
    if (text.includes('assign') || text.includes('task')) return 'assignment';
    if (text.includes('comment') || text.includes('reply')) return 'comment';
    return 'update';
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (filter === 'unread') return !n.read;
      if (filter === 'all') return true;
      return inferType(n) === filter;
    });
  }, [notifications, filter]);

  const badgeForType = (type: ReturnType<typeof inferType>) => {
    switch (type) {
      case 'mention':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'assignment':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'comment':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Inbox & Notifications</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Track mentions, task assignments, comments, and workspace activity updates in one place.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
            {unreadCount} unread
          </span>
          <button
            type="button"
            disabled={unreadCount === 0}
            onClick={onMarkAllRead}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            Mark all as read
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 bg-white p-1.5 rounded-xl border border-slate-200/80 w-fit">
        {[
          { key: 'all', label: 'All' },
          { key: 'unread', label: `Unread (${unreadCount})` },
          { key: 'mention', label: 'Mentions' },
          { key: 'assignment', label: 'Assignments' },
          { key: 'update', label: 'Updates' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key as typeof filter)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              filter === tab.key
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Inbox List */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm divide-y divide-slate-100 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <div className="w-11 h-11 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-3">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-slate-900">Your inbox is caught up</p>
            <p className="text-xs text-slate-500 mt-1">
              New task assignments, @mentions, comments, and workspace updates will appear here.
            </p>
          </div>
        ) : (
          filtered.map((item) => {
            const type = inferType(item);
            return (
              <div
                key={item.id}
                className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                  item.read ? 'bg-white' : 'bg-indigo-50/35'
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    {!item.read && <span className="w-2 h-2 rounded-full bg-[#7042F5] shrink-0" />}
                    <span className="text-sm font-semibold text-slate-900">{item.title}</span>
                    <span
                      className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full border ${badgeForType(
                        type
                      )}`}
                    >
                      {type}
                    </span>
                    <span className="text-[11px] text-slate-400">{item.time}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.body}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!item.read && (
                    <button
                      type="button"
                      onClick={() => onMarkRead(item.id)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Mark read
                    </button>
                  )}
                  {onNavigate && item.targetTab && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!item.read) onMarkRead(item.id);
                        onNavigate(item.targetTab!);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      Open
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
