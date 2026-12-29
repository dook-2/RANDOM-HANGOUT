import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { apply } from '../api/_core-v2.js';

test('a group keeps event history after an event is deleted', () => {
  const data = { name: 'Weekend crew', members: {}, events: [] };
  apply(data, { type: 'event', title: 'First hangout', when: '2027-01-10T14:00', venue: 'Kumasi' },
    'Maya', true, 'google-sub-maya', 'group-1');
  assert.equal(data.hasCreatedEvent, true);
  const eventId = data.events[0].id;

  apply(data, { type: 'remove', id: eventId },
    'Maya', true, 'google-sub-maya', 'group-1');
  assert.equal(data.events.length, 0);
  assert.equal(data.hasCreatedEvent, true);
});

test('existing and archived events count as prior group activity', async () => {
  const api = await readFile(new URL('../api/app-v2.js', import.meta.url), 'utf8');
  assert.match(api, /hasCreatedEvent:\s*!!d\.hasCreatedEvent\s*\|\|\s*\(d\.events\s*\|\|\s*\[\]\)\.length\s*>\s*0/);
  const core = await readFile(new URL('../api/_core-v2.js', import.meta.url), 'utf8');
  assert.match(core, /d\.hasCreatedEvent\s*=\s*true/);
});

test('My Events uses a concise subtitle and the first-hangout screen is history-gated', async () => {
  const html = await readFile(new URL('../index-v2.html', import.meta.url), 'utf8');
  const reactEvents = await readFile(new URL('../src/react/MyEvents.jsx', import.meta.url), 'utf8');
  assert.match(html, /if\(!es\.length&&!data\.hasCreatedEvent\)return welcomeDashboard\(\)/);
  assert.match(reactEvents, /Manage your upcoming and past events in one place\./);
  assert.doesNotMatch(html, /Every event has its own guests, finances, tasks and conversations\./);
  assert.match(html, /No open tasks yet/);
  const css = await readFile(new URL('../polish.css', import.meta.url), 'utf8');
  assert.match(css, /My Events: clearer page hierarchy and touch-first event cards/);
  assert.match(css, /@media\(max-width:760px\)[\s\S]*my-events-header/);
});
