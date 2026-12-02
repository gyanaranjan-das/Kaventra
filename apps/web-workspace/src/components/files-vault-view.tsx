'use client';

import React, { useMemo, useRef, useState } from 'react';

export interface BackendVaultFile {
  id: string;
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
  status: string;
  scanResult: string;
  folderId?: string | null;
  folderName?: string;
  ownerName?: string;
  ownerAvatar?: string | null;
  accessLevel?: 'Workspace Team' | 'Project Members' | 'Restricted';
  clientPortalVisible?: boolean;
  versionsCount?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface VaultFolder {
  id: string;
  name: string;
  parentId?: string | null;
  count: number;
}

export interface FileVersionItem {
  id: string;
  versionNumber: number;
  fileSizeBytes: number;
  scanStatus: string;
  createdAt: string;
}

export interface FileUpdatePayload {
  fileName?: string;
  folderId?: string | null;
  accessLevel?: 'Workspace Team' | 'Project Members' | 'Restricted';
  clientPortalVisible?: boolean;
}

interface FilesVaultViewProps {
  backendFiles?: BackendVaultFile[];
  folders?: VaultFolder[];
  apiBaseUrl?: string;
  onUploadFile?: (file: File, folderId?: string) => Promise<void>;
  onDeleteFile?: (fileId: string) => Promise<void>;
  onUpdateFile?: (fileId: string, updates: FileUpdatePayload) => Promise<void>;
  onCreateFolder?: (name: string) => Promise<void>;
  onFetchFileDetails?: (fileId: string) => Promise<{ versions?: FileVersionItem[] } | null>;
  onDownloadFile?: (fileId: string, fileName: string) => Promise<void>;
}

type FileCategory = 'all' | 'deliverables' | 'recent' | 'shared';
type SortKey = 'name' | 'modified' | 'size';

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileTypeBadge(fileName: string, mimeType: string): string {
  const lower = fileName.toLowerCase();
  if (mimeType.includes('pdf') || lower.endsWith('.pdf')) return 'PDF';
  if (mimeType.startsWith('image/') || /\.(png|jpe?g|gif|webp|svg)$/.test(lower)) return 'IMG';
  if (lower.endsWith('.fig')) return 'FIG';
  if (/\.(docx?|txt|md|rtf)$/.test(lower)) return 'DOC';
  if (/\.(xlsx?|csv)$/.test(lower)) return 'SHEET';
  if (/\.(tsx?|jsx?|json|zip)$/.test(lower)) return 'CODE';
  return 'FILE';
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase() || 'WM';
}

export function FilesVaultView({
  backendFiles = [],
  folders = [],
  apiBaseUrl = '',
  onUploadFile,
  onDeleteFile,
  onUpdateFile,
  onCreateFolder,
  onFetchFileDetails,
  onDownloadFile,
}: FilesVaultViewProps) {
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [category, setCategory] = useState<FileCategory>('all');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('modified');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [versions, setVersions] = useState<FileVersionItem[]>([]);
  const [loadingVersions, setLoadingVersions] = useState(false);

  // Upload Manager state
  const [showUploadPanel, setShowUploadPanel] = useState(false);
  const [selectedUploadFile, setSelectedUploadFile] = useState<File | null>(null);
  const [uploadFolderId, setUploadFolderId] = useState<string>('');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Folder creation state
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [creatingFolder, setCreatingFolder] = useState(false);

  // Feedback banner
  const [statusMessage, setStatusMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [busyFileId, setBusyFileId] = useState<string | null>(null);

  const sevenDaysAgo = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d.getTime();
  }, []);

  const enrichedFiles = useMemo(() => {
    return backendFiles.map((bf) => {
      const ownerName = bf.ownerName || 'Workspace Member';
      const accessLevel = bf.accessLevel || 'Workspace Team';
      const clientPortalVisible = Boolean(bf.clientPortalVisible);
      return {
        ...bf,
        folderName: bf.folderName || 'General',
        ownerName,
        accessLevel,
        clientPortalVisible,
        shared: clientPortalVisible || accessLevel !== 'Restricted',
        typeBadge: getFileTypeBadge(bf.fileName, bf.mimeType || ''),
        sizeLabel: formatBytes(bf.fileSizeBytes),
        modifiedDate: new Date(bf.updatedAt || bf.createdAt).toISOString().split('T')[0],
        modifiedTs: new Date(bf.updatedAt || bf.createdAt).getTime(),
      };
    });
  }, [backendFiles]);

  const selectedFile = useMemo(
    () => enrichedFiles.find((f) => f.id === selectedFileId) || null,
    [enrichedFiles, selectedFileId],
  );

  const activeFolder = useMemo(
    () => folders.find((fl) => fl.id === activeFolderId) || null,
    [folders, activeFolderId],
  );

  const filteredFiles = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const list = enrichedFiles.filter((f) => {
      const matchesSearch =
        !term ||
        f.fileName.toLowerCase().includes(term) ||
        f.folderName.toLowerCase().includes(term) ||
        f.ownerName.toLowerCase().includes(term);
      const matchesFolder = !activeFolderId || f.folderId === activeFolderId;
      const matchesCategory =
        category === 'all' ||
        (category === 'deliverables' && f.folderName.toLowerCase().includes('deliverable')) ||
        (category === 'shared' && f.clientPortalVisible) ||
        (category === 'recent' && f.modifiedTs >= sevenDaysAgo);
      return matchesSearch && matchesFolder && matchesCategory;
    });

    return [...list].sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1;
      if (sortKey === 'name') return a.fileName.localeCompare(b.fileName) * dir;
      if (sortKey === 'size') return (a.fileSizeBytes - b.fileSizeBytes) * dir;
      return (a.modifiedTs - b.modifiedTs) * dir;
    });
  }, [enrichedFiles, searchTerm, activeFolderId, category, sevenDaysAgo, sortKey, sortDir]);

  const totalBytes = useMemo(
    () => enrichedFiles.reduce((acc, f) => acc + (f.fileSizeBytes || 0), 0),
    [enrichedFiles],
  );

  const sharedPortalCount = useMemo(
    () => enrichedFiles.filter((f) => f.clientPortalVisible).length,
    [enrichedFiles],
  );

  const recentCount = useMemo(
    () => enrichedFiles.filter((f) => f.modifiedTs >= sevenDaysAgo).length,
    [enrichedFiles, sevenDaysAgo],
  );

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'name' ? 'asc' : 'desc');
    }
  };

  const handleSelectFile = async (fileId: string) => {
    setSelectedFileId(fileId);
    setVersions([]);
    if (onFetchFileDetails) {
      setLoadingVersions(true);
      try {
        const details = await onFetchFileDetails(fileId);
        if (details?.versions) setVersions(details.versions);
      } finally {
        setLoadingVersions(false);
      }
    }
  };

  const handleStartUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUploadFile || !onUploadFile) return;

    setStatusMessage(null);
    setUploadProgress(25);
    try {
      const targetFolderId = uploadFolderId || activeFolderId || folders[0]?.id;
      setUploadProgress(65);
      await onUploadFile(selectedUploadFile, targetFolderId);
      setUploadProgress(100);
      setStatusMessage({ type: 'success', text: `"${selectedUploadFile.name}" uploaded to vault.` });
      setSelectedUploadFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setTimeout(() => {
        setUploadProgress(null);
        setShowUploadPanel(false);
      }, 450);
    } catch (err: any) {
      setUploadProgress(null);
      setStatusMessage({
        type: 'error',
        text: err?.message || 'Upload failed. Please try again.',
      });
    }
  };

  const handleDelete = async (fileId: string, fileName: string) => {
    if (!onDeleteFile) return;
    setBusyFileId(fileId);
    setStatusMessage(null);
    try {
      await onDeleteFile(fileId);
      if (selectedFileId === fileId) setSelectedFileId(null);
      setStatusMessage({ type: 'success', text: `"${fileName}" archived from vault.` });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err?.message || 'Could not delete file.' });
    } finally {
      setBusyFileId(null);
    }
  };

  const handleUpdate = async (fileId: string, updates: FileUpdatePayload) => {
    if (!onUpdateFile) return;
    setBusyFileId(fileId);
    setStatusMessage(null);
    try {
      await onUpdateFile(fileId, updates);
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err?.message || 'Failed to update file settings.' });
    } finally {
      setBusyFileId(null);
    }
  };

  const handleDownload = async (fileId: string, fileName: string) => {
    if (!onDownloadFile) return;
    setBusyFileId(fileId);
    setStatusMessage(null);
    try {
      await onDownloadFile(fileId, fileName);
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err?.message || 'Download unavailable for this file.' });
    } finally {
      setBusyFileId(null);
    }
  };

  const handleCreateFolderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim() || !onCreateFolder) return;
    setCreatingFolder(true);
    setStatusMessage(null);
    try {
      await onCreateFolder(newFolderName.trim());
      setNewFolderName('');
      setShowNewFolder(false);
      setStatusMessage({ type: 'success', text: 'Folder created.' });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err?.message || 'Could not create folder.' });
    } finally {
      setCreatingFolder(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header & Search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Files & Vault</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Centralized project documents, client deliverables, and workspace file permissions.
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
              placeholder="Search files, folders, owners..."
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <button
            onClick={() => setShowUploadPanel((prev) => !prev)}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-sm transition shrink-0"
          >
            {showUploadPanel ? 'Close Upload' : '+ Upload File'}
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {statusMessage && (
        <div
          className={`flex items-center justify-between px-4 py-2.5 rounded-xl border text-xs font-medium ${
            statusMessage.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}
        >
          <span>{statusMessage.text}</span>
          <button onClick={() => setStatusMessage(null)} className="ml-3 opacity-70 hover:opacity-100">
            ✕
          </button>
        </div>
      )}

      {/* 2. Quick Summary & Filter Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => {
            setActiveFolderId(null);
            setCategory('all');
          }}
          className={`border rounded-2xl p-4 text-left transition ${
            category === 'all' && !activeFolderId
              ? 'bg-indigo-50/70 border-indigo-200'
              : 'bg-white hover:bg-slate-50 border-slate-200/80'
          }`}
        >
          <div className="text-sm font-bold text-slate-900">All Vault Files</div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {enrichedFiles.length} {enrichedFiles.length === 1 ? 'file' : 'files'} • {formatBytes(totalBytes)}
          </div>
        </button>

        <button
          onClick={() => {
            setActiveFolderId(null);
            setCategory('deliverables');
          }}
          className={`border rounded-2xl p-4 text-left transition ${
            category === 'deliverables'
              ? 'bg-indigo-50/70 border-indigo-200'
              : 'bg-white hover:bg-slate-50 border-slate-200/80'
          }`}
        >
          <div className="text-sm font-bold text-slate-900">Client Deliverables</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Ready for review</div>
        </button>

        <button
          onClick={() => {
            setActiveFolderId(null);
            setCategory('shared');
          }}
          className={`border rounded-2xl p-4 text-left transition ${
            category === 'shared'
              ? 'bg-indigo-50/70 border-indigo-200'
              : 'bg-white hover:bg-slate-50 border-slate-200/80'
          }`}
        >
          <div className="text-sm font-bold text-slate-900">Client Portal Shared</div>
          <div className="text-[11px] text-slate-500 mt-0.5">{sharedPortalCount} shared items</div>
        </button>

        <button
          onClick={() => {
            setActiveFolderId(null);
            setCategory('recent');
          }}
          className={`border rounded-2xl p-4 text-left transition ${
            category === 'recent'
              ? 'bg-indigo-50/70 border-indigo-200'
              : 'bg-white hover:bg-slate-50 border-slate-200/80'
          }`}
        >
          <div className="text-sm font-bold text-slate-900">Recent (7 Days)</div>
          <div className="text-[11px] text-slate-500 mt-0.5">{recentCount} updated this week</div>
        </button>
      </div>

      {/* Upload Manager Panel with Real File Input & Drag-and-Drop */}
      {showUploadPanel && (
        <div className="bg-white border border-indigo-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Upload to Vault</h3>
              <p className="text-[11px] text-slate-500">
                Select or drop a real file to store it in the workspace vault.
              </p>
            </div>
            <button onClick={() => setShowUploadPanel(false)} className="text-slate-400 hover:text-slate-600 text-xs">
              ✕
            </button>
          </div>

          <form onSubmit={handleStartUpload} className="space-y-3">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                const dropped = e.dataTransfer.files?.[0];
                if (dropped) setSelectedUploadFile(dropped);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition ${
                dragActive
                  ? 'border-indigo-500 bg-indigo-50/60'
                  : 'border-slate-200 hover:border-indigo-300 bg-slate-50/50'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={(e) => {
                  const chosen = e.target.files?.[0] || null;
                  setSelectedUploadFile(chosen);
                }}
              />
              {selectedUploadFile ? (
                <div className="space-y-1">
                  <div className="text-xs font-bold text-slate-900">{selectedUploadFile.name}</div>
                  <div className="text-[11px] text-slate-500">
                    {formatBytes(selectedUploadFile.size)} • {selectedUploadFile.type || 'application/octet-stream'}
                  </div>
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-slate-700">
                    Click to choose a file or drag and drop here
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Supports PDFs, images, docs, spreadsheets, archives, and design assets
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-slate-600">Folder:</label>
                <select
                  value={uploadFolderId || activeFolderId || folders[0]?.id || ''}
                  onChange={(e) => setUploadFolderId(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 bg-white"
                >
                  {folders.map((fl) => (
                    <option key={fl.id} value={fl.id}>
                      {fl.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={!selectedUploadFile || uploadProgress !== null}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs shadow-xs transition"
              >
                {uploadProgress !== null ? `Uploading ${uploadProgress}%...` : 'Start Upload'}
              </button>
            </div>
          </form>

          {uploadProgress !== null && (
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div className="bg-indigo-600 h-1.5 transition-all" style={{ width: `${uploadProgress}%` }} />
            </div>
          )}
        </div>
      )}

      {/* 3. Folder Navigation & Creation */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <button
              onClick={() => setActiveFolderId(null)}
              className={`hover:text-indigo-600 transition ${!activeFolderId ? 'text-slate-900 font-bold' : ''}`}
            >
              Folders
            </button>
            {activeFolder && (
              <>
                <span className="text-slate-300">/</span>
                <span className="text-slate-900 font-bold">{activeFolder.name}</span>
              </>
            )}
          </div>

          <button
            onClick={() => setShowNewFolder((prev) => !prev)}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            + New Folder
          </button>
        </div>

        {showNewFolder && (
          <form onSubmit={handleCreateFolderSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Folder name (e.g. Brand Guidelines)"
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 w-64 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={creatingFolder || !newFolderName.trim()}
              className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold disabled:opacity-50"
            >
              {creatingFolder ? 'Creating...' : 'Create'}
            </button>
          </form>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {folders.map((folder) => (
            <button
              key={folder.id}
              onClick={() => setActiveFolderId(activeFolderId === folder.id ? null : folder.id)}
              className={`p-3.5 rounded-xl border text-left transition flex items-center gap-3 ${
                activeFolderId === folder.id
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
                <div className="text-[10px] text-slate-400">
                  {folder.count} {folder.count === 1 ? 'file' : 'files'}
                </div>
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
                { id: 'deliverables', label: 'Client Deliverables' },
                { id: 'recent', label: 'Recent' },
                { id: 'shared', label: 'Client Shared' },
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
                  <th className="py-3 px-4">
                    <button onClick={() => handleSort('name')} className="hover:text-slate-800 flex items-center gap-1">
                      File Name {sortKey === 'name' && (sortDir === 'asc' ? '↑' : '↓')}
                    </button>
                  </th>
                  <th className="py-3 px-4">Folder</th>
                  <th className="py-3 px-4">
                    <button onClick={() => handleSort('modified')} className="hover:text-slate-800 flex items-center gap-1">
                      Modified {sortKey === 'modified' && (sortDir === 'asc' ? '↑' : '↓')}
                    </button>
                  </th>
                  <th className="py-3 px-4">
                    <button onClick={() => handleSort('size')} className="hover:text-slate-800 flex items-center gap-1">
                      File Size {sortKey === 'size' && (sortDir === 'asc' ? '↑' : '↓')}
                    </button>
                  </th>
                  <th className="py-3 px-4">Owner</th>
                  <th className="py-3 px-4">Access</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredFiles.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400">
                      No files match your filter. Upload a file or clear your filters.
                    </td>
                  </tr>
                ) : (
                  filteredFiles.map((f) => (
                    <tr
                      key={f.id}
                      onClick={() => handleSelectFile(f.id)}
                      className="hover:bg-slate-50/70 cursor-pointer transition"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 shrink-0">
                            {f.typeBadge}
                          </span>
                          <span className="font-bold text-slate-900 truncate max-w-[240px]">{f.fileName}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-indigo-600 font-semibold">{f.folderName}</td>
                      <td className="py-3.5 px-4 text-slate-500">{f.modifiedDate}</td>
                      <td className="py-3.5 px-4 text-slate-500">{f.sizeLabel}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-bold flex items-center justify-center shrink-0">
                            {getInitials(f.ownerName)}
                          </span>
                          <span className="text-slate-700">{f.ownerName}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                            {f.accessLevel}
                          </span>
                          {f.clientPortalVisible && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                              Portal
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-2.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            disabled={busyFileId === f.id}
                            onClick={() => handleDownload(f.id, f.fileName)}
                            className="text-slate-600 hover:text-indigo-600 font-semibold"
                          >
                            Download
                          </button>
                          <button
                            onClick={() => handleSelectFile(f.id)}
                            className="text-indigo-600 hover:underline font-semibold"
                          >
                            Permissions
                          </button>
                          <button
                            disabled={busyFileId === f.id}
                            onClick={() => handleDelete(f.id, f.fileName)}
                            className="text-rose-500 hover:underline font-semibold disabled:opacity-50"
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
            {filteredFiles.length === 0 ? (
              <div className="col-span-full py-10 text-center text-xs text-slate-400">
                No files match your filter.
              </div>
            ) : (
              filteredFiles.map((f) => (
                <div
                  key={f.id}
                  onClick={() => handleSelectFile(f.id)}
                  className="border border-slate-200/80 hover:border-indigo-300 rounded-xl p-4 cursor-pointer transition space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                      {f.typeBadge}
                    </span>
                    <span className="text-[11px] text-slate-400">{f.sizeLabel}</span>
                  </div>
                  <div className="font-bold text-xs text-slate-900 truncate">{f.fileName}</div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                    <span>{f.folderName}</span>
                    <span>{f.accessLevel}</span>
                  </div>
                </div>
              ))
            )}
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
                  onClick={() => setSelectedFileId(null)}
                  className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100"
                >
                  ✕
                </button>
              </div>

              <div>
                <div className="text-sm font-bold text-slate-900 break-all">{selectedFile.fileName}</div>
                <div className="text-xs text-slate-500 mt-1">
                  {selectedFile.typeBadge} • {selectedFile.sizeLabel} • Modified {selectedFile.modifiedDate}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200/70 text-xs">
                <div>
                  <span className="text-[11px] text-slate-400 block">Folder</span>
                  <span className="font-semibold text-slate-800">{selectedFile.folderName}</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block">Owner</span>
                  <span className="font-semibold text-slate-800">{selectedFile.ownerName}</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block">Security Scan</span>
                  <span
                    className={`font-bold ${
                      selectedFile.scanResult === 'CLEAN' ? 'text-emerald-600' : 'text-amber-600'
                    }`}
                  >
                    {selectedFile.scanResult}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block">Status</span>
                  <span className="font-semibold text-indigo-600">{selectedFile.status}</span>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <label className="font-bold text-slate-800 block">Folder Location</label>
                <select
                  disabled={busyFileId === selectedFile.id}
                  value={selectedFile.folderId || ''}
                  onChange={(e) => handleUpdate(selectedFile.id, { folderId: e.target.value || null })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-white font-semibold text-slate-800"
                >
                  {folders.map((fl) => (
                    <option key={fl.id} value={fl.id}>
                      {fl.name}
                    </option>
                  ))}
                </select>

                <label className="font-bold text-slate-800 block pt-1">Access Permissions</label>
                <select
                  disabled={busyFileId === selectedFile.id}
                  value={selectedFile.accessLevel}
                  onChange={(e) =>
                    handleUpdate(selectedFile.id, {
                      accessLevel: e.target.value as 'Workspace Team' | 'Project Members' | 'Restricted',
                    })
                  }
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
                    disabled={busyFileId === selectedFile.id}
                    checked={selectedFile.clientPortalVisible}
                    onChange={() =>
                      handleUpdate(selectedFile.id, {
                        clientPortalVisible: !selectedFile.clientPortalVisible,
                      })
                    }
                    className="rounded text-indigo-600"
                  />
                </label>
              </div>

              {/* Version History */}
              <div className="space-y-2 text-xs">
                <div className="font-bold text-slate-800">Version History</div>
                {loadingVersions ? (
                  <div className="text-slate-400">Loading versions...</div>
                ) : versions.length === 0 ? (
                  <div className="text-slate-400">v1 • Initial upload</div>
                ) : (
                  <div className="space-y-1.5">
                    {versions.map((v) => (
                      <div
                        key={v.id}
                        className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200/60"
                      >
                        <span className="font-semibold text-slate-800">v{v.versionNumber}</span>
                        <span className="text-slate-500">{formatBytes(v.fileSizeBytes)}</span>
                        <span className="text-slate-400">
                          {new Date(v.createdAt).toISOString().split('T')[0]}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex gap-2">
              <button
                disabled={busyFileId === selectedFile.id}
                onClick={() => handleDownload(selectedFile.id, selectedFile.fileName)}
                className="flex-1 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-semibold"
              >
                Download
              </button>
              <button
                disabled={busyFileId === selectedFile.id}
                onClick={() => handleDelete(selectedFile.id, selectedFile.fileName)}
                className="flex-1 py-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-semibold"
              >
                Delete
              </button>
              <button
                onClick={() => setSelectedFileId(null)}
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
