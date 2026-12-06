# TAVRYQO-SLD-002: Architecture Principles and Decisions

**Status:** Approved (`SLD v0.1`)

## Final Baseline
- **Module boundaries**: Strict domain isolation with published interfaces and explicit event contracts (`AP-01`–`AP-15`).
- **Database tenancy**: Shared PostgreSQL database and shared tenant-aware tables with mandatory tenant context and RLS (`AP-03`).
- **API communication**: REST as primary API (`ADR-009`), WebSockets (`RealtimeGateway`) for realtime capabilities.
- **Event contracts**: Standardized versioned event envelopes (`eventVersion`, `eventType`, `timestamp`, `sourceModule`, `correlationId`, `tenantContext`, `data`) delivered via Transactional Outbox (`OutboxDispatcherService`).
- **Layering**: Controlled dependency direction Presentation -> Application -> Domain <- Infrastructure (`ADR-010`).
