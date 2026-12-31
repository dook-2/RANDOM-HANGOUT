import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');

test('React Guests preserves RSVP states, waitlist position and self-service controls', async () => {
  const component = await read('src/react/WelcomeDashboard.jsx');
  assert.match(component, /export function GuestTab/);
  assert.match(component, /labels\[person\.s\]/);
  assert.match(component, /Waitlist #/);
  const guestTab = component.slice(component.indexOf("export function GuestTab"), component.indexOf("export function BudgetTab"));
  assert.doesNotMatch(guestTab, /data-type="invite"|name="guest"|Guest name|Invite guest/);
  assert.match(component, /data-type="rsvp"/);
  assert.match(component, /data-type="guest_del"/);
  assert.match(component, /data-type="plus"/);
  assert.match(component, /data-type="diet"/);
});

test('React Guests preserves check-in eligibility and host-only check-in controls', async () => {
  const component = await read('src/react/WelcomeDashboard.jsx');
  assert.match(component, /person\.here \|\| \(person\.s === 'going' && !waitlist\.includes\(person\.n\)\)/);
  assert.match(component, /data-type="checkin"/);
  assert.match(component, /isHost\s*\?/);
  assert.match(component, /Nobody is marked as going yet/);
});

test('Guest list migration mounts only inside the Guests tab and retains legacy fallback', async () => {
  const html = await read('index-v2.html');
  const people = await read('people.js');
  const entry = await read('src/react/main.jsx');
  assert.match(html, /window\.rhUnmountGuests\?\./);
  assert.match(html, /mountReactGuests\(e\)/);
  assert.match(html, /function mountReactGuests\(event\)/);
  assert.match(html, /module\?\.mountGuestTab/);
  assert.match(people, /function legacyGuestsTab\(e\)/);
  assert.match(people, /id="rh-react-guests-root"/);
  assert.match(entry, /export function mountGuestTab/);
});
