import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');

test('React Calendar preserves event sorting, date, venue, status and reminder affordances', async () => {
  const component = await read('src/react/WelcomeDashboard.jsx');
  assert.match(component, /export function Calendar/);
  assert.match(component, /\.sort\(\(a, b\) => String\(a\.when \|\| ''\)/);
  assert.match(component, /calendarDate\(event\.when\)/);
  assert.match(component, /event\.venue \|\| 'Venue pending'/);
  assert.match(component, /data-action="remind"/);
  assert.match(component, /calendarStatusClass\(status\)/);
});

test('Calendar reminder remains delegated to the existing host action handler', async () => {
  const component = await read('src/react/WelcomeDashboard.jsx');
  const html = await read('index-v2.html');
  assert.match(component, /data-action="remind" data-id=\{event\.id\}/);
  assert.match(html, /if\(a==='remind'\)\{addReminder\(data\.events\.find\(e=>e\.id===id\)\);return\}/);
});

test('Calendar has an empty state, create-event callback and legacy runtime fallback', async () => {
  const component = await read('src/react/WelcomeDashboard.jsx');
  const entry = await read('src/react/main.jsx');
  const html = await read('index-v2.html');
  assert.match(component, /No events scheduled/);
  assert.match(component, /onCreateEvent/);
  assert.match(entry, /export function mountCalendar/);
  assert.match(html, /id="rh-react-calendar-root"/);
  assert.match(html, /function legacyCalendarPage\(\)/);
  assert.match(html, /React Calendar could not load; using the legacy view/);
  assert.match(html, /window\.rhUnmountCalendar\?\./);
});
