import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PermissionGate } from '../index';

describe('PermissionGate Component (TVQ-FE-007 Section 6 & TVQ-TEST-001 Section 6)', () => {
  it('renders children when allowed is true', () => {
    render(
      <PermissionGate allowed={true}>
        <button>Create New Project</button>
      </PermissionGate>
    );
    expect(screen.getByRole('button', { name: /Create New Project/i })).toBeInTheDocument();
  });

  it('renders fallback when allowed is false and renderDisabled is false', () => {
    render(
      <PermissionGate allowed={false} fallback={<span>Access Restricted</span>}>
        <button>Create New Project</button>
      </PermissionGate>
    );
    expect(screen.queryByRole('button', { name: /Create New Project/i })).not.toBeInTheDocument();
    expect(screen.getByText('Access Restricted')).toBeInTheDocument();
  });

  it('renders disabled container with tooltip reason when renderDisabled is true', () => {
    render(
      <PermissionGate
        allowed={false}
        renderDisabled={true}
        disabledReason="Requires Workspace Admin entitlement"
      >
        <button>Configure Automations</button>
      </PermissionGate>
    );
    expect(screen.getByRole('button', { name: /Configure Automations/i })).toBeInTheDocument();
    expect(screen.getByText('Requires Workspace Admin entitlement')).toBeInTheDocument();
  });
});
