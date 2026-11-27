'use client';

import React, { useState } from 'react';

export interface BackendChatMessage {
  id: string;
  senderUserId: string;
  content: string;
  createdAt: string;
}

interface TeamChatViewProps {
  backendMessages?: BackendChatMessage[];
  onSendBackendMessage?: (content: string) => Promise<void> | void;
}

interface ChatItem {
  id: string;
  sender: string;
  avatar: string;
  time: string;
  content: string;
  isOwn?: boolean;
  attachment?: {
    name: string;
    size: string;
    type: 'PDF' | 'FIGMA' | 'IMAGE';
    url?: string;
  };
}

interface ChannelItem {
  id: string;
  name: string;
  type: 'channel' | 'dm';
  description: string;
  unread: number;
  online?: boolean;
  avatar?: string;
  members: Array<{ name: string; role: string; avatar: string }>;
}

const CHANNELS: ChannelItem[] = [
  {
    id: 'general',
    name: 'general',
    type: 'channel',
    description: 'Main workspace coordination, sprint announcements, and cross-team updates.',
    unread: 0,
    members: [
      { name: 'Gyanaranjan Das', role: 'Owner', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces' },
      { name: 'Esther Howard', role: 'Data Analyst Lead', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop&crop=faces' },
      { name: 'Leslie Alexander', role: 'Product Executive', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=faces' },
      { name: 'Kristin Watson', role: 'Interaction Designer', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=64&h=64&fit=crop&crop=faces' },
    ],
  },
  {
    id: 'project-apollo',
    name: 'project-apollo',
    type: 'channel',
    description: 'Project Apollo Q4 deliverables, architecture reviews, and release milestones.',
    unread: 4,
    members: [
      { name: 'Gyanaranjan Das', role: 'Owner', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces' },
      { name: 'Leslie Alexander', role: 'Product Executive', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=faces' },
    ],
  },
  {
    id: 'design-system',
    name: 'design-system',
    type: 'channel',
    description: 'UI/UX design tokens, Figma handoffs, and component accessibility.',
    unread: 12,
    members: [
      { name: 'Kristin Watson', role: 'Interaction Designer', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=64&h=64&fit=crop&crop=faces' },
      { name: 'Jane Cooper', role: 'Design Lead', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop&crop=faces' },
    ],
  },
  {
    id: 'dm-esther',
    name: 'Esther Howard',
    type: 'dm',
    description: 'Direct message with Esther Howard (Data Analyst Lead).',
    unread: 2,
    online: true,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop&crop=faces',
    members: [
      { name: 'Esther Howard', role: 'Data Analyst Lead', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop&crop=faces' },
    ],
  },
  {
    id: 'dm-leslie',
    name: 'Leslie Alexander',
    type: 'dm',
    description: 'Direct message with Leslie Alexander (Product Executive).',
    unread: 0,
    online: true,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=faces',
    members: [
      { name: 'Leslie Alexander', role: 'Product Executive', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=faces' },
    ],
  },
];

const INITIAL_MESSAGES_BY_CHANNEL: Record<string, ChatItem[]> = {
  general: [
    {
      id: 'm-1',
      sender: 'Esther Howard',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop&crop=faces',
      time: '11:25 AM',
      content: 'Hi everyone, can we get an update on the progress of the Project Apollo deliverables?',
    },
    {
      id: 'm-2',
      sender: 'Leslie Alexander',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=faces',
      time: '11:27 AM',
      content: 'Sure thing! I have attached the updated Q4 architecture spec and Figma wireframes. Take a look and let me know if you have feedback.',
      attachment: {
        name: 'Project_Apollo_Architecture_v2.pdf',
        size: '2.4 MB',
        type: 'PDF',
      },
    },
    {
      id: 'm-3',
      sender: 'Gyanaranjan Das',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces',
      time: '11:28 AM',
      content: 'Looks great! I am wrapping up the workspace navigation and will push the final build shortly.',
      isOwn: true,
    },
  ],
  'project-apollo': [
    {
      id: 'm-4',
      sender: 'Kristin Watson',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=64&h=64&fit=crop&crop=faces',
      time: '10:12 AM',
      content: 'Uploaded the Kanban & Gantt responsive breakpoints for review.',
      attachment: {
        name: 'Apollo_Kanban_Specs.fig',
        size: '5.1 MB',
        type: 'FIGMA',
      },
    },
  ],
  'design-system': [
    {
      id: 'm-5',
      sender: 'Jane Cooper',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces',
      time: '09:40 AM',
      content: 'All surface and action tokens are now synced across Workspace, Client Portal, and Admin.',
    },
  ],
  'dm-esther': [
    {
      id: 'm-6',
      sender: 'Esther Howard',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop&crop=faces',
      time: 'Yesterday',
      content: 'Hey Gyan, could you review the Q4 analytics export before 3 PM?',
    },
  ],
  'dm-leslie': [
    {
      id: 'm-7',
      sender: 'Leslie Alexander',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=faces',
      time: 'Yesterday',
      content: 'Client Portal review session is confirmed for tomorrow morning.',
    },
  ],
};

export function TeamChatView({ backendMessages = [], onSendBackendMessage }: TeamChatViewProps) {
  const [channels, setChannels] = useState<ChannelItem[]>(CHANNELS);
  const [activeChannelId, setActiveChannelId] = useState<string>('general');
  const [channelSearch, setChannelSearch] = useState('');
  const [messageSearch, setMessageSearch] = useState('');
  const [showMessageSearch, setShowMessageSearch] = useState(false);
  const [showDetailsPanel, setShowDetailsPanel] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [starred, setStarred] = useState(true);
  const [composerText, setComposerText] = useState('');
  const [localMessages, setLocalMessages] = useState<Record<string, ChatItem[]>>(INITIAL_MESSAGES_BY_CHANNEL);

  const activeChannel = channels.find((c) => c.id === activeChannelId) || channels[0];

  const handleSelectChannel = (id: string) => {
    setActiveChannelId(id);
    setChannels((prev) => prev.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
  };

  // Merge backend messages into #general if present
  const combinedMessages: ChatItem[] = [
    ...(localMessages[activeChannelId] || []),
    ...(activeChannelId === 'general'
      ? backendMessages.map((bm) => ({
          id: bm.id,
          sender: bm.senderUserId === '810dac41-488b-4168-9909-d5326672a839' ? 'Gyanaranjan Das' : bm.senderUserId,
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces',
          time: new Date(bm.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          content: bm.content,
          isOwn: bm.senderUserId === '810dac41-488b-4168-9909-d5326672a839',
        }))
      : []),
  ];

  const visibleMessages = combinedMessages.filter(
    (m) => messageSearch === '' || m.content.toLowerCase().includes(messageSearch.toLowerCase()) || m.sender.toLowerCase().includes(messageSearch.toLowerCase())
  );

  const sharedAttachments = combinedMessages.filter((m) => m.attachment).map((m) => m.attachment!);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!composerText.trim()) return;
    const text = composerText.trim();
    setComposerText('');

    if (activeChannelId === 'general' && onSendBackendMessage) {
      await onSendBackendMessage(text);
    } else {
      const msg: ChatItem = {
        id: `local-${Date.now()}`,
        sender: 'Gyanaranjan Das',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces',
        time: 'Just now',
        content: text,
        isOwn: true,
      };
      setLocalMessages((prev) => ({
        ...prev,
        [activeChannelId]: [...(prev[activeChannelId] || []), msg],
      }));
    }
  };

  const projectChannels = channels.filter(
    (c) => c.type === 'channel' && c.name.toLowerCase().includes(channelSearch.toLowerCase())
  );
  const directMessages = channels.filter(
    (c) => c.type === 'dm' && c.name.toLowerCase().includes(channelSearch.toLowerCase())
  );

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden flex h-[calc(100vh-140px)] min-h-[580px]">
      {/* COLUMN 1: Conversations & Channels Navigation */}
      <div className="w-64 border-r border-slate-200/80 bg-slate-50/40 flex flex-col shrink-0">
        <div className="p-3.5 border-b border-slate-200/70">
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
              placeholder="Search channels or DMs..."
              className="w-full pl-8 pr-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-5 text-xs">
          {/* Project Channels */}
          <div>
            <div className="px-2 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Project Channels
            </div>
            <div className="space-y-0.5">
              {projectChannels.map((ch) => (
                <button
                  key={ch.id}
                  onClick={() => handleSelectChannel(ch.id)}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl transition ${
                    activeChannelId === ch.id
                      ? 'bg-indigo-50 text-indigo-700 font-bold'
                      : 'text-slate-600 hover:bg-slate-100/80 font-medium'
                  }`}
                >
                  <span className="truncate"># {ch.name}</span>
                  {ch.unread > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-bold">
                      {ch.unread}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Direct Messages */}
          <div>
            <div className="px-2 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Direct Messages
            </div>
            <div className="space-y-0.5">
              {directMessages.map((dm) => (
                <button
                  key={dm.id}
                  onClick={() => handleSelectChannel(dm.id)}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl transition ${
                    activeChannelId === dm.id
                      ? 'bg-indigo-50 text-indigo-700 font-bold'
                      : 'text-slate-600 hover:bg-slate-100/80 font-medium'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="relative shrink-0">
                      <img src={dm.avatar} alt={dm.name} className="w-5 h-5 rounded-full object-cover" />
                      {dm.online && (
                        <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-white" />
                      )}
                    </div>
                    <span className="truncate">{dm.name}</span>
                  </div>
                  {dm.unread > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-bold">
                      {dm.unread}
                    </span>
                  )}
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
              <h2 className="text-sm font-bold text-slate-900">
                {activeChannel.type === 'channel' ? `# ${activeChannel.name}` : activeChannel.name}
              </h2>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                Realtime Sync
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {activeChannel.members.length} Members
            </p>
          </div>

          <div className="flex items-center gap-2">
            {showMessageSearch && (
              <input
                type="text"
                value={messageSearch}
                onChange={(e) => setMessageSearch(e.target.value)}
                placeholder="Search messages..."
                className="px-3 py-1 rounded-lg border border-slate-200 text-xs w-44 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            )}
            <button
              onClick={() => setShowMessageSearch(!showMessageSearch)}
              className={`p-2 rounded-lg border text-slate-500 hover:bg-slate-50 transition ${
                showMessageSearch ? 'border-indigo-300 text-indigo-600 bg-indigo-50' : 'border-slate-200'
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
                showDetailsPanel ? 'border-indigo-300 text-indigo-600 bg-indigo-50' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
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
              No messages found in this conversation.
            </div>
          ) : (
            visibleMessages.map((m) => (
              <div
                key={m.id}
                className={`flex items-start gap-3 ${m.isOwn ? 'flex-row-reverse text-right' : ''}`}
              >
                <img src={m.avatar} alt={m.sender} className="w-8 h-8 rounded-full object-cover shrink-0" />
                <div className={`max-w-[75%] space-y-1.5 ${m.isOwn ? 'items-end flex flex-col' : ''}`}>
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="font-bold text-slate-900">{m.sender}</span>
                    <span className="text-slate-400">{m.time}</span>
                  </div>
                  <div
                    className={`p-3 rounded-2xl text-xs leading-relaxed ${
                      m.isOwn
                        ? 'bg-indigo-50 text-slate-800 border border-indigo-100'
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
                      <span className="text-[11px] font-semibold text-indigo-600 hover:underline cursor-pointer">
                        Open
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Message Composer */}
        <form onSubmit={handleSend} className="p-3.5 border-t border-slate-200/80 bg-white flex items-center gap-2">
          <input
            type="text"
            value={composerText}
            onChange={(e) => setComposerText(e.target.value)}
            placeholder={`Message ${activeChannel.type === 'channel' ? `#${activeChannel.name}` : activeChannel.name}...`}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs transition"
          >
            Send
          </button>
        </form>
      </div>

      {/* COLUMN 3: Optional Participant & Attachment Info Panel */}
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
            <div className="text-[11px] font-bold text-slate-700">
              Members ({activeChannel.members.length})
            </div>
            <div className="space-y-2">
              {activeChannel.members.map((mem, i) => (
                <div key={i} className="flex items-center gap-2.5">
                  <img src={mem.avatar} alt={mem.name} className="w-7 h-7 rounded-full object-cover" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">{mem.name}</div>
                    <div className="text-[10px] text-slate-400 truncate">{mem.role}</div>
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
                  <div key={idx} className="p-2.5 bg-white border border-slate-200/80 rounded-xl text-[11px] flex items-center justify-between">
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-800 truncate">{att.name}</div>
                      <div className="text-[10px] text-slate-400">{att.size}</div>
                    </div>
                    <span className="text-indigo-600 font-semibold shrink-0 ml-2">View</span>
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
                className="rounded text-indigo-600"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-medium text-slate-700">Starred Channel</span>
              <input
                type="checkbox"
                checked={starred}
                onChange={(e) => setStarred(e.target.checked)}
                className="rounded text-indigo-600"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
