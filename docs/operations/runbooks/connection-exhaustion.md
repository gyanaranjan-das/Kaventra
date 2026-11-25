# Operational Runbook: Database Connection Exhaustion (P1 Critical)

- **ID:** TVQ-RBK-002
- **Service Affected:** `pms-database` (PostgreSQL Port 5432) & `pms-api` Connection Pool
- **Severity Level:** P1 - Critical
- **Alert Trigger:** `PostgreSqlPoolExhausted` (Connection pool usage > 80% for > 3 minutes) OR Prisma `P2024: Timed out fetching a new connection from the connection pool`.

---

## 1. Overview & Immediate Impact
When database connections are exhausted, Prisma client requests queue up and eventually time out with 504 Gateway Timeout or 500 Internal Server Error. New user actions, mutations, and authentication attempts will fail across all frontends.

---

## 2. Immediate Containment Checklist
1. Verify database responsiveness: `SELECT 1;`.
2. Inspect health endpoint: `curl -i http://localhost:4000/health`.
3. Check active connections vs `max_connections` limit.

---

## 3. Diagnostic Procedures
### Step 3.1: Check Current Connection Count by State
```sql
SELECT count(*), state FROM pg_stat_activity GROUP BY state;
```

### Step 3.2: Identify Long-Running or Blocked Queries
```sql
SELECT pid, now() - pg_stat_activity.query_start AS duration, query, state
FROM pg_stat_activity
WHERE (now() - pg_stat_activity.query_start) > interval '10 seconds'
  AND state != 'idle'
ORDER BY duration DESC;
```

### Step 3.3: Identify Lock Contention
```sql
SELECT blocked_locks.pid AS blocked_pid,
       blocking_locks.pid AS blocking_pid,
       blocked_activity.query AS blocked_statement,
       blocking_activity.query AS current_statement_in_blocking_process
FROM pg_catalog.pg_locks blocked_locks
JOIN pg_catalog.pg_stat_activity blocked_activity ON blocked_activity.pid = blocked_locks.pid
JOIN pg_catalog.pg_locks blocking_locks 
     ON blocking_locks.locktype = blocked_locks.locktype
     AND blocking_locks.database IS NOT DISTINCT FROM blocked_locks.database
     AND blocking_locks.relation IS NOT DISTINCT FROM blocked_locks.relation
     AND blocking_locks.page IS NOT DISTINCT FROM blocked_locks.page
     AND blocking_locks.tuple IS NOT DISTINCT FROM blocked_locks.tuple
     AND blocking_locks.virtualxid IS NOT DISTINCT FROM blocked_locks.virtualxid
     AND blocking_locks.transactionid IS NOT DISTINCT FROM blocked_locks.transactionid
     AND blocking_locks.classid IS NOT DISTINCT FROM blocked_locks.classid
     AND blocking_locks.objid IS NOT DISTINCT FROM blocked_locks.objid
     AND blocking_locks.objsubid IS NOT DISTINCT FROM blocked_locks.objsubid
     AND blocking_locks.pid != blocked_locks.pid
JOIN pg_catalog.pg_stat_activity blocking_activity ON blocking_activity.pid = blocking_locks.pid
WHERE NOT blocked_locks.granted;
```

---

## 4. Remediation & Recovery
### Step 4.1: Terminate Stalled / Idle-in-Transaction Connections
Terminate connections that have been idle in transaction for more than 5 minutes:
```sql
SELECT pg_terminate_backend(pid)
FROM pg_stat_activity
WHERE state = 'idle in transaction'
  AND (now() - state_change) > interval '5 minutes';
```

### Step 4.2: Kill Poison Pill Query
If a specific runaway query or transaction is locking critical tables:
```sql
SELECT pg_terminate_backend(<blocking_pid>);
```

### Step 4.3: Temporary Pool Limits & PgBouncer
If application load has surged beyond single-instance connection limits:
1. Increase PgBouncer `default_pool_size` or Postgres `max_connections` in `postgresql.conf`.
2. Ensure connection string uses PgBouncer transaction pooling mode:
   ```
   DATABASE_URL="postgresql://user:pass@pgbouncer:6432/tavryqo_prod?pgbouncer=true&connection_limit=50"
   ```

---

## 5. Verification & Prevention
1. Execute `SELECT count(*) FROM pg_stat_activity;` and verify count is < 60% of `max_connections`.
2. Inspect `http://localhost:4000/health` ensuring `checks.database.status` is `up` and latency < 20ms.
3. Review audit logs for unindexed joins or missing tenant filter queries.
