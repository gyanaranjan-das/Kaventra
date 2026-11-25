import { describe, it, expect, vi } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { TelemetryService } from '../../apps/backend/src/observability/telemetry.service';
import { HealthService } from '../../apps/backend/src/health/health.service';

describe('TVQ-OPS-001: Observability, Operations, and Telemetry Specification', () => {
  const telemetryService = new TelemetryService();

  describe('1. Structured JSON Logging & Schema Standards (Section 1 & 4)', () => {
    it('should format a compliant structured log entry matching telemetry schema', () => {
      const traceHeader = '00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01';
      const correlationId = 'test-corr-uuid-1234';

      const entry = telemetryService.createStructuredLog(
        'INFO',
        'User workspace session authenticated successfully',
        {
          workspaceId: '9339a4f0-34b0-4fd6-9e36-2bf5215efa26',
          userId: '810dac41-488b-4168-9909-d5326672a839',
          method: 'POST',
          path: '/api/v1/auth/session',
          durationMs: 42,
        },
        {
          service: 'pms-api',
          correlationId,
          traceparent: traceHeader,
        },
      );

      expect(entry).toBeDefined();
      expect(entry.service).toBe('pms-api');
      expect(entry.level).toBe('INFO');
      expect(entry.correlationId).toBe(correlationId);
      expect(entry.traceId).toBe('4bf92f3577b34da6a3ce929d0e0e4736');
      expect(entry.spanId).toBe('00f067aa0ba902b7');
      expect(entry.message).toContain('User workspace session authenticated');
      expect(entry.context?.workspaceId).toBe('9339a4f0-34b0-4fd6-9e36-2bf5215efa26');
      expect(entry.context?.durationMs).toBe(42);
      expect(new Date(entry.timestamp).getTime()).not.toBeNaN();
    });

    it('should support distinct service identities across micro-frontends and backend', () => {
      const services = [
        'pms-organization-web',
        'pms-client-portal-web',
        'pms-platform-admin-web',
        'pms-api',
      ] as const;

      services.forEach((serviceName) => {
        const log = telemetryService.createStructuredLog('INFO', `Service startup ping from ${serviceName}`, {}, {
          service: serviceName,
        });
        expect(log.service).toBe(serviceName);
      });
    });
  });

  describe('2. Telemetry Redaction & Zero-Leakage Security (Section 20)', () => {
    it('should recursively redact sensitive fields such as passwords, tokens, cookies, and apiKeys', () => {
      const rawPayload = {
        organizationId: 'c6366f14-8af8-4f52-9606-4bb4eb414d98',
        user: {
          email: 'user@tavryqo.internal',
          password: 'SuperSecretPassword123!',
          refreshToken: 'dGhpc2lzYXJlZnJlc2h0b2tlbg==',
          sessionCookie: 'connect.sid=s%3A12345',
        },
        credentials: {
          apiKey: 'tvq_live_98374928374928374',
          client_secret: 'whsec_9823487293847928347',
        },
        authorization: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        metrics: {
          activeSessions: 12,
        },
      };

      const sanitized = telemetryService.redactSensitiveData(rawPayload);

      // Verify sensitive values are redacted
      expect(sanitized.user.password).toBe('[REDACTED]');
      expect(sanitized.user.refreshToken).toBe('[REDACTED]');
      expect(sanitized.user.sessionCookie).toBe('[REDACTED]');
      expect(sanitized.credentials.apiKey).toBe('[REDACTED]');
      expect(sanitized.credentials.client_secret).toBe('[REDACTED]');
      expect(sanitized.authorization).toBe('[REDACTED]');

      // Verify safe values remain untouched
      expect(sanitized.organizationId).toBe('c6366f14-8af8-4f52-9606-4bb4eb414d98');
      expect(sanitized.user.email).toBe('user@tavryqo.internal');
      expect(sanitized.metrics.activeSessions).toBe(12);
    });

    it('should redact Bearer authorization header strings', () => {
      const bearerHeader = 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.doNotLeakThisSignature';
      const sanitized = telemetryService.redactSensitiveData(bearerHeader);
      expect(sanitized).toBe('Bearer [REDACTED]');
    });
  });

  describe('3. Distributed Tracing & W3C Trace Context Propagation (Section 14.4)', () => {
    it('should parse valid W3C traceparent headers correctly', () => {
      const header = '00-0af7651916cd43dd8448eb211c80319c-b7ad6b7169203331-01';
      const trace = telemetryService.parseTraceParent(header);

      expect(trace).not.toBeNull();
      expect(trace?.version).toBe('00');
      expect(trace?.traceId).toBe('0af7651916cd43dd8448eb211c80319c');
      expect(trace?.spanId).toBe('b7ad6b7169203331');
      expect(trace?.traceFlags).toBe('01');
    });

    it('should reject malformed or non-hex traceparent headers gracefully', () => {
      expect(telemetryService.parseTraceParent('invalid-traceparent')).toBeNull();
      expect(telemetryService.parseTraceParent('00-short-span-01')).toBeNull();
      expect(telemetryService.parseTraceParent('00-zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz-00f067aa0ba902b7-01')).toBeNull();
      expect(telemetryService.parseTraceParent(undefined)).toBeNull();
    });
  });

  describe('4. Health Diagnostics & Golden Signals Metrics (Section 16.3)', () => {
    it('should report comprehensive system health with downstream dependency checks', async () => {
      const mockPrisma = {
        $queryRawUnsafe: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
      };

      const healthService = new HealthService(mockPrisma as any);
      const health = await healthService.checkComprehensiveHealth();

      expect(health.status).toBe('healthy');
      expect(health.service).toBe('pms-api');
      expect(health.version).toBe('0.1.0');
      expect(health.checks.database.status).toBe('up');
      expect(health.checks.database.connectionState).toBe('connected');
      expect(health.checks.storage.endpoint).toBe('vault.tavryqo.internal');
      expect(health.checks.storage.bucketStatus).toBe('reachable');
      expect(health.checks.cache.provider).toBe('Redis');
      expect(health.checks.cache.clusterState).toBe('connected');
    });

    it('should return valid liveness and readiness probe responses', async () => {
      const mockPrisma = {
        $queryRawUnsafe: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
      };

      const healthService = new HealthService(mockPrisma as any);

      const liveness = healthService.checkLiveness();
      expect(liveness.status).toBe('alive');
      expect(liveness.uptimeSeconds).toBeGreaterThanOrEqual(0);

      const readiness = await healthService.checkReadiness();
      expect(readiness.status).toBe('ready');
      expect(readiness.database).toBe('connected');
    });

    it('should emit the Four Golden Signals metrics with SLO thresholds', () => {
      const mockPrisma = {
        $queryRawUnsafe: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
      };

      const healthService = new HealthService(mockPrisma as any);
      const metrics = healthService.getFourGoldenSignalsMetrics();

      expect(metrics.signals.latency.targetP95ReadMs).toBe(500);
      expect(metrics.signals.latency.targetP95WriteMs).toBe(800);
      expect(metrics.signals.traffic.requestRatePerSec).toBeGreaterThan(0);
      expect(metrics.signals.errors.errorRatePercent).toBeLessThan(1.0);
      expect(metrics.signals.saturation.databasePoolUtilizationPercent).toBeLessThan(80);
      expect(metrics.slo.monthlyAvailabilityTarget).toBe(99.5);
      expect(metrics.slo.allowedMonthlyDowntimeMinutes).toBe(216);
    });
  });

  describe('5. Operational Runbooks Coverage & Architecture Alignment (Section 17)', () => {
    const runbooksDir = path.resolve(__dirname, '../../docs/operations/runbooks');

    const expectedRunbooks = [
      { file: 'api-unavailable.md', id: 'TVQ-RBK-001', severity: 'P1' },
      { file: 'connection-exhaustion.md', id: 'TVQ-RBK-002', severity: 'P1' },
      { file: 'websocket-failure.md', id: 'TVQ-RBK-003', severity: 'P2' },
      { file: 'queue-backlog.md', id: 'TVQ-RBK-004', severity: 'P2' },
    ];

    it('should verify all mandatory operational runbooks exist', () => {
      expect(fs.existsSync(runbooksDir)).toBe(true);

      expectedRunbooks.forEach(({ file }) => {
        const filePath = path.join(runbooksDir, file);
        expect(fs.existsSync(filePath), `Runbook ${file} must exist`).toBe(true);
      });
    });

    it('should verify operational runbooks contain mandatory operational sections', () => {
      expectedRunbooks.forEach(({ file, id, severity }) => {
        const content = fs.readFileSync(path.join(runbooksDir, file), 'utf-8');

        expect(content).toContain(id);
        expect(content).toContain(severity);
        expect(content.toLowerCase()).toContain('overview');
        expect(content.toLowerCase()).toContain('containment checklist');
        expect(content.toLowerCase()).toContain('diagnostic procedures');
        expect(content.toLowerCase()).toContain('recovery');
        expect(content.toLowerCase()).toContain('verification');
      });
    });
  });
});
