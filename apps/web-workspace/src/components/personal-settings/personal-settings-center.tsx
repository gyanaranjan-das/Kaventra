'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Globe,
  Info,
  Lock,
  Palette,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Upload,
  UserRound,
} from 'lucide-react';
import {
  applyAppearancePreferences,
  DEFAULT_PERSONAL_SETTINGS,
  DensityPreference,
  IANA_TIMEZONES,
  loadPersonalSettings,
  PersonalSettingsState,
  savePersonalSettings,
  SettingsCategoryId,
  ThemePreference,
} from '@/lib/personal-preferences';
import {
  SettingsSaveBar,
  SettingsSection,
  ThemePreviewCard,
  UnsavedChangesDialog,
} from './settings-primitives';

interface PersonalSettingsCenterProps {
  workspaceName?: string;
  userRoles?: string[];
  organizationName?: string;
  userId?: string;
  apiBaseUrl?: string;
  onProfileUpdated?: (displayName: string) => void;
}

const CATEGORIES: Array<{
  id: SettingsCategoryId;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'profile',
    label: 'Profile',
    description: 'Identity, contact details, and workspace membership',
    icon: UserRound,
  },
  {
    id: 'appearance',
    label: 'Appearance',
    description: 'Theme mode, interface density, and sidebar behavior',
    icon: Palette,
  },
  {
    id: 'regional',
    label: 'Regional & Language',
    description: 'Timezone, date/time formatting, and locale',
    icon: Globe,
  },
  {
    id: 'notifications',
    label: 'Notifications',
    description: 'Delivery channels, category matrix, and quiet hours',
    icon: Bell,
  },
  {
    id: 'preferences',
    label: 'Workspace Experience',
    description: 'Default views, task ordering, and dashboard widgets',
    icon: SlidersHorizontal,
  },
];

const TAKEN_USERNAMES = new Set(['admin', 'root', 'system', 'support', 'tavryqo', 'alex']);

function isValidCategory(value: string | null): value is SettingsCategoryId {
  return CATEGORIES.some((cat) => cat.id === value);
}

function formatPreviewNumber(format: '1,234.56' | '1.234,56'): string {
  return format === '1,234.56' ? '12,450.75' : '12.450,75';
}

export function PersonalSettingsCenter({
  workspaceName = 'Acme Core Workspace',
  userRoles = ['ORGANIZATION_OWNER', 'WORKSPACE_ADMIN'],
  organizationName = 'KAVENTRA Organization',
  userId = '810dac41-488b-4168-9909-d5326672a839',
  apiBaseUrl = 'http://localhost:4000',
  onProfileUpdated,
}: PersonalSettingsCenterProps) {
  const [savedState, setSavedState] = useState<PersonalSettingsState>(DEFAULT_PERSONAL_SETTINGS);
  const [draft, setDraft] = useState<PersonalSettingsState>(DEFAULT_PERSONAL_SETTINGS);
  const [activeCategory, setActiveCategory] = useState<SettingsCategoryId>('profile');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [pendingCategory, setPendingCategory] = useState<SettingsCategoryId | null>(null);
  const [timezoneQuery, setTimezoneQuery] = useState('');
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [emailVerificationSent, setEmailVerificationSent] = useState(false);
  const [liveClock, setLiveClock] = useState<{ date: string; time: string }>({
    date: '—',
    time: '—',
  });
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const hydratedRef = useRef(false);

  // Hydrate settings from localStorage and read ?section= from URL
  useEffect(() => {
    const loaded = loadPersonalSettings();
    setSavedState(loaded);
    setDraft(loaded);
    applyAppearancePreferences(loaded.appearance.theme, loaded.appearance.density);
    hydratedRef.current = true;

    const params = new URLSearchParams(window.location.search);
    const sectionParam = params.get('section');
    if (isValidCategory(sectionParam)) {
      setActiveCategory(sectionParam);
    }

    const handlePopState = () => {
      const nextParams = new URLSearchParams(window.location.search);
      const nextSection = nextParams.get('section');
      if (isValidCategory(nextSection)) {
        setActiveCategory(nextSection);
      } else {
        setActiveCategory('profile');
      }
    };

    let active = true;
    fetch(`${apiBaseUrl}/api/v1/auth/profile`, {
      headers: { 'x-user-id': userId },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((profile) => {
        if (!active || !profile?.id) return;
        setSavedState((prev) => {
          const next: PersonalSettingsState = {
            ...prev,
            profile: {
              ...prev.profile,
              fullName: profile.displayName || prev.profile.fullName,
              email: profile.email || prev.profile.email,
            },
            regional: {
              ...prev.regional,
              timezone: profile.timezone || prev.regional.timezone,
            },
          };
          setDraft(next);
          return next;
        });
      })
      .catch(() => {});

    window.addEventListener('popstate', handlePopState);
    return () => {
      active = false;
      window.removeEventListener('popstate', handlePopState);
    };
  }, [userId, apiBaseUrl]);

  // Apply live appearance preview and listen to OS prefers-color-scheme when System is selected
  useEffect(() => {
    if (!hydratedRef.current) return;
    applyAppearancePreferences(draft.appearance.theme, draft.appearance.density);

    if (draft.appearance.theme !== 'system' || typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      applyAppearancePreferences('system', draft.appearance.density);
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [draft.appearance.theme, draft.appearance.density]);

  // Compute live regional date/time preview on client only
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      try {
        const tz = draft.regional.timezone || 'UTC';
        const parts = new Intl.DateTimeFormat('en-US', {
          timeZone: tz,
          year: 'numeric',
          month: 'short',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          hour12: draft.regional.timeFormat === '12h',
        }).formatToParts(now);

        const getPart = (type: string) => parts.find((p) => p.type === type)?.value || '';
        const day = getPart('day');
        const monthShort = getPart('month');
        const year = getPart('year');
        const numericMonth = new Intl.DateTimeFormat('en-US', {
          timeZone: tz,
          month: '2-digit',
        }).format(now);

        let formattedDate = `${day} ${monthShort} ${year}`;
        if (draft.regional.dateFormat === 'DD/MM/YYYY') {
          formattedDate = `${day}/${numericMonth}/${year}`;
        } else if (draft.regional.dateFormat === 'MM/DD/YYYY') {
          formattedDate = `${numericMonth}/${day}/${year}`;
        } else if (draft.regional.dateFormat === 'YYYY-MM-DD') {
          formattedDate = `${year}-${numericMonth}-${day}`;
        }

        const timeStr = new Intl.DateTimeFormat('en-US', {
          timeZone: tz,
          hour: '2-digit',
          minute: '2-digit',
          hour12: draft.regional.timeFormat === '12h',
        }).format(now);

        setLiveClock({ date: formattedDate, time: timeStr });
      } catch {
        setLiveClock({ date: '15 Nov 2026', time: '09:30 AM' });
      }
    };

    updateClock();
    const timer = window.setInterval(updateClock, 30000);
    return () => window.clearInterval(timer);
  }, [draft.regional.timezone, draft.regional.dateFormat, draft.regional.timeFormat]);

  const hasUnsavedChanges = useMemo(() => {
    return JSON.stringify(draft) !== JSON.stringify(savedState);
  }, [draft, savedState]);

  const filteredTimezones = useMemo(() => {
    const q = timezoneQuery.trim().toLowerCase();
    if (!q) return IANA_TIMEZONES;
    return IANA_TIMEZONES.filter(
      (tz) => tz.label.toLowerCase().includes(q) || tz.value.toLowerCase().includes(q)
    );
  }, [timezoneQuery]);

  const usernameStatus = useMemo(() => {
    const normalized = draft.profile.username.trim().toLowerCase();
    if (!normalized) return { valid: false, message: 'Username is required' };
    if (!/^[a-z0-9._-]{3,30}$/.test(normalized)) {
      return {
        valid: false,
        message: 'Use 3–30 lowercase letters, numbers, dots, underscores, or hyphens.',
      };
    }
    if (TAKEN_USERNAMES.has(normalized)) {
      return { valid: false, message: `@${normalized} is already taken` };
    }
    return { valid: true, message: `@${normalized} is available` };
  }, [draft.profile.username]);

  const syncSectionUrl = (category: SettingsCategoryId) => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('tab', 'profile');
    url.searchParams.set('section', category);
    window.history.pushState({ tab: 'profile', section: category }, '', url.toString());
  };

  const handleSelectCategory = (category: SettingsCategoryId) => {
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
    applyAppearancePreferences(savedState.appearance.theme, savedState.appearance.density);
    setActiveCategory(pendingCategory);
    setSaveStatus('idle');
    syncSectionUrl(pendingCategory);
    setPendingCategory(null);
  };

  const handleDiscard = () => {
    setDraft(savedState);
    applyAppearancePreferences(savedState.appearance.theme, savedState.appearance.density);
    setSaveStatus('idle');
    setAvatarError(null);
    setEmailVerificationSent(false);
  };

  const handleSave = async () => {
    if (activeCategory === 'profile' && !usernameStatus.valid) {
      setSaveStatus('error');
      return;
    }
    setSaveStatus('saving');
    try {
      savePersonalSettings(draft);
      applyAppearancePreferences(draft.appearance.theme, draft.appearance.density);

      const parts = draft.profile.fullName.trim().split(/\s+/);
      const firstName = parts[0] || '';
      const lastName = parts.slice(1).join(' ');
      const res = await fetch(`${apiBaseUrl}/api/v1/auth/profile`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId,
        },
        body: JSON.stringify({
          displayName: draft.profile.fullName.trim(),
          firstName,
          lastName,
          timezone: draft.regional.timezone,
        }),
      });
      if (!res.ok) {
        throw new Error('Failed to persist profile to server.');
      }
      onProfileUpdated?.(draft.profile.fullName.trim());

      setSavedState(draft);
      setSaveStatus('saved');
      window.setTimeout(() => {
        setSaveStatus((prev) => (prev === 'saved' ? 'idle' : prev));
      }, 2500);
    } catch {
      setSaveStatus('error');
    }
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarError(null);
    if (!file.type.startsWith('image/')) {
      setAvatarError('Please select a valid PNG, JPG, or WebP image.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setAvatarError('Image size must be 2 MB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({
          ...prev,
          profile: { ...prev.profile, avatarUrl: reader.result as string },
        }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const initials = useMemo(() => {
    const parts = draft.profile.fullName.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'U';
    return parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('');
  }, [draft.profile.fullName]);

  const activeCategoryMeta = CATEGORIES.find((c) => c.id === activeCategory) || CATEGORIES[0];
  const pendingCategoryMeta = CATEGORIES.find((c) => c.id === pendingCategory);

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10">
      {/* Settings Header */}
      <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Personal Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your personal profile, appearance, regional settings, notifications, and workspace
          preferences.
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
              className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                isActive
                  ? 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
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
        {/* Internal Settings Sidebar (Desktop & Tablet) */}
        <aside className="hidden w-56 shrink-0 md:block lg:w-60">
          <nav aria-label="Personal settings categories" className="space-y-1">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCategory(cat.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-slate-100 text-slate-900 dark:bg-slate-800/80 dark:text-slate-100'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive
                        ? 'text-indigo-600 dark:text-indigo-400'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  />
                  <span className="truncate">{cat.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Settings Content */}
        <div className="min-w-0 flex-1 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70 sm:p-8">
            <div className="mb-6 border-b border-slate-100 pb-4 dark:border-slate-800">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {activeCategoryMeta.label}
              </h2>
              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                {activeCategoryMeta.description}
              </p>
            </div>

            {/* CATEGORY 1: PROFILE */}
            {activeCategory === 'profile' && (
              <div className="space-y-8">
                <SettingsSection
                  title="Profile Photo"
                  description="Your avatar appears across tasks, comments, and workspace activity."
                >
                  <div className="flex flex-wrap items-center gap-4">
                    {draft.profile.avatarUrl ? (
                      <img
                        src={draft.profile.avatarUrl}
                        alt={draft.profile.fullName || 'Profile avatar'}
                        className="h-16 w-16 rounded-full border border-slate-200 object-cover dark:border-slate-700"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-full border border-slate-200 bg-indigo-50 text-lg font-semibold text-indigo-700 dark:border-slate-700 dark:bg-indigo-950 dark:text-indigo-300">
                        {initials}
                      </div>
                    )}
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleAvatarUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          {draft.profile.avatarUrl ? 'Replace photo' : 'Upload photo'}
                        </button>
                        {draft.profile.avatarUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraft((prev) => ({
                                ...prev,
                                profile: { ...prev.profile, avatarUrl: null },
                              }))
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400 dark:hover:bg-rose-950/40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Remove
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        PNG, JPG, or WebP up to 2 MB.
                      </p>
                      {avatarError && (
                        <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                          {avatarError}
                        </p>
                      )}
                    </div>
                  </div>
                </SettingsSection>

                <SettingsSection
                  title="Personal Information"
                  description="Manage how your name, handle, and contact email appear to teammates."
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={draft.profile.fullName}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            profile: { ...prev.profile, fullName: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Username
                      </label>
                      <input
                        type="text"
                        value={draft.profile.username}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            profile: { ...prev.profile, username: e.target.value.toLowerCase() },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                      <p
                        className={`mt-1 text-xs ${
                          usernameStatus.valid
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {usernameStatus.message}
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Primary Email
                    </label>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="email"
                        value={draft.profile.email}
                        onChange={(e) => {
                          setEmailVerificationSent(false);
                          setDraft((prev) => ({
                            ...prev,
                            profile: { ...prev.profile, email: e.target.value },
                          }));
                        }}
                        className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                      <button
                        type="button"
                        onClick={() => setEmailVerificationSent(true)}
                        className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                      >
                        Send verification
                      </button>
                    </div>
                    {emailVerificationSent && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Verification link queued for {draft.profile.email}.
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        Bio
                      </label>
                      <span className="text-xs text-slate-400">
                        {draft.profile.bio.length}/240
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      maxLength={240}
                      value={draft.profile.bio}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          profile: { ...prev.profile, bio: e.target.value },
                        }))
                      }
                      placeholder="Brief description of your role or focus..."
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                  </div>
                </SettingsSection>

                <SettingsSection
                  title="Account Membership"
                  description="Read-only organization and workspace context. Role assignments are managed by organization administrators."
                >
                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                          Organization
                        </p>
                        <p className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                          {organizationName}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                          Active Workspace
                        </p>
                        <p className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                          {workspaceName}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                          Current Membership
                        </p>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {userRoles.map((role) => (
                            <span
                              key={role}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                            >
                              <Lock className="h-3 w-3 text-slate-400" />
                              {role.replace(/_/g, ' ')}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </SettingsSection>
              </div>
            )}

            {/* CATEGORY 2: APPEARANCE */}
            {activeCategory === 'appearance' && (
              <div className="space-y-8">
                <SettingsSection
                  title="Theme"
                  description="Choose how KAVENTRA looks. Changes preview immediately; click Save Changes to keep them."
                >
                  <div className="grid gap-4 sm:grid-cols-3">
                    {(
                      [
                        {
                          theme: 'light' as ThemePreference,
                          title: 'Light',
                          description: 'Clean editorial workspace with crisp contrast.',
                        },
                        {
                          theme: 'dark' as ThemePreference,
                          title: 'Dark',
                          description: 'Low-glare dark surfaces for focused work.',
                        },
                        {
                          theme: 'system' as ThemePreference,
                          title: 'System',
                          description: 'Automatically matches your OS appearance.',
                        },
                      ] as const
                    ).map((item) => (
                      <ThemePreviewCard
                        key={item.theme}
                        theme={item.theme}
                        title={item.title}
                        description={item.description}
                        selected={draft.appearance.theme === item.theme}
                        onSelect={() =>
                          setDraft((prev) => ({
                            ...prev,
                            appearance: { ...prev.appearance, theme: item.theme },
                          }))
                        }
                      />
                    ))}
                  </div>
                </SettingsSection>

                <SettingsSection
                  title="Interface Density"
                  description="Adjust spacing and padding across lists, tables, and cards."
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    {(
                      [
                        {
                          id: 'comfortable' as DensityPreference,
                          label: 'Comfortable',
                          hint: 'Balanced spacing for readability and scanning.',
                        },
                        {
                          id: 'compact' as DensityPreference,
                          label: 'Compact',
                          hint: 'Tighter rows and padding to fit more on screen.',
                        },
                      ] as const
                    ).map((opt) => {
                      const active = draft.appearance.density === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              appearance: { ...prev.appearance, density: opt.id },
                            }))
                          }
                          className={`rounded-xl border p-4 text-left transition-all ${
                            active
                              ? 'border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-600/20 dark:border-indigo-400 dark:bg-indigo-950/30'
                              : 'border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600'
                          }`}
                        >
                          <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                            {opt.label}
                          </div>
                          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {opt.hint}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </SettingsSection>

                <SettingsSection
                  title="Navigation Preferences"
                  description="Set the default state of the main application sidebar when opening a session."
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    {(
                      [
                        {
                          id: 'expanded' as const,
                          label: 'Expanded sidebar',
                          hint: 'Show full workspace navigation labels by default.',
                        },
                        {
                          id: 'collapsed' as const,
                          label: 'Collapsed sidebar',
                          hint: 'Maximize canvas width with compact icon navigation.',
                        },
                      ] as const
                    ).map((opt) => {
                      const active = draft.appearance.sidebarDefault === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              appearance: { ...prev.appearance, sidebarDefault: opt.id },
                            }))
                          }
                          className={`rounded-xl border p-4 text-left transition-all ${
                            active
                              ? 'border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-600/20 dark:border-indigo-400 dark:bg-indigo-950/30'
                              : 'border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600'
                          }`}
                        >
                          <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                            {opt.label}
                          </div>
                          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {opt.hint}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </SettingsSection>
              </div>
            )}

            {/* CATEGORY 3: REGIONAL & LANGUAGE */}
            {activeCategory === 'regional' && (
              <div className="space-y-8">
                <SettingsSection
                  title="Timezone"
                  description="Search and select your IANA timezone for due dates, schedules, and activity logs."
                >
                  <div className="space-y-3">
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        value={timezoneQuery}
                        onChange={(e) => setTimezoneQuery(e.target.value)}
                        placeholder="Filter timezones (e.g. Kolkata, London, New York)..."
                        className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                    </div>
                    <select
                      value={draft.regional.timezone}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          regional: { ...prev.regional, timezone: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    >
                      {filteredTimezones.map((tz) => (
                        <option key={tz.value} value={tz.value}>
                          {tz.label} ({tz.value})
                        </option>
                      ))}
                    </select>
                  </div>
                </SettingsSection>

                <SettingsSection
                  title="Language"
                  description="Interface language for labels, navigation, and notifications."
                >
                  <div className="max-w-sm space-y-1.5">
                    <select
                      value={draft.regional.language}
                      disabled
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300"
                    >
                      <option value="English (US)">English (US)</option>
                    </select>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Only English (US) is currently supported across the KAVENTRA workspace.
                    </p>
                  </div>
                </SettingsSection>

                <SettingsSection
                  title="Formatting Preferences"
                  description="Customize how dates, times, weeks, and numbers are displayed."
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Date Format
                      </label>
                      <select
                        value={draft.regional.dateFormat}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            regional: {
                              ...prev.regional,
                              dateFormat: e.target.value as PersonalSettingsState['regional']['dateFormat'],
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      >
                        <option value="DD MMM YYYY">DD MMM YYYY (15 Nov 2026)</option>
                        <option value="DD/MM/YYYY">DD/MM/YYYY (15/11/2026)</option>
                        <option value="MM/DD/YYYY">MM/DD/YYYY (11/15/2026)</option>
                        <option value="YYYY-MM-DD">YYYY-MM-DD (2026-11-15)</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Time Format
                      </label>
                      <select
                        value={draft.regional.timeFormat}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            regional: {
                              ...prev.regional,
                              timeFormat: e.target.value as '12h' | '24h',
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      >
                        <option value="12h">12-hour (09:30 AM)</option>
                        <option value="24h">24-hour (09:30)</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Week Starts On
                      </label>
                      <select
                        value={draft.regional.weekStart}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            regional: {
                              ...prev.regional,
                              weekStart: e.target.value as 'Sunday' | 'Monday' | 'Saturday',
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      >
                        <option value="Monday">Monday</option>
                        <option value="Sunday">Sunday</option>
                        <option value="Saturday">Saturday</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Number Format
                      </label>
                      <select
                        value={draft.regional.numberFormat}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            regional: {
                              ...prev.regional,
                              numberFormat: e.target.value as '1,234.56' | '1.234,56',
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      >
                        <option value="1,234.56">1,234.56 (Comma thousands, dot decimal)</option>
                        <option value="1.234,56">1.234,56 (Dot thousands, comma decimal)</option>
                      </select>
                    </div>
                  </div>

                  {/* Live Preview */}
                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                      Live Format Preview ({draft.regional.timezone})
                    </p>
                    <div className="mt-2 flex flex-wrap gap-6 text-sm text-slate-700 dark:text-slate-200">
                      <div>
                        <span className="text-slate-400">Date: </span>
                        <span className="font-medium">{liveClock.date}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Time: </span>
                        <span className="font-medium">{liveClock.time}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Number: </span>
                        <span className="font-medium">
                          {formatPreviewNumber(draft.regional.numberFormat)}
                        </span>
                      </div>
                    </div>
                  </div>
                </SettingsSection>
              </div>
            )}

            {/* CATEGORY 4: NOTIFICATIONS */}
            {activeCategory === 'notifications' && (
              <div className="space-y-8">
                <SettingsSection
                  title="Delivery Channels"
                  description="Control global notification channels across KAVENTRA."
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="flex cursor-pointer items-start justify-between rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                      <div>
                        <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          In-App Notifications
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          Show alerts in the notification drawer and badge.
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={draft.notifications.inAppEnabled}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            notifications: {
                              ...prev.notifications,
                              inAppEnabled: e.target.checked,
                            },
                          }))
                        }
                        className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                    </label>

                    <label className="flex cursor-pointer items-start justify-between rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                      <div>
                        <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          Email Notifications
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          Send updates to {draft.profile.email}.
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={draft.notifications.emailEnabled}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            notifications: {
                              ...prev.notifications,
                              emailEnabled: e.target.checked,
                            },
                          }))
                        }
                        className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                    </label>
                  </div>
                </SettingsSection>

                <SettingsSection
                  title="Notification Matrix"
                  description="Fine-tune which workspace events notify you in-app or by email."
                >
                  <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                    <div className="grid grid-cols-[1fr_72px_72px] border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                      <span>Event Category</span>
                      <span className="text-center">In-App</span>
                      <span className="text-center">Email</span>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {draft.notifications.categories.map((cat) => (
                        <div
                          key={cat.id}
                          className="grid grid-cols-[1fr_72px_72px] items-center px-4 py-3"
                        >
                          <div className="pr-3">
                            <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                              {cat.label}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {cat.description}
                            </div>
                          </div>
                          <div className="flex justify-center">
                            <input
                              type="checkbox"
                              disabled={!draft.notifications.inAppEnabled}
                              checked={cat.inApp && draft.notifications.inAppEnabled}
                              onChange={(e) =>
                                setDraft((prev) => ({
                                  ...prev,
                                  notifications: {
                                    ...prev.notifications,
                                    categories: prev.notifications.categories.map((c) =>
                                      c.id === cat.id ? { ...c, inApp: e.target.checked } : c
                                    ),
                                  },
                                }))
                              }
                              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 disabled:opacity-40"
                            />
                          </div>
                          <div className="flex justify-center">
                            <input
                              type="checkbox"
                              disabled={!draft.notifications.emailEnabled}
                              checked={cat.email && draft.notifications.emailEnabled}
                              onChange={(e) =>
                                setDraft((prev) => ({
                                  ...prev,
                                  notifications: {
                                    ...prev.notifications,
                                    categories: prev.notifications.categories.map((c) =>
                                      c.id === cat.id ? { ...c, email: e.target.checked } : c
                                    ),
                                  },
                                }))
                              }
                              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 disabled:opacity-40"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </SettingsSection>

                <SettingsSection
                  title="Digest & Quiet Hours"
                  description="Batch non-urgent emails and pause alerts outside working hours."
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Email Digest Frequency
                      </label>
                      <select
                        value={draft.notifications.digestFrequency}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            notifications: {
                              ...prev.notifications,
                              digestFrequency: e.target.value as 'instant' | 'hourly' | 'daily',
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      >
                        <option value="instant">Instant (as events happen)</option>
                        <option value="hourly">Hourly digest</option>
                        <option value="daily">Daily summary</option>
                      </select>
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center justify-between">
                        <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          Quiet Hours
                        </label>
                        <input
                          type="checkbox"
                          checked={draft.notifications.quietHoursEnabled}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              notifications: {
                                ...prev.notifications,
                                quietHoursEnabled: e.target.checked,
                              },
                            }))
                          }
                          className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                      </div>
                      <input
                        type="text"
                        disabled={!draft.notifications.quietHoursEnabled}
                        value={draft.notifications.quietHoursRange}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            notifications: {
                              ...prev.notifications,
                              quietHoursRange: e.target.value,
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-lg border border-amber-200/80 bg-amber-50/70 p-3.5 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <span>
                      Security &amp; Passkey alerts (new sign-ins, password resets, and passkey
                      changes) cannot be disabled to protect your account.
                    </span>
                  </div>
                </SettingsSection>
              </div>
            )}

            {/* CATEGORY 5: WORKSPACE EXPERIENCE */}
            {activeCategory === 'preferences' && (
              <div className="space-y-8">
                <SettingsSection
                  title="Default Navigation"
                  description="Choose where KAVENTRA opens when you sign in and your preferred project view."
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Default Landing Page
                      </label>
                      <select
                        value={draft.workspaceExperience.defaultLandingPage}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            workspaceExperience: {
                              ...prev.workspaceExperience,
                              defaultLandingPage: e.target.value as 'dashboard' | 'my-tasks' | 'projects',
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      >
                        <option value="dashboard">Overview (Dashboard)</option>
                        <option value="my-tasks">My Tasks</option>
                        <option value="projects">Projects</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Default Project View
                      </label>
                      <select
                        value={draft.workspaceExperience.defaultProjectView}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            workspaceExperience: {
                              ...prev.workspaceExperience,
                              defaultProjectView: e.target.value as
                                | 'overview'
                                | 'kanban'
                                | 'gantt'
                                | 'capacity',
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      >
                        <option value="overview">Overview</option>
                        <option value="kanban">Kanban Board</option>
                        <option value="gantt">Gantt / Timeline</option>
                        <option value="capacity">Capacity Heatmap</option>
                      </select>
                    </div>
                  </div>
                </SettingsSection>

                <SettingsSection
                  title="Task Display Preferences"
                  description="Set default grouping, sorting, and visibility for task lists."
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Default Task Grouping
                      </label>
                      <select
                        value={draft.workspaceExperience.taskGrouping}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            workspaceExperience: {
                              ...prev.workspaceExperience,
                              taskGrouping: e.target.value as 'status' | 'priority' | 'due_date',
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      >
                        <option value="status">Status</option>
                        <option value="priority">Priority</option>
                        <option value="due_date">Due Date</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Default Task Sorting
                      </label>
                      <select
                        value={draft.workspaceExperience.taskSorting}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            workspaceExperience: {
                              ...prev.workspaceExperience,
                              taskSorting: e.target.value as 'due_date' | 'priority' | 'title',
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      >
                        <option value="due_date">Due Date</option>
                        <option value="priority">Priority</option>
                        <option value="title">Alphabetical (Title)</option>
                      </select>
                    </div>
                  </div>

                  <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 px-4 py-3 dark:border-slate-700">
                    <div>
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        Show completed tasks by default
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Keep finished tasks visible in My Tasks and project lists.
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={draft.workspaceExperience.showCompletedTasks}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          workspaceExperience: {
                            ...prev.workspaceExperience,
                            showCompletedTasks: e.target.checked,
                          },
                        }))
                      }
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                  </label>
                </SettingsSection>

                <SettingsSection
                  title="Dashboard Widget Visibility"
                  description="Choose which widgets appear on your personal Overview dashboard."
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    {(
                      [
                        { key: 'showMyTasksWidget', label: 'My Tasks Queue' },
                        { key: 'showProjectOverviewWidget', label: 'Active Projects Overview' },
                        { key: 'showMilestonesWidget', label: 'Upcoming Milestones' },
                        { key: 'showActivityFeedWidget', label: 'Recent Activity Feed' },
                      ] as const
                    ).map((widget) => (
                      <label
                        key={widget.key}
                        className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 px-4 py-3 dark:border-slate-700"
                      >
                        <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                          {widget.label}
                        </span>
                        <input
                          type="checkbox"
                          checked={draft.workspaceExperience[widget.key]}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              workspaceExperience: {
                                ...prev.workspaceExperience,
                                [widget.key]: e.target.checked,
                              },
                            }))
                          }
                          className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                      </label>
                    ))}
                  </div>
                </SettingsSection>
              </div>
            )}

            {/* Save & Discard Bar */}
            <SettingsSaveBar
              status={saveStatus}
              hasUnsavedChanges={hasUnsavedChanges}
              onDiscard={handleDiscard}
              onSave={handleSave}
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Info className="h-3.5 w-3.5 shrink-0" />
            <span>
              Personal preferences are saved for your user account and synced across active tabs.
            </span>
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
