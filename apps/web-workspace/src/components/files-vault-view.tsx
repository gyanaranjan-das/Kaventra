'use client';

import React, { useState } from 'react';

export interface BackendVaultFile {
  id: string;
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
  status: string;
  scanResult: string;
  createdAt: string;
}

interface FilesVaultViewProps {
  backendFiles?: BackendVaultFile[];
  onUploadFile?: (fileName: string) => Promise<void> | void;
}

type FileCategory = 'all' | 'project' | 'recent' | 'shared';
type AccessLevel = 'Workspace Team' | 'Project Members' | 'Restricted';

interface WorkspaceFile {
  id: string;
  name: string;
  folder: string;
  project: string;
  modified: string;
  sizeLabel: string;
  owner: string;
  ownerAvatar: string;
  shared: boolean;
  access: AccessLevel;
  clientPortalVisible: boolean;
  type: 'PDF' | 'DOCX' | 'FIG' | 'IMG' | 'TSX';
}

const FOLDERS = [
  { id: 'Project Apollo', name: 'Project Apollo', count: 14 },
  { id: 'Design Assets', name: 'Design Assets', count: 9 },
  { id: 'Client Deliverables', name: 'Client Deliverables', count: 6 },
  { id: 'Contracts & Invoices', name: 'Contracts & Invoices', count: 4 },
];

const INITIAL_FILES: WorkspaceFile[] = [
  {
    id: 'f-1',
    name: 'Project_Apollo_Architecture_v2.pdf',
    folder: 'Project Apollo',
    project: 'Project Apollo',
    modified: '2026-11-27',
    sizeLabel: '2.4 MB',
    owner: 'Gyanaranjan Das',
    ownerAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces',
    shared: true,
    access: 'Workspace Team',
    clientPortalVisible: true,
    type: 'PDF',
  },
  {
    id: 'f-2',
    name: 'Q4_Deliverables_Spec.docx',
    folder: 'Client Deliverables',
    project: 'Website Redesign',
    modified: '2026-11-26',
    sizeLabel: '840 KB',
    owner: 'Leslie Alexander',
    ownerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=faces',
    shared: true,
    access: 'Project Members',
    clientPortalVisible: true,
    type: 'DOCX',
  },
  {
    id: 'f-3',
    name: 'Workspace_Design_System.fig',
    folder: 'Design Assets',
    project: 'Mobile App Development',
    modified: '2026-11-25',
    sizeLabel: '5.1 MB',
    owner: 'Kristin Watson',
    ownerAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=64&h=64&fit=crop&crop=faces',
    shared: false,
    access: 'Project Members',
    clientPortalVisible: false,
    type: 'FIG',
  },
  {
    id: 'f-4',
    name: 'Dashboard_Mockup_v3.png',
    folder: 'Design Assets',
    project: 'Website Redesign',
    modified: '2026-11-24',
    sizeLabel: '1.8 MB',
    owner: 'Jane Cooper',
    ownerAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop&crop=faces',
    shared: true,
    access: 'Workspace Team',
    clientPortalVisible: false,
    type: 'IMG',
  },
  {
    id: 'f-5',
    name: 'Enterprise_MSA_2026.pdf',
    folder: 'Contracts & Invoices',
    project: 'Project Apollo',
    modified: '2026-11-21',
    sizeLabel: '1.1 MB',
    owner: 'Esther Howard',
    ownerAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop&crop=faces',
    shared: false,
    access: 'Restricted',
    clientPortalVisible: false,
    type: 'PDF',
  },
];

export function FilesVaultView({ backendFiles = [], onUploadFile }: FilesVaultViewProps) {
  const [files, setFiles] = useState<WorkspaceFile[]>(INITIAL_FILES);
  const [activeFolder, setActiveFolder] = useState<string | null>(null);
  const [category, setCategory] = useState<FileCategory>('all');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFile, setSelectedFile] = useState<WorkspaceFile | null>(null);

  // Upload Manager state
  const [showUploadPanel, setShowUploadPanel] = useState(false);
  const [uploadName, setUploadName] = useState('');
  const [uploadFolder, setUploadFolder] = useState('Project Apollo');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  // Merge backend files if any
  const allFiles: WorkspaceFile[] = [
    ...backendFiles.map((bf) => ({
      id: bf.id,
      name: bf.fileName,
      folder: 'Project Apollo',
      project: 'Project Apollo',
      modified: new Date(bf.createdAt).toISOString().split('T')[0],
      sizeLabel: `${Math.max(1, Math.round(bf.fileSizeBytes / 1024))} KB`,
      owner: 'Gyanaranjan Das',
      ownerAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces',
      shared: false,
      access: 'Workspace Team' as AccessLevel,
      clientPortalVisible: false,
      type: 'PDF' as const,
    })),
    ...files,
  ];

  const filteredFiles = allFiles.filter((f) => {
    const matchesSearch =
      searchTerm === '' ||
      f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.project.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.owner.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFolder = !activeFolder || f.folder === activeFolder;
    const matchesCategory =
      category === 'all' ||
      (category === 'shared' && f.shared) ||
      (category === 'project' && f.folder === 'Project Apollo') ||
      (category === 'recent' && f.modified >= '2026-11-24');
    return matchesSearch && matchesFolder && matchesCategory;
  });

  const handleStartUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadName.trim()) return;
    const name = uploadName.trim();
    setUploadProgress(25);

    if (onUploadFile) {
      await onUploadFile(name);
    }

    setUploadProgress(100);
    const created: WorkspaceFile = {
      id: `f-${Date.now()}`,
      name,
      folder: uploadFolder,
      project: uploadFolder === 'Client Deliverables' ? 'Website Redesign' : 'Project Apollo',
      modified: new Date().toISOString().split('T')[0],
      sizeLabel: '250 KB',
      owner: 'Gyanaranjan Das',
      ownerAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces',
      shared: false,
      access: 'Workspace Team',
      clientPortalVisible: false,
      type: name.endsWith('.fig') ? 'FIG' : name.endsWith('.png') ? 'IMG' : 'PDF',
    };
    setFiles((prev) => [created, ...prev]);
    setUploadName('');
    setTimeout(() => {
      setUploadProgress(null);
      setShowUploadPanel(false);
    }, 600);
  };

  const handleDeleteFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    if (selectedFile?.id === id) setSelectedFile(null);
  };

  const handleUpdateAccess = (id: string, access: AccessLevel) => {
    setFiles((prev) =>
      prev.map((f) => {
        if (f.id !== id) return f;
        const updated = { ...f, access, shared: access !== 'Restricted' };
        if (selectedFile?.id === id) setSelectedFile(updated);
        return updated;
      })
    );
  };

  const handleTogglePortal = (id: string) => {
    setFiles((prev) =>
      prev.map((f) => {
        if (f.id !== id) return f;
        const updated = { ...f, clientPortalVisible: !f.clientPortalVisible, shared: true };
        if (selectedFile?.id === id) setSelectedFile(updated);
        return updated;
      })
    );
  };

  return (
    <div className="space-y-6">
      {/* 1. Header & Search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Files & Vault</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Centralized project documents, shared deliverables, and workspace file permissions.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search files and folders..."
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <button
            onClick={() => setShowUploadPanel(!showUploadPanel)}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-sm transition shrink-0"
          >
            + Upload File
          </button>
        </div>
      </div>

      {/* 2. Quick Action Bar (Matching Reference Layout) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => setShowUploadPanel(true)}
          className="bg-indigo-50/70 hover:bg-indigo-50 border border-indigo-200 rounded-2xl p-4 text-left transition"
        >
          <div className="text-sm font-bold text-indigo-700">+ Upload</div>
          <div className="text-[11px] text-indigo-500 mt-0.5">Add document or asset</div>
        </button>
        <button
          onClick={() => setActiveFolder('Project Apollo')}
          className="bg-white hover:bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-left transition"
        >
          <div className="text-sm font-bold text-slate-900">Project Docs</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Apollo & active sprints</div>
        </button>
        <button
          onClick={() => {
            setActiveFolder(null);
            setCategory('shared');
          }}
          className="bg-white hover:bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-left transition"
        >
          <div className="text-sm font-bold text-slate-900">Shared Files</div>
          <div className="text-[11px] text-slate-400 mt-0.5">{allFiles.filter((f) => f.shared).length} shared items</div>
        </button>
        <button
          onClick={() => {
            setActiveFolder(null);
            setCategory('recent');
          }}
          className="bg-white hover:bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-left transition"
        >
          <div className="text-sm font-bold text-slate-900">Recent Files</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Updated this week</div>
        </button>
      </div>

      {/* Upload Manager Panel */}
      {showUploadPanel && (
        <div className="bg-white border border-indigo-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Upload Manager</h3>
              <p className="text-[11px] text-slate-500">Upload documents directly into a workspace folder.</p>
            </div>
            <button onClick={() => setShowUploadPanel(false)} className="text-slate-400 hover:text-slate-600 text-xs">
              ✕
            </button>
          </div>
          <form onSubmit={handleStartUpload} className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              required
              value={uploadName}
              onChange={(e) => setUploadName(e.target.value)}
              placeholder="e.g. sprint-review-notes.pdf"
              className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <select
              value={uploadFolder}
              onChange={(e) => setUploadFolder(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 bg-white"
            >
              {FOLDERS.map((fl) => (
                <option key={fl.id} value={fl.id}>{fl.name}</option>
              ))}
            </select>
            <button
              type="submit"
              disabled={uploadProgress !== null}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs"
            >
              {uploadProgress !== null ? `Uploading ${uploadProgress}%...` : 'Start Upload'}
            </button>
          </form>
          {uploadProgress !== null && (
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div className="bg-indigo-600 h-1.5 transition-all" style={{ width: `${uploadProgress}%` }} />
            </div>
          )}
        </div>
      )}

      {/* 3. Folder Navigation & Breadcrumbs */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <button
            onClick={() => setActiveFolder(null)}
            className={`hover:text-indigo-600 transition ${!activeFolder ? 'text-slate-900 font-bold' : ''}`}
          >
            Files & Vault
          </button>
          {activeFolder && (
            <>
              <span className="text-slate-300">/</span>
              <span className="text-slate-900 font-bold">{activeFolder}</span>
            </>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {FOLDERS.map((folder) => (
            <button
              key={folder.id}
              onClick={() => setActiveFolder(activeFolder === folder.id ? null : folder.id)}
              className={`p-3.5 rounded-xl border text-left transition flex items-center gap-3 ${
                activeFolder === folder.id
                  ? 'bg-indigo-50/80 border-indigo-300 text-indigo-900'
                  : 'bg-white border-slate-200/80 hover:border-slate-300 text-slate-800'
              }`}
            >
              <span className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
                </svg>
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">{folder.name}</div>
                <div className="text-[10px] text-slate-400">{folder.count} files</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 4. All Files Section (Tabs + Table / Grid Toggle) */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold">
            {(
              [
                { id: 'all', label: 'All Files' },
                { id: 'project', label: 'Project Documents' },
                { id: 'recent', label: 'Recent' },
                { id: 'shared', label: 'Shared' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setCategory(tab.id)}
                className={`px-3 py-1.5 rounded-lg transition ${
                  category === tab.id ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex bg-slate-100 p-0.5 rounded-lg text-xs">
            <button
              onClick={() => setViewMode('table')}
              className={`px-2.5 py-1 rounded-md font-semibold transition ${
                viewMode === 'table' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
              }`}
            >
              Table
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`px-2.5 py-1 rounded-md font-semibold transition ${
                viewMode === 'grid' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
              }`}
            >
              Grid
            </button>
          </div>
        </div>

        {viewMode === 'table' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">File Name</th>
                  <th className="py-3 px-4">Project</th>
                  <th className="py-3 px-4">Modified</th>
                  <th className="py-3 px-4">File Size</th>
                  <th className="py-3 px-4">Owner</th>
                  <th className="py-3 px-4">Access</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredFiles.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      No files match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredFiles.map((f) => (
                    <tr
                      key={f.id}
                      onClick={() => setSelectedFile(f)}
                      className="hover:bg-slate-50/70 cursor-pointer transition"
                    >
                      <td className="py-3.5 px-4 font-bold text-slate-900">{f.name}</td>
                      <td className="py-3.5 px-4 text-indigo-600 font-semibold">{f.project}</td>
                      <td className="py-3.5 px-4 text-slate-500">{f.modified}</td>
                      <td className="py-3.5 px-4 text-slate-500">{f.sizeLabel}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <img src={f.ownerAvatar} alt={f.owner} className="w-6 h-6 rounded-full object-cover" />
                          <span className="text-slate-700">{f.owner}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                          {f.access}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => setSelectedFile(f)}
                            className="text-indigo-600 hover:underline font-semibold"
                          >
                            Permissions
                          </button>
                          <button
                            onClick={() => handleDeleteFile(f.id)}
                            className="text-rose-500 hover:underline font-semibold"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredFiles.map((f) => (
              <div
                key={f.id}
                onClick={() => setSelectedFile(f)}
                className="border border-slate-200/80 hover:border-indigo-300 rounded-xl p-4 cursor-pointer transition space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">{f.type}</span>
                  <span className="text-[11px] text-slate-400">{f.sizeLabel}</span>
                </div>
                <div className="font-bold text-xs text-slate-900 truncate">{f.name}</div>
                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                  <span>{f.project}</span>
                  <span>{f.access}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. File Details & Access Permissions Drawer */}
      {selectedFile && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 p-6 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h3 className="text-base font-bold text-slate-900">File Details & Permissions</h3>
                <button
                  onClick={() => setSelectedFile(null)}
                  className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100"
                >
                  ✕
                </button>
              </div>

              <div>
                <div className="text-sm font-bold text-slate-900 break-all">{selectedFile.name}</div>
                <div className="text-xs text-slate-500 mt-1">
                  {selectedFile.type} • {selectedFile.sizeLabel} • Modified {selectedFile.modified}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200/70 text-xs">
                <div>
                  <span className="text-[11px] text-slate-400 block">Folder</span>
                  <span className="font-semibold text-slate-800">{selectedFile.folder}</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block">Owner</span>
                  <span className="font-semibold text-slate-800">{selectedFile.owner}</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block">Security Check</span>
                  <span className="font-bold text-emerald-600">Verified Clean</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block">Project</span>
                  <span className="font-semibold text-indigo-600">{selectedFile.project}</span>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <label className="font-bold text-slate-800 block">Access Permissions</label>
                <select
                  value={selectedFile.access}
                  onChange={(e) => handleUpdateAccess(selectedFile.id, e.target.value as AccessLevel)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-white font-semibold text-slate-800"
                >
                  <option value="Workspace Team">Workspace Team (All Members)</option>
                  <option value="Project Members">Project Members Only</option>
                  <option value="Restricted">Restricted (Owner Only)</option>
                </select>

                <label className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200/70 cursor-pointer">
                  <div>
                    <div className="font-semibold text-slate-800">Share in Client Portal</div>
                    <div className="text-[11px] text-slate-400">Allow external client reviewers to view</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={selectedFile.clientPortalVisible}
                    onChange={() => handleTogglePortal(selectedFile.id)}
                    className="rounded text-indigo-600"
                  />
                </label>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex gap-3">
              <button
                onClick={() => handleDeleteFile(selectedFile.id)}
                className="flex-1 py-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-semibold"
              >
                Delete File
              </button>
              <button
                onClick={() => setSelectedFile(null)}
                className="flex-1 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
