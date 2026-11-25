'use client';

import React, { useEffect } from 'react';
import { ErrorView } from '@tavryqo/ui';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function AdminError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error('Platform Admin Error Boundary caught:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--surface-canvas,#F6F8F6)] p-6">
      <ErrorView
        title="Platform Administration Error"
        detail={error.message || 'An error occurred while executing platform management or audit operations.'}
        status="RFC 7807 / 500"
        instance={error.digest || `urn:tavryqo:admin:error:${Date.now()}`}
        onReset={reset}
      />
    </div>
  );
}
