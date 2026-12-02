'use client';

import React, { useEffect, useState } from 'react';
import {
  ClientDiscussion,
  postClientDiscussionMessage,
  resolvePortalOrg,
  usePortalBootstrap,
} from '../../../../lib/portal-data';

export default function ClientDiscussionsPage({
  params,
}: {
  params: { organizationSlug: string };
}) {
  const { data, refetch } = usePortalBootstrap();
  const org = resolvePortalOrg(data?.organizations, params.organizationSlug);
  const currentUser = data?.user || { fullName: 'Client Reviewer', clientAccount: org.clientAccountName };
  const accent = org.branding.accentColor || '#7042F5';

  const remoteThreads = (data?.discussions || []).filter((d) => d.organizationSlug === org.organizationSlug);
  const [threads, setThreads] = useState<ClientDiscussion[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [draft, setDraft] = useState('');

  useEffect(() => {
    setThreads(remoteThreads);
    if (!activeId && remoteThreads[0]?.id) {
      setActiveId(remoteThreads[0].id);
    }
  }, [data, org.organizationSlug]);

  const activeThread = threads.find((t) => t.id === activeId) || threads[0];

  const handleSelectThread = (id: string) => {
    setActiveId(id);
    setThreads((prev) => prev.map((t) => (t.id === id ? { ...t, unreadCount: 0 } : t)));
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !activeThread) return;
    const text = draft.trim();
    setDraft('');
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              messages: [
                ...t.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: currentUser.fullName,
                  role: currentUser.clientAccount,
                  time: 'Just now',
                  text,
                  isClient: true,
                },
              ],
            }
          : t
      )
    );
    await postClientDiscussionMessage(activeThread.id, text).catch(() => {});
    refetch();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#202522] tracking-tight">Discussions</h1>
        <p className="text-xs text-[#59615C] mt-0.5">
          Client-visible project conversations with {org.organizationName}.
        </p>
      </div>

      {threads.length === 0 ? (
        <div className="bg-white border border-[#E7EAE6] rounded-2xl p-10 text-center text-xs text-[#7C857E]">
          There are no active discussions yet.
        </div>
      ) : (
        <div className="bg-white border border-[#E7EAE6] rounded-2xl shadow-2xs overflow-hidden grid grid-cols-1 md:grid-cols-3 h-[560px]">
          {/* Left Thread List */}
          <div className="border-b md:border-b-0 md:border-r border-[#E7EAE6] bg-[#F6F7F4]/50 p-3 space-y-1.5 overflow-y-auto">
            <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#7C857E]">
              Project Conversations
            </div>
            {threads.map((t) => (
              <button
                key={t.id}
                onClick={() => handleSelectThread(t.id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-xs flex items-center justify-between transition ${
                  activeThread?.id === t.id
                    ? 'bg-white border border-[#E7EAE6] font-bold text-[#202522] shadow-2xs'
                    : 'text-[#59615C] hover:bg-white/70 font-medium'
                }`}
              >
                <span className="truncate">{t.projectName}</span>
                {t.unreadCount > 0 && (
                  <span
                    className="px-1.5 py-0.5 rounded-full text-[10px] font-bold text-white"
                    style={{ backgroundColor: accent }}
                  >
                    {t.unreadCount}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Right Active Conversation */}
          {activeThread && (
            <div className="md:col-span-2 flex flex-col h-full min-h-0">
              <div className="px-5 py-3.5 border-b border-[#E7EAE6] flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-[#202522]">{activeThread.projectName}</h2>
                  <p className="text-[11px] text-[#7C857E] truncate">
                    {activeThread.participants.join(' • ')}
                  </p>
                </div>
              </div>

              <div className="flex-1 p-5 overflow-y-auto space-y-4">
                {activeThread.messages.map((m) => (
                  <div key={m.id} className={`flex flex-col ${m.isClient ? 'items-end' : 'items-start'}`}>
                    <div className="text-[11px] text-[#7C857E] mb-1">
                      <span className="font-bold text-[#202522]">{m.sender}</span> • {m.time}
                    </div>
                    <div
                      className={`p-3 rounded-2xl text-xs max-w-md ${
                        m.isClient
                          ? 'bg-[#202522] text-white'
                          : 'bg-[#F6F7F4] border border-[#E7EAE6] text-[#202522]'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSend} className="p-3.5 border-t border-[#E7EAE6] flex gap-2">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Reply in ${activeThread.projectName}...`}
                  className="flex-1 px-3.5 py-2 rounded-xl border border-[#D7DDD7] text-xs focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-white text-xs font-semibold"
                  style={{ backgroundColor: accent }}
                >
                  Send
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
