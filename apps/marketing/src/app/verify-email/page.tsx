import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Verify Email',
  description: 'Verify your email address to activate your KAVENTRA account.',
};

export default function VerifyEmailPage() {
  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-md px-4 sm:px-6">
        <div className="rounded-2xl border border-[#E7E9F0] bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-[#15172A]">Verify your email</h1>
          <p className="mt-2 text-sm text-[#667085]">
            Follow the verification link sent to your work email address to activate your
            KAVENTRA identity and continue onboarding.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-block rounded-xl bg-[#6D3DF5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5B2EE0]"
          >
            Continue to Log In
          </Link>
        </div>
      </div>
    </div>
  );
}
