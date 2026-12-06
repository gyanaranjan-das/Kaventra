'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Check,
  Download,
  Lock,
  MessageSquare,
  Paperclip,
  Pencil,
  Pin,
  Plus,
  Reply,
  Search,
  Send,
  Smile,
  SmilePlus,
  Trash2,
  Users,
  X,
} from 'lucide-react';

const EmojiPicker = dynamic(() => import('emoji-picker-react'), { ssr: false });

export interface BackendChatAttachment {
  name: string;
  size: string;
  type: string;
  url?: string;
  dataUrl?: string;
}

export interface ChatMemberOption {
  id: string;
  displayName: string;
  email: string;
}

export interface BackendChatMessage {
  id: string;
  senderUserId: string;
  senderName?: string;
  content: string;
  attachments?: BackendChatAttachment[];
  replyTo?: { id: string; senderName: string; content: string } | null;
  parentMessageId?: string | null;
  editedAt?: string | null;
  pinned?: boolean;
  reactions?: Record<string, string[]>;
  createdAt: string;
}

export type ChannelScope =
  | 'ORGANIZATION'
  | 'WORKSPACE'
  | 'TEAM'
  | 'PROJECT'
  | 'PRIVATE'
  | 'ANNOUNCEMENT';

export type HistoryVisibility = 'ALL' | 'FROM_JOIN' | 'DAYS_30';

export interface BackendChannelItem {
  id: string;
  name: string;
  topic?: string | null;
  isPrivate?: boolean;
  scope?: ChannelScope;
  historyVisibility?: HistoryVisibility;
  clientVisible?: boolean;
}

interface TeamChatViewProps {
  backendChannels?: BackendChannelItem[];
  activeChannelId?: string;
  unreadByChannel?: Record<string, number>;
  chatMembers?: ChatMemberOption[];
  typingUserName?: string | null;
  onSelectChannel?: (channelId: string) => void;
  onCreateChannel?: (
    name: string,
    topic?: string,
    isPrivate?: boolean,
    options?: {
      scope?: ChannelScope;
      historyVisibility?: HistoryVisibility;
      clientVisible?: boolean;
    },
  ) => Promise<void> | void;
  onUpdateChannelSettings?: (
    channelId: string,
    settings: {
      scope?: ChannelScope;
      historyVisibility?: HistoryVisibility;
      clientVisible?: boolean;
    },
  ) => Promise<void> | void;
  onDeleteChannel?: (channelId: string) => Promise<void> | void;
  onStartDm?: (targetUserId: string) => Promise<void> | void;
  backendMessages?: BackendChatMessage[];
  currentUser?: { id: string; displayName: string; email: string } | null;
  canModerateChat?: boolean;
  onTyping?: (isTyping: boolean) => void;
  onSendBackendMessage?: (
    content: string,
    options?: {
      attachments?: BackendChatAttachment[];
      replyTo?: { id: string; senderName: string; content: string } | null;
    },
  ) => Promise<void> | void;
  onEditMessage?: (messageId: string, content: string) => Promise<void> | void;
  onToggleReaction?: (messageId: string, emoji: string) => Promise<void> | void;
  onTogglePin?: (messageId: string) => Promise<void> | void;
  onDeleteMessage?: (messageId: string) => Promise<void> | void;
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
  unreadByChannel = {},
  chatMembers = [],
  typingUserName = null,
  onSelectChannel,
  onCreateChannel,
  onUpdateChannelSettings,
  onDeleteChannel,
  onStartDm,
  backendMessages = [],
  currentUser,
  canModerateChat = false,
  onTyping,
  onSendBackendMessage,
  onEditMessage,
  onToggleReaction,
  onTogglePin,
  onDeleteMessage,
}: TeamChatViewProps) {
  const displayName = currentUser?.displayName || 'Workspace Owner';

  const normalizedChannels = (
    backendChannels.length > 0
      ? backendChannels
      : [{ id: 'general', name: 'general', topic: 'Main workspace coordination.', isPrivate: false }]
  ).map((c) => {
    const isDm = c.name.startsWith('dm:');
    let dmTitle = c.topic || 'Direct Message';
    if (isDm && currentUser?.id) {
      const ids = c.name.replace('dm:', '').split(':');
      const otherId = ids.find((id) => id !== currentUser.id) || ids[0];
      const matched = chatMembers.find((m) => m.id === otherId);
      if (matched) dmTitle = matched.displayName;
    }
    return {
      id: c.id,
      rawName: c.name,
      name: isDm ? dmTitle : c.name,
      isDm,
      description: isDm ? 'Private 1-on-1 direct message.' : c.topic || 'Workspace collaboration channel.',
      isPrivate: Boolean(c.isPrivate),
      scope: (c.scope || (c.isPrivate ? 'PRIVATE' : 'WORKSPACE')) as ChannelScope,
      historyVisibility: (c.historyVisibility || 'ALL') as HistoryVisibility,
      clientVisible: Boolean(c.clientVisible),
      unread: unreadByChannel[c.id] || 0,
    };
  });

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
  const [replyingTo, setReplyingTo] = useState<{ id: string; senderName: string; content: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [emojiPickerForId, setEmojiPickerForId] = useState<string | null>(null);
  const [showComposerEmoji, setShowComposerEmoji] = useState(false);
  const [pendingAttachment, setPendingAttachment] = useState<BackendChatAttachment | null>(null);

  const [showNewChannelForm, setShowNewChannelForm] = useState(false);
  const [newChannelName, setNewChannelName] = useState('');
  const [newChannelTopic, setNewChannelTopic] = useState('');
  const [newChannelPrivate, setNewChannelPrivate] = useState(false);
  const [newChannelScope, setNewChannelScope] = useState<ChannelScope>('WORKSPACE');
  const [newChannelHistory, setNewChannelHistory] = useState<HistoryVisibility>('ALL');
  const [newChannelClientVisible, setNewChannelClientVisible] = useState(false);
  const [creatingChannel, setCreatingChannel] = useState(false);

  const [showDmPicker, setShowDmPicker] = useState(false);
  const [showGroupPicker, setShowGroupPicker] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupMemberIds, setGroupMemberIds] = useState<string[]>([]);
  const [creatingGroup, setCreatingGroup] = useState(false);
  const [threadParentId, setThreadParentId] = useState<string | null>(null);
  const [threadReplyText, setThreadReplyText] = useState('');
  const [sendingThreadReply, setSendingThreadReply] = useState(false);
  const [showMentionMenu, setShowMentionMenu] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const typingTimerRef = useRef<number | null>(null);

  const handleSelectChannel = (id: string) => {
    setFallbackChannelId(id);
    setReplyingTo(null);
    setEditingId(null);
    setThreadParentId(null);
    onSelectChannel?.(id);
  };

  const formattedMessages = backendMessages.map((bm) => ({
    id: bm.id,
    sender: bm.senderName || displayName,
    time: new Date(bm.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    content: bm.content,
    isOwn: currentUser?.id ? bm.senderUserId === currentUser.id : false,
    attachment: Array.isArray(bm.attachments) && bm.attachments.length > 0 ? bm.attachments[0] : undefined,
    replyTo: bm.replyTo || null,
    editedAt: bm.editedAt || null,
    pinned: Boolean(bm.pinned),
    reactions: bm.reactions || {},
  }));

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [formattedMessages.length, activeChannelId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEmojiPickerForId(null);
        setShowComposerEmoji(false);
        setShowMentionMenu(false);
        setShowDmPicker(false);
        setShowGroupPicker(false);
        setThreadParentId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const pinnedMessages = formattedMessages.filter((m) => m.pinned);

  const visibleMessages = formattedMessages.filter(
    (m) =>
      messageSearch === '' ||
      m.content.toLowerCase().includes(messageSearch.toLowerCase()) ||
      m.sender.toLowerCase().includes(messageSearch.toLowerCase()),
  );

  const sharedAttachments = formattedMessages
    .filter((m) => m.attachment)
    .map((m) => m.attachment!);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const sizeLabel = sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
    const ext = file.name.split('.').pop()?.toUpperCase() || 'FILE';

    if (file.type.startsWith('image/') && file.size <= 1_500_000) {
      const reader = new FileReader();
      reader.onload = () => {
        setPendingAttachment({
          name: file.name,
          size: sizeLabel,
          type: ext,
          dataUrl: typeof reader.result === 'string' ? reader.result : undefined,
        });
      };
      reader.readAsDataURL(file);
    } else {
      setPendingAttachment({ name: file.name, size: sizeLabel, type: ext });
    }
    e.target.value = '';
  };

  const handleComposerChange = (val: string) => {
    setComposerText(val);
    setShowMentionMenu(val.endsWith('@') || /\s@[a-zA-Z0-9_]*$/.test(val));
    if (onTyping) {
      onTyping(true);
      if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = window.setTimeout(() => onTyping(false), 1800);
    }
  };

  const insertMention = (name: string) => {
    const updated = composerText.replace(/@[a-zA-Z0-9_]*$/, `@${name} `);
    setComposerText(updated);
    setShowMentionMenu(false);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!composerText.trim() && !pendingAttachment) return;
    const text = composerText.trim() || `Shared file: ${pendingAttachment?.name}`;
    const attachments = pendingAttachment ? [pendingAttachment] : undefined;
    const replyPayload = replyingTo;

    setComposerText('');
    setPendingAttachment(null);
    setReplyingTo(null);
    setShowMentionMenu(false);
    onTyping?.(false);

    if (onSendBackendMessage) {
      await onSendBackendMessage(text, { attachments, replyTo: replyPayload });
    }
  };

  const handleSaveEdit = async (messageId: string) => {
    if (!editingText.trim() || !onEditMessage) return;
    await onEditMessage(messageId, editingText.trim());
    setEditingId(null);
    setEditingText('');
  };

  const handleCreateChannelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChannelName.trim() || !onCreateChannel) return;
    setCreatingChannel(true);
    try {
      await onCreateChannel(
        newChannelName.trim().toLowerCase().replace(/\s+/g, '-'),
        newChannelTopic.trim() || undefined,
        newChannelPrivate || newChannelScope === 'PRIVATE',
        {
          scope: newChannelScope,
          historyVisibility: newChannelHistory,
          clientVisible: newChannelClientVisible,
        },
      );
      setNewChannelName('');
      setNewChannelTopic('');
      setNewChannelPrivate(false);
      setNewChannelScope('WORKSPACE');
      setNewChannelHistory('ALL');
      setNewChannelClientVisible(false);
      setShowNewChannelForm(false);
    } finally {
      setCreatingChannel(false);
    }
  };

  const publicAndPrivateChannels = normalizedChannels.filter(
    (c) => !c.isDm && c.name.toLowerCase().includes(channelSearch.toLowerCase()),
  );
  const dmChannels = normalizedChannels.filter(
    (c) => c.isDm && c.name.toLowerCase().includes(channelSearch.toLowerCase()),
  );
  const otherMembers = chatMembers.filter((m) => m.id !== currentUser?.id);
  const channelMembers = activeChannel.isDm
    ? chatMembers.filter((m) =>
        activeChannel.rawName.replace('dm:', '').split(':').includes(m.id),
      )
    : chatMembers;

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden flex h-[calc(100vh-140px)] min-h-[600px]">
      {/* COLUMN 1: Channels & Direct Messages */}
      <div className="w-64 border-r border-slate-200/80 bg-slate-50/40 flex flex-col shrink-0">
        <div className="p-3.5 border-b border-slate-200/70">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={channelSearch}
              onChange={(e) => setChannelSearch(e.target.value)}
              placeholder="Search channels or DMs..."
              className="w-full pl-8 pr-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7042F5]"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-5 text-xs">
          {/* Channels */}
          <div>
            <div className="px-2 mb-1.5 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Channels ({publicAndPrivateChannels.length})
              </span>
              {onCreateChannel && (
                <button
                  type="button"
                  onClick={() => setShowNewChannelForm((v) => !v)}
                  className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#7042F5] hover:underline"
                >
                  <Plus className="w-3 h-3" /> New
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
                <div className="grid grid-cols-2 gap-1.5">
                  <select
                    value={newChannelScope}
                    onChange={(e) => {
                      const val = e.target.value as ChannelScope;
                      setNewChannelScope(val);
                      if (val === 'PRIVATE') setNewChannelPrivate(true);
                    }}
                    className="px-2 py-1 rounded-lg border border-slate-200 text-[11px] bg-white text-slate-700 outline-none focus:border-[#7042F5]"
                    title="Channel scope"
                  >
                    <option value="WORKSPACE">Workspace</option>
                    <option value="ORGANIZATION">Organization</option>
                    <option value="TEAM">Team</option>
                    <option value="PROJECT">Project</option>
                    <option value="PRIVATE">Private</option>
                    <option value="ANNOUNCEMENT">Announcement</option>
                  </select>
                  <select
                    value={newChannelHistory}
                    onChange={(e) => setNewChannelHistory(e.target.value as HistoryVisibility)}
                    className="px-2 py-1 rounded-lg border border-slate-200 text-[11px] bg-white text-slate-700 outline-none focus:border-[#7042F5]"
                    title="History visibility"
                  >
                    <option value="ALL">All History</option>
                    <option value="FROM_JOIN">From Join</option>
                    <option value="DAYS_30">Last 30 Days</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 text-[11px] text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newChannelPrivate}
                    onChange={(e) => setNewChannelPrivate(e.target.checked)}
                    className="rounded accent-[#7042F5]"
                  />
                  <Lock className="w-3 h-3 text-slate-500" />
                  <span>Private channel</span>
                </label>
                <label className="flex items-center gap-2 text-[11px] text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newChannelClientVisible}
                    onChange={(e) => setNewChannelClientVisible(e.target.checked)}
                    className="rounded accent-[#7042F5]"
                  />
                  <span>Client-visible conversation</span>
                </label>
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
              {publicAndPrivateChannels.map((ch) => (
                <button
                  key={ch.id}
                  onClick={() => handleSelectChannel(ch.id)}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl transition ${
                    activeChannel.id === ch.id
                      ? 'bg-[#EDE7FF] text-[#5425DC] font-bold'
                      : 'text-slate-600 hover:bg-slate-100/80 font-medium'
                  }`}
                >
                  <span className="flex items-center gap-1.5 truncate">
                    {ch.isPrivate ? <Lock className="w-3 h-3 shrink-0" /> : <span>#</span>}
                    <span className="truncate">{ch.name}</span>
                  </span>
                  {ch.unread > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-[#7042F5] text-white text-[10px] font-bold">
                      {ch.unread}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Direct Messages */}
          <div>
            <div className="px-2 mb-1.5 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Direct Messages
              </span>
              <div className="flex items-center gap-2">
                {onStartDm && otherMembers.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowDmPicker((v) => !v);
                      setShowGroupPicker(false);
                    }}
                    className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#7042F5] hover:underline"
                  >
                    <Plus className="w-3 h-3" /> DM
                  </button>
                )}
                {onCreateChannel && otherMembers.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowGroupPicker((v) => !v);
                      setShowDmPicker(false);
                    }}
                    className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#7042F5] hover:underline"
                  >
                    <Users className="w-3 h-3" /> Group
                  </button>
                )}
              </div>
            </div>

            {showGroupPicker && (
              <div className="mb-2 p-2.5 rounded-xl border border-[#7042F5]/30 bg-white space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                    New Group Chat
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowGroupPicker(false)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="Enter group name"
                  className="w-full px-2 py-1 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#7042F5]"
                />
                <div className="max-h-32 overflow-y-auto space-y-1">
                  {otherMembers.map((mem) => {
                    const checked = groupMemberIds.includes(mem.id);
                    return (
                      <label
                        key={mem.id}
                        className="flex items-center gap-2 px-1.5 py-1 rounded-lg hover:bg-slate-50 cursor-pointer text-xs text-slate-700"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setGroupMemberIds((prev) =>
                              prev.includes(mem.id)
                                ? prev.filter((id) => id !== mem.id)
                                : [...prev, mem.id],
                            )
                          }
                          className="rounded accent-[#7042F5]"
                        />
                        <span className="truncate">{mem.displayName}</span>
                      </label>
                    );
                  })}
                </div>
                <button
                  type="button"
                  disabled={groupMemberIds.length < 2 || creatingGroup}
                  onClick={async () => {
                    if (!onCreateChannel || groupMemberIds.length < 2) return;
                    setCreatingGroup(true);
                    try {
                      const selectedNames = otherMembers
                        .filter((m) => groupMemberIds.includes(m.id))
                        .map((m) => m.displayName);
                      const fallbackSlug = `group-${selectedNames
                        .map((n) => n.split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, ''))
                        .filter(Boolean)
                        .join('-')
                        .slice(0, 24)}`;
                      await onCreateChannel(
                        groupName.trim() || fallbackSlug,
                        `Group: ${selectedNames.join(', ')}`,
                        true,
                      );
                      setGroupName('');
                      setGroupMemberIds([]);
                      setShowGroupPicker(false);
                    } finally {
                      setCreatingGroup(false);
                    }
                  }}
                  className="w-full py-1.5 rounded-lg bg-[#7042F5] text-white text-[11px] font-bold hover:bg-[#5E32E0] disabled:opacity-50 transition"
                >
                  {creatingGroup ? 'Creating...' : `Create Group (${groupMemberIds.length})`}
                </button>
              </div>
            )}

            {showDmPicker && (
              <div className="mb-2 p-2 rounded-xl border border-[#7042F5]/30 bg-white space-y-1">
                <div className="text-[10px] font-semibold text-slate-400 px-1">Start conversation</div>
                {otherMembers.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={async () => {
                      setShowDmPicker(false);
                      await onStartDm?.(m.id);
                    }}
                    className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-[#EDE7FF]/60 flex items-center gap-2 text-xs text-slate-800"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#EDE7FF] text-[#5425DC] font-bold text-[9px] flex items-center justify-center shrink-0">
                      {getInitials(m.displayName)}
                    </span>
                    <span className="truncate font-medium">{m.displayName}</span>
                  </button>
                ))}
              </div>
            )}

            {dmChannels.length === 0 ? (
              <p className="px-2 text-[11px] text-slate-400">No direct messages yet.</p>
            ) : (
              <div className="space-y-0.5">
                {dmChannels.map((dm) => (
                  <button
                    key={dm.id}
                    onClick={() => handleSelectChannel(dm.id)}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl transition ${
                      activeChannel.id === dm.id
                        ? 'bg-[#EDE7FF] text-[#5425DC] font-bold'
                        : 'text-slate-600 hover:bg-slate-100/80 font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="relative shrink-0">
                        <span className="w-5 h-5 rounded-full bg-[#EDE7FF] text-[#5425DC] font-bold text-[9px] flex items-center justify-center">
                          {getInitials(dm.name)}
                        </span>
                        <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-white" />
                      </span>
                      <span className="truncate">{dm.name}</span>
                    </span>
                    {dm.unread > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#7042F5] text-white text-[10px] font-bold">
                        {dm.unread}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* COLUMN 2: Main Conversation Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-white">
        {/* Conversation Header */}
        <div className="px-5 py-3.5 border-b border-slate-200/80 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                {activeChannel.isDm ? (
                  activeChannel.name
                ) : (
                  <>
                    {activeChannel.isPrivate && <Lock className="w-3.5 h-3.5 text-[#7042F5]" />}
                    <span># {activeChannel.name}</span>
                  </>
                )}
              </h2>
              {!activeChannel.isDm && (
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold uppercase tracking-wider">
                  {activeChannel.scope}
                </span>
              )}
              {activeChannel.clientVisible && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                  Client Shared
                </span>
              )}
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                Live Socket.IO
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
              <Search className="w-4 h-4" />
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

        {/* Pinned Messages Banner */}
        {pinnedMessages.length > 0 && (
          <div className="px-5 py-2 bg-[#FAF8FF] border-b border-[#7042F5]/15 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <Pin className="w-3.5 h-3.5 text-[#7042F5] shrink-0" />
              <span className="font-semibold text-[#5425DC] shrink-0">Pinned:</span>
              <span className="truncate text-slate-700">
                {pinnedMessages[pinnedMessages.length - 1].sender}: {pinnedMessages[pinnedMessages.length - 1].content}
              </span>
            </div>
            <span className="text-[10px] font-mono text-slate-400 shrink-0">
              {pinnedMessages.length} pinned
            </span>
          </div>
        )}

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {visibleMessages.length === 0 ? (
            <div className="text-center text-xs text-slate-400 py-12">
              No messages in {activeChannel.isDm ? activeChannel.name : `#${activeChannel.name}`} yet. Start the conversation below.
            </div>
          ) : (
            visibleMessages.map((m) => {
              const reactionEntries = Object.entries(m.reactions || {});
              return (
                <div
                  key={m.id}
                  className={`group flex items-start gap-3 ${m.isOwn ? 'flex-row-reverse text-right' : ''}`}
                >
                  <div className="w-8 h-8 rounded-full bg-[#EDE7FF] text-[#5425DC] font-bold text-xs flex items-center justify-center shrink-0">
                    {getInitials(m.sender)}
                  </div>
                  <div className={`max-w-[75%] space-y-1.5 ${m.isOwn ? 'items-end flex flex-col' : ''}`}>
                    {/* Sender + Time + Hover Icon Action Bar */}
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="font-bold text-slate-900">{m.sender}</span>
                      <span className="text-slate-400">{m.time}</span>
                      {m.editedAt && <span className="text-[10px] text-slate-400">(edited)</span>}
                      {m.pinned && <Pin className="w-3 h-3 text-[#7042F5]" />}

                      <div className="opacity-0 group-hover:opacity-100 inline-flex items-center gap-1 ml-1 transition">
                        {onToggleReaction && (
                          <button
                            type="button"
                            onClick={() =>
                              setEmojiPickerForId((prev) => (prev === m.id ? null : m.id))
                            }
                            title="React"
                            className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-[#7042F5]"
                          >
                            <SmilePlus className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setReplyingTo({ id: m.id, senderName: m.sender, content: m.content })
                          }
                          title="Reply"
                          className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-[#7042F5]"
                        >
                          <Reply className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setThreadParentId(m.id)}
                          title="Open thread"
                          className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-[#7042F5]"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </button>
                        {m.isOwn && onEditMessage && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(m.id);
                              setEditingText(m.content);
                            }}
                            title="Edit message"
                            className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-[#7042F5]"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {(canModerateChat || m.isOwn) && onTogglePin && (
                          <button
                            type="button"
                            onClick={() => onTogglePin(m.id)}
                            title={m.pinned ? 'Unpin message' : 'Pin message'}
                            className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-[#7042F5]"
                          >
                            <Pin className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {(canModerateChat || m.isOwn) && onDeleteMessage && (
                          <button
                            type="button"
                            onClick={() => onDeleteMessage(m.id)}
                            title="Delete message"
                            aria-label="Delete message"
                            className="p-1 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Full Emoji Picker for Message Reactions */}
                    {emojiPickerForId === m.id && onToggleReaction && (
                      <div className="relative z-30 mt-1 shadow-xl rounded-xl overflow-hidden border border-slate-200 bg-white">
                        <EmojiPicker
                          reactionsDefaultOpen={true}
                          width={320}
                          height={360}
                          onEmojiClick={(emojiData) => {
                            onToggleReaction(m.id, emojiData.emoji);
                            setEmojiPickerForId(null);
                          }}
                        />
                      </div>
                    )}

                    {/* Quoted Reply Context */}
                    {m.replyTo && (
                      <div className="px-3 py-1.5 rounded-xl border-l-2 border-[#7042F5] bg-slate-50 text-left text-[11px] text-slate-500">
                        <span className="font-semibold text-slate-700">{m.replyTo.senderName}: </span>
                        <span className="line-clamp-1">{m.replyTo.content}</span>
                      </div>
                    )}

                    {/* Message Bubble or Inline Edit */}
                    {editingId === m.id ? (
                      <div className="flex items-center gap-2 w-full">
                        <input
                          type="text"
                          value={editingText}
                          onChange={(e) => setEditingText(e.target.value)}
                          className="flex-1 px-3 py-1.5 rounded-xl border border-[#7042F5] text-xs outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(m.id)}
                          className="p-1.5 rounded-lg bg-[#7042F5] text-white"
                          title="Save edit"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-500"
                          title="Cancel edit"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div
                        className={`p-3 rounded-2xl text-xs leading-relaxed ${
                          m.isOwn
                            ? 'bg-[#EDE7FF]/60 text-slate-800 border border-[#7042F5]/20'
                            : 'bg-slate-50 text-slate-700 border border-slate-100'
                        }`}
                      >
                        {m.content}
                      </div>
                    )}

                    {/* Attachment Preview */}
                    {m.attachment && (
                      <div className="p-2.5 bg-white border border-slate-200 rounded-xl space-y-2 text-left shadow-2xs">
                        {m.attachment.dataUrl && (
                          <img
                            src={m.attachment.dataUrl}
                            alt={m.attachment.name}
                            className="max-h-44 rounded-lg object-cover border border-slate-100"
                          />
                        )}
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <div className="text-xs font-bold text-slate-900">{m.attachment.name}</div>
                            <div className="text-[10px] text-slate-400">
                              {m.attachment.type} • {m.attachment.size}
                            </div>
                          </div>
                          {m.attachment.dataUrl || m.attachment.url ? (
                            <a
                              href={m.attachment.dataUrl || m.attachment.url}
                              download={m.attachment.name}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7042F5] hover:underline"
                            >
                              <Download className="w-3.5 h-3.5" />
                              Save
                            </a>
                          ) : (
                            <span className="text-[11px] font-semibold text-[#7042F5]">Attached</span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Reaction Pills & Thread Reply Count */}
                    {(reactionEntries.length > 0 ||
                      formattedMessages.some((r) => r.replyTo?.id === m.id)) && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {reactionEntries.map(([emoji, userIds]) => {
                          const reacted = currentUser?.id ? userIds.includes(currentUser.id) : false;
                          return (
                            <button
                              key={emoji}
                              type="button"
                              onClick={() => onToggleReaction?.(m.id, emoji)}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px] transition ${
                                reacted
                                  ? 'border-[#7042F5]/40 bg-[#EDE7FF]/70 text-[#5425DC] font-semibold'
                                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                              }`}
                            >
                              <span>{emoji}</span>
                              <span>{userIds.length}</span>
                            </button>
                          );
                        })}
                        {(() => {
                          const replyCount = formattedMessages.filter((r) => r.replyTo?.id === m.id).length;
                          if (replyCount === 0) return null;
                          return (
                            <button
                              type="button"
                              onClick={() => setThreadParentId(m.id)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-[#7042F5]/25 bg-[#EDE7FF]/40 text-[#5425DC] text-[11px] font-semibold hover:bg-[#EDE7FF]/80 transition"
                            >
                              <MessageSquare className="w-3 h-3" />
                              <span>
                                {replyCount} {replyCount === 1 ? 'reply' : 'replies'}
                              </span>
                            </button>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Live Typing Indicator */}
        {typingUserName && (
          <div className="px-5 py-1.5 text-[11px] text-[#7042F5] font-medium bg-slate-50/50 border-t border-slate-100">
            {typingUserName} is typing...
          </div>
        )}

        {/* Reply / Quote Banner */}
        {replyingTo && (
          <div className="px-4 py-2 border-t border-slate-100 bg-[#FAF8FF] flex items-center justify-between text-xs">
            <div className="min-w-0">
              <span className="font-semibold text-[#5425DC]">Replying to {replyingTo.senderName}: </span>
              <span className="text-slate-600 truncate">{replyingTo.content}</span>
            </div>
            <button
              type="button"
              onClick={() => setReplyingTo(null)}
              className="text-slate-400 hover:text-slate-700 ml-2"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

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

        {/* @Mentions Popup */}
        {showMentionMenu && chatMembers.length > 0 && (
          <div className="mx-4 mb-1 p-1.5 rounded-xl border border-slate-200 bg-white shadow-lg max-w-xs space-y-0.5 text-xs">
            <div className="px-2 py-1 text-[10px] font-bold uppercase text-slate-400">Mention Member</div>
            {chatMembers.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => insertMention(m.displayName)}
                className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#EDE7FF]/60 flex items-center gap-2"
              >
                <span className="w-5 h-5 rounded-full bg-[#EDE7FF] text-[#5425DC] font-bold text-[9px] flex items-center justify-center">
                  {getInitials(m.displayName)}
                </span>
                <span className="font-medium text-slate-800">{m.displayName}</span>
              </button>
            ))}
          </div>
        )}

        {/* Composer Emoji Picker */}
        {showComposerEmoji && (
          <div className="relative z-30 mx-4 mb-1">
            <div className="absolute bottom-2 left-0 shadow-2xl rounded-xl overflow-hidden border border-slate-200 bg-white">
              <EmojiPicker
                width={320}
                height={380}
                onEmojiClick={(emojiData) => {
                  setComposerText((prev) => `${prev}${emojiData.emoji}`);
                  setShowComposerEmoji(false);
                }}
              />
            </div>
          </div>
        )}

        {/* Message Composer */}
        <form onSubmit={handleSend} className="p-3.5 border-t border-slate-200/80 bg-white flex items-center gap-2">
          <input ref={fileInputRef} type="file" className="hidden" onChange={handleFilePick} />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Attach file"
            className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-[#7042F5] transition"
          >
            <Paperclip className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setShowComposerEmoji((v) => !v)}
            title="Insert emoji"
            className={`p-2.5 rounded-xl border transition ${
              showComposerEmoji
                ? 'border-[#7042F5]/40 bg-[#EDE7FF]/60 text-[#7042F5]'
                : 'border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-[#7042F5]'
            }`}
          >
            <Smile className="w-4 h-4" />
          </button>
          <input
            type="text"
            value={composerText}
            onChange={(e) => handleComposerChange(e.target.value)}
            placeholder={`Message ${activeChannel.isDm ? activeChannel.name : `#${activeChannel.name}`}... (type @ to mention)`}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7042F5]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7042F5] hover:bg-[#5425DC] text-white font-semibold text-xs shadow-xs transition"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </form>
      </div>

      {/* Thread Replies Drawer */}
      {threadParentId && (() => {
        const parentMsg = formattedMessages.find((m) => m.id === threadParentId);
        if (!parentMsg) return null;
        const threadReplies = formattedMessages.filter((m) => m.replyTo?.id === parentMsg.id);
        return (
          <div className="w-[300px] border-l border-slate-200/80 bg-[#FBFBFE] flex flex-col shrink-0">
            <div className="px-4 py-3.5 border-b border-slate-200/70 flex items-center justify-between bg-white">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#7042F5]" />
                <span className="text-xs font-bold text-slate-900">Thread</span>
                <span className="text-[11px] text-slate-400">({threadReplies.length})</span>
              </div>
              <button
                type="button"
                onClick={() => setThreadParentId(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div className="p-3 rounded-xl bg-white border border-slate-200/80 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-slate-900">{parentMsg.sender}</span>
                  <span className="text-slate-400">{parentMsg.time}</span>
                </div>
                <p className="text-xs text-slate-700 whitespace-pre-wrap">{parentMsg.content}</p>
              </div>

              <div className="space-y-2.5">
                {threadReplies.length === 0 ? (
                  <p className="text-[11px] text-slate-400 text-center py-4">
                    No thread replies yet. Start the discussion below.
                  </p>
                ) : (
                  threadReplies.map((reply) => (
                    <div
                      key={reply.id}
                      className="p-2.5 rounded-xl bg-white border border-slate-200/70 space-y-1"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-slate-900">{reply.sender}</span>
                        <span className="text-slate-400">{reply.time}</span>
                      </div>
                      <p className="text-xs text-slate-700 whitespace-pre-wrap">{reply.content}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {onSendBackendMessage && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const trimmed = threadReplyText.trim();
                  if (!trimmed || sendingThreadReply) return;
                  setSendingThreadReply(true);
                  try {
                    await onSendBackendMessage(trimmed, {
                      replyTo: {
                        id: parentMsg.id,
                        senderName: parentMsg.sender,
                        content: parentMsg.content.slice(0, 120),
                      },
                    });
                    setThreadReplyText('');
                  } finally {
                    setSendingThreadReply(false);
                  }
                }}
                className="p-3 border-t border-slate-200/70 bg-white flex items-center gap-2"
              >
                <input
                  type="text"
                  value={threadReplyText}
                  onChange={(e) => setThreadReplyText(e.target.value)}
                  placeholder="Enter thread reply"
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#7042F5]"
                />
                <button
                  type="submit"
                  disabled={!threadReplyText.trim() || sendingThreadReply}
                  className="p-2 rounded-xl bg-[#7042F5] text-white hover:bg-[#5E32E0] disabled:opacity-50 transition"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        );
      })()}

      {/* COLUMN 3: Conversation Details */}
      {showDetailsPanel && !threadParentId && (
        <div className="hidden lg:flex w-72 border-l border-slate-200/80 bg-slate-50/30 flex-col p-4 space-y-5 overflow-y-auto shrink-0">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900">Conversation Details</h3>
            <button
              onClick={() => setShowDetailsPanel(false)}
              className="text-slate-400 hover:text-slate-600 text-xs"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3.5 bg-white border border-slate-200/80 rounded-xl space-y-1.5">
            <div className="text-[11px] font-bold text-slate-700">Description</div>
            <p className="text-[11px] text-slate-500 leading-relaxed">{activeChannel.description}</p>
          </div>

          <div className="space-y-2.5">
            <div className="text-[11px] font-bold text-slate-700">
              Members ({Math.max(1, channelMembers.length)})
            </div>
            <div className="space-y-2">
              {(channelMembers.length > 0 ? channelMembers : [{ id: 'self', displayName, email: '' }]).map((mem) => (
                <div key={mem.id} className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-[#EDE7FF] text-[#5425DC] font-bold text-[10px] flex items-center justify-center shrink-0">
                    {getInitials(mem.displayName)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">{mem.displayName}</div>
                    <div className="text-[10px] text-slate-400 truncate">{mem.email || 'Member'}</div>
                  </div>
                </div>
              ))}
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

          <div className="pt-3 border-t border-slate-200/70 space-y-2.5 text-xs">
            {canModerateChat && onUpdateChannelSettings && !activeChannel.isDm && (
              <div className="p-3 bg-white border border-slate-200/80 rounded-xl space-y-2.5 mb-2">
                <div className="text-[11px] font-bold text-slate-800">Channel Policies</div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">Scope</label>
                  <select
                    value={activeChannel.scope}
                    onChange={(e) =>
                      onUpdateChannelSettings(activeChannel.id, {
                        scope: e.target.value as ChannelScope,
                      })
                    }
                    className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-[11px] bg-white text-slate-700"
                  >
                    <option value="WORKSPACE">Workspace</option>
                    <option value="ORGANIZATION">Organization</option>
                    <option value="TEAM">Team</option>
                    <option value="PROJECT">Project</option>
                    <option value="PRIVATE">Private</option>
                    <option value="ANNOUNCEMENT">Announcement</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">History Visibility</label>
                  <select
                    value={activeChannel.historyVisibility}
                    onChange={(e) =>
                      onUpdateChannelSettings(activeChannel.id, {
                        historyVisibility: e.target.value as HistoryVisibility,
                      })
                    }
                    className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-[11px] bg-white text-slate-700"
                  >
                    <option value="ALL">All History</option>
                    <option value="FROM_JOIN">From Member Join</option>
                    <option value="DAYS_30">Last 30 Days</option>
                  </select>
                </div>
                <label className="flex items-center justify-between cursor-pointer pt-0.5">
                  <span className="text-[11px] font-medium text-slate-700">Share with Clients</span>
                  <input
                    type="checkbox"
                    checked={activeChannel.clientVisible}
                    onChange={(e) =>
                      onUpdateChannelSettings(activeChannel.id, {
                        clientVisible: e.target.checked,
                      })
                    }
                    className="rounded accent-[#7042F5]"
                  />
                </label>
              </div>
            )}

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

            {canModerateChat && onDeleteChannel && activeChannel.rawName.toLowerCase() !== 'general' && (
              <button
                type="button"
                onClick={() => onDeleteChannel(activeChannel.id)}
                title="Delete channel"
                className="w-full mt-2 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-600 font-semibold text-xs hover:bg-rose-100 transition inline-flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Channel</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
