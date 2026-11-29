import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How KAVENTRA handles public enquiries, account data, and tenant isolation.',
};

export default function PrivacyPage() {
  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-[#15172A]">Privacy Policy</h1>
        <p className="text-sm leading-relaxed text-[#667085]">
          KAVENTRA processes contact enquiries, demo requests, and registration information strictly
          for responding to your request and provisioning authorized workspaces.
        </p>
        <p className="text-sm leading-relaxed text-[#667085]">
          Organization and workspace records remain isolated by tenant boundaries. Public forms
          require explicit consent and do not automatically subscribe you to marketing newsletters.
        </p>
      </div>
    </div>
  );
}
