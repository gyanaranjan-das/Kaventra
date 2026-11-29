export type ThemePreference = 'light' | 'dark' | 'system';
export type DensityPreference = 'comfortable' | 'compact';
export type SettingsCategoryId =
  | 'profile'
  | 'appearance'
  | 'regional'
  | 'notifications'
  | 'preferences';

export interface NotificationCategorySetting {
  id: string;
  label: string;
  description: string;
  inApp: boolean;
  email: boolean;
}

export interface PersonalSettingsState {
  profile: {
    fullName: string;
    username: string;
    email: string;
    pendingEmail?: string;
    bio: string;
    avatarUrl: string | null;
  };
  appearance: {
    theme: ThemePreference;
    density: DensityPreference;
    sidebarDefault: 'expanded' | 'collapsed';
  };
  regional: {
    timezone: string;
    language: 'English (US)';
    dateFormat: 'DD MMM YYYY' | 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';
    timeFormat: '12h' | '24h';
    weekStart: 'Sunday' | 'Monday' | 'Saturday';
    numberFormat: '1,234.56' | '1.234,56';
  };
  notifications: {
    inAppEnabled: boolean;
    emailEnabled: boolean;
    digestFrequency: 'instant' | 'hourly' | 'daily';
    quietHoursEnabled: boolean;
    quietHoursRange: string;
    categories: NotificationCategorySetting[];
  };
  workspaceExperience: {
    defaultLandingPage: 'dashboard' | 'my-tasks' | 'projects';
    defaultProjectView: 'overview' | 'kanban' | 'gantt' | 'capacity';
    taskGrouping: 'status' | 'priority' | 'due_date';
    taskSorting: 'due_date' | 'priority' | 'title';
    showCompletedTasks: boolean;
    showMyTasksWidget: boolean;
    showProjectOverviewWidget: boolean;
    showMilestonesWidget: boolean;
    showActivityFeedWidget: boolean;
  };
}

export const DEFAULT_PERSONAL_SETTINGS: PersonalSettingsState = {
  profile: {
    fullName: 'Gyanaranjan Das',
    username: 'gyanaranjan',
    email: 'dasgyanaranjan835@gmail.com',
    bio: 'Product & engineering lead building multi-tenant project delivery workflows.',
    avatarUrl:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=128&h=128&fit=crop&crop=faces',
  },
  appearance: {
    theme: 'light',
    density: 'comfortable',
    sidebarDefault: 'expanded',
  },
  regional: {
    timezone: 'Asia/Kolkata',
    language: 'English (US)',
    dateFormat: 'DD MMM YYYY',
    timeFormat: '12h',
    weekStart: 'Monday',
    numberFormat: '1,234.56',
  },
  notifications: {
    inAppEnabled: true,
    emailEnabled: true,
    digestFrequency: 'instant',
    quietHoursEnabled: false,
    quietHoursRange: '10:00 PM - 07:00 AM',
    categories: [
      { id: 'project_updates', label: 'Project Updates', description: 'Status changes, scope updates, and project milestones.', inApp: true, email: true },
      { id: 'task_assignments', label: 'Task Assignments', description: 'When a task is assigned or reassigned to you.', inApp: true, email: true },
      { id: 'task_mentions', label: 'Task Mentions', description: 'When a teammate @mentions you inside a task.', inApp: true, email: true },
      { id: 'comments_replies', label: 'Comments and Replies', description: 'Replies to your comments and active threads.', inApp: true, email: false },
      { id: 'milestone_updates', label: 'Milestone Updates', description: 'Upcoming milestone reminders and completions.', inApp: true, email: true },
      { id: 'deliverable_reviews', label: 'Deliverable Reviews', description: 'Client approval decisions and revision requests.', inApp: true, email: true },
      { id: 'client_discussions', label: 'Client Discussions', description: 'New client messages on shared projects.', inApp: true, email: true },
      { id: 'workspace_activity', label: 'Workspace Activity', description: 'General team activity and vault file uploads.', inApp: true, email: false },
    ],
  },
  workspaceExperience: {
    defaultLandingPage: 'dashboard',
    defaultProjectView: 'kanban',
    taskGrouping: 'status',
    taskSorting: 'due_date',
    showCompletedTasks: true,
    showMyTasksWidget: true,
    showProjectOverviewWidget: true,
    showMilestonesWidget: true,
    showActivityFeedWidget: true,
  },
};

const STORAGE_KEY = 'tavryqo.personal_settings.v1';

export function loadPersonalSettings(): PersonalSettingsState {
  if (typeof window === 'undefined') return DEFAULT_PERSONAL_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSONAL_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PERSONAL_SETTINGS,
      ...parsed,
      profile: { ...DEFAULT_PERSONAL_SETTINGS.profile, ...(parsed.profile || {}) },
      appearance: { ...DEFAULT_PERSONAL_SETTINGS.appearance, ...(parsed.appearance || {}) },
      regional: { ...DEFAULT_PERSONAL_SETTINGS.regional, ...(parsed.regional || {}) },
      notifications: {
        ...DEFAULT_PERSONAL_SETTINGS.notifications,
        ...(parsed.notifications || {}),
        categories: parsed.notifications?.categories || DEFAULT_PERSONAL_SETTINGS.notifications.categories,
      },
      workspaceExperience: {
        ...DEFAULT_PERSONAL_SETTINGS.workspaceExperience,
        ...(parsed.workspaceExperience || {}),
      },
    };
  } catch {
    return DEFAULT_PERSONAL_SETTINGS;
  }
}

export function savePersonalSettings(state: PersonalSettingsState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function applyAppearancePreferences(
  theme: ThemePreference,
  density: DensityPreference
): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;

  const isDark = theme === 'dark' || (theme === 'system' && prefersDark);
  root.classList.toggle('dark', isDark);
  root.setAttribute('data-theme', theme);
  root.setAttribute('data-density', density);
}

export const IANA_TIMEZONES = [
  { value: 'Asia/Kolkata', label: 'Asia/Kolkata (UTC+05:30)' },
  { value: 'America/New_York', label: 'America/New_York (UTC-05:00)' },
  { value: 'America/Los_Angeles', label: 'America/Los_Angeles (UTC-08:00)' },
  { value: 'Europe/London', label: 'Europe/London (UTC+00:00)' },
  { value: 'Europe/Berlin', label: 'Europe/Berlin (UTC+01:00)' },
  { value: 'Asia/Singapore', label: 'Asia/Singapore (UTC+08:00)' },
  { value: 'Asia/Tokyo', label: 'Asia/Tokyo (UTC+09:00)' },
  { value: 'Australia/Sydney', label: 'Australia/Sydney (UTC+11:00)' },
];
