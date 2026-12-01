import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Terms governing use of the KAVENTRA public website and SaaS platform.',
};

export default function TermsPage() {
  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-[#15172A]">Terms of Service</h1>
        <p className="text-sm leading-relaxed text-[#667085]">
          Access to KAVENTRA Organization Workspaces, Client Portals, and Platform Administration is
          governed by authorized account registration and organization membership agreements.
        </p>
      </div>
    </div>
  );
}
