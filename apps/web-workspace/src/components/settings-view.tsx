'use client';

import React from 'react';
import { OrganizationSettingsCenter } from './organization-settings/organization-settings-center';

interface SettingsViewProps {
  isAdmin?: boolean;
  organizationId?: string;
  workspaceId?: string;
  workspaceName?: string;
  apiBaseUrl?: string;
  onOrganizationUpdated?: (orgName: string, wsName: string) => void;
  onNavigateTab?: (tab: 'team' | 'security') => void;
}

export function SettingsView({
  isAdmin = true,
  organizationId,
  workspaceId,
  workspaceName,
  apiBaseUrl,
  onOrganizationUpdated,
  onNavigateTab,
}: SettingsViewProps) {
  return (
    <OrganizationSettingsCenter
      isAdmin={isAdmin}
      organizationId={organizationId}
      workspaceId={workspaceId}
      workspaceName={workspaceName}
      apiBaseUrl={apiBaseUrl}
      onOrganizationUpdated={onOrganizationUpdated}
      onNavigateTab={onNavigateTab}
    />
  );
}
