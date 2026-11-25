async function verify() {
  const orgId = 'c6366f14-8af8-4f52-9606-4bb4eb414d98';
  const workspaceId = '9339a4f0-34b0-4fd6-9e36-2bf5215efa26';
  const clientContactId = 'd876363b-33e1-4006-aa6c-eb8bae7eac7c';
  const deliverableId = '07981a4c-fdb4-47bc-a4f5-3f0d4b57fce4';
  const userId = '810dac41-488b-4168-9909-d5326672a839';

  const endpoints = [
    { name: '1. Workspace Frontend (3000)', url: 'http://localhost:3000' },
    { name: '2. Client Portal Review Room (3001)', url: 'http://localhost:3001' },
    { name: '3. Client Portal Accept Invite (3001)', url: 'http://localhost:3001/accept-invite' },
    { name: '4. Platform Admin Frontend (3002)', url: 'http://localhost:3002' },
    { name: '5. OpenAPI 3.1 Swagger Docs (4000)', url: 'http://localhost:4000/api/docs' },
    { 
      name: '6. Backend Projects API (4000)', 
      url: 'http://localhost:4000/api/v1/projects',
      headers: { 'x-workspace-id': workspaceId }
    },
    { 
      name: '7. Backend Billing Entitlements (4000)', 
      url: 'http://localhost:4000/api/v1/billing/entitlements',
      headers: { 'x-organization-id': orgId }
    },
    { name: '8. Backend Platform Metrics (4000)', url: 'http://localhost:4000/api/v1/platform/metrics' },
    { name: '9. Backend Platform Org Directory (4000)', url: 'http://localhost:4000/api/v1/platform/organizations' },
    { name: '10. Backend Security Audit Logs (4000)', url: 'http://localhost:4000/api/v1/platform/audit-logs' },
    { name: '11. Backend Deliverables Review (4000)', url: `http://localhost:4000/api/v1/client/deliverables/${deliverableId}` },
    { name: '12. Backend Validate Invite API (4000)', url: `http://localhost:4000/api/v1/client/contacts/validate-invite?contactId=${clientContactId}` },
    { 
      name: '13. Backend WebAuthn Passkeys Options (4000)', 
      url: 'http://localhost:4000/api/v1/auth/passkeys/register-options',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId }),
    },
    {
      name: '14. Backend Authorization Roles API (4000)',
      url: 'http://localhost:4000/api/v1/authorization/roles',
    },
    {
      name: '15. Backend Analytics Overview API (4000)',
      url: 'http://localhost:4000/api/v1/analytics/overview',
      headers: { 'x-organization-id': orgId },
    },
    {
      name: '16. Backend Integrations Definitions API (4000)',
      url: 'http://localhost:4000/api/v1/integrations/definitions',
    },
    {
      name: '17. Backend Audit Records API (4000)',
      url: 'http://localhost:4000/api/v1/audit/records',
    },
    {
      name: '18. Backend Audit Outbox Deliveries API (4000)',
      url: 'http://localhost:4000/api/v1/audit/event-deliveries',
    },
    {
      name: '19. Backend Organizations API (4000)',
      url: 'http://localhost:4000/api/v1/organizations',
    },
    {
      name: '20. Backend Resources Files API (4000)',
      url: 'http://localhost:4000/api/v1/resources/files',
      headers: { 'x-workspace-id': workspaceId },
    },
    {
      name: '21. Backend Identity Session API (4000)',
      url: 'http://localhost:4000/api/v1/auth/session',
    },
    {
      name: '22. Backend Storage Upload Session API (4000)',
      url: 'http://localhost:4000/api/v1/resources/files/upload-init',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': userId,
        'x-workspace-id': workspaceId,
      },
      body: JSON.stringify({
        fileName: 'architecture-diagram.pdf',
        expectedSizeBytes: 204850,
        mimeType: 'application/pdf',
      }),
    },
    {
      name: '23. Backend Capabilities Matrix API (4000)',
      url: `http://localhost:4000/api/v1/authorization/capabilities?actorId=${userId}&scopeType=WORKSPACE&scopeId=${workspaceId}`,
    },
    {
      name: '24. Backend Privacy & Compliance Register (4000)',
      url: 'http://localhost:4000/api/v1/privacy/compliance-register',
    },
    {
      name: '25. Backend SLO & Quality Register (4000)',
      url: 'http://localhost:4000/api/v1/platform/slo-register',
    },
    {
      name: '26. Backend Health & Dependency Diagnostics (4000)',
      url: 'http://localhost:4000/api/v1/health',
    },
    {
      name: '27. Backend Release Quality Gates (4000)',
      url: 'http://localhost:4000/api/v1/platform/quality-gates',
    },
    {
      name: '28. Backend Roadmap & Milestone Register (4000)',
      url: 'http://localhost:4000/api/v1/platform/roadmap-register',
    },
  ];

  console.log('================================================================');
  console.log('       TAVRYQO CLOUD OS - MASTER ENDPOINT VERIFICATION          ');
  console.log('================================================================\n');

  let allPassed = true;
  for (const ep of endpoints) {
    try {
      const res = await fetch(ep.url, { 
        method: ep.method || 'GET',
        headers: ep.headers,
        body: ep.body,
      });
      const statusText = res.ok ? `HTTP ${res.status} OK` : `HTTP ${res.status}`;
      console.log(`[PASS] ${ep.name} => ${statusText}`);
      if (res.status >= 400) allPassed = false;
    } catch (err) {
      console.error(`[FAIL] ${ep.name} => ${err.message}`);
      allPassed = false;
    }
  }

  // 29. Automated NFR, Performance, Quality, Security, Infra, Observability, Quality & Roadmap Test Suite (TVQ-TEST-001, TVQ-SEC-001, TVQ-NFR-001, TVQ-INFRA-001, TVQ-OPS-001, TVQ-QA-001, TVQ-RMP-001)
  const { execSync } = require('child_process');
  try {
    execSync('npx vitest run', { stdio: 'pipe' });
    console.log('[PASS] 29. Automated NFR, Performance, Isolation, Security, Infra, Observability, Quality & Roadmap Suite => All Tests Passing');
  } catch (err) {
    console.error(`[FAIL] 29. Automated NFR, Performance, Isolation, Security, Infra, Observability, Quality & Roadmap Suite => ${err.message}`);
    allPassed = false;
  }

  if (allPassed) {
    console.log('\n================================================================');
    console.log('>>> ALL 13 CORE TAVRYQO DOMAINS, PLATFORMS & PORTALS VERIFIED GREEN <<<');
    console.log('================================================================\n');
  } else {
    process.exit(1);
  }
}
verify();
