'use client';

import React, { useEffect } from 'react';
import { ErrorView } from '@tavryqo/ui';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function PortalError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error('Client Portal Error Boundary caught:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--surface-canvas,#F6F8F6)] p-6">
      <ErrorView
        title="Client Portal Error"
        detail={error.message || 'Unable to display project deliverables or review requests. Please try refreshing or check back shortly.'}
        status="RFC 7807 / 500"
        instance={error.digest || `urn:tavryqo:portal:error:${Date.now()}`}
        onReset={reset}
      />
    </div>
  );
}
