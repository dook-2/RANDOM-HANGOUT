import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');

test('public homepage is server-rendered and has the required identity and links', () => {
  const html = read('../homepage.html');
  assert.ok(html.includes('<h1>The Random Hangout</h1>'));
  assert.ok(html.includes('Plan events, invite guests, coordinate RSVPs and tasks'));
  assert.ok(html.includes('Why does the app ask for Google data?'));
  assert.ok(html.includes('href="/privacy"'));
  assert.ok(html.includes('href="/terms"'));
  assert.equal(html.toLowerCase().includes('sign out'), false);
});

test('public legal routes rewrite to static HTML and app has its own route', () => {
  const config = JSON.parse(read('../vercel.json'));
  const rewrites = new Map(config.rewrites.map(route => [route.source, route.destination]));
  assert.equal(rewrites.get('/homepage'), '/homepage.html');
  assert.equal(rewrites.get('/privacy'), '/privacy.html');
  assert.equal(rewrites.get('/terms'), '/terms.html');
  assert.equal(rewrites.get('/app'), '/index-v2.html');
  assert.equal(config.headers[0].headers.find(h => h.key === 'Content-Security-Policy').value.includes("'unsafe-eval'"), false);
});

test('OAuth sign-in returns to the app and logout returns to the public homepage', () => {
  const auth = read('../api/auth-v2.js');
  assert.ok(auth.includes("const app = '/app'"));
  assert.ok(auth.includes("return res.redirect('/homepage')"));
  assert.ok(auth.includes('res.redirect(app)'));
});

test('privacy policy discloses actual Google scopes and Limited Use', () => {
  const html = read('../privacy.html');
  for (const phrase of ['openid', 'email', 'profile', 'https://www.googleapis.com/auth/drive.file', 'Google API Services User Data Policy', 'Limited Use', 'papayaw2002@gmail.com']) {
    assert.ok(html.includes(phrase), 'Missing privacy disclosure: ' + phrase);
  }
  assert.equal(html.toLowerCase().includes('freakylalaa@gmail.com'), false);
  assert.ok(html.includes('does not automatically remove the encrypted Drive refresh-token record'));
});

test('terms and privacy cross-link using the public clean routes', () => {
  const privacy = read('../privacy.html');
  const terms = read('../terms.html');
  assert.ok(privacy.includes('href="/terms"'));
  assert.ok(terms.includes('href="/privacy"'));
  assert.ok(terms.includes('papayaw2002@gmail.com'));
});
