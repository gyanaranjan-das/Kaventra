export type ExecutionAccessMode = 'user' | 'system' | 'support';

export interface ExecutionContext {
  userId: string;
  organizationId?: string;
  workspaceId?: string;
  membershipId?: string;
  correlationId: string;
  accessMode: ExecutionAccessMode;
}
