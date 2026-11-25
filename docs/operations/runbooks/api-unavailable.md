# Operational Runbook: PMS API Unavailable (P1 Critical)

- **ID:** TVQ-RBK-001
- **Service Affected:** `pms-api` (Port 4000)
- **Severity Level:** P1 - Critical
- **SLO Target:** 99.5% Monthly Availability (Max allowed monthly downtime: 216 minutes)
- **Alert Trigger:** `PmsApiDown` (Healthcheck failing > 1m) OR `Http5xxRateElevated` (> 1% 5xx responses over 5m window)

---

## 1. Overview & Immediate Impact
When the `pms-api` is unavailable or returning widespread 5xx errors, all three frontend applications (`pms-organization-web`, `pms-client-portal-web`, `pms-platform-admin-web`) lose communication with backend services, blocking tenant logins, task updates, file uploads, and review workflows.

---

## 2. Immediate Containment Checklist (First 5 Minutes)
1. **Acknowledge PagerDuty / Ops Incident:** Set incident status to Investigating and notify team in `#war-room-tavryqo`.
2. **Verify Ingress & Load Balancer:**
   - Confirm whether DNS resolves and TLS certificates are valid.
   - Inspect edge proxy / NGINX / Caddy logs:
     ```bash
     docker logs tavryqo-reverse-proxy --tail 100
     ```
3. **Check Container Status:**
   ```bash
     docker ps -a --filter "name=backend"
   ```
4. **Inspect Backend Health Diagnostic Endpoint:**
   ```bash
     curl -i http://localhost:4000/health
     curl -i http://localhost:4000/health/live
   ```

---

## 3. Diagnostic Procedures
### Step 3.1: Container Crash Loop / OOM Check
If the container is exiting or restarting constantly:
```bash
docker inspect tavryqo-backend --format='{{json .State}}'
```
Look for `OOMKilled: true` or `ExitCode: 137`. If memory pressure occurred, increase container memory limit in `docker-compose.prod.yml` or check for memory leaks via heap dumps.

### Step 3.2: Downstream Dependency Failure
Check if PostgreSQL or Redis is unreachable:
```bash
docker exec -it tavryqo-backend node -e "const { PrismaClient } = require('@prisma/client'); const prisma = new PrismaClient(); prisma.\$connect().then(() => console.log('DB UP')).catch(err => console.error('DB DOWN', err));"
```

### Step 3.3: Structured Log Analysis
Inspect the last 200 lines of structured JSON error logs:
```bash
docker logs tavryqo-backend --tail 200 | grep '"level":"ERROR"'
```
Look for unhandled exceptions, database connection pool exhaustion (`P2024`), or signature verification crashes.

---

## 4. Remediation & Recovery
1. **Restart Application Container:**
   ```bash
   docker restart tavryqo-backend
   ```
2. **If Stuck in Migration or Deadlock:**
   - Verify active locks in Postgres using `connection-exhaustion.md`.
3. **If Deployment Regression:**
   - Roll back to previous container image SHA:
     ```bash
     docker compose -f docker-compose.prod.yml pull backend:<previous-stable-tag>
     docker compose -f docker-compose.prod.yml up -d backend
     ```

---

## 5. Verification & Closure
1. Verify `GET /health` returns HTTP 200 with `"status": "healthy"`.
2. Confirm synthetic smoke test passes (`npm run verify`).
3. Notify stakeholders and transition incident status to Resolved.
4. Schedule post-incident review within 24 hours.
