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
    <html lang="en" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-rose-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
