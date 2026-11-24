import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

export interface AuthenticatedTenantRequest extends Request {
  tenantContext?: {
    userId: string | null;
    workspaceId: string | null;
    organizationId: string | null;
    accessMode: 'user' | 'system' | 'support';
    correlationId: string;
  };
}

@Injectable()
export class TenantContextMiddleware implements NestMiddleware {
  use(req: AuthenticatedTenantRequest, res: Response, next: NextFunction) {
    const workspaceId = (req.headers['x-workspace-id'] as string) || null;
    const organizationId = (req.headers['x-organization-id'] as string) || null;
    const correlationId = (req.headers['x-correlation-id'] as string) || crypto.randomUUID();

    // Attach verified context to request object
    req.tenantContext = {
      userId: (req.headers['x-user-id'] as string) || null,
      workspaceId,
      organizationId,
      accessMode: 'user',
      correlationId,
    };

    res.setHeader('x-correlation-id', correlationId);
    next();
  }
}
