import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
const headers = config.headers.flatMap(rule => rule.headers);
const enforced = headers.find(header => header.key === 'Content-Security-Policy')?.value || '';
const reportOnly = headers.find(header => header.key === 'Content-Security-Policy-Report-Only')?.value || '';

test('strict CSP is staged in report-only mode before enforcement', () => {
  assert.ok(enforced, 'the existing enforced CSP must remain configured');
  assert.ok(reportOnly, 'a report-only policy must be configured');
  assert.match(reportOnly, /default-src 'self'/);
  assert.match(reportOnly, /object-src 'none'/);
  assert.match(reportOnly, /base-uri 'self'/);
  assert.match(reportOnly, /frame-ancestors 'none'/);
  assert.match(reportOnly, /script-src 'self' https:\/\/cdn\.jsdelivr\.net/);
  assert.match(reportOnly, /style-src 'self' https:\/\/fonts\.googleapis\.com/);
  assert.doesNotMatch(reportOnly, /'unsafe-inline'|'unsafe-eval'/);
});

test('CSP permits the direct Google Drive resumable upload endpoint', () => {
  assert.match(enforced, /connect-src 'self' https:\\/\\/www\\.googleapis\\.com/);
  assert.match(reportOnly, /connect-src 'self' https:\\/\\/www\\.googleapis\\.com/);
});

test('report-only CSP does not replace the currently compatible enforced policy', () => {
  assert.match(enforced, /script-src 'self' 'unsafe-inline'/);
  assert.match(enforced, /style-src 'self' 'unsafe-inline'/);
  assert.match(enforced, /upgrade-insecure-requests/);
});
