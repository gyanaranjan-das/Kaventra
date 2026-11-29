'use client';

import React from 'react';
import { OrganizationSettingsCenter } from './organization-settings/organization-settings-center';

interface SettingsViewProps {
  isAdmin?: boolean;
  workspaceId?: string;
  workspaceName?: string;
}

export function SettingsView({
  isAdmin = true,
  workspaceId,
  workspaceName,
}: SettingsViewProps) {
  return (
    <OrganizationSettingsCenter
      isAdmin={isAdmin}
      workspaceId={workspaceId}
      workspaceName={workspaceName}
    />
  );
}
