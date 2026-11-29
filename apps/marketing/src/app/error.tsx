'use client';

import React from 'react';

export default function MarketingError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="py-24 text-center">
      <div className="mx-auto max-w-md px-4">
        <h1 className="text-2xl font-bold text-[#15172A]">Something went wrong</h1>
        <p className="mt-2 text-sm text-[#667085]">
          An unexpected error occurred while loading this page.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-xl bg-[#6D3DF5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5B2EE0]"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
