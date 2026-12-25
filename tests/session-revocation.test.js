import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const api = readFileSync(new URL('../api/app-v2.js', import.meta.url), 'utf8');
const auth = readFileSync(new URL('../api/auth-v2.js', import.meta.url), 'utf8');

test('schema bootstrap executes DDL instead of recursively awaiting itself', () => {
  const start = api.indexOf('async function ensureSchema(sql) {');
  const end = api.indexOf('\n}\n\nexport default', start);
  const helper = api.slice(start, end);
  assert.ok(start >= 0 && end > start, 'ensureSchema helper exists');
  assert.ok(helper.includes('await sql`create table if not exists hg2_groups')));
  assert.ok(helper.includes('create table if not exists hg2_sessions'));
  assert.ok(!helper.includes('await ensureSchema(sql)'), 'helper must not recursively await itself');
  assert.ok(api.includes('await ensureSchema(sql);'));
});

test('API requests require a non-revoked, unexpired server-side session', () => {
  assert.ok(api.includes("from hg2_sessions where sid = ${me.sid || ''}"));
  assert.ok(api.includes('Your session has expired. Sign in again.'));
});

test('Google login issues a unique server-side session record', () => {
  assert.ok(auth.includes('const sid = randomUUID()'));
  assert.ok(auth.includes('insert into hg2_sessions (sid, sub, expires_at)'));
  assert.ok(auth.includes('seal({ sid, sub: id.sub'));
});

test('logout revokes the active session and account deletion revokes all sessions', () => {
  assert.ok(auth.includes('update hg2_sessions set revoked_at = now() where sid = ${me.sid}'));
  assert.ok(api.includes('update hg2_sessions set revoked_at = now() where sub = ${me.sub}'));
});

test('Drive OAuth callback checks the active server-side session', () => {
  assert.ok(auth.includes("where sid = ${me?.sid || ''}"));
});