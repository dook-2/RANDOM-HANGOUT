import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');

test('My Events is rendered by React with the existing event-card information', async () => {
  const component = await read('src/react/WelcomeDashboard.jsx');
  assert.match(component, /export function MyEvents/);
  assert.match(component, /event\\.isEventHost/);
  assert.match(component, /counts\\.invited/);
  assert.match(component, /counts\\.going/);
  assert.match(component, /eventDateLabel\\(event\\.when\\)/);
  assert.match(component, /event\\.venue \\|\\| 'Venue pending'/);
  assert.match(component, /onOpenEvent\\(event\\.id\\)/);
  assert.match(component, /onCreateEvent/);
});

test('My Events keeps the empty state and event actions wired to legacy navigation', async () => {
  const component = await read('src/react/WelcomeDashboard.jsx');
  const entry = await read('src/react/main.jsx');
  const html = await read('index-v2.html');
  assert.match(component, /No events yet/);
  assert.match(entry, /export function mountMyEvents/);
  assert.match(html, /id="rh-react-my-events-root"/);
  assert.match(html, /module\\?\\.mountMyEvents/);
  assert.match(html, /activeEvent = id/);
  assert.match(html, /groupPage = 'create'/);
  assert.match(html, /function legacyEventList\\(\\)/);
  assert.match(html, /React My Events could not load; using the legacy view/);
  assert.match(html, /window\\.rhUnmountMyEvents\\?\\./);
});

test('React My Events preserves the existing subtitle and touch-first card classes', async () => {
  const component = await read('src/react/WelcomeDashboard.jsx');
  const css = await read('polish.css');
  assert.match(component, /Manage your upcoming and past events in one place\\./);
  assert.match(component, /className="event-card"/);
  assert.match(component, /className="event-bottom"/);
  assert.match(css, /my-events-list \\.event-card/);
  assert.match(css, /@media\\(max-width:760px\\)[\\s\\S]*my-events-header/);
});
