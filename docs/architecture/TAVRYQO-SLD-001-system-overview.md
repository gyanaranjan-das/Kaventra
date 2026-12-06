# TAVRYQO-SLD-001: System Overview and Design Objectives

**Status:** Approved (`SLD v0.1`)
**Prepared by:** EDYREX

## Final Architectural Decisions
| Decision | Final Selection |
| :--- | :--- |
| Backend organization | Modular monolith (`apps/backend`) |
| Event processing | Transactional Outbox + asynchronous processing |
| Frontend applications | Independently deployed Next.js apps (`web-workspace`, `web-portal`, `web-admin`) |
| Primary database | PostgreSQL (`packages/database/prisma/schema.prisma`) |
| Deployment | Managed cloud + containers |

## ADRs
- **ADR-001**: Modular monolithic backend (Approved)
- **ADR-002**: Event-driven internal communication via Transactional Outbox (Approved)
- **ADR-003**: Frontend monorepo with independent applications (Approved)
- **ADR-004**: PostgreSQL primary data store (Approved)
- **ADR-005**: Specialized data stores when justified (Approved)
- **ADR-006**: Managed cloud with containerized deployment (Approved)
