# Operational Runbook: WebSocket & Realtime Sync Failure (P2 Major)

- **ID:** TVQ-RBK-003
- **Service Affected:** `pms-realtime-gateway` / Socket.io on `pms-api` (Port 4000)
- **Severity Level:** P2 - Major
- **Alert Trigger:** `WebSocketConnectionDropRateElevated` (> 5% reconnect loops in 5m) OR `RedisPubSubDisconnected` (Pub/Sub heartbeat timeout).

---

## 1. Overview & Immediate Impact
The realtime collaboration subsystem provides instant UI sync for Kanban task movements, notification pings, client deliverable reviews, and active presence. When WebSockets fail, client browsers fall back to long-polling or show sync disconnection banners.

---

## 2. Immediate Containment Checklist
1. **Check Gateway Status on Backend:**
   - Verify Socket.io server responds to health checks:
     ```bash
     curl -i "http://localhost:4000/socket.io/?EIO=4&transport=polling"
     ```
   - Expect HTTP 200 with handshake session ID (`sid`).
2. **Check Redis Pub/Sub Connection:**
   ```bash
   docker exec -it tavryqo-redis redis-cli PING
   ```
   - Expected output: `PONG`.

---

## 3. Diagnostic Procedures
### Step 3.1: Inspect Redis Cluster State & Memory
```bash
docker exec -it tavryqo-redis redis-cli INFO stats
docker exec -it tavryqo-redis redis-cli CLIENT LIST
```
Check if Redis is rejecting pub/sub subscribers due to `maxclients` or memory pressure (`maxmemory`).

### Step 3.2: Check Ingress WebSocket Upgrade Headers
Ensure load balancer / NGINX reverse proxy forwards required headers:
```nginx
proxy_set_header Upgrade $http_upgrade;
proxy_set_header Connection "upgrade";
proxy_set_header Host $host;
```

---

## 4. Remediation & Recovery
1. **Restart Redis Pub/Sub Adapter:**
   ```bash
   docker restart tavryqo-redis
   ```
2. **Re-initialize WebSocket Gateway:**
   Restart the backend container to clear dead Socket.io client instances:
   ```bash
   docker restart tavryqo-backend
   ```
3. **Verify Client Reconnection Throttling:**
   Frontends implement exponential backoff with jitter (initial delay: 1000ms, max delay: 30000ms, jitter: 0.2) to prevent "thundering herd" reconnect storms on the gateway.

---

## 5. Verification
1. Inspect WebSocket handshake: verify HTTP 101 Switching Protocols.
2. Trigger test task update event and confirm client UI updates without page reload.
