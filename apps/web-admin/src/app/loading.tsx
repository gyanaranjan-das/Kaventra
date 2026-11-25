import React from 'react';
import { Skeleton } from '@tavryqo/ui';

export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-[var(--surface-canvas,#F6F8F6)] flex flex-col">
      {/* Header Skeleton */}
      <header className="h-16 border-b border-[#E7EAE6] bg-[#141A16] px-8 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <Skeleton className="w-8 h-8 rounded-lg bg-gray-700" />
          <Skeleton className="w-48 h-5 bg-gray-700" />
        </div>
        <div className="flex items-center gap-3">
          <Skeleton className="w-28 h-8 rounded-lg bg-gray-700" />
          <Skeleton className="w-8 h-8 rounded-full bg-gray-700" />
        </div>
      </header>

      {/* Main Content Skeleton */}
      <main className="max-w-7xl w-full mx-auto p-8 space-y-6">
        <div className="space-y-2">
          <Skeleton className="w-80 h-8" />
          <Skeleton className="w-96 h-4" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
        </div>

        <Skeleton className="h-96 rounded-xl" />
      </main>
    </div>
  );
}
