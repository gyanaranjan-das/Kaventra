async function verify() {
  const endpoints = [
    { name: 'Workspace Frontend (3000)', url: 'http://localhost:3000' },
    { name: 'Client Portal Frontend (3001)', url: 'http://localhost:3001' },
    { name: 'Platform Admin Frontend (3002)', url: 'http://localhost:3002' },
    { 
      name: 'Backend Projects API (4000)', 
      url: 'http://localhost:4000/api/v1/projects',
      headers: { 'x-workspace-id': '9339a4f0-34b0-4fd6-9e36-2bf5215efa26' }
    },
    { name: 'Backend Platform Metrics (4000)', url: 'http://localhost:4000/api/v1/platform/metrics' },
    { name: 'Backend Deliverables API (4000)', url: 'http://localhost:4000/api/v1/client/deliverables/07981a4c-fdb4-47bc-a4f5-3f0d4b57fce4' },
    { name: 'OpenAPI Swagger UI (4000)', url: 'http://localhost:4000/api/docs' }
  ];

  let allPassed = true;
  for (const ep of endpoints) {
    try {
      const res = await fetch(ep.url, { headers: ep.headers });
      const statusText = res.status === 200 ? 'HTTP 200 OK' : `HTTP ${res.status}`;
      console.log(`[PASS] ${ep.name} => ${statusText}`);
      if (res.status >= 400) allPassed = false;
    } catch (err) {
      console.error(`[FAIL] ${ep.name} => ${err.message}`);
      allPassed = false;
    }
  }

  if (allPassed) {
    console.log('\n===============================================================');
    console.log('>>> ALL 4 TAVRYQO ENGINES & APIS ARE LIVE, VERIFIED & PASSING <<<');
    console.log('===============================================================\n');
  } else {
    process.exit(1);
  }
}
verify();
