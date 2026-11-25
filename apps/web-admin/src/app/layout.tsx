import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TAVRYQO Platform Super Admin | Operations & Governance',
  description: 'Privileged platform management and support access control console.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[var(--surface-canvas)] text-[var(--text-primary)] antialiased selection:bg-[#345CF5] selection:text-white">
        {children}
      </body>
    </html>
  );
}
