import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GAME_WORDS, generateInviteCode, normalizeInvite, inviteAttemptLimitReached } from '../api/_invite-v2.js';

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
  assert.ok(api.indexOf('inviteAttemptLimitReached(rate.attempts)') < api.indexOf('select id from hg2_groups where expires > now()'));
});
