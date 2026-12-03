'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessDeniedNotice } from '@tavryqo/ui';
import {
  Archive,
  Building2,
  CalendarClock,
  CheckCircle2,
  Database,
  Download,
  FolderKanban,
  GitBranch,
  KeyRound,
  Layers,
  Lock,
  Mail,
  Palette,
  Plug,
  Plus,
  ShieldAlert,
  Trash2,
  Upload,
  Webhook,
} from 'lucide-react';
import {
  createDefaultWorkspaceConfig,
  DEFAULT_ORGANIZATION_SETTINGS,
  loadOrganizationSettings,
  ORG_TIMEZONES,
  OrganizationSettingsState,
  OrgSettingsCategoryId,
  OrgSettingsScope,
  saveOrganizationSettings,
} from '@/lib/organization-settings';
import {
  SettingsSaveBar,
  SettingsSection,
  UnsavedChangesDialog,
} from '../personal-settings/settings-primitives';
import {
  ClientPortalBrandingPreview,
  ScopeContextBanner,
} from './org-settings-primitives';

interface OrganizationSettingsCenterProps {
  isAdmin?: boolean;
  organizationId?: string;
  workspaceId?: string;
  workspaceName?: string;
  apiBaseUrl?: string;
  onOrganizationUpdated?: (orgName: string, wsName: string) => void;
  onNavigateTab?: (tab: 'team' | 'security') => void;
}

type CategoryMeta = {
  id: OrgSettingsCategoryId;
  group: 'ORGANIZATION' | 'WORKSPACE';
  scope: OrgSettingsScope;
  kicker: string;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
};

const CATEGORIES: CategoryMeta[] = [
  {
    id: 'general',
    group: 'ORGANIZATION',
    scope: 'organization',
    kicker: 'ORGANIZATION SETTINGS / GENERAL',
    label: 'General Information',
    description: "Manage your organization's identity, company profile, and contact information.",
    icon: Building2,
  },
  {
    id: 'branding',
    group: 'ORGANIZATION',
    scope: 'organization',
    kicker: 'ORGANIZATION SETTINGS / BRANDING',
    label: 'Branding',
    description: 'Configure organization logos, brand colors, typography, and Client Portal appearance.',
    icon: Palette,
  },
  {
    id: 'integrations',
    group: 'ORGANIZATION',
    scope: 'scoped',
    kicker: 'ORGANIZATION SETTINGS / INTEGRATIONS',
    label: 'Integrations',
    description: 'Connect and configure organization-wide and workspace-scoped external services.',
    icon: Plug,
  },
  {
    id: 'data-governance',
    group: 'ORGANIZATION',
    scope: 'organization',
    kicker: 'ORGANIZATION SETTINGS / DATA & GOVERNANCE',
    label: 'Data & Governance',
    description: 'Control data retention policies, compliance exports, archival, and deletion workflows.',
    icon: Database,
  },
  {
    id: 'workspace-details',
    group: 'WORKSPACE',
    scope: 'workspace',
    kicker: 'WORKSPACE SETTINGS / DETAILS',
    label: 'Workspace Details',
    description: 'Configure identity, ownership, and lifecycle status for the selected workspace.',
    icon: Layers,
  },
  {
    id: 'working-preferences',
    group: 'WORKSPACE',
    scope: 'workspace',
    kicker: 'WORKSPACE SETTINGS / WORKING PREFERENCES',
    label: 'Working Preferences',
    description: 'Define shared working days, business hours, workspace timezone, and holidays.',
    icon: CalendarClock,
  },
  {
    id: 'project-defaults',
    group: 'WORKSPACE',
    scope: 'workspace',
    kicker: 'WORKSPACE SETTINGS / PROJECT DEFAULTS',
    label: 'Project Defaults',
    description: 'Set default templates, visibility, and task behaviors for new projects in this workspace.',
    icon: FolderKanban,
  },
  {
    id: 'workflow-configuration',
    group: 'WORKSPACE',
    scope: 'workspace',
    kicker: 'WORKSPACE SETTINGS / WORKFLOW',
    label: 'Workflow Configuration',
    description: 'Customize task statuses, workflow stages, transition rules, and completion policies.',
    icon: GitBranch,
  },
];

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function isValidCategory(value: string | null): value is OrgSettingsCategoryId {
  return CATEGORIES.some((c) => c.id === value);
}

function getRelativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return 0.2;
  const rgb = [0, 2, 4].map((i) => {
    const v = parseInt(clean.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function getWhiteContrastRatio(hex: string): number {
  const lum = getRelativeLuminance(hex);
  return Number(((1.0 + 0.05) / (lum + 0.05)).toFixed(2));
}

function computeWorkingHoursLabel(start: string, end: string, daysCount: number): {
  valid: boolean;
  daily: string;
  weekly: string;
} {
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  if ([sh, sm, eh, em].some(Number.isNaN)) {
    return { valid: true, daily: '9h 00m', weekly: `${9 * daysCount}h` };
  }
  const diffMins = eh * 60 + em - (sh * 60 + sm);
  if (diffMins <= 0) {
    return { valid: false, daily: 'Invalid range', weekly: '—' };
  }
  const hrs = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  const totalMins = diffMins * daysCount;
  const wkHrs = Math.floor(totalMins / 60);
  return {
    valid: true,
    daily: `${hrs}h ${String(mins).padStart(2, '0')}m`,
    weekly: `${wkHrs}h`,
  };
}

export function OrganizationSettingsCenter({
  isAdmin = true,
  organizationId,
  workspaceId = 'ws-acme-core',
  workspaceName = 'Acme Core Studio',
  apiBaseUrl = 'http://localhost:4000',
  onOrganizationUpdated,
  onNavigateTab,
}: OrganizationSettingsCenterProps) {
  const [savedState, setSavedState] = useState<OrganizationSettingsState>(
    DEFAULT_ORGANIZATION_SETTINGS
  );
  const [draft, setDraft] = useState<OrganizationSettingsState>(DEFAULT_ORGANIZATION_SETTINGS);
  const [activeCategory, setActiveCategory] = useState<OrgSettingsCategoryId>('general');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [pendingCategory, setPendingCategory] = useState<OrgSettingsCategoryId | null>(null);
  const [integrationFilter, setIntegrationFilter] = useState<'all' | 'organization' | 'workspace'>('all');
  const [configuringIntegrationId, setConfiguringIntegrationId] = useState<string | null>(null);
  const [newHolidayDate, setNewHolidayDate] = useState('');
  const [newHolidayName, setNewHolidayName] = useState('');
  const [newStageName, setNewStageName] = useState('');
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [archiveConfirmOpen, setArchiveConfirmOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [exportHistory, setExportHistory] = useState([
    {
      id: 'exp-01',
      type: 'JSON + CSV Archive',
      requestedAt: '2026-11-18',
      status: 'Completed',
      requestedBy: 'Gyanaranjan Das',
      expiresAt: '2026-12-18',
    },
  ]);

  const orgLogoInputRef = useRef<HTMLInputElement | null>(null);
  const lightLogoInputRef = useRef<HTMLInputElement | null>(null);
  const darkLogoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const loaded = loadOrganizationSettings(workspaceId, workspaceName);
    setSavedState(loaded);
    setDraft(loaded);

    if (!organizationId) return;
    let active = true;
    fetch(`${apiBaseUrl}/api/v1/organizations/${organizationId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.data) return;
        const org = json.data;
        const matchedWs = (org.workspaces || []).find((w: any) => w.id === workspaceId) || org.workspaces?.[0];
        setSavedState((prev) => {
          const next: OrganizationSettingsState = {
            ...prev,
            general: {
              ...prev.general,
              name: org.name || prev.general.name,
              description: org.description ?? prev.general.description,
              organizationId: org.id || prev.general.organizationId,
              createdAt: org.createdAt ? String(org.createdAt).slice(0, 10) : prev.general.createdAt,
              status: org.organizationStatus === 'ACTIVE' ? 'Active' : prev.general.status,
            },
            workspaces: matchedWs
              ? {
                  ...prev.workspaces,
                  [workspaceId]: {
                    ...(prev.workspaces[workspaceId] || createDefaultWorkspaceConfig(workspaceId, matchedWs.name)),
                    details: {
                      ...(prev.workspaces[workspaceId]?.details ||
                        createDefaultWorkspaceConfig(workspaceId, matchedWs.name).details),
                      id: matchedWs.id,
                      name: matchedWs.name || workspaceName,
                      status: matchedWs.workspaceStatus === 'ARCHIVED' ? 'Archived' : 'Active',
                    },
                  },
                }
              : prev.workspaces,
          };
          setDraft(next);
          return next;
        });
      })
      .catch(() => {});

    const params = new URLSearchParams(window.location.search);
    const sectionParam = params.get('section');
    if (isValidCategory(sectionParam)) {
      setActiveCategory(sectionParam);
    }

    const handlePopState = () => {
      const nextParams = new URLSearchParams(window.location.search);
      const nextSection = nextParams.get('section');
      setActiveCategory(isValidCategory(nextSection) ? nextSection : 'general');
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      active = false;
      window.removeEventListener('popstate', handlePopState);
    };
  }, [organizationId, workspaceId, workspaceName, apiBaseUrl]);

  const activeWorkspace = useMemo(() => {
    return (
      draft.workspaces[workspaceId] || createDefaultWorkspaceConfig(workspaceId, workspaceName)
    );
  }, [draft.workspaces, workspaceId, workspaceName]);

  const updateActiveWorkspace = (
    updater: (
      ws: ReturnType<typeof createDefaultWorkspaceConfig>
    ) => ReturnType<typeof createDefaultWorkspaceConfig>
  ) => {
    setDraft((prev) => {
      const current =
        prev.workspaces[workspaceId] || createDefaultWorkspaceConfig(workspaceId, workspaceName);
      return {
        ...prev,
        workspaces: {
          ...prev.workspaces,
          [workspaceId]: updater(current),
        },
      };
    });
  };

  const hasUnsavedChanges = useMemo(() => {
    return JSON.stringify(draft) !== JSON.stringify(savedState);
  }, [draft, savedState]);

  const syncSectionUrl = (category: OrgSettingsCategoryId) => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('tab', 'settings');
    url.searchParams.set('section', category);
    window.history.pushState({ tab: 'settings', section: category }, '', url.toString());
  };

  const handleSelectCategory = (category: OrgSettingsCategoryId) => {
    if (category === activeCategory) return;
    if (hasUnsavedChanges) {
      setPendingCategory(category);
      return;
    }
    setActiveCategory(category);
    setSaveStatus('idle');
    syncSectionUrl(category);
  };

  const handleConfirmDiscardAndSwitch = () => {
    if (!pendingCategory) return;
    setDraft(savedState);
    setActiveCategory(pendingCategory);
    setSaveStatus('idle');
    syncSectionUrl(pendingCategory);
    setPendingCategory(null);
  };

  const workingHoursSummary = useMemo(
    () =>
      computeWorkingHoursLabel(
        activeWorkspace.workingPreferences.workingHoursStart,
        activeWorkspace.workingPreferences.workingHoursEnd,
        activeWorkspace.workingPreferences.workingDays.length
      ),
    [
      activeWorkspace.workingPreferences.workingHoursStart,
      activeWorkspace.workingPreferences.workingHoursEnd,
      activeWorkspace.workingPreferences.workingDays.length,
    ]
  );

  const accentContrast = useMemo(
    () => getWhiteContrastRatio(draft.branding.accentColor),
    [draft.branding.accentColor]
  );

  const handleDiscard = () => {
    setDraft(savedState);
    setSaveStatus('idle');
    setValidationError(null);
    setArchiveConfirmOpen(false);
    setDeleteConfirmOpen(false);
  };

  const handleSave = async () => {
    setValidationError(null);
    if (activeCategory === 'general') {
      if (!draft.general.name.trim()) {
        setValidationError('Organization name is required.');
        setSaveStatus('error');
        return;
      }
      if (
        draft.general.website.trim() &&
        !/^https?:\/\/.+\..+/.test(draft.general.website.trim())
      ) {
        setValidationError('Website must be a valid URL starting with http:// or https://.');
        setSaveStatus('error');
        return;
      }
      if (
        draft.general.contactEmail.trim() &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.general.contactEmail.trim())
      ) {
        setValidationError('Please enter a valid official contact email address.');
        setSaveStatus('error');
        return;
      }
    }
    if (activeCategory === 'working-preferences' && !workingHoursSummary.valid) {
      setValidationError('Working day end time must be after the start time.');
      setSaveStatus('error');
      return;
    }

    setSaveStatus('saving');
    try {
      saveOrganizationSettings(draft);
      if (organizationId) {
        await fetch(`${apiBaseUrl}/api/v1/organizations/${organizationId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: draft.general.name,
            description: draft.general.description,
          }),
        });
        const wsDetails = draft.workspaces[workspaceId]?.details;
        if (wsDetails && workspaceId && !workspaceId.startsWith('ws-')) {
          await fetch(`${apiBaseUrl}/api/v1/organizations/${organizationId}/workspaces/${workspaceId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: wsDetails.name,
              workspaceStatus: wsDetails.status === 'Archived' ? 'ARCHIVED' : 'ACTIVE',
            }),
          });
        }
        onOrganizationUpdated?.(draft.general.name, wsDetails?.name || workspaceName);
      }
      setSavedState(draft);
      setSaveStatus('saved');
      window.setTimeout(() => {
        setSaveStatus((prev) => (prev === 'saved' ? 'idle' : prev));
      }, 2500);
    } catch {
      setSaveStatus('error');
    }
  };

  const handleImageFile = (
    e: React.ChangeEvent<HTMLInputElement>,
    onLoad: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoad(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-2xl py-8">
        <AccessDeniedNotice
          title="Administrator Access Required"
          message="Only authorized Organization Owners and Workspace Administrators can view or modify Organization & Workspace Settings."
          code="AUTHZ_ADMIN_ONLY"
        />
      </div>
    );
  }

  const activeCategoryMeta = CATEGORIES.find((c) => c.id === activeCategory) || CATEGORIES[0];
  const pendingCategoryMeta = CATEGORIES.find((c) => c.id === pendingCategory);
  const orgGroup = CATEGORIES.filter((c) => c.group === 'ORGANIZATION');
  const workspaceGroup = CATEGORIES.filter((c) => c.group === 'WORKSPACE');

  const filteredIntegrations = draft.integrations.filter((item) =>
    integrationFilter === 'all' ? true : item.scope === integrationFilter
  );

  return (
    <div className="mx-auto max-w-[1280px] space-y-6 pb-10">
      {/* Module Header */}
      <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Organization Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your organization&apos;s identity, branding, integrations, and workspace
          configurations.
        </p>
      </div>

      {/* Mobile Horizontal Category Selector */}
      <div className="flex gap-2 overflow-x-auto pb-1 md:hidden">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleSelectCategory(cat.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                isActive
                  ? 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : 'border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Two-Column Settings Layout */}
      <div className="flex flex-col gap-8 md:flex-row md:items-start">
        {/* Internal Grouped Settings Sidebar */}
        <aside className="hidden w-60 shrink-0 space-y-6 md:block lg:w-64">
          <nav aria-label="Organization settings navigation" className="space-y-6">
            <div>
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Organization
              </p>
              <div className="space-y-1">
                {orgGroup.map((cat) => {
                  const Icon = cat.icon;
                  const isActive = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleSelectCategory(cat.id)}
                      className={`flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left transition-colors ${
                        isActive
                          ? 'bg-slate-900 text-white shadow-xs dark:bg-indigo-600'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      <Icon
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          isActive ? 'text-white' : 'text-slate-400'
                        }`}
                      />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{cat.label}</span>
                        <span
                          className={`block truncate text-[11px] ${
                            isActive ? 'text-slate-300 dark:text-indigo-100' : 'text-slate-400'
                          }`}
                        >
                          {cat.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Workspace
              </p>
              <div className="space-y-1">
                {workspaceGroup.map((cat) => {
                  const Icon = cat.icon;
                  const isActive = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleSelectCategory(cat.id)}
                      className={`flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left transition-colors ${
                        isActive
                          ? 'bg-slate-900 text-white shadow-xs dark:bg-indigo-600'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      <Icon
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          isActive ? 'text-white' : 'text-slate-400'
                        }`}
                      />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{cat.label}</span>
                        <span
                          className={`block truncate text-[11px] ${
                            isActive ? 'text-slate-300 dark:text-indigo-100' : 'text-slate-400'
                          }`}
                        >
                          {cat.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </nav>
        </aside>

        {/* Active Settings Content */}
        <div className="min-w-0 max-w-[1000px] flex-1 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70 sm:p-8">
            {/* Active Category Header */}
            <div className="mb-6 space-y-4 border-b border-slate-100 pb-5 dark:border-slate-800">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {activeCategoryMeta.kicker}
                </p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                  {activeCategoryMeta.label}
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {activeCategoryMeta.description}
                </p>
              </div>

              <ScopeContextBanner
                scope={activeCategoryMeta.scope}
                organizationName={draft.general.name}
                organizationId={draft.general.organizationId}
                workspaceName={activeWorkspace.details.name}
                workspaceId={activeWorkspace.details.id}
                workspaceStatus={activeWorkspace.details.status}
              />
            </div>

            {/* 1. GENERAL INFORMATION */}
            {activeCategory === 'general' && (
              <div className="space-y-8">
                <SettingsSection
                  title="Organization Identity"
                  description="Your primary organization name, logo, and overview."
                >
                  <div className="flex flex-wrap items-center gap-4">
                    {draft.general.logoUrl ? (
                      <img
                        src={draft.general.logoUrl}
                        alt={draft.general.name}
                        className="h-14 w-14 rounded-xl border border-slate-200 object-contain p-1 dark:border-slate-700"
                      />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-900 text-base font-bold text-white dark:bg-indigo-600">
                        {draft.general.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        ref={orgLogoInputRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          handleImageFile(e, (url) =>
                            setDraft((prev) => ({
                              ...prev,
                              general: { ...prev.general, logoUrl: url },
                            }))
                          )
                        }
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => orgLogoInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        Upload logo
                      </button>
                      {draft.general.logoUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              general: { ...prev.general, logoUrl: null },
                            }))
                          }
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Organization Name
                      </label>
                      <input
                        type="text"
                        value={draft.general.name}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            general: { ...prev.general, name: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Description
                      </label>
                      <textarea
                        rows={2}
                        value={draft.general.description}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            general: { ...prev.general, description: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                    </div>
                  </div>
                </SettingsSection>

                <SettingsSection
                  title="Company Information"
                  description="Public website, industry classification, and company headcount."
                >
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Website
                      </label>
                      <input
                        type="url"
                        value={draft.general.website}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            general: { ...prev.general, website: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Industry
                      </label>
                      <select
                        value={draft.general.industry}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            general: { ...prev.general, industry: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      >
                        <option value="Technology">Technology</option>
                        <option value="Consulting & Agency">Consulting &amp; Agency</option>
                        <option value="Financial Services">Financial Services</option>
                        <option value="Healthcare">Healthcare</option>
                        <option value="Manufacturing">Manufacturing</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Company Size
                      </label>
                      <select
                        value={draft.general.companySize}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            general: { ...prev.general, companySize: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      >
                        <option value="1-10 employees">1–10 employees</option>
                        <option value="11-50 employees">11–50 employees</option>
                        <option value="51-200 employees">51–200 employees</option>
                        <option value="201-500 employees">201–500 employees</option>
                        <option value="500+ employees">500+ employees</option>
                      </select>
                    </div>
                  </div>
                </SettingsSection>

                <SettingsSection
                  title="Contact & Organization Address"
                  description="Official administrative contact details and registered business address."
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Official Contact Email
                      </label>
                      <input
                        type="email"
                        value={draft.general.contactEmail}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            general: { ...prev.general, contactEmail: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={draft.general.contactPhone}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            general: { ...prev.general, contactPhone: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Country
                      </label>
                      <input
                        type="text"
                        value={draft.general.country}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            general: { ...prev.general, country: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        State / Province &amp; City
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={draft.general.state}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              general: { ...prev.general, state: e.target.value },
                            }))
                          }
                          placeholder="State"
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        />
                        <input
                          type="text"
                          value={draft.general.city}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              general: { ...prev.general, city: e.target.value },
                            }))
                          }
                          placeholder="City"
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        />
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Street Address
                      </label>
                      <input
                        type="text"
                        value={draft.general.address}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            general: { ...prev.general, address: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                    </div>
                  </div>
                </SettingsSection>

                <SettingsSection
                  title="Organization Metadata"
                  description="Immutable system identifiers for API, billing, and audit correlation."
                >
                  <div className="grid gap-4 rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40 sm:grid-cols-3">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                        Organization ID
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 font-mono text-xs font-medium text-slate-800 dark:text-slate-200">
                        <Lock className="h-3 w-3 text-slate-400" />
                        {draft.general.organizationId}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                        Created Date
                      </p>
                      <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-200">
                        {draft.general.createdAt}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                        Status
                      </p>
                      <p className="mt-1 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                        {draft.general.status}
                      </p>
                    </div>
                  </div>
                </SettingsSection>
              </div>
            )}

            {/* 2. WORKSPACE DETAILS */}
            {activeCategory === 'workspace-details' && (
              <div className="space-y-8">
                <SettingsSection
                  title="Workspace Identity"
                  description="Name, icon, and description for this workspace only."
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Workspace Name
                      </label>
                      <input
                        type="text"
                        value={activeWorkspace.details.name}
                        onChange={(e) =>
                          updateActiveWorkspace((ws) => ({
                            ...ws,
                            details: { ...ws.details, name: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Workspace Icon / Monogram
                      </label>
                      <input
                        type="text"
                        maxLength={4}
                        value={activeWorkspace.details.icon}
                        onChange={(e) =>
                          updateActiveWorkspace((ws) => ({
                            ...ws,
                            details: { ...ws.details, icon: e.target.value.toUpperCase() },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Workspace Description
                      </label>
                      <textarea
                        rows={2}
                        value={activeWorkspace.details.description}
                        onChange={(e) =>
                          updateActiveWorkspace((ws) => ({
                            ...ws,
                            details: { ...ws.details, description: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                    </div>
                  </div>
                </SettingsSection>

                <SettingsSection
                  title="Ownership & Lifecycle"
                  description="Primary administrator and read-only creation metadata. Member roles remain in Team."
                >
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Primary Administrator
                      </label>
                      <input
                        type="text"
                        value={activeWorkspace.details.primaryAdmin}
                        onChange={(e) =>
                          updateActiveWorkspace((ws) => ({
                            ...ws,
                            details: { ...ws.details, primaryAdmin: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <p className="mb-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                        Workspace ID
                      </p>
                      <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                        <Lock className="h-3 w-3 text-slate-400" />
                        {activeWorkspace.details.id}
                      </div>
                    </div>
                    <div>
                      <p className="mb-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                        Created On
                      </p>
                      <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                        {activeWorkspace.details.createdAt}
                      </div>
                    </div>
                  </div>
                  {onNavigateTab && (
                    <div>
                      <button
                        type="button"
                        onClick={() => onNavigateTab('team')}
                        className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        Manage workspace members and roles in Team &rarr;
                      </button>
                    </div>
                  )}
                </SettingsSection>

                <SettingsSection
                  title="Organization Ownership Transfer"
                  description="Transfer primary organization ownership to another active member (FR-ORG-005)."
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-200/80 bg-amber-50/40 p-4 dark:border-amber-500/30 dark:bg-amber-950/20">
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Transfer Ownership
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Enter the target active member&apos;s User ID to transfer Organization Owner authority.
                      </p>
                    </div>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const input = (e.currentTarget.elements.namedItem('newOwnerUserId') as HTMLInputElement)?.value?.trim();
                        if (!input || !organizationId) return;
                        const res = await fetch(`${apiBaseUrl}/api/v1/organizations/${organizationId}/transfer-ownership`, {
                          method: 'POST',
                          credentials: 'include',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ newOwnerUserId: input }),
                        });
                        if (res.ok) {
                          setExportNotice('Organization ownership transferred successfully.');
                        } else {
                          const err = await res.json().catch(() => ({}));
                          setExportNotice(err.message || 'Could not transfer ownership.');
                        }
                      }}
                      className="flex items-center gap-2"
                    >
                      <input
                        name="newOwnerUserId"
                        type="text"
                        placeholder="Enter target member user ID"
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900"
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-amber-600 hover:bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        Transfer
                      </button>
                    </form>
                  </div>
                </SettingsSection>

                <SettingsSection
                  title="Workspace Archival"
                  description="Archive this workspace to freeze new tasks and projects while retaining history."
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-rose-200/80 bg-rose-50/40 p-4 dark:border-rose-500/30 dark:bg-rose-950/20">
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {activeWorkspace.details.status === 'Active'
                          ? 'Archive this workspace'
                          : 'Workspace is archived'}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Only affects {activeWorkspace.details.name}. Other organization workspaces
                        remain active.
                      </p>
                    </div>
                    {!archiveConfirmOpen ? (
                      <button
                        type="button"
                        onClick={() => setArchiveConfirmOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-500/40 dark:bg-slate-900 dark:text-rose-400"
                      >
                        <Archive className="h-3.5 w-3.5" />
                        {activeWorkspace.details.status === 'Active'
                          ? 'Archive Workspace'
                          : 'Restore Workspace'}
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setArchiveConfirmOpen(false)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateActiveWorkspace((ws) => ({
                              ...ws,
                              details: {
                                ...ws.details,
                                status: ws.details.status === 'Active' ? 'Archived' : 'Active',
                              },
                            }));
                            setArchiveConfirmOpen(false);
                          }}
                          className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                        >
                          Confirm
                        </button>
                      </div>
                    )}
                  </div>
                </SettingsSection>
              </div>
            )}

            {/* 3. BRANDING */}
            {activeCategory === 'branding' && (
              <div className="space-y-8">
                <SettingsSection
                  title="Logo Variants"
                  description="Upload light and dark logo variants for organization-branded surfaces and the Client Portal."
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Light Mode Logo
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Displayed on light backgrounds and email headers.
                      </p>
                      <div className="mt-3 flex items-center gap-3">
                        <input
                          ref={lightLogoInputRef}
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            handleImageFile(e, (url) =>
                              setDraft((prev) => ({
                                ...prev,
                                branding: { ...prev.branding, lightLogoUrl: url },
                              }))
                            )
                          }
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => lightLogoInputRef.current?.click()}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          {draft.branding.lightLogoUrl ? 'Replace' : 'Upload Light Logo'}
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Dark Mode Logo
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Displayed on dark headers and Client Portal navigation bars.
                      </p>
                      <div className="mt-3 flex items-center gap-3">
                        <input
                          ref={darkLogoInputRef}
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            handleImageFile(e, (url) =>
                              setDraft((prev) => ({
                                ...prev,
                                branding: { ...prev.branding, darkLogoUrl: url },
                              }))
                            )
                          }
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => darkLogoInputRef.current?.click()}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          {draft.branding.darkLogoUrl ? 'Replace' : 'Upload Dark Logo'}
                        </button>
                      </div>
                    </div>
                  </div>
                </SettingsSection>

                <SettingsSection
                  title="Colors, Typography & Tagline"
                  description="Customize your organization accent palette and Client Portal header styling."
                >
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Brand Accent Color
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={draft.branding.accentColor}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              branding: { ...prev.branding, accentColor: e.target.value },
                            }))
                          }
                          className="h-9 w-10 cursor-pointer rounded border border-slate-200 bg-white p-0.5 dark:border-slate-700"
                        />
                        <input
                          type="text"
                          value={draft.branding.accentColor}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              branding: { ...prev.branding, accentColor: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Secondary Brand Color
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={draft.branding.secondaryColor}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              branding: { ...prev.branding, secondaryColor: e.target.value },
                            }))
                          }
                          className="h-9 w-10 cursor-pointer rounded border border-slate-200 bg-white p-0.5 dark:border-slate-700"
                        />
                        <input
                          type="text"
                          value={draft.branding.secondaryColor}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              branding: { ...prev.branding, secondaryColor: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Supporting Color
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={draft.branding.supportingColor}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              branding: { ...prev.branding, supportingColor: e.target.value },
                            }))
                          }
                          className="h-9 w-10 cursor-pointer rounded border border-slate-200 bg-white p-0.5 dark:border-slate-700"
                        />
                        <input
                          type="text"
                          value={draft.branding.supportingColor}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              branding: { ...prev.branding, supportingColor: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Typography Preset
                      </label>
                      <select
                        value={draft.branding.typographyPreset}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            branding: {
                              ...prev.branding,
                              typographyPreset: e.target.value as OrganizationSettingsState['branding']['typographyPreset'],
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      >
                        <option value="Inter Editorial">Inter Editorial</option>
                        <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                        <option value="System Geometric">System Geometric</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/40">
                    <span className="text-slate-600 dark:text-slate-300">
                      Button contrast ratio (white text on primary accent):{' '}
                      <strong className="font-mono">{accentContrast}:1</strong>
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        accentContrast >= 4.5
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      }`}
                    >
                      {accentContrast >= 4.5 ? 'WCAG AA Pass' : 'Low Contrast (< 4.5:1)'}
                    </span>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Client Portal Tagline
                    </label>
                    <input
                      type="text"
                      value={draft.branding.tagline}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          branding: { ...prev.branding, tagline: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                  </div>
                </SettingsSection>

                <SettingsSection
                  title="Client Portal Branding Preview"
                  description="Preview how external clients experience your organization's branding."
                >
                  <ClientPortalBrandingPreview
                    organizationName={draft.general.name}
                    accentColor={draft.branding.accentColor}
                    secondaryColor={draft.branding.secondaryColor}
                    typographyPreset={draft.branding.typographyPreset}
                    tagline={draft.branding.tagline}
                    logoUrl={draft.branding.darkLogoUrl || draft.general.logoUrl}
                    showLogoInClientPortal={draft.branding.showLogoInClientPortal}
                  />
                </SettingsSection>
              </div>
            )}

            {/* 4. WORKING PREFERENCES */}
            {activeCategory === 'working-preferences' && (
              <div className="space-y-8">
                <SettingsSection
                  title="Working Days & Business Hours"
                  description="Define the shared operational schedule for this workspace."
                >
                  <div>
                    <label className="mb-2 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Working Days
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {WEEK_DAYS.map((day) => {
                        const selected =
                          activeWorkspace.workingPreferences.workingDays.includes(day);
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() =>
                              updateActiveWorkspace((ws) => ({
                                ...ws,
                                workingPreferences: {
                                  ...ws.workingPreferences,
                                  workingDays: selected
                                    ? ws.workingPreferences.workingDays.filter((d) => d !== day)
                                    : [...ws.workingPreferences.workingDays, day],
                                },
                              }))
                            }
                            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                              selected
                                ? 'border-indigo-600 bg-indigo-600 text-white'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Start Time
                      </label>
                      <input
                        type="time"
                        value={activeWorkspace.workingPreferences.workingHoursStart}
                        onChange={(e) =>
                          updateActiveWorkspace((ws) => ({
                            ...ws,
                            workingPreferences: {
                              ...ws.workingPreferences,
                              workingHoursStart: e.target.value,
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        End Time
                      </label>
                      <input
                        type="time"
                        value={activeWorkspace.workingPreferences.workingHoursEnd}
                        onChange={(e) =>
                          updateActiveWorkspace((ws) => ({
                            ...ws,
                            workingPreferences: {
                              ...ws.workingPreferences,
                              workingHoursEnd: e.target.value,
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Weekend Definition
                      </label>
                      <select
                        value={activeWorkspace.workingPreferences.weekendDefinition}
                        onChange={(e) =>
                          updateActiveWorkspace((ws) => ({
                            ...ws,
                            workingPreferences: {
                              ...ws.workingPreferences,
                              weekendDefinition: e.target.value as 'Saturday and Sunday' | 'Friday and Saturday' | 'Sunday only',
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      >
                        <option value="Saturday and Sunday">Saturday and Sunday</option>
                        <option value="Friday and Saturday">Friday and Saturday</option>
                        <option value="Sunday only">Sunday only</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/40">
                    <span className="text-slate-600 dark:text-slate-300">
                      Calculated capacity: <strong>{workingHoursSummary.daily}</strong> / day &middot;{' '}
                      <strong>{workingHoursSummary.weekly}</strong> / week
                    </span>
                    <span className="text-slate-400">
                      Affects future schedule &amp; timeline calculations.
                    </span>
                  </div>
                </SettingsSection>

                <SettingsSection
                  title="Workspace Timezone & Calendar"
                  description="Personal display timezone lives in Profile & Preferences; this defines the shared workspace calendar."
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Workspace Timezone
                      </label>
                      <select
                        value={activeWorkspace.workingPreferences.timezone}
                        onChange={(e) =>
                          updateActiveWorkspace((ws) => ({
                            ...ws,
                            workingPreferences: {
                              ...ws.workingPreferences,
                              timezone: e.target.value,
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      >
                        {ORG_TIMEZONES.map((tz) => (
                          <option key={tz.value} value={tz.value}>
                            {tz.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Default Working Calendar
                      </label>
                      <select
                        value={activeWorkspace.workingPreferences.defaultCalendar}
                        onChange={(e) =>
                          updateActiveWorkspace((ws) => ({
                            ...ws,
                            workingPreferences: {
                              ...ws.workingPreferences,
                              defaultCalendar: e.target.value as 'Organization Calendar' | 'Regional Standard Calendar',
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      >
                        <option value="Organization Calendar">Organization Calendar</option>
                        <option value="Regional Standard Calendar">Regional Standard Calendar</option>
                      </select>
                    </div>
                  </div>
                </SettingsSection>

                <SettingsSection
                  title="Holiday Calendar"
                  description="Configured non-working holidays excluded from capacity and SLA calculations."
                >
                  <div className="space-y-3">
                    <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-700">
                      {activeWorkspace.workingPreferences.holidays.map((hol) => (
                        <div
                          key={hol.id}
                          className="flex items-center justify-between px-4 py-2.5 text-sm"
                        >
                          <div>
                            <span className="font-medium text-slate-900 dark:text-slate-100">
                              {hol.name}
                            </span>
                            <span className="ml-3 font-mono text-xs text-slate-500">
                              {hol.date}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              updateActiveWorkspace((ws) => ({
                                ...ws,
                                workingPreferences: {
                                  ...ws.workingPreferences,
                                  holidays: ws.workingPreferences.holidays.filter(
                                    (h) => h.id !== hol.id
                                  ),
                                },
                              }))
                            }
                            className="text-slate-400 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <input
                        type="date"
                        value={newHolidayDate}
                        onChange={(e) => setNewHolidayDate(e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                      />
                      <input
                        type="text"
                        placeholder="Holiday name..."
                        value={newHolidayName}
                        onChange={(e) => setNewHolidayName(e.target.value)}
                        className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newHolidayDate || !newHolidayName.trim()) return;
                          updateActiveWorkspace((ws) => ({
                            ...ws,
                            workingPreferences: {
                              ...ws.workingPreferences,
                              holidays: [
                                ...ws.workingPreferences.holidays,
                                {
                                  id: `hol-${Date.now()}`,
                                  date: newHolidayDate,
                                  name: newHolidayName.trim(),
                                },
                              ],
                            },
                          }));
                          setNewHolidayDate('');
                          setNewHolidayName('');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Holiday
                      </button>
                    </div>
                  </div>
                </SettingsSection>
              </div>
            )}

            {/* 5. PROJECT DEFAULTS */}
            {activeCategory === 'project-defaults' && (
              <div className="space-y-8">
                <SettingsSection
                  title="New Project Defaults"
                  description="Applied automatically whenever a new project is created in this workspace."
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Default Project Status
                      </label>
                      <select
                        value={activeWorkspace.projectDefaults.defaultProjectStatus}
                        onChange={(e) =>
                          updateActiveWorkspace((ws) => ({
                            ...ws,
                            projectDefaults: {
                              ...ws.projectDefaults,
                              defaultProjectStatus: e.target.value as 'Planned' | 'Active' | 'On Hold',
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                      >
                        <option value="Planned">Planned</option>
                        <option value="Active">Active</option>
                        <option value="On Hold">On Hold</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Default Project Template
                      </label>
                      <select
                        value={activeWorkspace.projectDefaults.defaultProjectTemplate}
                        onChange={(e) =>
                          updateActiveWorkspace((ws) => ({
                            ...ws,
                            projectDefaults: {
                              ...ws.projectDefaults,
                              defaultProjectTemplate: e.target.value as
                                | 'Standard Delivery'
                                | 'Software Sprint'
                                | 'Client Retainer'
                                | 'Marketing Campaign',
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                      >
                        <option value="Standard Delivery">Standard Delivery</option>
                        <option value="Software Sprint">Software Sprint</option>
                        <option value="Client Retainer">Client Retainer</option>
                        <option value="Marketing Campaign">Marketing Campaign</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Default Task Priority
                      </label>
                      <select
                        value={activeWorkspace.projectDefaults.defaultTaskPriority}
                        onChange={(e) =>
                          updateActiveWorkspace((ws) => ({
                            ...ws,
                            projectDefaults: {
                              ...ws.projectDefaults,
                              defaultTaskPriority: e.target.value as 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT',
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                      >
                        <option value="LOW">LOW</option>
                        <option value="MEDIUM">MEDIUM</option>
                        <option value="HIGH">HIGH</option>
                        <option value="URGENT">URGENT</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Default Task View
                      </label>
                      <select
                        value={activeWorkspace.projectDefaults.defaultTaskView}
                        onChange={(e) =>
                          updateActiveWorkspace((ws) => ({
                            ...ws,
                            projectDefaults: {
                              ...ws.projectDefaults,
                              defaultTaskView: e.target.value as 'overview' | 'kanban' | 'gantt' | 'capacity',
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                      >
                        <option value="overview">Overview</option>
                        <option value="kanban">Kanban Board</option>
                        <option value="gantt">Gantt / Timeline</option>
                        <option value="capacity">Capacity Heatmap</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Default Project Visibility
                      </label>
                      <select
                        value={activeWorkspace.projectDefaults.defaultProjectVisibility}
                        onChange={(e) =>
                          updateActiveWorkspace((ws) => ({
                            ...ws,
                            projectDefaults: {
                              ...ws.projectDefaults,
                              defaultProjectVisibility: e.target.value as
                                | 'Workspace Team'
                                | 'Organization Wide'
                                | 'Private',
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                      >
                        <option value="Workspace Team">Workspace Team</option>
                        <option value="Organization Wide">Organization Wide</option>
                        <option value="Private">Private (Invite Only)</option>
                      </select>
                    </div>
                  </div>
                </SettingsSection>

                <SettingsSection
                  title="Milestone & Assignment Behavior"
                  description="Default automation behaviors for milestones and initial task ownership."
                >
                  <div className="space-y-3">
                    <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 px-4 py-3 dark:border-slate-700">
                      <div>
                        <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          Auto-create Kickoff &amp; Delivery Milestones
                        </div>
                        <div className="text-xs text-slate-500">
                          Seed standard milestone checkpoints when initializing a project from a template.
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={activeWorkspace.projectDefaults.autoCreateMilestones}
                        onChange={(e) =>
                          updateActiveWorkspace((ws) => ({
                            ...ws,
                            projectDefaults: {
                              ...ws.projectDefaults,
                              autoCreateMilestones: e.target.checked,
                            },
                          }))
                        }
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                      />
                    </label>

                    <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 px-4 py-3 dark:border-slate-700">
                      <div>
                        <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          Auto-assign task creator when unassigned
                        </div>
                        <div className="text-xs text-slate-500">
                          Assign newly created tasks to their author unless another owner is chosen.
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={activeWorkspace.projectDefaults.autoAssignCreator}
                        onChange={(e) =>
                          updateActiveWorkspace((ws) => ({
                            ...ws,
                            projectDefaults: {
                              ...ws.projectDefaults,
                              autoAssignCreator: e.target.checked,
                            },
                          }))
                        }
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                      />
                    </label>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                    <div className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                      <p className="font-semibold uppercase tracking-wider text-slate-400">
                        New Project Defaults Preview
                      </p>
                      <p>
                        Status: <strong>{activeWorkspace.projectDefaults.defaultProjectStatus}</strong>{' '}
                        &middot; View:{' '}
                        <strong className="capitalize">
                          {activeWorkspace.projectDefaults.defaultTaskView}
                        </strong>{' '}
                        &middot; Priority:{' '}
                        <strong>{activeWorkspace.projectDefaults.defaultTaskPriority}</strong>{' '}
                        &middot; Visibility:{' '}
                        <strong>{activeWorkspace.projectDefaults.defaultProjectVisibility}</strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateActiveWorkspace((ws) => ({
                          ...ws,
                          projectDefaults: createDefaultWorkspaceConfig(
                            workspaceId,
                            workspaceName
                          ).projectDefaults,
                        }))
                      }
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      Reset to Defaults
                    </button>
                  </div>
                </SettingsSection>
              </div>
            )}

            {/* 6. WORKFLOW CONFIGURATION */}
            {activeCategory === 'workflow-configuration' && (
              <div className="space-y-8">
                <SettingsSection
                  title="Workflow Template & Task Stages"
                  description="Configure the task lifecycle stages used across boards and lists in this workspace."
                >
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Active Workflow Template
                    </label>
                    <select
                      value={activeWorkspace.workflowConfiguration.workflowTemplate}
                      onChange={(e) =>
                        updateActiveWorkspace((ws) => ({
                          ...ws,
                          workflowConfiguration: {
                            ...ws.workflowConfiguration,
                            workflowTemplate: e.target.value as
                              | 'Default Task Workflow'
                              | 'Engineering Kanban'
                              | 'Client Review Pipeline',
                          },
                        }))
                      }
                      className="max-w-sm rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option value="Default Task Workflow">Default Task Workflow</option>
                      <option value="Engineering Kanban">Engineering Kanban</option>
                      <option value="Client Review Pipeline">Client Review Pipeline</option>
                    </select>
                  </div>

                  {/* Visual Kanban Pipeline Preview */}
                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                    <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Workflow Pipeline Preview
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {activeWorkspace.workflowConfiguration.taskStatuses.map((stage, i) => (
                        <React.Fragment key={stage.id}>
                          <div className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 shadow-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: stage.color }}
                            />
                            {stage.name}
                          </div>
                          {i < activeWorkspace.workflowConfiguration.taskStatuses.length - 1 && (
                            <span className="text-xs text-slate-400">&rarr;</span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-700">
                    {activeWorkspace.workflowConfiguration.taskStatuses.map((stage, idx) => (
                      <div
                        key={stage.id}
                        className="flex items-center justify-between px-4 py-2.5 text-sm"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: stage.color }}
                          />
                          <span className="font-medium text-slate-900 dark:text-slate-100">
                            {idx + 1}. {stage.name}
                          </span>
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                            {stage.category}
                          </span>
                        </div>
                        {activeWorkspace.workflowConfiguration.taskStatuses.length > 2 && (
                          <button
                            type="button"
                            onClick={() =>
                              updateActiveWorkspace((ws) => ({
                                ...ws,
                                workflowConfiguration: {
                                  ...ws.workflowConfiguration,
                                  taskStatuses: ws.workflowConfiguration.taskStatuses.filter(
                                    (s) => s.id !== stage.id
                                  ),
                                },
                              }))
                            }
                            className="text-slate-400 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Enter custom stage name"
                      value={newStageName}
                      onChange={(e) => setNewStageName(e.target.value)}
                      className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newStageName.trim()) return;
                        updateActiveWorkspace((ws) => ({
                          ...ws,
                          workflowConfiguration: {
                            ...ws.workflowConfiguration,
                            taskStatuses: [
                              ...ws.workflowConfiguration.taskStatuses,
                              {
                                id: `st-${Date.now()}`,
                                name: newStageName.trim(),
                                category: 'active',
                                color: '#6366f1',
                              },
                            ],
                          },
                        }));
                        setNewStageName('');
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Stage
                    </button>
                  </div>
                </SettingsSection>

                <SettingsSection
                  title="Transitions & Completion Rules"
                  description="Control how tasks move between workflow stages."
                >
                  <div className="space-y-3">
                    <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 px-4 py-3 dark:border-slate-700">
                      <div>
                        <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          Require In Review before Done
                        </div>
                        <div className="text-xs text-slate-500">
                          Prevent tasks from jumping directly from In Progress to Done.
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={activeWorkspace.workflowConfiguration.requireReviewBeforeDone}
                        onChange={(e) =>
                          updateActiveWorkspace((ws) => ({
                            ...ws,
                            workflowConfiguration: {
                              ...ws.workflowConfiguration,
                              requireReviewBeforeDone: e.target.checked,
                            },
                          }))
                        }
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                      />
                    </label>

                    <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 px-4 py-3 dark:border-slate-700">
                      <div>
                        <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          Allow reopening completed tasks
                        </div>
                        <div className="text-xs text-slate-500">
                          Permit moving tasks out of Done back to active workflow stages.
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={activeWorkspace.workflowConfiguration.allowReopenFromDone}
                        onChange={(e) =>
                          updateActiveWorkspace((ws) => ({
                            ...ws,
                            workflowConfiguration: {
                              ...ws.workflowConfiguration,
                              allowReopenFromDone: e.target.checked,
                            },
                          }))
                        }
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                      />
                    </label>
                  </div>
                </SettingsSection>
              </div>
            )}

            {/* 7. INTEGRATIONS */}
            {activeCategory === 'integrations' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      { id: 'all', label: 'All Integrations' },
                      { id: 'organization', label: 'Organization-wide' },
                      { id: 'workspace', label: 'Workspace-level' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setIntegrationFilter(f.id)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        integrationFilter === f.id
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-300'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {filteredIntegrations.map((intg) => {
                    const isConfiguring = configuringIntegrationId === intg.id;
                    return (
                      <div
                        key={intg.id}
                        className="flex flex-col justify-between rounded-xl border border-slate-200 p-4 dark:border-slate-700"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                {intg.category === 'Webhooks' ? (
                                  <Webhook className="h-4 w-4" />
                                ) : intg.category === 'API' ? (
                                  <KeyRound className="h-4 w-4" />
                                ) : intg.category === 'Communication' ? (
                                  <Mail className="h-4 w-4" />
                                ) : (
                                  <Plug className="h-4 w-4" />
                                )}
                              </div>
                              <div>
                                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                  {intg.name}
                                </div>
                                <div className="text-[11px] text-slate-400">{intg.category}</div>
                              </div>
                            </div>
                            <span
                              className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                                intg.scope === 'organization'
                                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                                  : 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                              }`}
                            >
                              {intg.scope === 'organization' ? 'Org-wide' : 'Workspace'}
                            </span>
                          </div>
                          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
                            {intg.description}
                          </p>
                          {intg.endpointHint && intg.connected && (
                            <p className="mt-2 truncate font-mono text-[11px] text-slate-500">
                              Target: {intg.endpointHint}
                            </p>
                          )}
                        </div>

                        <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                          <div className="flex items-center justify-between">
                            <div>
                              <span
                                className={`inline-flex items-center gap-1 text-xs font-medium ${
                                  intg.connected
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-slate-400'
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    intg.connected ? 'bg-emerald-500' : 'bg-slate-400'
                                  }`}
                                />
                                {intg.connected ? 'Connected' : 'Disconnected'}
                              </span>
                              {intg.lastSyncedAt && (
                                <p className="text-[10px] text-slate-400">
                                  Synced {intg.lastSyncedAt}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setConfiguringIntegrationId(isConfiguring ? null : intg.id)
                                }
                                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                              >
                                Configure
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setDraft((prev) => ({
                                    ...prev,
                                    integrations: prev.integrations.map((item) =>
                                      item.id === intg.id
                                        ? {
                                            ...item,
                                            connected: !item.connected,
                                            lastSyncedAt: !item.connected ? 'Just now' : null,
                                          }
                                        : item
                                    ),
                                  }))
                                }
                                className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                                  intg.connected
                                    ? 'border border-slate-200 text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400'
                                    : 'bg-indigo-600 text-white hover:bg-indigo-700'
                                }`}
                              >
                                {intg.connected ? 'Disconnect' : 'Connect'}
                              </button>
                            </div>
                          </div>

                          {isConfiguring && (
                            <div className="pt-2">
                              <input
                                type="text"
                                placeholder="Target channel, repo, or endpoint..."
                                value={intg.endpointHint || ''}
                                onChange={(e) =>
                                  setDraft((prev) => ({
                                    ...prev,
                                    integrations: prev.integrations.map((item) =>
                                      item.id === intg.id
                                        ? { ...item, endpointHint: e.target.value }
                                        : item
                                    ),
                                  }))
                                }
                                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 8. DATA & GOVERNANCE */}
            {activeCategory === 'data-governance' && (
              <div className="space-y-8">
                <div className="grid gap-3 sm:grid-cols-4">
                  {[
                    { label: 'Active Workspaces', value: String(Object.keys(draft.workspaces).length) },
                    { label: 'Connected Services', value: String(draft.integrations.filter((i) => i.connected).length) },
                    { label: 'Retention Window', value: draft.dataGovernance.retentionPeriod },
                    { label: 'Export Status', value: 'Ready' },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"
                    >
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {stat.label}
                      </p>
                      <p className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div>
                <SettingsSection
                  title="Retention Policy & Compliance"
                  description="Organization-wide retention windows, archival thresholds, and compliance posture."
                >
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Retention Period
                      </label>
                      <select
                        value={draft.dataGovernance.retentionPeriod}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            dataGovernance: {
                              ...prev.dataGovernance,
                              retentionPeriod: e.target.value as OrganizationSettingsState['dataGovernance']['retentionPeriod'],
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                      >
                        <option value="90 days">90 days</option>
                        <option value="180 days">180 days</option>
                        <option value="365 days">365 days</option>
                        <option value="7 years">7 years (Compliance)</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Auto-Archive Completed Projects (Days)
                      </label>
                      <input
                        type="number"
                        min={30}
                        max={365}
                        value={draft.dataGovernance.autoArchiveCompletedDays}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            dataGovernance: {
                              ...prev.dataGovernance,
                              autoArchiveCompletedDays: Number(e.target.value) || 90,
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Compliance Standard
                      </label>
                      <select
                        value={draft.dataGovernance.complianceStandard}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            dataGovernance: {
                              ...prev.dataGovernance,
                              complianceStandard: e.target.value as
                                | 'SOC 2 Type II & GDPR'
                                | 'Standard SaaS Retention',
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                      >
                        <option value="SOC 2 Type II & GDPR">SOC 2 Type II &amp; GDPR</option>
                        <option value="Standard SaaS Retention">Standard SaaS Retention</option>
                      </select>
                    </div>
                  </div>
                </SettingsSection>

                <SettingsSection
                  title="Organization Data Export"
                  description="Export projects, tasks, audit logs, and metadata for backup or compliance review."
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <select
                      value={draft.dataGovernance.exportFormat}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          dataGovernance: {
                            ...prev.dataGovernance,
                            exportFormat: e.target.value as OrganizationSettingsState['dataGovernance']['exportFormat'],
                          },
                        }))
                      }
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option value="JSON + CSV Archive">JSON + CSV Archive</option>
                      <option value="JSON Bundle">JSON Bundle</option>
                      <option value="CSV Only">CSV Only</option>
                    </select>
                    <button
                      type="button"
                      onClick={async () => {
                        if (organizationId) {
                          const res = await fetch(`${apiBaseUrl}/api/v1/organizations/${organizationId}/export`);
                          if (res.ok) {
                            const blob = await res.blob();
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `kaventra-org-${organizationId.slice(0, 8)}-export.json`;
                            document.body.appendChild(a);
                            a.click();
                            a.remove();
                            URL.revokeObjectURL(url);
                          }
                        }
                        setExportNotice(
                          `Exported ${draft.dataGovernance.exportFormat} bundle for ${draft.general.name}.`
                        );
                        setExportHistory((prev) => [
                          {
                            id: `exp-${Date.now()}`,
                            type: draft.dataGovernance.exportFormat,
                            requestedAt: new Date().toISOString().slice(0, 10),
                            status: 'Completed',
                            requestedBy: 'Workspace Admin',
                            expiresAt: '30 days',
                          },
                          ...prev,
                        ]);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Request Data Export
                    </button>
                  </div>
                  {exportNotice && (
                    <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {exportNotice}
                    </p>
                  )}
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 text-xs dark:divide-slate-800 dark:border-slate-700">
                    {exportHistory.map((item) => (
                      <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
                        <div>
                          <span className="font-medium text-slate-800 dark:text-slate-200">
                            {item.type}
                          </span>
                          <span className="ml-2 text-slate-400">
                            Requested {item.requestedAt} by {item.requestedBy}
                          </span>
                        </div>
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                          {item.status} &middot; Expires {item.expiresAt}
                        </span>
                      </div>
                    ))}
                  </div>
                </SettingsSection>

                <SettingsSection
                  title="Organization Deletion Request"
                  description="Sensitive deletion workflows require Organization Owner authorization and compliance verification."
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-rose-200/80 bg-rose-50/40 p-4 dark:border-rose-500/30 dark:bg-rose-950/20">
                    <div className="flex items-start gap-3">
                      <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                      <div>
                        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {draft.dataGovernance.deletionRequestStatus === 'Pending Review'
                            ? 'Deletion Request Pending Governance Review'
                            : 'Request Organization Data Deletion'}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          Queues a verified 30-day cooling-off deletion workflow across all workspaces.
                        </p>
                      </div>
                    </div>

                    {!deleteConfirmOpen ? (
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmOpen(true)}
                        className="rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-500/40 dark:bg-slate-900 dark:text-rose-400"
                      >
                        {draft.dataGovernance.deletionRequestStatus === 'Pending Review'
                          ? 'Withdraw Request'
                          : 'Initiate Request'}
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmOpen(false)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDraft((prev) => ({
                              ...prev,
                              dataGovernance: {
                                ...prev.dataGovernance,
                                deletionRequestStatus:
                                  prev.dataGovernance.deletionRequestStatus === 'Pending Review'
                                    ? 'None'
                                    : 'Pending Review',
                              },
                            }));
                            setDeleteConfirmOpen(false);
                          }}
                          className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                        >
                          Confirm
                        </button>
                      </div>
                    )}
                  </div>
                </SettingsSection>
              </div>
            )}

                {/* Save & Discard Bar */}
            {validationError && (
              <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300">
                {validationError}
              </div>
            )}
            <SettingsSaveBar
              status={saveStatus}
              hasUnsavedChanges={hasUnsavedChanges}
              onDiscard={handleDiscard}
              onSave={handleSave}
            />
          </div>
        </div>
      </div>

      {/* Unsaved Changes Guard */}
      <UnsavedChangesDialog
        open={pendingCategory !== null}
        targetLabel={pendingCategoryMeta?.label || 'another section'}
        onCancel={() => setPendingCategory(null)}
        onDiscardAndSwitch={handleConfirmDiscardAndSwitch}
      />
    </div>
  );
}
