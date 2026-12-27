import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GAME_WORDS, generateInviteCode, normalizeInvite, extractInviteCode, inviteAttemptLimitReached, inviteIpHash, inviteIpAttemptLimitReached } from '../api/_invite-v2.js';

test('invite vocabulary contains at least 100 unique URL-safe game words', () => {
  assert.ok(new Set(GAME_WORDS).size >= 100);
  assert.ok(GAME_WORDS.every(word => /^[a-z]+$/.test(word)));
});

test('new invitation codes contain three distinct game words and two digits', () => {
  for (let i = 0; i < 100; i++) {
    const code = generateInviteCode();
    assert.match(code, /^[a-z]+-[a-z]+-[a-z]+-\d{2}$/);
    const [a, b, c] = code.split('-');
    assert.equal(new Set([a, b, c]).size, 3);
  }
});

test('normalization accepts typed codes with spaces, underscores and mixed case', () => {
  assert.equal(normalizeInvite(' BOWLING chess_DARTS 47 '), 'bowling-chess-darts-47');
});

test('normalization extracts a code from an invitation URL fragment', () => {
  assert.equal(normalizeInvite('https://random-hangout.vercel.app/index-v2.html#join=bowling-chess-darts-47'), 'bowling-chess-darts-47');
});

test('legacy HANG codes and high-entropy invitation links remain supported', () => {
  assert.equal(normalizeInvite('hang-ABCD2-EFGH3'), 'HANG-ABCD2-EFGH3');
  assert.equal(normalizeInvite('legacy_token-123'), 'legacy_token-123');
});

test('server invite-attempt policy limits attempts after twenty in the window', () => {
  assert.equal(inviteAttemptLimitReached(20), false);
  assert.equal(inviteAttemptLimitReached(21), true);
});


test('API preserves unexpired replaced links and codes in a hashed history table', () => {
  const api = readFileSync(new URL('../api/app-v2.js', import.meta.url), 'utf8');
  assert.match(api, /create table if not exists hg2_invite_history/);
  assert.match(api, /insert into hg2_invite_history/);
  assert.match(api, /h\.token_hash = \$\{rawHash\}/);
  assert.match(api, /h\.expires > now\(\)/);
});

test('API applies the tested server-side invite attempt limit before lookup', () => {
  const api = readFileSync(new URL('../api/app-v2.js', import.meta.url), 'utf8');
  assert.match(api, /inviteAttemptLimitReached\(rate\.attempts\)/);
  assert.ok(api.indexOf('inviteAttemptLimitReached(rate.attempts)') < api.indexOf('select id, name from hg2_groups where expires > now()'));
});


test('IP invite limiter HMAC-hashes only a single valid Vercel IP address', () => {
  const secret = 'test-session-key';
  const hash = inviteIpHash('203.0.113.10', secret);
  assert.match(hash, /^[a-f0-9]{64}$/);
  assert.equal(inviteIpHash('203.0.113.10', secret), hash);
  assert.notEqual(inviteIpHash('203.0.113.11', secret), hash);
  assert.equal(inviteIpHash('not-an-ip', secret), '');
  assert.equal(inviteIpHash('203.0.113.10, 198.51.100.2', secret), '');
  assert.equal(inviteIpHash('203.0.113.10', ''), '');
});

test('network invitation rate limit allows 100 attempts and blocks the 101st', () => {
  assert.equal(inviteIpAttemptLimitReached(100), false);
  assert.equal(inviteIpAttemptLimitReached(101), true);
});

test('API applies the hashed network limiter before invitation lookup', () => {
  const api = readFileSync(new URL('../api/app-v2.js', import.meta.url), 'utf8');
  assert.match(api, /create table if not exists hg2_invite_ip_attempts/);
  assert.match(api, /req\.headers\['x-vercel-forwarded-for'\]/);
  assert.match(api, /inviteIpAttemptLimitReached\(ipRate\.attempts\)/);
  assert.match(api, /delete from hg2_invite_ip_attempts where window_start < now\(\) - interval '1 day'/);
  assert.ok(api.indexOf('inviteIpAttemptLimitReached(ipRate.attempts)') < api.indexOf('select id, name from hg2_groups where expires > now()'));
});


test('invite parser extracts only the group code from event RSVP links', () => {
  const link = 'https://random-hangout.vercel.app/homepage#join=bowling-chess-darts-47&event=event-123&rsvp=going';
  assert.equal(extractInviteCode(link), 'bowling-chess-darts-47');
  assert.equal(normalizeInvite(link), 'bowling-chess-darts-47');
});

test('API resolves invitation membership before allowing event RSVP handoff', () => {
  const api = readFileSync(new URL('../api/app-v2.js', import.meta.url), 'utf8');
  const resolveAt = api.indexOf("if (b.type === 'invite_check' || b.type === 'join')");
  const memberGateAt = api.indexOf('// Everything below needs membership of the chosen group.');
  assert.ok(resolveAt > 0 && resolveAt < memberGateAt);
  assert.match(api, /select 1 from hg2_members where gid = \$\{g\.id\} and sub = \$\{me\.sub\}/);
  assert.match(api, /return res\.json\(\{ gid: g\.id, group: g\.name, member: !!membership \}\)/);
  assert.match(api, /inviteIpAttemptLimitReached\(ipRate\.attempts\)/);
});
