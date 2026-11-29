import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Cookie Policy',
  description: 'Essential session and preference cookies used by KAVENTRA.',
};

export default function CookiesPage() {
  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-[#15172A]">Cookie Policy</h1>
        <p className="text-sm leading-relaxed text-[#667085]">
          KAVENTRA uses HttpOnly authentication session cookies (`tavryqo_session`) when you sign in
          to preserve secure authenticated sessions across authorized applications.
        </p>
      </div>
    </div>
  );
}
