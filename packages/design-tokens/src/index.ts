/**
 * TAVRYQO Canonical Design Tokens (TVQ-REP-001 Section 7.2)
 */

export const colors = {
  primary: {
    50: '#eef2ff',
    100: '#e0e7ff',
    500: '#6366f1',
    600: '#4f46e5',
    700: '#4338ca',
  },
  neutral: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a',
  },
  semantic: {
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',
    info: '#3b82f6',
  },
};

export const spacing = {
  xs: '4px',
  sm: '8px',
  md: '16px',
  lg: '24px',
  xl: '32px',
  '2xl': '48px',
};

export const radius = {
  sm: '4px',
  md: '8px',
  lg: '12px',
  full: '9999px',
};

export const typography = {
  fontSans: 'Inter, system-ui, -apple-system, sans-serif',
  fontMono: 'ui-monospace, SFMono-Regular, Menlo, monospace',
};

export const tokens = {
  colors,
  spacing,
  radius,
  typography,
};
