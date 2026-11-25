import React from 'react';
import { Skeleton } from '@tavryqo/ui';

export default function WorkspaceLoading() {
  return (
    <div className="flex h-screen w-full bg-[var(--surface-canvas,#F6F8F6)] overflow-hidden">
      {/* Sidebar Skeleton */}
      <aside className="w-64 border-r border-[#E7EAE6] bg-white p-4 flex flex-col justify-between shrink-0">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Skeleton className="w-8 h-8 rounded-lg" />
            <Skeleton className="w-32 h-5" />
          </div>
          <div className="space-y-2">
            <Skeleton className="w-full h-8 rounded-lg" />
            <Skeleton className="w-full h-8 rounded-lg" />
          </div>
          <div className="pt-4 space-y-2">
            <Skeleton className="w-20 h-3 mb-3" />
            <Skeleton className="w-full h-9 rounded-lg" />
            <Skeleton className="w-full h-9 rounded-lg" />
            <Skeleton className="w-full h-9 rounded-lg" />
            <Skeleton className="w-full h-9 rounded-lg" />
          </div>
        </div>
        <div className="flex items-center gap-3 pt-4 border-t border-[#E7EAE6]">
          <Skeleton className="w-9 h-9 rounded-full" />
          <div className="space-y-1.5 flex-1">
            <Skeleton className="w-24 h-3.5" />
            <Skeleton className="w-16 h-3" />
          </div>
        </div>
      </aside>

      {/* Main Content Area Skeleton */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header Skeleton */}
        <header className="h-14 border-b border-[#E7EAE6] bg-white px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <Skeleton className="w-48 h-4" />
          </div>
          <div className="flex items-center gap-3">
            <Skeleton className="w-64 h-8 rounded-lg" />
            <Skeleton className="w-24 h-8 rounded-lg" />
          </div>
        </header>

        {/* Content Body Skeleton */}
        <main className="flex-1 p-6 overflow-y-auto space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <Skeleton className="w-64 h-7" />
              <Skeleton className="w-96 h-4" />
            </div>
            <Skeleton className="w-32 h-10 rounded-lg" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton className="h-32 rounded-xl" />
            <Skeleton className="h-32 rounded-xl" />
            <Skeleton className="h-32 rounded-xl" />
          </div>

          <Skeleton className="h-96 rounded-xl" />
        </main>
      </div>
    </div>
  );
}
