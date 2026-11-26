/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/providers/**/*.{js,ts,jsx,tsx,mdx}',
    // Also scan the shared UI package so its Tailwind classes are not purged
    '../../packages/ui/src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Surface tokens
        'surface-canvas':        'var(--surface-canvas)',
        'surface-panel':         'var(--surface-panel)',
        'surface-panel-subtle':  'var(--surface-panel-subtle)',
        'surface-panel-hover':   'var(--surface-panel-hover)',
        'surface-inverse':       'var(--surface-inverse)',
        // Text tokens
        'text-primary':          'var(--text-primary)',
        'text-secondary':        'var(--text-secondary)',
        'text-muted':            'var(--text-muted)',
        'text-inverse':          'var(--text-inverse)',
        // Border tokens
        'border-subtle':         'var(--border-subtle)',
        'border-default':        'var(--border-default)',
        'border-strong':         'var(--border-strong)',
        // Action tokens
        'action-primary':        'var(--action-primary)',
        'action-primary-hover':  'var(--action-primary-hover)',
        'action-secondary':      'var(--action-secondary)',
        'action-secondary-text': 'var(--action-secondary-text)',
        // Status tokens
        'status-success':        'var(--status-success)',
        'status-warning':        'var(--status-warning)',
        'status-danger':         'var(--status-danger)',
        'status-info':           'var(--status-info)',
      },
      borderRadius: {
        control: 'var(--radius-control)',
        card:    'var(--radius-card)',
        dialog:  'var(--radius-dialog)',
        pill:    'var(--radius-pill)',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'],
        display: ['Manrope', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        xs: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        sm: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
      },
    },
  },
  plugins: [],
};
