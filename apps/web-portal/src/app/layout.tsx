import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TAVRYQO Client Portal | Deliverables & Review Center',
  description: 'Secure, client-facing deliverable review, feedback, and approval portal.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-teal-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
