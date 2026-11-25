'use client';

import React, { useEffect } from 'react';
import { ErrorView } from '@tavryqo/ui';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function WorkspaceError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error('Workspace Application Error Boundary caught:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--surface-canvas,#F6F8F6)] p-6">
      <ErrorView
        title="Workspace Operation Error"
        detail={error.message || 'An unexpected runtime error occurred within the workspace. Your data remains safely persisted on the server.'}
        status="RFC 7807 / 500"
        instance={error.digest || `urn:tavryqo:workspace:error:${Date.now()}`}
        onReset={reset}
      />
    </div>
  );
}
