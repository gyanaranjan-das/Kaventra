import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface TenantContext {
  workspaceId: string;
  organizationId?: string | null;
  membershipRole?: string;
  isSupportMode?: boolean;
}

export const CurrentTenant = createParamDecorator((data: keyof TenantContext | undefined, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest();
  const tenantContext: TenantContext | undefined = request.tenantContext;

  if (!tenantContext) {
    return null;
  }

  return data ? tenantContext[data] : tenantContext;
});
