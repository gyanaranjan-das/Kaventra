'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-md px-4 sm:px-6">
        <div className="rounded-2xl border border-[#E7E9F0] bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-[#15172A]">Password recovery</h1>
          <p className="mt-1 text-sm text-[#667085]">
            Enter your work email to receive recovery instructions.
          </p>

          {sent ? (
            <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              If an account exists for <strong>{email}</strong>, recovery instructions have been
              queued.
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="mt-6 space-y-4"
            >
              <input
                required
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-[#E7E9F0] px-3 py-2 text-sm outline-none focus:border-[#6D3DF5]"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#6D3DF5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5B2EE0]"
              >
                Send Recovery Link
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-xs text-[#667085]">
            <Link href="/login" className="font-semibold text-[#6D3DF5] hover:underline">
              Back to Log In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
