import test from 'node:test';
import assert from 'node:assert/strict';
import { apply } from '../api/_core-v2.js';
import { extra } from '../api/_extra.js';

test('new events retain the host-provided Mobile Money destination', () => {
  const group = { events: [] };
  apply(group, { type: 'event', title: 'Beach day', payToNumber: '024 123 4567', payToName: 'Ama Mensah' }, 'Ama', true, 'google-sub-1', 'group-1');
  assert.equal(group.events.length, 1);
  assert.equal(group.events[0].payToNumber, '024 123 4567');
  assert.equal(group.events[0].payToName, 'Ama Mensah');
});

test('event hosts can update or clear the Mobile Money destination', () => {
  const e = { id: 'e1', rsvp: [], polls: [], posts: [], games: [], tasks: [], items: [], menu: [], pays: [], expenses: [], scores: [], payToNumber: '024 123 4567', payToName: 'Ama Mensah' };
  extra({ events: [e] }, e, { type: 'edit', payToNumber: '', payToName: 'New Account Name' }, 'Ama', true);
  assert.equal(e.payToNumber, '');
  assert.equal(e.payToName, 'New Account Name');
});

test('non-hosts cannot change the Mobile Money destination', () => {
  const e = { id: 'e1', rsvp: [], polls: [], posts: [], games: [], tasks: [], items: [], menu: [], pays: [], expenses: [], scores: [], payToNumber: '024 123 4567', payToName: 'Ama Mensah' };
  assert.throws(() => extra({ events: [e] }, e, { type: 'edit', payToNumber: '020 111 1111', payToName: 'Other' }, 'Member', false), /Only hosts/);
});
