'use client';

import React, { useEffect, useMemo, useState } from 'react';

export type KnowledgeCategory =
  | 'Company Policies'
  | 'Technical Documentation'
  | 'Onboarding Guides'
  | 'Meeting Notes'
  | 'Standard Operating Procedures';

export interface KnowledgePage {
  id: string;
  title: string;
  category: KnowledgeCategory;
  content: string;
  updatedBy: string;
  updatedAt: string;
}

const CATEGORIES: KnowledgeCategory[] = [
  'Company Policies',
  'Technical Documentation',
  'Onboarding Guides',
  'Meeting Notes',
  'Standard Operating Procedures',
];

const DEFAULT_PAGES: KnowledgePage[] = [
  {
    id: 'kb-onboarding',
    title: 'Employee Onboarding Checklist',
    category: 'Onboarding Guides',
    content:
      '# Welcome to the Workspace\n\n1. Set up your security passkey and 2FA in Security & Passkeys.\n2. Join #general and your project channels in Team Chat.\n3. Review active milestones and assigned tasks in My Tasks.\n4. Review client delivery standards before publishing to the Client Portal.',
    updatedBy: 'Workspace Owner',
    updatedAt: 'Today',
  },
  {
    id: 'kb-sop-delivery',
    title: 'Client Deliverable Review SOP',
    category: 'Standard Operating Procedures',
    content:
      '# Client Deliverable Sign-off Process\n\n- Verify internal QA checklist is 100% complete.\n- Upload release assets to Files & Vault.\n- Publish deliverable version via the Client Portal button.\n- Track client feedback and approval status in real time.',
    updatedBy: 'Workspace Owner',
    updatedAt: 'Today',
  },
  {
    id: 'kb-policy-sec',
    title: 'Information Security & Access Policy',
    category: 'Company Policies',
    content:
      '# Workspace Security Policy\n\n- Enforce role-based access control (RBAC) across projects and client portals.\n- Never share external client credentials outside authorized channels.\n- Rotate API keys and review active sessions monthly.',
    updatedBy: 'Workspace Owner',
    updatedAt: 'Today',
  },
];

interface KnowledgeBaseViewProps {
  workspaceId: string;
  currentUserName: string;
}

export function KnowledgeBaseView({ workspaceId, currentUserName }: KnowledgeBaseViewProps) {
  const storageKey = `kaventra:kb:${workspaceId}`;
  const [pages, setPages] = useState<KnowledgePage[]>(DEFAULT_PAGES);
  const [selectedId, setSelectedId] = useState<string>(DEFAULT_PAGES[0].id);
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | KnowledgeCategory>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setPages(parsed);
          setSelectedId(parsed[0].id);
        }
      }
    } catch {}
  }, [storageKey]);

  const persistPages = (next: KnowledgePage[]) => {
    setPages(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {}
  };

  const filteredPages = useMemo(() => {
    return pages.filter((p) => {
      const matchesCat = categoryFilter === 'ALL' || p.category === categoryFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q || p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [pages, categoryFilter, searchQuery]);

  const activePage = pages.find((p) => p.id === selectedId) || filteredPages[0] || null;

  const handleCreatePage = () => {
    const newPage: KnowledgePage = {
      id: `kb-${Date.now()}`,
      title: 'Untitled Document',
      category: categoryFilter === 'ALL' ? 'Technical Documentation' : categoryFilter,
      content: '# New Document\n\nStart writing documentation, meeting notes, or SOPs here...',
      updatedBy: currentUserName,
      updatedAt: new Date().toLocaleDateString(),
    };
    const next = [newPage, ...pages];
    persistPages(next);
    setSelectedId(newPage.id);
    setEditing(true);
  };

  const updateActivePage = (patch: Partial<KnowledgePage>) => {
    if (!activePage) return;
    const next = pages.map((p) =>
      p.id === activePage.id
        ? { ...p, ...patch, updatedBy: currentUserName, updatedAt: new Date().toLocaleDateString() }
        : p
    );
    persistPages(next);
  };

  const handleDeletePage = (id: string) => {
    const next = pages.filter((p) => p.id !== id);
    persistPages(next);
    if (selectedId === id) {
      setSelectedId(next[0]?.id || '');
      setEditing(false);
    }
  };

  return (
    <div className="space-y-5 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Knowledge Base</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Maintain company policies, technical docs, onboarding guides, meeting notes, and SOPs.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreatePage}
          className="px-4 py-2 rounded-xl bg-[#7042F5] hover:bg-[#5E33D6] text-white text-xs font-semibold cursor-pointer"
        >
          + New Page
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Sidebar: Categories & Pages */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 space-y-4">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search knowledge base..."
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
          />

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategoryFilter('ALL')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                categoryFilter === 'ALL' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              All
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  categoryFilter === cat ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
            {filteredPages.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedId(p.id);
                  setEditing(false);
                }}
                className={`w-full text-left py-3 px-2.5 rounded-xl transition cursor-pointer ${
                  activePage?.id === p.id ? 'bg-indigo-50/70 text-indigo-900' : 'hover:bg-slate-50'
                }`}
              >
                <div className="text-xs font-bold text-slate-900 truncate">{p.title}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{p.category}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Editor / Reader */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 min-h-[480px] flex flex-col">
          {!activePage ? (
            <div className="m-auto text-center text-xs text-slate-400">
              Select a page or click <strong>+ New Page</strong> to create documentation.
            </div>
          ) : (
            <div className="space-y-4 flex-1 flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="space-y-1 flex-1 min-w-[200px]">
                  {editing ? (
                    <input
                      type="text"
                      value={activePage.title}
                      onChange={(e) => updateActivePage({ title: e.target.value })}
                      className="w-full text-lg font-bold text-slate-900 border border-slate-200 rounded-xl px-3 py-1.5"
                    />
                  ) : (
                    <h2 className="text-xl font-bold text-slate-900">{activePage.title}</h2>
                  )}
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    {editing ? (
                      <select
                        value={activePage.category}
                        onChange={(e) => updateActivePage({ category: e.target.value as KnowledgeCategory })}
                        className="border border-slate-200 rounded-lg px-2 py-0.5 bg-white text-slate-700 font-semibold"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold">
                        {activePage.category}
                      </span>
                    )}
                    <span>• Updated by {activePage.updatedBy} ({activePage.updatedAt})</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(!editing)}
                    className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    {editing ? 'Done Editing' : 'Edit Page'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeletePage(activePage.id)}
                    className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {editing ? (
                <textarea
                  value={activePage.content}
                  onChange={(e) => updateActivePage({ content: e.target.value })}
                  rows={14}
                  className="w-full flex-1 border border-slate-200 rounded-xl p-4 text-xs text-slate-800 font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              ) : (
                <div className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed flex-1">
                  {activePage.content}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
