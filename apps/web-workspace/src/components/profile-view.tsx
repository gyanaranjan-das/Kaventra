'use client';

import React from 'react';
import { PersonalSettingsCenter } from './personal-settings/personal-settings-center';

interface ProfileViewProps {
  workspaceName?: string;
  userRoles?: string[];
  organizationName?: string;
}

export function ProfileView({
  workspaceName,
  userRoles,
  organizationName,
}: ProfileViewProps) {
  return (
    <PersonalSettingsCenter
      workspaceName={workspaceName}
      userRoles={userRoles}
      organizationName={organizationName}
    />
  );
}
