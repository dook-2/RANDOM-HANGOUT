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
