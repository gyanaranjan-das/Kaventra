'use client';

import React, { useState } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { createQueryClient } from '@tavryqo/query-core';

export function QueryProvider({ children }: { children: React.ReactNode }) {
  // Independent QueryClient instance per client portal session (TVQ-FE-008 Section 4.4)
  const [queryClient] = useState(() => createQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
