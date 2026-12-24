import test from 'node:test';
import assert from 'node:assert/strict';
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
