import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

export interface DatabaseContext {
  userId: string | null;
  workspaceId: string | null;
  organizationId: string | null;
  accessMode: 'user' | 'system' | 'support';
  correlationId: string;
}

/**
 * Runs a database query inside a transaction with tenant-local set_config injected.
 * Prevents connection-pool context leakage.
 */
export async function withTenantContext<T>(
  context: DatabaseContext,
  fn: (tx: PrismaClient) => Promise<T>
): Promise<T> {
  return prisma.$transaction(async (tx) => {
    // Inject transaction-local context (3rd parameter TRUE ensures local scope)
    await tx.$executeRawUnsafe(
      `SELECT set_config('app.user_id', $1, TRUE);`,
      context.userId ?? ''
    );
    await tx.$executeRawUnsafe(
      `SELECT set_config('app.workspace_id', $1, TRUE);`,
      context.workspaceId ?? ''
    );
    await tx.$executeRawUnsafe(
      `SELECT set_config('app.organization_id', $1, TRUE);`,
      context.organizationId ?? ''
    );
    await tx.$executeRawUnsafe(
      `SELECT set_config('app.access_mode', $1, TRUE);`,
      context.accessMode
    );
    await tx.$executeRawUnsafe(
      `SELECT set_config('app.correlation_id', $1, TRUE);`,
      context.correlationId
    );

    return fn(tx as unknown as PrismaClient);
  });
}

export * from '@prisma/client';
