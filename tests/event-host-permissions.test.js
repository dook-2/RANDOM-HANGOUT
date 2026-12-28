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
    'Noah', false, 'google-sub-noah', 'group-1'), /hosts or this event’s host/);
  assert.throws(() => apply(d, { type: 'budget_save', id, label: 'Venue', price: '100', qty: '1' },
    'Noah', false, 'google-sub-noah', 'group-1'), /hosts or this event’s host/);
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
    'Noah', false, 'google-sub-noah', 'group-1'), /hosts or this event’s host/);
});

test('event copies created by an event host receive the new creator as owner', () => {
  const d = createMemberEvent();
  const id = d.events[0].id;
  apply(d, { type: 'clone', id }, 'Maya', false, 'google-sub-maya', 'group-1');
  assert.equal(d.events.length, 2);
  assert.equal(d.events[1].hostSub, 'google-sub-maya');
  assert.equal(d.events[1].hostName, 'Maya');
  assert.throws(() => apply(d, { type: 'lifecycle', id: d.events[1].id, status: 'completed' },
    'Noah', false, 'google-sub-noah', 'group-1'), /hosts or this event’s host/);
});

test('event host can review contributions but an unrelated member cannot', () => {
  const d = createMemberEvent();
  const id = d.events[0].id;
  d.events[0].pays.push({ id: 'payment-1', n: 'Noah', amt: 50, method: 'Cash',
    ok: false, status: 'Pending Confirmation', history: [], audit: [] });
  assert.throws(() => apply(d, { type: 'pay_review', id, ref: 'payment-1', status: 'Confirmed' },
    'Noah', false, 'google-sub-noah', 'group-1'), /hosts or this event’s host/);
  apply(d, { type: 'pay_review', id, ref: 'payment-1', status: 'Confirmed' },
    'Maya', false, 'google-sub-maya', 'group-1');
  assert.equal(d.events[0].pays[0].status, 'Confirmed');
  assert.equal(d.events[0].pays[0].reviewedBy, 'Maya');
});


test('event host can administer guests, menu, polls and expenses in their own event', () => {
  const d = createMemberEvent(), id = d.events[0].id;
  d.events[0].rsvp.push({ n: 'Guest One', s: 'going', here: false });
  apply(d, { type: 'guest_del', id, ref: 'Guest One' }, 'Maya', false, 'google-sub-maya', 'group-1');
  assert.equal(d.events[0].rsvp.some(r => r.n === 'Guest One'), false);

  apply(d, { type: 'dish', id, label: 'Jollof', price: '35' }, 'Maya', false, 'google-sub-maya', 'group-1');
  assert.equal(d.events[0].menu[0].label, 'Jollof');

  apply(d, { type: 'poll', id, question: 'Which day?', options: 'Friday,Saturday' },
    'Maya', false, 'google-sub-maya', 'group-1');
  assert.equal(d.events[0].polls.length, 1);

  apply(d, { type: 'spend_save', id, label: 'Venue', category: 'Venue', budgeted: '200', amt: '180' },
    'Maya', false, 'google-sub-maya', 'group-1');
  assert.equal(d.events[0].expenses[0].amt, 180);
});

test('unrelated group member cannot administer another member’s guests, menu, polls or expenses', () => {
  const d = createMemberEvent(), id = d.events[0].id;
  d.events[0].rsvp.push({ n: 'Guest One', s: 'going', here: false });
  assert.throws(() => apply(d, { type: 'guest_del', id, ref: 'Guest One' },
    'Noah', false, 'google-sub-noah', 'group-1'), /only change your own entries/);
  assert.throws(() => apply(d, { type: 'dish', id, label: 'Jollof', price: '35' },
    'Noah', false, 'google-sub-noah', 'group-1'), /hosts or this event’s host/);
  assert.throws(() => apply(d, { type: 'poll', id, question: 'Which day?', options: 'Friday,Saturday' },
    'Noah', false, 'google-sub-noah', 'group-1'), /hosts or this event’s host/);
  assert.throws(() => apply(d, { type: 'spend_save', id, label: 'Venue', category: 'Venue', budgeted: '200', amt: '180' },
    'Noah', false, 'google-sub-noah', 'group-1'), /hosts or this event’s host/);
});

test('event host cannot use group-wide announcement, pin or group rename permissions', () => {
  const d = createMemberEvent(), id = d.events[0].id;
  d.chat.push({ id: 'message-1', n: 'Noah', text: 'Hello', at: Date.now() });
  assert.throws(() => apply(d, { type: 'rename', group: 'Renamed' },
    'Maya', false, 'google-sub-maya', 'group-1'), /Only hosts can rename the group/);
  assert.throws(() => apply(d, { type: 'announce', label: 'Group announcement' },
    'Maya', false, 'google-sub-maya', 'group-1'), /Only hosts can post announcements/);
  assert.throws(() => apply(d, { type: 'chat_pin', ref: 'message-1' },
    'Maya', false, 'google-sub-maya', 'group-1'), /Only hosts can pin group messages/);
  assert.equal(d.events[0].id, id);
});

test('event host sees expense audit details while unrelated members do not', () => {
  const d = createMemberEvent(), id = d.events[0].id;
  apply(d, { type: 'spend_save', id, label: 'Food', category: 'Food & drinks', budgeted: '100', amt: '90' },
    'Maya', false, 'google-sub-maya', 'group-1');
  const [hostView] = view(d, 'Maya', false, 'google-sub-maya');
  const [memberView] = view(d, 'Noah', false, 'google-sub-noah');
  assert.ok(hostView.expenses[0].audit.length);
  assert.equal(Object.hasOwn(memberView.expenses[0], 'audit'), false);
});


test('legacy event host can delete an event when its original subject was not stored', () => {
  const d = createMemberEvent(), id = d.events[0].id;
  delete d.events[0].hostSub;
  const [mine] = view(d, 'Maya', false, 'google-sub-maya');
  const [other] = view(d, 'Noah', false, 'google-sub-noah');
  assert.equal(mine.canManage, true);
  assert.equal(mine.isEventHost, true);
  assert.equal(other.canManage, false);
  assert.equal(other.isEventHost, false);
  apply(d, { type: 'remove', id }, 'Maya', false, 'google-sub-maya', 'group-1');
  assert.equal(d.events.length, 0);
});

test('a non-owner cannot delete a legacy event by matching neither creator subject nor creator name', () => {
  const d = createMemberEvent(), id = d.events[0].id;
  delete d.events[0].hostSub;
  assert.throws(() => apply(d, { type: 'remove', id }, 'Noah', false, 'google-sub-noah', 'group-1'),
    /Only hosts or this event’s host can do that/);
  assert.equal(d.events.length, 1);
});
