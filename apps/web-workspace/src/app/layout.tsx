import type { Metadata } from 'next';
import './globals.css';
import { AppProviders } from '../providers/app-providers';

export const metadata: Metadata = {
  title: 'KAVENTRA Workspace | Project & Delivery Operations',
  description: 'Enterprise multi-tenant workspace for internal project delivery and coordination.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-[var(--surface-canvas)] text-[var(--text-primary)] antialiased selection:bg-[#345CF5] selection:text-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 z-50 px-4 py-2 bg-[#345CF5] text-white rounded-lg shadow-lg font-medium"
        >
          Skip to main content
        </a>
        <AppProviders>
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
