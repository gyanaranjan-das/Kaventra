/**
 * KAVENTRA Canonical Design Tokens (TVQ-FE-001 Section 7 & TVQ-REP-001 Section 7.2)
 * Light editorial SaaS with controlled brutalist structure (60/30/10 composition).
 */

export const surface = {
  canvas: '#F6F7F4',        // 60% Main application canvas background
  panel: '#FFFFFF',         // Cards, forms, menus and content panels
  panelSubtle: '#EEF0EC',   // Secondary surface, selected row or inset
  panelHover: '#F1F3F0',    // Hover surface
  inverse: '#202522',       // Dark element, tooltip, high-contrast label
};

export const text = {
  primary: '#202522',       // Headings and primary body text
  secondary: '#59615C',     // Supporting text and descriptions
  muted: '#7C857E',         // Metadata, timestamps, tertiary labels
  inverse: '#FFFFFF',       // Text on dark/action surface
};

export const border = {
  subtle: '#E7EAE6',        // Quiet panel separation
  default: '#D7DDD7',       // Inputs, cards, table separators
  strong: '#AEB8B0',        // Active outlines and strong structure
  width: '1px',
};

export const action = {
  primary: '#345CF5',       // 10% Electric blue action accent
  primaryHover: '#2949D5',  // Hover/pressed primary action
  secondary: '#E9EDFF',     // Secondary accent surface
  secondaryText: '#2446C9', // Text on secondary accent surface
  focusRing: '#345CF5',     // Keyboard focus indicator
};

export const status = {
  success: '#1F8754',
  warning: '#A56A12',
  danger: '#C43D42',
  info: '#2865B8',
};

export const overlay = {
  scrim: 'rgba(24, 30, 26, 0.32)',
};

export const spacing = {
  1: '4px',
  2: '8px',
  3: '12px',
  4: '16px',
  5: '20px',
  6: '24px',
  8: '32px',
  10: '40px',
  12: '48px',
  16: '64px',
  20: '80px',
  // Standard aliases
  xs: '4px',
  sm: '8px',
  md: '16px',
  lg: '24px',
  xl: '32px',
  '2xl': '48px',
};

export const radius = {
  control: '8px',
  card: '12px',
  dialog: '16px',
  pill: '999px',
  // Standard aliases
  sm: '4px',
  md: '8px',
  lg: '12px',
  full: '9999px',
};

export const typography = {
  fontDisplay: "'Manrope', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  fontSans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  fontMono: "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  scale: {
    display: { size: '48px', lineHeight: '56px', weight: 700 },
    pageTitle: { size: '32px', lineHeight: '40px', weight: 700 },
    sectionTitle: { size: '24px', lineHeight: '32px', weight: 650 },
    subsectionTitle: { size: '18px', lineHeight: '26px', weight: 600 },
    cardTitle: { size: '16px', lineHeight: '24px', weight: 600 },
    bodyLarge: { size: '16px', lineHeight: '26px', weight: 400 },
    body: { size: '14px', lineHeight: '22px', weight: 400 },
    label: { size: '13px', lineHeight: '18px', weight: 600 },
    caption: { size: '12px', lineHeight: '16px', weight: 450 },
    micro: { size: '11px', lineHeight: '14px', weight: 500 },
    data: { size: '13px', lineHeight: '18px', weight: 450 },
  },
};

export const colors = {
  surface,
  text,
  border,
  action,
  status,
  overlay,
};

export const tokens = {
  surface,
  text,
  border,
  action,
  status,
  overlay,
  spacing,
  radius,
  typography,
  colors,
};

export const cssVariables = `
  --surface-canvas: ${surface.canvas};
  --surface-panel: ${surface.panel};
  --surface-panel-subtle: ${surface.panelSubtle};
  --surface-panel-hover: ${surface.panelHover};
  --surface-inverse: ${surface.inverse};
  --text-primary: ${text.primary};
  --text-secondary: ${text.secondary};
  --text-muted: ${text.muted};
  --text-inverse: ${text.inverse};
  --border-subtle: ${border.subtle};
  --border-default: ${border.default};
  --border-strong: ${border.strong};
  --action-primary: ${action.primary};
  --action-primary-hover: ${action.primaryHover};
  --action-secondary: ${action.secondary};
  --action-secondary-text: ${action.secondaryText};
  --focus-ring: ${action.focusRing};
  --status-success: ${status.success};
  --status-warning: ${status.warning};
  --status-danger: ${status.danger};
  --status-info: ${status.info};
  --radius-control: ${radius.control};
  --radius-card: ${radius.card};
  --radius-dialog: ${radius.dialog};
  --radius-pill: ${radius.pill};
`;

