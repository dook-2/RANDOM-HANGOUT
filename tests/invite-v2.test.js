import test from 'node:test';
import assert from 'node:assert/strict';
import { generateInviteCode, normalizeInvite } from '../api/_invite-v2.js';

test('new invitation codes use the readable HANG-XXXXX-XXXXX format', () => {
  const code = generateInviteCode();
  assert.match(code, /^HANG-[A-HJ-NP-Z2-9]{5}-[A-HJ-NP-Z2-9]{5}$/);
});

test('normalization accepts lowercase, spaces, and unformatted codes', () => {
  assert.equal(normalizeInvite(' hang abcd2 efgh3 '), 'HANG-ABCD2-EFGH3');
  assert.equal(normalizeInvite('hang-ABCD2-EFGH3'), 'HANG-ABCD2-EFGH3');
});

test('normalization extracts a code from an invitation URL fragment', () => {
  assert.equal(normalizeInvite('https://random-hangout.vercel.app/index-v2.html#join=HANG-ABCD2-EFGH3'), 'HANG-ABCD2-EFGH3');
});

test('legacy invitation tokens remain unchanged', () => {
  assert.equal(normalizeInvite('legacy_token-123'), 'legacy_token-123');
});
