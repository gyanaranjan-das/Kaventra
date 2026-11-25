import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  private readonly logger = new Logger('ProblemDetailsFilter');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request & { correlationId?: string }>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let title = 'Internal Server Error';
    let detail = 'An unexpected error occurred';
    let code = 'INTERNAL_ERROR';
    let invalidParams: Array<{ name: string; reason: string }> | undefined = undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === 'string') {
        detail = res;
        title = exception.name;
      } else if (typeof res === 'object' && res !== null) {
        const body = res as Record<string, any>;
        detail = body.message || exception.message;
        title = body.error || exception.name;
        code = body.code || code;
        if (Array.isArray(body.message)) {
          invalidParams = body.message.map((msg: string) => ({ name: 'field', reason: msg }));
          detail = 'Validation failed';
        }
      }
    } else if (exception instanceof Error) {
      detail = exception.message;
      this.logger.error(`Unhandled error: ${exception.message}`, exception.stack);
    }

    const correlationId = request.correlationId || (request.headers['x-correlation-id'] as string) || '00000000-0000-0000-0000-000000000000';

    response.setHeader('Content-Type', 'application/problem+json');
    response.status(status).json({
      type: `https://tavryqo.internal/errors/${code.toLowerCase()}`,
      title,
      status,
      detail,
      instance: request.url,
      code,
      correlationId,
      timestamp: new Date().toISOString(),
      ...(invalidParams ? { invalidParams } : {}),
    });
  }
}
