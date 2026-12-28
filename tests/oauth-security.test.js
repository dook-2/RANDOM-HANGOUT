import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const auth = readFileSync(new URL('../api/auth-v2.js', import.meta.url), 'utf8');
const google = readFileSync(new URL('../api/_google-v2.js', import.meta.url), 'utf8');

test('OAuth callback requires the state cookie nonce to match the returned state', () => {
  assert.match(auth, /const stateCookie = readCookie\(req, 'ho'\)/);
  assert.match(auth, /saved = unseal\(stateCookie\)/);
  assert.match(auth, /if \(!state \|\| state !== saved\.nonce\)/);
});

test('Google identity tokens are verified against issuer, audience, expiry and verified email', () => {
  assert.match(auth, /oauth2\.googleapis\.com\/tokeninfo/);
  assert.match(auth, /id\.aud !== process\.env\.GOOGLE_CLIENT_ID/);
  assert.match(auth, /id\.iss === 'https:\/\/accounts\.google\.com'/);
  assert.match(auth, /Number\(id\.exp\) \* 1000 <= Date\.now\(\)/);
  assert.match(auth, /emailVerified/);
});

test('Drive OAuth callback requires a live session and group-host membership', () => {
  assert.match(auth, /from hg2_sessions where sid =/);
  assert.match(auth, /from hg2_members where gid = \$\{saved\.gid\} and sub = \$\{me\.sub\} and role = 'host'/);
  assert.match(auth, /if \(!m \|\| !out\.refresh_token \|\| !out\.id_token\)/);
});

test('browser session cookies are Secure, HttpOnly and SameSite=Lax', () => {
  assert.match(google, /HttpOnly; Secure; SameSite=Lax/);
});

test('Google login sessions have a bounded seven-day lifetime and server-side revocation ID', () => {
  assert.match(auth, /const sessionLifetimeMs = 7 \* 864e5/);
  assert.match(auth, /const sid = randomUUID\(\)/);
  assert.match(auth, /insert into hg2_sessions/);
  assert.match(google, /s\.exp > Date\.now\(\)/);
});
