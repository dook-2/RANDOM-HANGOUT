import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const api = readFileSync(new URL('../api/app-v2.js', import.meta.url), 'utf8');
const auth = readFileSync(new URL('../api/auth-v2.js', import.meta.url), 'utf8');

test('schema bootstrap executes DDL instead of recursively awaiting itself', () => {
  const helper = api.match(/async function ensureSchema\\(sql\\) \\{([\\s\\S]*?)\\n\\}/)?.[1] || '';
  assert.ok(helper, 'ensureSchema helper exists');
  assert.match(helper, /create table if not exists hg2_groups/);
  assert.match(helper, /create table if not exists hg2_sessions/);
  assert.doesNotMatch(helper, /await ensureSchema\\(sql\\)/);
  assert.match(api, /await ensureSchema\\(sql\\);/);
});

test('API requests require a non-revoked, unexpired server-side session', () => {
  assert.match(api, /from hg2_sessions where sid = \\$\\{me\\.sid \\|\\| ''\\} and sub = \\$\\{me\\.sub\\} and revoked_at is null and expires_at > now\\(\\)/);
  assert.match(api, /Your session has expired\\. Sign in again\\./);
});

test('Google login issues a unique server-side session record', () => {
  assert.match(auth, /const sid = randomUUID\\(\\)/);
  assert.match(auth, /insert into hg2_sessions \\(sid, sub, expires_at\\)/);
  assert.match(auth, /seal\\(\\{ sid, sub: id\\.sub/);
});

test('logout revokes the active session and account deletion revokes all sessions', () => {
  assert.match(auth, /update hg2_sessions set revoked_at = now\\(\\) where sid = \\$\\{me\\.sid\\}/);
  assert.match(api, /update hg2_sessions set revoked_at = now\\(\\) where sub = \\$\\{me\\.sub\\}/);
});

test('Drive OAuth callback checks the active server-side session', () => {
  assert.match(auth, /from hg2_sessions where sid = \\$\\{me\\?\\.sid \\|\\| ''\\}/);
});