import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const api = readFileSync(new URL('../api/app-v2.js', import.meta.url), 'utf8');
const auth = readFileSync(new URL('../api/auth-v2.js', import.meta.url), 'utf8');
const theme = readFileSync(new URL('../theme.js', import.meta.url), 'utf8');

test('database schema bootstrap is cached per warm function instance', () => {
  assert.match(api, /let schemaReady;/);
  assert.match(api, /if \(!schemaReady\) schemaReady = \(async \(\) =>/);
  assert.match(api, /try \{ await schemaReady; \} catch \(error\) \{ schemaReady = null; throw error; \}/);
  assert.match(api, /await ensureSchema\(sql\)/);
});

test('API origin rejection does not disclose configured or supplied origins', () => {
  assert.match(api, /Request origin is not allowed\./);
  assert.doesNotMatch(api, /APP_URL does not match\. Set it to/);
});

test('unexpected API exceptions are not returned to clients', () => {
  assert.match(api, /Something went wrong\. Please retry\./);
  assert.match(api, /Random Hangout API failure:/);
  assert.match(api, /no\(known \? 400 : 500/);
});

test('Google browser sessions have a seven-day maximum lifetime', () => {
  assert.match(auth, /const sessionLifetimeMs = 7 \* 864e5/);
  assert.match(auth, /sessionLifetimeMs \/ 1000/);
  assert.doesNotMatch(auth, /14 \* 864e5/);
});

test('global UI includes keyboard focus, reduced-motion and forced-colour support', () => {
  assert.match(theme, /:focus-visible/);
  assert.match(theme, /prefers-reduced-motion: reduce/);
  assert.match(theme, /forced-colors: active/);
  assert.match(theme, /pointer: coarse/);
});
