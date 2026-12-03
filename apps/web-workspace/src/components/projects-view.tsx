'use client';

import React, { useState } from 'react';

interface ProjectsViewProps {
  backendProjects?: any[];
  onOpenProjectWorkspace: (projectId: string) => void;
  onOpenNewProjectModal: () => void;
  onEditProject?: (projectId: string, data: { name: string; description: string; priority: string }) => Promise<void>;
  onArchiveProject?: (projectId: string, archived: boolean) => Promise<void>;
  onDuplicateProject?: (projectId: string) => Promise<void>;
}

export function ProjectsView({
  backendProjects = [],
  onOpenProjectWorkspace,
  onOpenNewProjectModal,
  onEditProject,
  onArchiveProject,
  onDuplicateProject,
}: ProjectsViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'IN_PROGRESS' | 'COMPLETED' | 'AT_RISK' | 'ARCHIVED'>('ALL');
  const [editingProj, setEditingProj] = useState<{ id: string; name: string; description: string; priority: string } | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | 'HIGH' | 'MEDIUM' | 'LOW'>('ALL');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'progress' | 'dueDate' | 'priority'>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6;

  const projects = backendProjects.map((p: any) => ({
    id: p.id,
    name: p.name || 'Untitled Project',
    description: p.description || '',
    rawStatus: p.status || 'ACTIVE',
    status: p.status === 'ACTIVE' ? 'Active' : p.status === 'ARCHIVED' ? 'Archived' : p.status || 'Active',
    priority: p.priority || 'Medium',
    progress: typeof p.progress === 'number' ? p.progress : 0,
    tasksCompleted: p._count?.completedTasks ?? 0,
    totalTasks: p._count?.tasks ?? 0,
    dueDate: p.targetDate ? new Date(p.targetDate).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' }) : 'No due date',
    dueSort: p.targetDate || '9999-12-31',
    owner: p.ownerName || 'Workspace Owner',
    teamCount: p._count?.members ?? 1,
    avatars: [] as string[],
  }));
  const priorityRank: Record<string, number> = { High: 3, Medium: 2, Low: 1 };

  const filteredProjects = projects
    .filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.owner.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus =
        statusFilter === 'ALL'
          ? p.rawStatus !== 'ARCHIVED'
          : (statusFilter === 'ACTIVE' && p.status === 'Active') ||
            (statusFilter === 'COMPLETED' && p.status === 'Completed') ||
            (statusFilter === 'IN_PROGRESS' && p.status === 'In Progress') ||
            (statusFilter === 'AT_RISK' && p.status === 'At Risk') ||
            (statusFilter === 'ARCHIVED' && p.rawStatus === 'ARCHIVED');
      const matchesPriority = priorityFilter === 'ALL' || p.priority.toUpperCase() === priorityFilter;
      return matchesSearch && matchesStatus && matchesPriority;
    })
    .sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'name') cmp = a.name.localeCompare(b.name);
      else if (sortBy === 'progress') cmp = a.progress - b.progress;
      else if (sortBy === 'dueDate') cmp = a.dueSort.localeCompare(b.dueSort);
      else if (sortBy === 'priority') cmp = (priorityRank[a.priority] || 0) - (priorityRank[b.priority] || 0);
      return sortDir === 'asc' ? cmp : -cmp;
    });

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProjects = filteredProjects.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (field: 'name' | 'progress' | 'dueDate' | 'priority') => {
    if (sortBy === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortDir('asc');
    }
    setCurrentPage(1);
  };

  const activeCount = projects.filter((p) => p.status === 'Active' || p.status === 'In Progress').length;
  const inProgressCount = projects.filter((p) => p.status === 'In Progress').length;
  const completedCount = projects.filter((p) => p.status === 'Completed').length;
  const atRiskCount = projects.filter((p) => p.status === 'At Risk').length;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Projects</h1>
          <p className="text-xs text-slate-500 font-medium">Manage and monitor all active projects across your organization workspace</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <button
            onClick={onOpenNewProjectModal}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#7042F5] hover:bg-[#5425DC] text-white font-semibold text-sm shadow-sm transition-all hover:shadow"
          >
            <span>+</span>
            <span>New Project</span>
          </button>
        </div>
      </div>

      {/* 4 Live KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm text-center sm:text-left">
          <div className="text-4xl font-extrabold text-slate-900 tracking-tight">{activeCount}</div>
          <div className="text-xs font-semibold text-slate-500 mt-1">Active Projects</div>
        </div>

        <div className="bg-purple-50/50 rounded-2xl p-6 border border-purple-100 shadow-sm text-center sm:text-left">
          <div className="text-4xl font-extrabold text-slate-900 tracking-tight">{inProgressCount}</div>
          <div className="text-xs font-semibold text-purple-700 mt-1">In Progress</div>
        </div>

        <div className="bg-emerald-50/50 rounded-2xl p-6 border border-emerald-100 shadow-sm text-center sm:text-left">
          <div className="text-4xl font-extrabold text-slate-900 tracking-tight">{completedCount}</div>
          <div className="text-xs font-semibold text-emerald-700 mt-1">Completed</div>
        </div>

        <div className="bg-rose-50/40 rounded-2xl p-6 border border-rose-100 shadow-sm text-center sm:text-left">
          <div className="text-4xl font-extrabold text-slate-900 tracking-tight">
            {atRiskCount}{' '}
            <span className="text-sm font-normal text-slate-400">
              {atRiskCount === 1 ? 'Project' : 'Projects'}
            </span>
          </div>
          <div className="text-xs font-semibold text-rose-600 mt-1">At Risk Projects</div>
        </div>
      </div>

      {/* Search and Action Toolbar */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <h2 className="text-base font-bold text-slate-900">All Projects</h2>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </span>
              <input
                type="text"
                placeholder="Search projects..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              onClick={() => setShowFilterDrawer(!showFilterDrawer)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${
                showFilterDrawer ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              <span>Filter</span>
            </button>

            {/* Sort Selector */}
            <div className="flex items-center gap-1.5">
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as any);
                  setCurrentPage(1);
                }}
                aria-label="Sort projects by"
                className="border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-600 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="name">Sort: Name</option>
                <option value="progress">Sort: Progress</option>
                <option value="dueDate">Sort: Due Date</option>
                <option value="priority">Sort: Priority</option>
              </select>
              <button
                onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
                className="px-2 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                title="Toggle sort direction"
              >
                {sortDir === 'asc' ? '↑' : '↓'}
              </button>
            </div>

            {/* Layout view mode toggle */}
            <div className="flex bg-slate-100 p-0.5 rounded-xl text-slate-600">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition ${viewMode === 'grid' ? 'bg-white shadow-xs text-indigo-600' : 'hover:text-slate-900'}`}
                title="Grid view"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg transition ${viewMode === 'table' ? 'bg-white shadow-xs text-indigo-600' : 'hover:text-slate-900'}`}
                title="Table view"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Filter Drawer */}
        {showFilterDrawer && (
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-500">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as any);
                  setCurrentPage(1);
                }}
                className="border border-slate-200 rounded-lg px-2.5 py-1 text-slate-700 bg-white"
              >
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
                <option value="AT_RISK">At Risk</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-500">Priority:</span>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as any)}
                className="border border-slate-200 rounded-lg px-2.5 py-1 text-slate-700 bg-white"
              >
                <option value="ALL">All Priorities</option>
                <option value="HIGH">High Priority</option>
                <option value="MEDIUM">Medium Priority</option>
                <option value="LOW">Low Priority</option>
              </select>
            </div>
          </div>
        )}

        {/* 3-Column Card Layout (Matching Image 2) */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
            {paginatedProjects.map((proj) => (
              <div
                key={proj.id}
                onClick={() => onOpenProjectWorkspace(proj.id)}
                className="border border-slate-200/80 hover:border-indigo-300 rounded-2xl p-5 transition-all hover:shadow-md cursor-pointer group bg-white flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition">
                      {proj.name}
                    </h3>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                      className="text-slate-400 hover:text-slate-600 p-1"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z" />
                      </svg>
                    </button>
                  </div>

                  {/* Pills: Status & Priority */}
                  <div className="flex items-center gap-2 mb-5">
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                        proj.status === 'Completed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : proj.status === 'At Risk'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-blue-50 text-blue-700'
                      }`}
                    >
                      {proj.status}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                        proj.priority === 'High'
                          ? 'bg-rose-50 text-rose-600'
                          : proj.priority === 'Medium'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {proj.priority}
                    </span>
                  </div>

                  {/* Progress Bar & percentage */}
                  <div className="mb-4">
                    <div className="flex justify-between items-center text-xs font-semibold mb-1.5">
                      <span className="text-slate-500">Progress</span>
                      <span className="text-slate-900">{proj.progress}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-blue-600 h-1.5 rounded-full transition-all"
                        style={{ width: `${proj.progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500 mb-5">
                    <span>{proj.tasksCompleted}/{proj.totalTasks} tasks completed</span>
                    <span className="font-medium text-slate-600">Owner: {proj.owner}</span>
                  </div>
                </div>

                {/* Footer: Avatars & Due Date */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <div className="flex items-center -space-x-1.5">
                    {proj.avatars.map((av, idx) => (
                      <img
                        key={idx}
                        src={av}
                        alt="Assignee"
                        className="w-6 h-6 rounded-full border-2 border-white object-cover"
                      />
                    ))}
                    {proj.teamCount > 2 && (
                      <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">
                        +{proj.teamCount - 2}
                      </span>
                    )}
                  </div>

                  <span className="text-xs text-slate-400 font-medium">Due: {proj.dueDate}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Operational Table Layout (Page 02 specification) */
          <div className="overflow-x-auto pt-2">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                <tr>
                  <th onClick={() => toggleSort('name')} className="py-3 px-4 cursor-pointer hover:text-slate-900 select-none">
                    Project Name {sortBy === 'name' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                  </th>
                  <th className="py-3 px-4">Project Status</th>
                  <th className="py-3 px-4">Project Owner</th>
                  <th onClick={() => toggleSort('progress')} className="py-3 px-4 cursor-pointer hover:text-slate-900 select-none">
                    Progress {sortBy === 'progress' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                  </th>
                  <th onClick={() => toggleSort('dueDate')} className="py-3 px-4 cursor-pointer hover:text-slate-900 select-none">
                    Due Date {sortBy === 'dueDate' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                  </th>
                  <th className="py-3 px-4">Team</th>
                  <th onClick={() => toggleSort('priority')} className="py-3 px-4 cursor-pointer hover:text-slate-900 select-none">
                    Priority {sortBy === 'priority' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                  </th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {paginatedProjects.map((proj) => (
                  <tr
                    key={proj.id}
                    onClick={() => onOpenProjectWorkspace(proj.id)}
                    className="hover:bg-slate-50/80 cursor-pointer transition"
                  >
                    <td className="py-3.5 px-4 font-bold text-slate-900">{proj.name}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          proj.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-blue-50 text-blue-700'
                        }`}
                      >
                        {proj.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">{proj.owner}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-slate-100 rounded-full h-1.5">
                          <div
                            className="bg-blue-600 h-1.5 rounded-full"
                            style={{ width: `${proj.progress}%` }}
                          />
                        </div>
                        <span className="font-semibold text-slate-900">{proj.progress}%</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">{proj.dueDate}</td>
                    <td className="py-3.5 px-4">{proj.teamCount} {proj.teamCount === 1 ? 'member' : 'members'}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          proj.priority === 'High'
                            ? 'bg-rose-50 text-rose-600'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {proj.priority}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div
                        className="inline-flex items-center gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {onEditProject && (
                          <button
                            type="button"
                            onClick={() =>
                              setEditingProj({
                                id: proj.id,
                                name: proj.name,
                                description: proj.description,
                                priority: proj.priority.toUpperCase(),
                              })
                            }
                            className="px-2 py-1 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                          >
                            Edit
                          </button>
                        )}
                        {onDuplicateProject && (
                          <button
                            type="button"
                            onClick={() => onDuplicateProject(proj.id)}
                            className="px-2 py-1 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                          >
                            Duplicate
                          </button>
                        )}
                        {onArchiveProject && (
                          <button
                            type="button"
                            onClick={() => onArchiveProject(proj.id, proj.rawStatus !== 'ARCHIVED')}
                            className="px-2 py-1 rounded-lg border border-slate-200 text-[11px] font-semibold text-amber-700 hover:bg-amber-50 cursor-pointer"
                          >
                            {proj.rawStatus === 'ARCHIVED' ? 'Restore' : 'Archive'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onOpenProjectWorkspace(proj.id)}
                          className="px-2.5 py-1 rounded-lg bg-indigo-50 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                        >
                          Open →
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination (Matching Image 2) */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100 text-xs text-slate-500">
          <div>
            Showing {filteredProjects.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-
            {Math.min(safePage * pageSize, filteredProjects.length)} of {filteredProjects.length} Projects
          </div>
          <div className="flex items-center gap-1 font-semibold">
            <button
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 disabled:opacity-40"
            >
              &lt;
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition ${
                  safePage === page
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {page}
              </button>
            ))}
            <button
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 disabled:opacity-40"
            >
              &gt;
            </button>
          </div>
        </div>
      </div>

      {/* Edit Project Modal */}
      {editingProj && onEditProject && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingProj(null);
          }}
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!editingProj.name.trim()) return;
              setSavingEdit(true);
              try {
                await onEditProject(editingProj.id, {
                  name: editingProj.name.trim(),
                  description: editingProj.description,
                  priority: editingProj.priority,
                });
                setEditingProj(null);
              } finally {
                setSavingEdit(false);
              }
            }}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-6 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Edit Project</h3>
              <button
                type="button"
                onClick={() => setEditingProj(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Project Name</label>
              <input
                type="text"
                required
                value={editingProj.name}
                onChange={(e) => setEditingProj({ ...editingProj, name: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Description / Objectives</label>
              <textarea
                rows={3}
                value={editingProj.description}
                onChange={(e) => setEditingProj({ ...editingProj, description: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Priority</label>
              <select
                value={editingProj.priority}
                onChange={(e) => setEditingProj({ ...editingProj, priority: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-white"
              >
                <option value="HIGH">High</option>
                <option value="NORMAL">Normal</option>
                <option value="LOW">Low</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingProj(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="px-4 py-2 rounded-xl bg-[#7042F5] hover:bg-[#5E33D6] text-white font-semibold cursor-pointer"
              >
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
