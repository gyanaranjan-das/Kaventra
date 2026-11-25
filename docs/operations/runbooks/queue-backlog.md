# Operational Runbook: Background Job & Queue Backlog (P2 Major)

- **ID:** TVQ-RBK-004
- **Service Affected:** `pms-worker` / BullMQ Job Execution Engine
- **Severity Level:** P2 - Major
- **Alert Trigger:** `BackgroundJobBacklogHigh` (Waiting queue depth > 1,000 jobs) OR `DeadLetterQueueDepthElevated` (DLQ > 50 failures/hour).

---

## 1. Overview & Immediate Impact
Background workers process asynchronous operations: email invitations, webhook deliveries (HMAC-SHA256 signature), S3 file quarantine scanning, audit log archival, and usage aggregate rollup. Backlogs cause delayed notifications, slow exports, and delayed webhook dispatch.

---

## 2. Immediate Containment Checklist
1. **Inspect Active, Waiting, and Failed Jobs:**
   ```bash
   docker exec -it tavryqo-redis redis-cli --scan --pattern "bull:*:wait"
   docker exec -it tavryqo-redis redis-cli LLEN "bull:tavryqo-events:wait"
   ```
2. **Check Dead-Letter Queue (DLQ):**
   ```bash
   docker exec -it tavryqo-redis redis-cli LLEN "bull:tavryqo-events:failed"
   ```

---

## 3. Diagnostic Procedures
### Step 3.1: Identify Poison Pill Jobs
Check the last failed job payload and stack trace:
```bash
docker exec -it tavryqo-redis redis-cli HGETALL "bull:tavryqo-events:1"
```
Look for recurring JSON serialization errors, schema mismatch, or third-party API rate limits (e.g., SendGrid 429, Stripe 429).

### Step 3.2: Inspect Worker Resource Consumption
Check if workers are CPU-bound or memory-starved:
```bash
docker stats tavryqo-backend
```

---

## 4. Remediation & Recovery
1. **Isolate Poison Pill Jobs:**
   Move failing repetitive jobs to quarantine DLQ so they do not block standard FIFO queue execution.
2. **Scale Worker Concurrency:**
   Increase job processing concurrency in configuration:
   ```env
   QUEUE_CONCURRENCY=20
   ```
3. **Retry Non-Poison Failed Jobs:**
   Trigger automated BullMQ replay for failed jobs with exponential retry policy.

---

## 5. Verification
1. Verify `bull:*:wait` queue length steadily decreases toward zero.
2. Confirm webhook delivery latency returns to < 2 seconds.
3. Monitor `http://localhost:4000/api/v1/audit/event-deliveries` for successful deliveries.
