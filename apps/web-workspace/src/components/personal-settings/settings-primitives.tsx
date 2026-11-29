'use client';

import React from 'react';
import { ThemePreference } from '../../lib/personal-preferences';

export function SettingsSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="bg-white border border-slate-200/80 rounded-xl p-5 sm:p-6 shadow-xs space-y-5">
      <div className="border-b border-slate-100 pb-3.5">
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        {description && <p className="text-xs text-slate-500 mt-0.5">{description}</p>}
      </div>
      {children}
    </section>
  );
}

export function ThemePreviewCard({
  theme,
  title,
  description,
  selected,
  onSelect,
}: {
  theme: ThemePreference;
  title: string;
  description: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`text-left rounded-xl border p-3.5 transition-all focus:outline-none focus:ring-2 focus:ring-[#345CF5] ${
        selected
          ? 'border-[#345CF5] ring-2 ring-indigo-100 bg-indigo-50/30'
          : 'border-slate-200 bg-white hover:border-slate-300'
      }`}
    >
      {/* Miniature Interface Preview */}
      <div
        className={`h-20 rounded-lg border mb-3 p-2 flex gap-2 overflow-hidden ${
          theme === 'dark'
            ? 'bg-[#0F1419] border-slate-700'
            : theme === 'system'
            ? 'bg-gradient-to-r from-[#F8FAFC] via-[#F8FAFC] to-[#0F1419] border-slate-300'
            : 'bg-[#F8FAFC] border-slate-200'
        }`}
      >
        <div
          className={`w-8 rounded-md p-1 space-y-1 ${
            theme === 'dark' ? 'bg-[#161C24]' : 'bg-white border border-slate-200/70'
          }`}
        >
          <div className="w-3 h-3 rounded bg-indigo-600" />
          <div className="h-1 w-full rounded bg-slate-300/60" />
          <div className="h-1 w-4/5 rounded bg-slate-300/60" />
        </div>
        <div className="flex-1 space-y-1.5">
          <div
            className={`h-3 w-1/2 rounded ${
              theme === 'dark' ? 'bg-slate-700' : 'bg-slate-200'
            }`}
          />
          <div
            className={`h-8 rounded-md border ${
              theme === 'dark'
                ? 'bg-[#161C24] border-slate-700'
                : 'bg-white border-slate-200/70'
            }`}
          />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-900">{title}</span>
        <span
          className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
            selected ? 'bg-[#345CF5] text-white' : 'border border-slate-300 text-transparent'
          }`}
        >
          ✓
        </span>
      </div>
      <p className="text-[11px] text-slate-500 mt-0.5">{description}</p>
    </button>
  );
}

export function SettingsSaveBar({
  status,
  hasUnsavedChanges,
  onDiscard,
  onSave,
}: {
  status: 'idle' | 'saving' | 'saved' | 'error';
  hasUnsavedChanges: boolean;
  onDiscard: () => void;
  onSave: () => void;
}) {
  return (
    <div className="mt-6 bg-slate-50/80 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 rounded-xl px-5 py-3.5 shadow-xs flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2 text-xs">
        {status === 'saving' ? (
          <span className="font-semibold text-indigo-600">Saving changes...</span>
        ) : status === 'saved' ? (
          <span className="font-semibold text-emerald-600">✓ Saved</span>
        ) : status === 'error' ? (
          <span className="font-semibold text-rose-600">Save failed. Please review errors.</span>
        ) : hasUnsavedChanges ? (
          <span className="font-semibold text-amber-600">● Unsaved changes</span>
        ) : (
          <span className="text-slate-400">All changes saved</span>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          disabled={!hasUnsavedChanges || status === 'saving'}
          onClick={onDiscard}
          className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition"
        >
          Discard
        </button>
        <button
          type="button"
          disabled={!hasUnsavedChanges || status === 'saving'}
          onClick={onSave}
          className="px-4 py-2 rounded-lg bg-[#345CF5] hover:bg-[#2949D5] text-white text-xs font-semibold shadow-xs disabled:opacity-40 transition"
        >
          {status === 'saving' ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}

export function UnsavedChangesDialog({
  open,
  targetLabel,
  onCancel,
  onDiscardAndSwitch,
}: {
  open: boolean;
  targetLabel: string;
  onCancel: () => void;
  onDiscardAndSwitch: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
        <h3 className="text-base font-bold text-slate-900">Unsaved changes</h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          You have unsaved changes in this category. Switching to{' '}
          <span className="font-bold text-slate-900">{targetLabel}</span> will discard your draft edits.
        </p>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Stay here
          </button>
          <button
            type="button"
            onClick={onDiscardAndSwitch}
            className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
          >
            Discard & Switch
          </button>
        </div>
      </div>
    </div>
  );
}
