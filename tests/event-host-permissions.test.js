import test from 'node:test';
import assert from 'node:assert/strict';
import { apply, view } from '../api/_core-v2.js';

const group = () => ({ events: [], chat: [], members: {} });

function createMemberEvent() {
  const d = group();
  apply(d, { type: 'event', title: 'Member-created outing', when: '2027-01-10T14:00', venue: 'Kumasi' },
    'Maya', false, 'google-sub-maya', 'group-1');
  return d;
}

test('any group member can create an event and becomes its event host', () => {
  const d = createMemberEvent();
  assert.equal(d.events.length, 1);
  assert.equal(d.events[0].hostSub, 'google-sub-maya');
  assert.equal(d.events[0].hostName, 'Maya');
  assert.equal(d.events[0].title, 'Member-created outing');
});

test('event host can manage their own event without group-host permissions', () => {
  const d = createMemberEvent();
  const id = d.events[0].id;
  apply(d, { type: 'lifecycle', id, status: 'confirmed' }, 'Maya', false, 'google-sub-maya', 'group-1');
  assert.equal(d.events[0].status, 'confirmed');
  apply(d, { type: 'budget_save', id, label: 'Venue', price: '100', qty: '1' },
    'Maya', false, 'google-sub-maya', 'group-1');
  assert.equal(d.events[0].lines[0].label, 'Venue');
  assert.throws(() => apply(d, { type: 'rename', group: 'Hijacked group name' },
    'Maya', false, 'google-sub-maya', 'group-1'), /Only hosts can rename the group/);
});

test('a different member cannot administer another member’s event', () => {
  const d = createMemberEvent();
  const id = d.events[0].id;
  assert.throws(() => apply(d, { type: 'lifecycle', id, status: 'cancelled' },
    'Noah', false, 'google-sub-noah', 'group-1'), /event’s host or the group host/);
  assert.throws(() => apply(d, { type: 'budget_save', id, label: 'Venue', price: '100', qty: '1' },
    'Noah', false, 'google-sub-noah', 'group-1'), /event’s host or the group host/);
});

test('group host retains management access to every event', () => {
  const d = createMemberEvent();
  const id = d.events[0].id;
  apply(d, { type: 'lifecycle', id, status: 'completed' },
    'Group host', true, 'google-sub-group-host', 'group-1');
  assert.equal(d.events[0].status, 'completed');
  apply(d, { type: 'rename', group: 'New group name' },
    'Group host', true, 'google-sub-group-host', 'group-1');
  assert.equal(d.name, 'New group name');
});

test('event ownership is exposed to its creator without exposing the authentication subject', () => {
  const d = createMemberEvent();
  const [mine] = view(d, 'Maya', false, 'google-sub-maya');
  const [other] = view(d, 'Noah', false, 'google-sub-noah');
  const [groupHost] = view(d, 'Group host', true, 'google-sub-group-host');
  assert.equal(mine.isEventHost, true);
  assert.equal(mine.canManage, true);
  assert.equal(other.isEventHost, false);
  assert.equal(other.canManage, false);
  assert.equal(groupHost.isEventHost, false);
  assert.equal(groupHost.canManage, true);
  assert.equal(Object.hasOwn(mine, 'hostSub'), false);
});

test('event host can manage guest check-in while another member cannot', () => {
  const d = createMemberEvent();
  const id = d.events[0].id;
  d.events[0].rsvp.push({ n: 'Noah', s: 'going', here: false });
  apply(d, { type: 'checkin', id, ref: 'Noah' }, 'Maya', false, 'google-sub-maya', 'group-1');
  assert.equal(d.events[0].rsvp[0].here, true);
  assert.throws(() => apply(d, { type: 'checkin', id, ref: 'Noah' },
    'Noah', false, 'google-sub-noah', 'group-1'), /event’s host or the group host/);
});

test('event copies created by an event host receive the new creator as owner', () => {
  const d = createMemberEvent();
  const id = d.events[0].id;
  apply(d, { type: 'clone', id }, 'Group host', true, 'google-sub-group-host', 'group-1');
  assert.equal(d.events.length, 2);
  assert.equal(d.events[1].hostSub, 'google-sub-group-host');
  assert.equal(d.events[1].hostName, 'Group host');
  assert.throws(() => apply(d, { type: 'lifecycle', id: d.events[1].id, status: 'completed' },
    'Maya', false, 'google-sub-maya', 'group-1'), /event’s host or the group host/);
});

test('event host can review contributions but an unrelated member cannot', () => {
  const d = createMemberEvent();
  const id = d.events[0].id;
  d.events[0].pays.push({ id: 'payment-1', n: 'Noah', amt: 50, method: 'Cash',
    ok: false, status: 'Pending Confirmation', history: [], audit: [] });
  assert.throws(() => apply(d, { type: 'pay_review', id, ref: 'payment-1', status: 'Confirmed' },
    'Noah', false, 'google-sub-noah', 'group-1'), /event’s host or the group host/);
  apply(d, { type: 'pay_review', id, ref: 'payment-1', status: 'Confirmed' },
    'Maya', false, 'google-sub-maya', 'group-1');
  assert.equal(d.events[0].pays[0].status, 'Confirmed');
  assert.equal(d.events[0].pays[0].reviewedBy, 'Maya');
});
