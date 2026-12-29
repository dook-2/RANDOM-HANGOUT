import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');

test('React onboarding is an isolated, explicitly mounted screen', async () => {
  const entry = await read('src/react/main.jsx');
  const component = await read('src/react/WelcomeDashboard.jsx');
  const legacy = await read('index-v2.html');

  assert.match(entry, /export function mountOnboarding/);
  assert.match(entry, /createRoot\(target\)/);
  assert.match(component, /onCreateGroup/);
  assert.match(component, /onJoinGroup/);
  assert.match(component, /initialInviteCode/);
  assert.match(component, /aria-live="polite"/);
  assert.doesNotMatch(legacy, /react-onboarding-root/);
});

test('React onboarding keeps accessible labels and mobile-sized controls', async () => {
  const component = await read('src/react/WelcomeDashboard.jsx');
  const css = await read('src/react/styles.css');

  assert.match(component, /htmlFor="rh-create-group-name"/);
  assert.match(component, /htmlFor="rh-invite-code"/);
  assert.match(css, /min-height: 44px/);
  assert.match(css, /@media \(max-width: 540px\)/);
});

test('React group-empty state offers event creation without invitation joining', async () => {
  const component = await read('src/react/WelcomeDashboard.jsx');
  const entry = await read('src/react/main.jsx');
  assert.match(component, /export function GroupEmptyState/);
  assert.match(component, /Your group is ready for its first hangout/);
  assert.match(component, /Create your first event/);
  const emptyState = component.slice(component.indexOf('export function GroupEmptyState'), component.indexOf('export function GroupPicker'));
  assert.doesNotMatch(emptyState, /Join with a code|invitation code/);
  assert.match(entry, /export function mountGroupEmptyState/);
});

test('React membership and group picker mount through explicit adapters', async () => {
  const entry = await read('src/react/main.jsx');
  const component = await read('src/react/WelcomeDashboard.jsx');
  const css = await read('src/react/styles.css');
  assert.match(entry, /export function mountMembership/);
  assert.match(entry, /export function mountGroupPicker/);
  assert.match(component, /export function GroupPicker/);
  assert.match(css, /\.rh-react-group-option/);
});

test('React invite join flow preserves the explicit invitation intent', async () => {
  const component = await read('src/react/WelcomeDashboard.jsx');
  const entry = await read('src/react/main.jsx');
  assert.match(component, /export function InviteJoin/);
  assert.match(component, /Join the group for this event/);
  assert.match(component, /Back to my groups/);
  assert.match(entry, /export function mountInviteJoin/);
});

test('group picker includes a create-group flow and displays the ten-group cap', async () => {
  const component = await read('src/react/WelcomeDashboard.jsx');
  const picker = component.slice(component.indexOf('export function GroupPicker'), component.indexOf('export function InviteJoin'));
  assert.match(picker, /Create a new group/);
  assert.match(picker, /createdGroupCount/);
  assert.match(picker, /groupCreationLimit/);
  assert.match(picker, /You have reached the limit/);
});


test('React My Events owns its list subtree and delegates event navigation', async () => {
  const component = await read('src/react/MyEvents.jsx');
  const entry = await read('src/react/main.jsx');
  const legacy = await read('index-v2.html');
  const listRenderer = legacy.slice(legacy.indexOf('function eventList'), legacy.indexOf('function calendarPage'));

  assert.match(component, /export default function MyEvents/);
  assert.match(component, /items\.map\(event =>/);
  assert.match(component, /onOpenEvent\(event\.id\)/);
  assert.match(component, /onCreateEvent/);
  assert.match(component, /aria-labelledby="my-events-title"/);
  assert.match(entry, /export function mountMyEvents/);
  assert.match(entry, /export function unmountMyEvents/);
  assert.match(entry, /myEventsRoot\?\.unmount\(\)/);
  assert.match(listRenderer, /rh-react-my-events-root/);
  assert.doesNotMatch(listRenderer, /eventCard/);
  assert.match(legacy, /onOpenEvent:id=>\{activeEvent=id;section='overview';render\(\)\}/);
});

test('React My Events preserves RSVP counts, waitlist exclusions and status styling', async () => {
  const component = await read('src/react/MyEvents.jsx');
  const css = await read('polish.css');
  assert.match(component, /rsvp\.filter\(person => person\.s === 'going' && !waitlist\.has\(person\.n\)\)/);
  assert.match(component, /status === 'confirmed' \|\| status === 'completed'/);
  assert.match(component, /status === 'cancelled'/);
  assert.match(css, /my-events-create\{min-height:46px/);
  assert.match(css, /my-events-create\{width:100%;min-height:48px/);
});


test('React My Events root is cleaned up when the host leaves the screen', async () => {
  const entry = await read('src/react/main.jsx');
  const legacy = await read('index-v2.html');
  assert.match(entry, /export function unmountMyEvents/);
  assert.match(legacy, /function unmountReactMyEvents\(\)/);
  assert.match(legacy, /function login\(\)\{unmountReactMyEvents\(\)/);
  assert.match(legacy, /if\(!target\?\.isConnected\)\{module\?\.unmountMyEvents\?\.\(\);return\}/);
});
