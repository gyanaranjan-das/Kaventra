/**
 * Shared test utilities and fixtures (TVQ-REP-001 Section 7.7)
 * Never contains real customer data or production credentials.
 */

export const mockTenantContext = {
  organizationId: 'c6366f14-8af8-4f52-9606-4bb4eb414d98',
  workspaceId: '9339a4f0-34b0-4fd6-9e36-2bf5215efa26',
  userId: '810dac41-488b-4168-9909-d5326672a839',
};

export function createDeterministicId(prefix: string, index: number): string {
  const padded = index.toString().padStart(12, '0');
  return `00000000-0000-0000-${prefix.padEnd(4, '0').slice(0, 4)}-${padded}`;
}

export function createMockHeaders(ctx = mockTenantContext): Record<string, string> {
  return {
    'x-organization-id': ctx.organizationId,
    'x-workspace-id': ctx.workspaceId,
    'x-actor-user-id': ctx.userId,
  };
}
