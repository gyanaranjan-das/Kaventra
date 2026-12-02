'use client';

import React from 'react';
import { PersonalSettingsCenter } from './personal-settings/personal-settings-center';

interface ProfileViewProps {
  workspaceName?: string;
  userRoles?: string[];
  organizationName?: string;
  userId?: string;
  apiBaseUrl?: string;
  onProfileUpdated?: (displayName: string) => void;
}

export function ProfileView({
  workspaceName,
  userRoles,
  organizationName,
  userId,
  apiBaseUrl,
  onProfileUpdated,
}: ProfileViewProps) {
  return (
    <PersonalSettingsCenter
      workspaceName={workspaceName}
      userRoles={userRoles}
      organizationName={organizationName}
      userId={userId}
      apiBaseUrl={apiBaseUrl}
      onProfileUpdated={onProfileUpdated}
    />
  );
}
