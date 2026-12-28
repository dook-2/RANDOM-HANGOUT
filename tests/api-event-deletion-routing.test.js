import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { apply } from '../api/_core-v2.js';
import { isMemberRemovalRequest } from '../api/_app-routing-v2.js';

test('API routes remove with ref to member removal, but remove with id and no ref to event deletion', async () => {
  assert.equal(isMemberRemovalRequest({ type: 'remove', ref: 'Noah' }), true);
  assert.equal(isMemberRemovalRequest({ type: 'remove', id: 'event-1' }), false);

  const handler = await readFile(new URL('../api/app-v2.js', import.meta.url), 'utf8');
  assert.match(handler, /isMemberRemovalRequest\(b\)/);
  assert.match(handler, /import \{ isMemberRemovalRequest \} from '\.\/_app-routing-v2\.js'/);
});

test('event deletion is allowed for the event host but denied to an unrelated member', () => {
  const d = { events: [], chat: [], members: {} };
  apply(d, { type: 'event', title: 'Test event', when: '2027-01-10T14:00', venue: 'Kumasi' },
    'Maya', false, 'google-sub-maya', 'group-1');
  const eventId = d.events[0].id;
  assert.throws(() => apply(d, { type: 'remove', id: eventId },
    'Noah', false, 'google-sub-noah', 'group-1'), /Only hosts or this event’s host can do that/);
  assert.equal(d.events.length, 1);

  apply(d, { type: 'remove', id: eventId },
    'Maya', false, 'google-sub-maya', 'group-1');
  assert.equal(d.events.length, 0);
});
