# KAVENTRA Infrastructure Architecture (TVQ-REP-001)

This directory organizes infrastructure-as-code, deployment manifests, container definitions, and operational monitoring configurations according to the canonical monorepo specification.

## Directory Layout

```text
infrastructure/
├── environments/       # Environment-specific non-secret configuration (staging, production)
├── containers/         # Container support configurations and overrides
├── deployment/         # Deployment manifests (ECS, Kubernetes, Helm, or platform runners)
└── monitoring/         # Observability, Prometheus metrics, and alert rule configurations
```

Production multi-stage Dockerfiles for each application remain located in their respective application workspaces (`apps/*/Dockerfile`) with root orchestration in `docker-compose.prod.yml`.
