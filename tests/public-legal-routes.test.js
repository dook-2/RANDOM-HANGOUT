import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');

test('public homepage and legal pages have clean public routes', () => {
  const config = JSON.parse(read('../vercel.json'));
  const rewrites = new Map(config.rewrites.map(route => [route.source, route.destination]));
  assert.equal(rewrites.get('/'), '/welcome.html');
  assert.equal(rewrites.get('/homepage'), '/welcome.html');
  assert.equal(rewrites.get('/privacy'), '/privacy.html');
  assert.equal(rewrites.get('/terms'), '/terms.html');
  assert.equal(rewrites.get('/signin'), '/index-v2.html');
  assert.equal(rewrites.get('/dashboard'), '/index-v2.html');
});

test('public homepage links to clean privacy and terms routes', () => {
  const html = read('../welcome.html');
  assert.match(html, /href="\/privacy"/);
  assert.match(html, /href="\/terms"/);
  assert.doesNotMatch(html, /href="\/(?:privacy|terms)\.html"/);
});

test('privacy policy identifies Google scopes, Limited Use and current contact', () => {
  const html = read('../privacy.html');
  for (const phrase of ['<code>openid</code>', '<code>email</code>', '<code>profile</code>', 'drive.file', 'Google API Services User Data Policy', 'Limited Use', 'papayaw2002@gmail.com']) {
    assert.ok(html.includes(phrase), 'Missing privacy disclosure: ' + phrase);
  }
  assert.doesNotMatch(html, /freakylalaa@gmail\.com/);
  assert.match(html, /href="\/terms"/);
});

test('terms use clean legal cross-links and matching contact', () => {
  const html = read('../terms.html');
  assert.match(html, /href="\/privacy"/);
  assert.match(html, /href="\/"/);
  assert.match(html, /papayaw2002@gmail\.com/);
  assert.doesNotMatch(html, /freakylalaa@gmail\.com/);
});

test('public route changes do not alter OAuth callback or app entry paths', () => {
  const auth = read('../api/auth-v2.js');
  assert.match(auth, /const home = '\/index-v2\.html'/);
  assert.match(auth, /return res\.redirect\(home\)/);
});
