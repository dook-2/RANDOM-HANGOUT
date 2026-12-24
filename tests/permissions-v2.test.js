import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  requireHost, requireOwner, requireTransferConfirmation,
  requireNonOwnerTarget, requireOwnerMembership
} from '../api/_permissions-v2.js';

test('only a host can manage group members', () => {
  assert.doesNotThrow(() => requireHost('host'));
  assert.throws(() => requireHost('member'), /Only hosts/);
});

test('only the current owner can transfer ownership', () => {
  assert.doesNotThrow(() => requireOwner('owner-1', 'owner-1'));
  assert.throws(() => requireOwner('owner-1', 'host-2'), /Only the group owner/);
});

test('ownership transfer requires explicit server-side confirmation', () => {
  assert.doesNotThrow(() => requireTransferConfirmation('TRANSFER'));
  assert.throws(() => requireTransferConfirmation(undefined), /confirmation/);
  assert.throws(() => requireTransferConfirmation('transfer'), /confirmation/);
});

test('the owner cannot be demoted or removed and the actor cannot target themselves', () => {
  assert.doesNotThrow(() => requireNonOwnerTarget('member-2', 'owner-1', 'owner-1'));
  assert.throws(() => requireNonOwnerTarget('owner-1', 'owner-1', 'host-2'), /owner cannot/);
  assert.throws(() => requireNonOwnerTarget('host-2', 'owner-1', 'host-2'), /Choose another/);
});

test('owner membership invariant rejects a group without its owner', () => {
  assert.doesNotThrow(() => requireOwnerMembership('owner-1', [{ sub: 'owner-1' }, { sub: 'member-2' }]));
  assert.throws(() => requireOwnerMembership('owner-1', [{ sub: 'member-2' }]), /without its owner/);
});


test('group API wires permission checks into each host-only management action', () => {
  const api = readFileSync(new URL('../api/app-v2.js', import.meta.url), 'utf8');
  assert.match(api, /requireHost\(m\.role\)/);
  assert.match(api, /requireOwner\(group\?\.owner, me\.sub\)/);
  assert.match(api, /requireTransferConfirmation\(b\.confirm\)/);
  assert.match(api, /requireOwnerMembership\(group\?\.owner, remaining\)/);
  assert.match(api, /'cohost_add', 'cohost_remove'/);
});
