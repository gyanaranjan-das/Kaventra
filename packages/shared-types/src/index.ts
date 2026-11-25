/**
 * Non-sensitive cross-package types (TVQ-REP-001 Section 7.5)
 */

export type UUID = string;

export interface PaginationParams {
  limit?: number;
  cursor?: string;
  direction?: 'forward' | 'backward';
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  hasNext: boolean;
  nextCursor?: string | null;
}

export type ScopeType = 'PLATFORM' | 'ORGANIZATION' | 'WORKSPACE' | 'PROJECT';

export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';

export interface CorrelationContext {
  correlationId: string;
  tenantId?: string;
  actorUserId?: string;
  timestamp: string;
}
