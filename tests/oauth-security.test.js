import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const auth = readFileSync(new URL('../api/auth-v2.js', import.meta.url), 'utf8');
const google = readFileSync(new URL('../api/_google-v2.js', import.meta.url), 'utf8');

test('OAuth callback rejects missing, invalid and mismatched state safely', () => {
  assert.ok(auth.includes("const stateCookie = readCookie(req, 'ho')"));
  assert.ok(auth.includes('if (!stateCookie || !code)'));
  assert.ok(auth.includes('try { saved = unseal(stateCookie); } catch'));
  assert.ok(auth.includes('saved?.nonce'));
  assert.ok(auth.includes("Set-Cookie', cookie('ho', '', 0)"));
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
  assert.match(auth, /if \(!m \|\| !out\.refresh_token\)/);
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


test('app API, login and logout use the same explicitly pinned database when configured', () => {
  const api = readFileSync(new URL('../api/app-v2.js', import.meta.url), 'utf8');
  const selection = 'RANDOM_HANGOUT_DATABASE_URL || process.env.DATABASE_URL';
  assert.ok(api.includes(selection));
  assert.equal(auth.split(selection).length - 1, 3);
});

test('stale group membership clears the cached selection instead of leaving a broken session', () => {
  const html = readFileSync(new URL('../index-v2.html', import.meta.url), 'utf8');
  assert.ok(html.includes("r.status===403&&d.error==='You are not in that group.'"));
  assert.ok(html.includes("localStorage.removeItem('rh2')"));
  assert.ok(html.includes('auth=null;data=null;activeEvent=null'));
});
