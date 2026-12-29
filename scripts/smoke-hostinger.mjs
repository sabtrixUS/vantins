import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const port = process.env.SMOKE_PORT || '4312';
const base = `http://127.0.0.1:${port}`;
// No live credentials or external notifications during smoke checks.
const env = { ...process.env, NEXT_TELEMETRY_DISABLED: '1', GHL_TRUCKING_WEBHOOK_URL: '', DATABASE_URL: '', DB_HOST: '', DB_NAME: '', DB_USER: '', DB_PASSWORD: '', STRIPE_SECRET_KEY: '', STRIPE_PUBLISHABLE_KEY: '', STRIPE_WEBHOOK_SECRET: '', PAYMENT_CHECKOUT_ENABLED: 'false', PAYMENT_AUTHORIZATION_APPROVED: 'false' };
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', port], { env, stdio: 'inherit' });
const pages = ['/', '/about-us', '/application', '/campaign', '/get-quote', '/help-support', '/payment', '/payment/result', '/privacy-policy', '/services', '/terms-and-conditions', '/terms-of-payment', '/truck-services', '/trucking/registro'];
const assets = ['/favicon.svg', '/driver.jpg', '/trucker.jpg', '/assets/hero-truck-aerial.mp4', '/sitemap.xml', '/robots.txt'];
const cases = [...pages, ...assets, '/api/payments/config'].map(path => [path, 'GET', 200]);
cases.push(...['/api/leads', '/api/campaign', '/api/trucking/registro', '/api/payments/quote', '/api/payments/confirm', '/api/stripe/webhook'].map(path => [path, 'POST', 503]), ['/api/payments/status', 'GET', 404]);
let failures = 0;
try {
  let ready = false;
  for (let i = 0; i < 70; i++) { try { const response = await fetch(base); await response.arrayBuffer(); ready = response.ok; if (ready) break; } catch {} await new Promise(resolve => setTimeout(resolve, 200)); }
  assert.ok(ready, 'Node server did not start');
  for (const [path, method, status] of cases) {
    try {
      const response = await fetch(base + path, { method, ...(method === 'POST' ? { body: '{}', headers: { 'Content-Type': 'application/json' } } : {}) });
      assert.equal(response.status, status);
      if (path.startsWith('/api/')) { assert.match(response.headers.get('content-type') || '', /application\/json/); const body = await response.json(); if (path === '/api/payments/config') assert.equal(body.available, false); }
      else if (pages.includes(path)) { const html = await response.text(); assert.match(html, /Vantins/i); assert.match(html, /\/_next\/static\//); assert.doesNotMatch(html, /src="\/src\/main\.tsx"/); }
      else await response.arrayBuffer();
      console.log(`PASS ${method} ${path}: ${status}`);
    } catch (error) { failures++; console.error(`FAIL ${method} ${path}: ${error.message}`); }
  }
  console.log(`${cases.length - failures}/${cases.length} checks passed`);
  if (failures) process.exitCode = 1;
} finally { server.kill('SIGTERM'); }
