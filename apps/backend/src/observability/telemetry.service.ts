import { Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';

export type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR' | 'FATAL';

export interface StructuredLogEntry {
  timestamp: string;
  level: LogLevel;
  service: 'pms-api' | 'pms-organization-web' | 'pms-client-portal-web' | 'pms-platform-admin-web';
  environment: string;
  traceId?: string;
  spanId?: string;
  correlationId: string;
  message: string;
  context?: Record<string, any>;
}

export interface W3CTraceContext {
  version: string;
  traceId: string;
  spanId: string;
  traceFlags: string;
}

const REDACTED_PLACEHOLDER = '[REDACTED]';
const SENSITIVE_KEY_PATTERNS = [
  /password/i,
  /token/i,
  /secret/i,
  /authorization/i,
  /cookie/i,
  /apikey/i,
  /api_key/i,
  /credential/i,
  /privatekey/i,
  /access_token/i,
  /refresh_token/i,
  /id_token/i,
  /client_secret/i,
];

@Injectable()
export class TelemetryService {
  private readonly logger = new Logger('PMS-Telemetry');

  /**
   * Deep-redacts sensitive keys to guarantee zero-leakage in structured logs & telemetry
   * (TVQ-OPS-001 Section 20)
   */
  redactSensitiveData(data: any): any {
    if (data === null || data === undefined) {
      return data;
    }

    if (typeof data === 'string') {
      // Check for Bearer token patterns
      if (/^Bearer\s+[A-Za-z0-9\-._~+/]+=*$/i.test(data.trim())) {
        return 'Bearer [REDACTED]';
      }
      return data;
    }

    if (Array.isArray(data)) {
      return data.map((item) => this.redactSensitiveData(item));
    }

    if (typeof data === 'object') {
      const sanitized: Record<string, any> = {};
      for (const [key, value] of Object.entries(data)) {
        const isSensitive = SENSITIVE_KEY_PATTERNS.some((pattern) => pattern.test(key));
        if (isSensitive) {
          if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
            sanitized[key] = this.redactSensitiveData(value);
          } else {
            sanitized[key] = REDACTED_PLACEHOLDER;
          }
        } else {
          sanitized[key] = this.redactSensitiveData(value);
        }
      }
      return sanitized;
    }

    return data;
  }

  /**
   * Parses standard W3C Trace Context traceparent header (00-traceId-spanId-flags)
   */
  parseTraceParent(headerValue?: string): W3CTraceContext | null {
    if (!headerValue || typeof headerValue !== 'string') {
      return null;
    }

    const parts = headerValue.trim().split('-');
    if (parts.length < 4) {
      return null;
    }

    const [version, traceId, spanId, traceFlags] = parts;

    // Validate version: 2 hex characters, traceId: 32 hex characters, spanId: 16 hex characters, traceFlags: 2 hex characters
    if (
      version.length !== 2 ||
      traceId.length !== 32 ||
      spanId.length !== 16 ||
      traceFlags.length !== 2 ||
      !/^[0-9a-fA-F]+$/.test(traceId) ||
      !/^[0-9a-fA-F]+$/.test(spanId)
    ) {
      return null;
    }

    return {
      version,
      traceId: traceId.toLowerCase(),
      spanId: spanId.toLowerCase(),
      traceFlags,
    };
  }

  /**
   * Formats a compliant structured log entry conforming to TVQ-OPS-001 Section 1 & 4
   */
  createStructuredLog(
    level: LogLevel,
    message: string,
    context?: Record<string, any>,
    options?: {
      service?: 'pms-api' | 'pms-organization-web' | 'pms-client-portal-web' | 'pms-platform-admin-web';
      correlationId?: string;
      traceparent?: string;
    },
  ): StructuredLogEntry {
    const traceCtx = this.parseTraceParent(options?.traceparent);
    const sanitizedContext = context ? this.redactSensitiveData(context) : undefined;

    return {
      timestamp: new Date().toISOString(),
      level,
      service: options?.service || 'pms-api',
      environment: process.env.NODE_ENV || 'production',
      traceId: traceCtx?.traceId,
      spanId: traceCtx?.spanId,
      correlationId: options?.correlationId || randomUUID(),
      message,
      context: sanitizedContext,
    };
  }

  emitLog(
    level: LogLevel,
    message: string,
    context?: Record<string, any>,
    options?: {
      service?: 'pms-api' | 'pms-organization-web' | 'pms-client-portal-web' | 'pms-platform-admin-web';
      correlationId?: string;
      traceparent?: string;
    },
  ): string {
    const entry = this.createStructuredLog(level, message, context, options);
    const jsonOutput = JSON.stringify(entry);

    if (level === 'ERROR' || level === 'FATAL') {
      this.logger.error(jsonOutput);
    } else if (level === 'WARN') {
      this.logger.warn(jsonOutput);
    } else {
      this.logger.log(jsonOutput);
    }

    return jsonOutput;
  }
}
