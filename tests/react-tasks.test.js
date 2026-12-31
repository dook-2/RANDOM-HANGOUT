import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');

test('React Tasks preserves task status, assignment, due date and edit/delete controls', async () => {
  const component = await read('src/react/WelcomeDashboard.jsx');
  assert.match(component, /export function TaskTab/);
  assert.match(component, /data-type="done"/);
  assert.match(component, /data-type="task_save"/);
  assert.match(component, /data-type="task_del"/);
  assert.match(component, /dueDatePicker\(task\.due \|\| ''\)/);
  assert.match(component, /task\.assignee \? 'Assigned to '/);
});

test('Task assignments remain limited to guests with Going or Maybe RSVPs', async () => {
  const component = await read('src/react/WelcomeDashboard.jsx');
  assert.match(component, /\['going', 'maybe'\]\.includes\(person\.s\)/);
  assert.match(component, /new Set\(/);
  assert.match(component, /sort\(\(a, b\) => a\.localeCompare\(b\)\)/);
});

test('Task editing permissions, empty state and host-only task creation are preserved', async () => {
  const component = await read('src/react/WelcomeDashboard.jsx');
  assert.match(component, /const canEdit = isHost \|\| task\.by === me/);
  assert.match(component, /data-type="task" data-id=\{event\.id\}/);
  assert.match(component, /No tasks yet/);
  assert.match(component, /The event host manages and assigns tasks/);
});

test('Task tab mounts only inside the Tasks section and keeps the legacy fallback', async () => {
  const html = await read('index-v2.html');
  const people = await read('people.js');
  const entry = await read('src/react/main.jsx');
  assert.match(html, /window\.rhUnmountTasks\?\./);
  assert.match(html, /mountReactTasks\(e\)/);
  assert.match(html, /function mountReactTasks\(event\)/);
  assert.match(html, /module\?\.mountTaskTab/);
  assert.match(people, /function legacyTasksTab\(e\)/);
  assert.match(people, /id="rh-react-tasks-root"/);
  assert.match(entry, /export function mountTaskTab/);
});

test('Task assignment and due-date controls use the modern workspace control styles', async () => {
  const component = await read('src/react/WelcomeDashboard.jsx');
  assert.match(component, /rh-choice-picker/);
  assert.match(component, /data-choice-value/);
  assert.match(component, /data-date-picker-wrap data-mode=\"date\"/);
});
