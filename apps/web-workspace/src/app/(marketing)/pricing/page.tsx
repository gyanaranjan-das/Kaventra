import type { Metadata } from 'next';
import { PricingMatrix } from '@/components/pricing-matrix';
import { FaqAccordion } from '@/components/faq-accordion';

export const metadata: Metadata = {
  title: 'Pricing',
  description:
    'Compare KAVENTRA Starter, Professional, Business, and Enterprise plans aligned with backend entitlements.',
};

export default function PricingPage() {
  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6D3DF5]">Pricing</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-[#15172A]">
            Plans aligned with your organization&apos;s delivery model.
          </h1>
          <p className="mt-4 text-base text-[#667085]">
            Commercial tiers map directly to KAVENTRA&apos;s backend plan entitlements. Contact our
            team for tailored organization quotes.
          </p>
        </div>

        <PricingMatrix />

        <div className="mx-auto mt-20 max-w-3xl">
          <h2 className="mb-6 text-center text-2xl font-bold text-[#15172A]">
            Subscription &amp; Billing FAQ
          </h2>
          <FaqAccordion />
        </div>
      </div>
    </div>
  );
}
