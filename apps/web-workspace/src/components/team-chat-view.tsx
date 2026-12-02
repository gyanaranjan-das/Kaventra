'use client';

import React, { useEffect, useRef, useState } from 'react';

export interface BackendChatAttachment {
  name: string;
  size: string;
  type: string;
  url?: string;
}

export interface BackendChatMessage {
  id: string;
  senderUserId: string;
  senderName?: string;
  content: string;
  attachments?: BackendChatAttachment[];
  createdAt: string;
}

export interface BackendChannelItem {
  id: string;
  name: string;
  topic?: string | null;
  isPrivate?: boolean;
}

interface TeamChatViewProps {
  backendChannels?: BackendChannelItem[];
  activeChannelId?: string;
  onSelectChannel?: (channelId: string) => void;
  onCreateChannel?: (name: string, topic?: string) => Promise<void> | void;
  onDeleteChannel?: (channelId: string) => Promise<void> | void;
  backendMessages?: BackendChatMessage[];
  currentUser?: { id: string; displayName: string; email: string } | null;
  canModerateChat?: boolean;
  onSendBackendMessage?: (
    content: string,
    attachments?: BackendChatAttachment[],
  ) => Promise<void> | void;
  onDeleteMessage?: (messageId: string) => Promise<void> | void;
}

interface ChatItem {
  id: string;
  sender: string;
  time: string;
  content: string;
  isOwn?: boolean;
  attachment?: BackendChatAttachment;
}

const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'U';

export function TeamChatView({
  backendChannels = [],
  activeChannelId: controlledChannelId,
  onSelectChannel,
  onCreateChannel,
  onDeleteChannel,
  backendMessages = [],
  currentUser,
  canModerateChat = false,
  onSendBackendMessage,
  onDeleteMessage,
}: TeamChatViewProps) {
  const displayName = currentUser?.displayName || 'Workspace Owner';

  const normalizedChannels =
    backendChannels.length > 0
      ? backendChannels.map((c) => ({
          id: c.id,
          name: c.name,
          description: c.topic || 'Workspace collaboration channel.',
          isPrivate: Boolean(c.isPrivate),
        }))
      : [
          {
            id: 'general',
            name: 'general',
            description: 'Main workspace coordination and sprint updates.',
            isPrivate: false,
          },
        ];

  const [fallbackChannelId, setFallbackChannelId] = useState<string>(
    normalizedChannels[0]?.id || 'general',
  );
  const activeChannelId = controlledChannelId || fallbackChannelId;
  const activeChannel =
    normalizedChannels.find((c) => c.id === activeChannelId) || normalizedChannels[0];

  const [channelSearch, setChannelSearch] = useState('');
  const [messageSearch, setMessageSearch] = useState('');
  const [showMessageSearch, setShowMessageSearch] = useState(false);
  const [showDetailsPanel, setShowDetailsPanel] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [starred, setStarred] = useState(true);
  const [composerText, setComposerText] = useState('');
  const [pendingAttachment, setPendingAttachment] = useState<BackendChatAttachment | null>(null);
  const [showNewChannelForm, setShowNewChannelForm] = useState(false);
  const [newChannelName, setNewChannelName] = useState('');
  const [newChannelTopic, setNewChannelTopic] = useState('');
  const [creatingChannel, setCreatingChannel] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const handleSelectChannel = (id: string) => {
    setFallbackChannelId(id);
    onSelectChannel?.(id);
  };

  const combinedMessages: ChatItem[] = backendMessages.map((bm) => ({
    id: bm.id,
    sender: bm.senderName || displayName,
    time: new Date(bm.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    content: bm.content,
    isOwn: currentUser?.id ? bm.senderUserId === currentUser.id : false,
    attachment: Array.isArray(bm.attachments) && bm.attachments.length > 0 ? bm.attachments[0] : undefined,
  }));

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [combinedMessages.length, activeChannelId]);

  const visibleMessages = combinedMessages.filter(
    (m) =>
      messageSearch === '' ||
      m.content.toLowerCase().includes(messageSearch.toLowerCase()) ||
      m.sender.toLowerCase().includes(messageSearch.toLowerCase()),
  );

  const sharedAttachments = combinedMessages
    .filter((m) => m.attachment)
    .map((m) => m.attachment!);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const sizeLabel = sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
    const ext = file.name.split('.').pop()?.toUpperCase() || 'FILE';
    setPendingAttachment({ name: file.name, size: sizeLabel, type: ext });
    e.target.value = '';
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!composerText.trim() && !pendingAttachment) return;
    const text = composerText.trim() || `Shared file: ${pendingAttachment?.name}`;
    const attachments = pendingAttachment ? [pendingAttachment] : undefined;
    setComposerText('');
    setPendingAttachment(null);
    if (onSendBackendMessage) {
      await onSendBackendMessage(text, attachments);
    }
  };

  const handleCreateChannelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChannelName.trim() || !onCreateChannel) return;
    setCreatingChannel(true);
    try {
      await onCreateChannel(newChannelName.trim().toLowerCase().replace(/\s+/g, '-'), newChannelTopic.trim() || undefined);
      setNewChannelName('');
      setNewChannelTopic('');
      setShowNewChannelForm(false);
    } finally {
      setCreatingChannel(false);
    }
  };

  const filteredChannels = normalizedChannels.filter((c) =>
    c.name.toLowerCase().includes(channelSearch.toLowerCase()),
  );

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden flex h-[calc(100vh-140px)] min-h-[580px]">
      {/* COLUMN 1: Channels Navigation */}
      <div className="w-64 border-r border-slate-200/80 bg-slate-50/40 flex flex-col shrink-0">
        <div className="p-3.5 border-b border-slate-200/70 space-y-2.5">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              type="text"
              value={channelSearch}
              onChange={(e) => setChannelSearch(e.target.value)}
              placeholder="Search channels..."
              className="w-full pl-8 pr-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7042F5]"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-4 text-xs">
          <div>
            <div className="px-2 mb-1.5 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Channels ({filteredChannels.length})
              </span>
              {onCreateChannel && (
                <button
                  type="button"
                  onClick={() => setShowNewChannelForm((v) => !v)}
                  className="text-[11px] font-bold text-[#7042F5] hover:underline"
                >
                  + New
                </button>
              )}
            </div>

            {showNewChannelForm && (
              <form
                onSubmit={handleCreateChannelSubmit}
                className="mb-2.5 p-2.5 rounded-xl border border-[#7042F5]/30 bg-white space-y-2"
              >
                <input
                  type="text"
                  required
                  value={newChannelName}
                  onChange={(e) => setNewChannelName(e.target.value)}
                  placeholder="channel-name"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs outline-none focus:border-[#7042F5]"
                />
                <input
                  type="text"
                  value={newChannelTopic}
                  onChange={(e) => setNewChannelTopic(e.target.value)}
                  placeholder="Topic (optional)"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs outline-none focus:border-[#7042F5]"
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowNewChannelForm(false)}
                    className="px-2 py-1 text-[11px] text-slate-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creatingChannel}
                    className="px-2.5 py-1 rounded-lg bg-[#7042F5] text-white text-[11px] font-semibold hover:bg-[#5425DC] disabled:opacity-50"
                  >
                    {creatingChannel ? 'Adding...' : 'Create'}
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-0.5">
              {filteredChannels.map((ch) => (
                <button
                  key={ch.id}
                  onClick={() => handleSelectChannel(ch.id)}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl transition ${
                    activeChannel.id === ch.id
                      ? 'bg-[#EDE7FF] text-[#5425DC] font-bold'
                      : 'text-slate-600 hover:bg-slate-100/80 font-medium'
                  }`}
                >
                  <span className="truncate"># {ch.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* COLUMN 2: Main Conversation Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-white">
        {/* Conversation Header */}
        <div className="px-5 py-3.5 border-b border-slate-200/80 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900"># {activeChannel.name}</h2>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                Live Sync
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">{activeChannel.description}</p>
          </div>

          <div className="flex items-center gap-2">
            {showMessageSearch && (
              <input
                type="text"
                value={messageSearch}
                onChange={(e) => setMessageSearch(e.target.value)}
                placeholder="Search messages..."
                className="px-3 py-1 rounded-lg border border-slate-200 text-xs w-44 focus:outline-none focus:ring-2 focus:ring-[#7042F5]"
              />
            )}
            <button
              onClick={() => setShowMessageSearch(!showMessageSearch)}
              className={`p-2 rounded-lg border text-slate-500 hover:bg-slate-50 transition ${
                showMessageSearch ? 'border-[#7042F5]/40 text-[#7042F5] bg-[#EDE7FF]/50' : 'border-slate-200'
              }`}
              title="Search messages"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
            <button
              onClick={() => setShowDetailsPanel(!showDetailsPanel)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition ${
                showDetailsPanel ? 'border-[#7042F5]/40 text-[#7042F5] bg-[#EDE7FF]/50' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              Details
            </button>
          </div>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {visibleMessages.length === 0 ? (
            <div className="text-center text-xs text-slate-400 py-12">
              No messages in #{activeChannel.name} yet. Start the conversation below.
            </div>
          ) : (
            visibleMessages.map((m) => (
              <div
                key={m.id}
                className={`group flex items-start gap-3 ${m.isOwn ? 'flex-row-reverse text-right' : ''}`}
              >
                <div className="w-8 h-8 rounded-full bg-[#EDE7FF] text-[#5425DC] font-bold text-xs flex items-center justify-center shrink-0">
                  {getInitials(m.sender)}
                </div>
                <div className={`max-w-[75%] space-y-1.5 ${m.isOwn ? 'items-end flex flex-col' : ''}`}>
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="font-bold text-slate-900">{m.sender}</span>
                    <span className="text-slate-400">{m.time}</span>
                    {onDeleteMessage && (canModerateChat || m.isOwn) && (
                      <button
                        type="button"
                        onClick={() => onDeleteMessage(m.id)}
                        title="Delete message"
                        className="opacity-0 group-hover:opacity-100 text-[10px] font-semibold text-rose-600 hover:underline transition"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                  <div
                    className={`p-3 rounded-2xl text-xs leading-relaxed ${
                      m.isOwn
                        ? 'bg-[#EDE7FF]/60 text-slate-800 border border-[#7042F5]/20'
                        : 'bg-slate-50 text-slate-700 border border-slate-100'
                    }`}
                  >
                    {m.content}
                  </div>
                  {m.attachment && (
                    <div className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between gap-4 text-left shadow-2xs">
                      <div>
                        <div className="text-xs font-bold text-slate-900">{m.attachment.name}</div>
                        <div className="text-[10px] text-slate-400">
                          {m.attachment.type} • {m.attachment.size}
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold text-[#7042F5]">Attached</span>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Pending Attachment Pill */}
        {pendingAttachment && (
          <div className="px-4 py-2 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700">
              Attachment: <span className="font-bold">{pendingAttachment.name}</span> ({pendingAttachment.size})
            </span>
            <button
              type="button"
              onClick={() => setPendingAttachment(null)}
              className="text-rose-600 font-semibold hover:underline"
            >
              Remove
            </button>
          </div>
        )}

        {/* Message Composer */}
        <form onSubmit={handleSend} className="p-3.5 border-t border-slate-200/80 bg-white flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFilePick}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Attach file"
            className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-[#7042F5] transition"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
            </svg>
          </button>
          <input
            type="text"
            value={composerText}
            onChange={(e) => setComposerText(e.target.value)}
            placeholder={`Message #${activeChannel.name}...`}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7042F5]"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-[#7042F5] hover:bg-[#5425DC] text-white font-semibold text-xs shadow-xs transition"
          >
            Send
          </button>
        </form>
      </div>

      {/* COLUMN 3: Conversation Details */}
      {showDetailsPanel && (
        <div className="hidden lg:flex w-72 border-l border-slate-200/80 bg-slate-50/30 flex-col p-4 space-y-5 overflow-y-auto shrink-0">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900">Conversation Details</h3>
            <button
              onClick={() => setShowDetailsPanel(false)}
              className="text-slate-400 hover:text-slate-600 text-xs"
            >
              ✕
            </button>
          </div>

          <div className="p-3.5 bg-white border border-slate-200/80 rounded-xl space-y-1.5">
            <div className="text-[11px] font-bold text-slate-700">Description</div>
            <p className="text-[11px] text-slate-500 leading-relaxed">{activeChannel.description}</p>
          </div>

          <div className="space-y-2.5">
            <div className="text-[11px] font-bold text-slate-700">Members (1)</div>
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-[#EDE7FF] text-[#5425DC] font-bold text-[10px] flex items-center justify-center shrink-0">
                {getInitials(displayName)}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 truncate">{displayName}</div>
                <div className="text-[10px] text-slate-400 truncate">Owner</div>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="text-[11px] font-bold text-slate-700">
              Shared Attachments ({sharedAttachments.length})
            </div>
            {sharedAttachments.length === 0 ? (
              <p className="text-[11px] text-slate-400">No files shared yet.</p>
            ) : (
              <div className="space-y-2">
                {sharedAttachments.map((att, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 bg-white border border-slate-200/80 rounded-xl text-[11px] flex items-center justify-between"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-800 truncate">{att.name}</div>
                      <div className="text-[10px] text-slate-400">{att.size}</div>
                    </div>
                    <span className="text-[#7042F5] font-semibold shrink-0 ml-2">{att.type}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-200/70 space-y-2 text-xs">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-medium text-slate-700">Notifications</span>
              <input
                type="checkbox"
                checked={notificationsEnabled}
                onChange={(e) => setNotificationsEnabled(e.target.checked)}
                className="rounded accent-[#7042F5]"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-medium text-slate-700">Starred</span>
              <input
                type="checkbox"
                checked={starred}
                onChange={(e) => setStarred(e.target.checked)}
                className="rounded accent-[#7042F5]"
              />
            </label>

            {canModerateChat && onDeleteChannel && activeChannel.name.toLowerCase() !== 'general' && (
              <button
                type="button"
                onClick={() => onDeleteChannel(activeChannel.id)}
                className="w-full mt-2 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-600 font-semibold text-xs hover:bg-rose-100 transition"
              >
                Delete Channel
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
