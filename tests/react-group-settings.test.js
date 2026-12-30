import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const component = readFileSync(new URL('../src/react/WelcomeDashboard.jsx', import.meta.url), 'utf8');
const entry = readFileSync(new URL('../src/react/main.jsx', import.meta.url), 'utf8');
const index = readFileSync(new URL('../index-v2.html', import.meta.url), 'utf8');

test('React Group Settings mounts only on its own screen and retains the legacy fallback', () => {
  assert.match(component, /export function GroupSettingsTab/);
  assert.match(entry, /mountGroupSettingsTab/);
  assert.match(index, /mountReactGroupSettings\(\)/);
  assert.match(index, /rh-react-group-settings-root/);
  assert.match(index, /legacyGroupSettingsPage\(\)/);
  assert.match(index, /window\.rhUnmountGroupSettings/);
});

test('Group name editing remains host-only and uses the existing rename form contract', () => {
  assert.match(component, /isHost \?/);
  assert.match(component, /data-type="rename"/);
  assert.match(component, /name="group"/);
  assert.match(component, /data-group-name-edit/);
  assert.match(component, /data-group-name-cancel/);
});

test('Group membership retains switch and destructive leave controls', () => {
  assert.match(component, /data-switch-groups/);
  assert.match(component, /data-leave-group/);
  assert.match(component, /group-switch-list/);
  assert.match(index, /if\(b\.hasAttribute\('data-leave-group'\)\)/);
  assert.match(index, /Leave this group\?/);
});

test('Group Settings unmounts before the host replaces its screen subtree', () => {
  assert.match(index, /function render\(\)\{window\.rhUnmountProfile\?\.\(\);window\.rhUnmountGroupSettings\?\.\(\)/);
});
