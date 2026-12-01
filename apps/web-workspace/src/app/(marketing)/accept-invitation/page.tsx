import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_CONFIG } from '@/content/site';

export const metadata: Metadata = {
  title: 'Accept Invitation',
  description: 'Accept your organization or Client Portal invitation in KAVENTRA.',
};

export default function AcceptInvitationPage() {
  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-md px-4 sm:px-6">
        <div className="rounded-2xl border border-[#E7E9F0] bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-[#15172A]">Accept Invitation</h1>
          <p className="mt-2 text-sm text-[#667085]">
            External client and team invitations are validated through KAVENTRA&apos;s Client
            Portal invitation flow.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <a
              href={`${SITE_CONFIG.clientPortalUrl}/accept-invite`}
              className="rounded-xl bg-[#6D3DF5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5B2EE0]"
            >
              Continue to Client Portal Invite
            </a>
            <Link href="/login" className="text-xs font-semibold text-[#6D3DF5] hover:underline">
              Or sign in to an existing account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
