import React from 'react';
import { Skeleton } from '@tavryqo/ui';

export default function PortalLoading() {
  return (
    <div className="min-h-screen bg-[var(--surface-canvas,#F6F8F6)] flex flex-col">
      {/* Header Skeleton */}
      <header className="h-16 border-b border-[#E7EAE6] bg-white px-8 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <Skeleton className="w-8 h-8 rounded-lg" />
          <Skeleton className="w-36 h-5" />
        </div>
        <div className="flex items-center gap-3">
          <Skeleton className="w-32 h-8 rounded-lg" />
          <Skeleton className="w-8 h-8 rounded-full" />
        </div>
      </header>

      {/* Main Content Skeleton */}
      <main className="max-w-6xl w-full mx-auto p-8 space-y-6">
        <div className="space-y-2">
          <Skeleton className="w-72 h-8" />
          <Skeleton className="w-96 h-4" />
        </div>

        <div className="flex gap-3 border-b border-[#E7EAE6] pb-3">
          <Skeleton className="w-24 h-8 rounded-lg" />
          <Skeleton className="w-24 h-8 rounded-lg" />
          <Skeleton className="w-24 h-8 rounded-lg" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-44 rounded-xl" />
          <Skeleton className="h-44 rounded-xl" />
          <Skeleton className="h-44 rounded-xl" />
        </div>

        <Skeleton className="h-80 rounded-xl" />
      </main>
    </div>
  );
}
