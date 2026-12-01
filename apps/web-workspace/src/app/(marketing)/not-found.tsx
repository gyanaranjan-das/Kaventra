import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="py-24 text-center">
      <div className="mx-auto max-w-md px-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#6D3DF5]">404</p>
        <h1 className="mt-2 text-3xl font-bold text-[#15172A]">Page not found</h1>
        <p className="mt-2 text-sm text-[#667085]">
          The page you requested does not exist or has moved.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-xl bg-[#6D3DF5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5B2EE0]"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
