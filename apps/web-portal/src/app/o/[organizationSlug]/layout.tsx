'use client';

import React from 'react';
import { PortalShell } from '../../../components/portal-shell';

export default function OrganizationPortalLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { organizationSlug: string };
}) {
  return (
    <PortalShell organizationSlug={params.organizationSlug}>
      {children}
    </PortalShell>
  );
}
