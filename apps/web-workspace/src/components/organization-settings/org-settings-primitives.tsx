'use client';

import React from 'react';
import { Building2, ExternalLink, Layers, Sparkles } from 'lucide-react';
import { OrgSettingsScope } from '@/lib/organization-settings';

interface ScopeContextBannerProps {
  scope: OrgSettingsScope;
  organizationName: string;
  organizationId: string;
  workspaceName: string;
  workspaceId: string;
  workspaceStatus: 'Active' | 'Archived';
}

export function ScopeContextBanner({
  scope,
  organizationName,
  organizationId,
  workspaceName,
  workspaceId,
  workspaceStatus,
}: ScopeContextBannerProps) {
  if (scope === 'organization') {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200/80 bg-indigo-50/50 px-4 py-3 dark:border-indigo-500/30 dark:bg-indigo-950/30">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Building2 className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-md bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300">
                ORGANIZATION-WIDE
              </span>
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {organizationName}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Applies across all workspaces in this organization · ID:{' '}
              <code className="font-mono text-[11px]">{organizationId}</code>
            </p>
          </div>
        </div>
        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300">
          All Workspaces
        </span>
      </div>
    );
  }

  if (scope === 'workspace') {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200/80 bg-amber-50/50 px-4 py-3 dark:border-amber-500/30 dark:bg-amber-950/20">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-600 text-white">
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-amber-800 dark:bg-amber-900/60 dark:text-amber-300">
                WORKSPACE-SPECIFIC
              </span>
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {workspaceName}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Changes affect only this workspace · ID:{' '}
              <code className="font-mono text-[11px]">{workspaceId}</code>
            </p>
          </div>
        </div>
        <span
          className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
            workspaceStatus === 'Active'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300'
              : 'border-slate-300 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
          }`}
        >
          {workspaceStatus}
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-white dark:bg-slate-700">
          <Sparkles className="h-4 w-4" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
              Scoped by Integration
            </span>
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {organizationName} · {workspaceName}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Each integration card explicitly indicates whether it applies organization-wide or to
            the selected workspace.
          </p>
        </div>
      </div>
    </div>
  );
}

interface ClientPortalBrandingPreviewProps {
  organizationName: string;
  accentColor: string;
  secondaryColor: string;
  typographyPreset: string;
  tagline: string;
  logoUrl: string | null;
  showLogoInClientPortal: boolean;
}

export function ClientPortalBrandingPreview({
  organizationName,
  accentColor,
  secondaryColor,
  typographyPreset,
  tagline,
  logoUrl,
  showLogoInClientPortal,
}: ClientPortalBrandingPreviewProps) {
  const monogram = organizationName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('') || 'ED';

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <ExternalLink className="h-3.5 w-3.5" />
          <span>Client Portal Live Preview</span>
        </div>
        <span className="text-[11px] text-slate-400">Font: {typographyPreset}</span>
      </div>

      {/* Simulated Client Portal Shell */}
      <div className="p-4">
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          {/* Branded Top Bar */}
          <div
            className="flex items-center justify-between px-4 py-3 text-white"
            style={{ backgroundColor: secondaryColor }}
          >
            <div className="flex items-center gap-2.5">
              {showLogoInClientPortal && logoUrl ? (
                <img
                  src={logoUrl}
                  alt={organizationName}
                  className="h-7 w-7 rounded-md bg-white object-contain p-0.5"
                />
              ) : (
                <div
                  className="flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold text-white"
                  style={{ backgroundColor: accentColor }}
                >
                  {monogram}
                </div>
              )}
              <div>
                <div className="text-xs font-semibold tracking-tight">{organizationName}</div>
                <div className="text-[10px] text-white/75">Client Portal</div>
              </div>
            </div>
            <span
              className="rounded-md px-2.5 py-1 text-[11px] font-medium text-white"
              style={{ backgroundColor: accentColor }}
            >
              Review Deliverable
            </span>
          </div>

          {/* Portal Content */}
          <div className="space-y-3 p-4">
            <div>
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Welcome to {organizationName}
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{tagline}</p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-md border border-slate-200 p-2.5 dark:border-slate-800">
                <div className="text-[10px] text-slate-400">Active Milestone</div>
                <div className="mt-0.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Q4 Brand &amp; Portal Launch
                </div>
              </div>
              <div className="rounded-md border border-slate-200 p-2.5 dark:border-slate-800">
                <div className="text-[10px] text-slate-400">Pending Approval</div>
                <div className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: accentColor }}
                  />
                  2 Deliverables Ready
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
