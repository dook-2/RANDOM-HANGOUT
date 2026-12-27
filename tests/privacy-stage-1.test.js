import test from 'node:test';
import assert from 'node:assert/strict';
import { collectMemberNames, renameMemberReferences } from '../api/_privacy-v2.js';
import { view } from '../api/_core-v2.js';
import { readFileSync, existsSync } from 'node:fs';

test('historical username collection includes event, chat, poll, reaction and member-index references', () => {
  const group = {
    members: { 'u:alex': { name: 'Alex' } }, profiles: { Alex: { avatar: '🦊' } }, reviews: { Alex: { stars: 5 } },
    alerts: { 'u:Alex': ['You have a spot'] }, chatReads: { 'u:alex': 123 },
    chat: [{ n: 'Alex', reactions: { '👍': ['Bea', 'Alex'] } }],
    events: [{ hostName: 'Alex', rsvp: [{ n: 'Alex' }], polls: [{ opts: [{ votes: ['Alex'] }] }], menu: [{ orders: ['Alex'] }] }]
  };
  const names = collectMemberNames(group);
  for (const name of ['Alex', 'Bea']) assert.ok(names.includes(name), name);
});

test('renaming updates every retained member-name reference and leaves ordinary text intact', () => {
  const group = {
    profiles: { Alex: { allergies: 'Peanuts' } }, reviews: { Alex: { stars: 5 } },
    alerts: { 'u:alex': ['You have a spot'] }, chatReads: { 'u:alex': 123 },
    chat: [{ n: 'Alex', by: 'Alex', reactions: { '👍': ['Alex', 'Bea'] }, text: 'Alex is a word in this message.' }],
    events: [{ hostName: 'Alex', rsvp: [{ n: 'Alex' }], pays: [{ n: 'Alex', reviewedBy: 'Alex' }], polls: [{ opts: [{ votes: ['Alex'] }] }], menu: [{ orders: ['Alex'] }] }]
  };
  const moved = renameMemberReferences(group, 'Alex', 'River');
  assert.ok(moved.profiles.River); assert.ok(moved.reviews.River);
  assert.ok(moved.alerts['u:river']); assert.ok(moved.chatReads['u:river']);
  assert.equal(moved.chat[0].n, 'River'); assert.deepEqual(moved.chat[0].reactions['👍'], ['River', 'Bea']);
  assert.equal(moved.chat[0].text, 'Alex is a word in this message.');
  assert.equal(moved.events[0].hostName, 'River'); assert.equal(moved.events[0].rsvp[0].n, 'River');
  assert.equal(moved.events[0].pays[0].reviewedBy, 'River');
  assert.deepEqual(moved.events[0].polls[0].opts[0].votes, ['River']);
  assert.deepEqual(moved.events[0].menu[0].orders, ['River']);
});

test('API reserves names permanently and backfills historical names before allowing membership changes', () => {
  const api = readFileSync(new URL('../api/app-v2.js', import.meta.url), 'utf8');
  assert.match(api, /create table if not exists hg2_member_names/);
  assert.match(api, /primary key \(gid, normalized_name\)/);
  assert.match(api, /That username has appeared in this group before/);
  assert.match(api, /collectMemberNames\(group\.data \|\| \{\}\)/);
  assert.match(api, /renameMemberReferences\(d, name, next\)/);
  assert.doesNotMatch(api, /const free = async/);
});

test('legacy frontend and API files are removed while the active v2 route remains', () => {
  for (const path of ['index.html', 'extra.js', 'api/app.js']) assert.equal(existsSync(new URL('../' + path, import.meta.url)), false, path);
  const active = readFileSync(new URL('../index-v2.html', import.meta.url), 'utf8');
  assert.match(active, /\/api\/app-v2/);
  assert.doesNotMatch(active, /fetch\(['"]\/api\/app['"]/);
});

test('event view exposes only the member payment rows while retaining group-wide totals', () => {
  const event = {
    id: 'event-1', rsvp: [], fee: 0, menu: [], lines: [], expenses: [],
    pays: [
      { id: 'p1', n: 'Mina', amt: 25, method: 'Cash', ok: false },
      { id: 'p2', n: 'Noah', amt: 75, method: 'Cash', ok: false }
    ]
  };
  const result = view({ events: [event] }, 'Mina', false)[0];
  assert.deepEqual(result.pays.map(payment => payment.n), ['Mina']);
  assert.equal(result.totals.pending, 100);
});
