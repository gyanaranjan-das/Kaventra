import React from 'react';
import Link from 'next/link';
import { Button } from '@tavryqo/ui';

export default function WorkspaceNotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--surface-canvas,#F6F8F6)] p-6">
      <div className="max-w-md w-full bg-white border border-[#E7EAE6] rounded-2xl p-8 shadow-sm text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-full bg-[#E9EDFF] text-[#345CF5] flex items-center justify-center font-bold text-xl">
          404
        </div>
        <div className="space-y-1.5">
          <h2 className="text-xl font-bold text-[#202522] tracking-tight">Workspace Resource Not Found</h2>
          <p className="text-xs text-[#59615C] leading-relaxed">
            The workspace, project, or task view you requested does not exist or has been relocated.
          </p>
        </div>
        <div className="pt-2">
          <Link href="/">
            <Button variant="primary" size="md">
              Return to Workspace
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
