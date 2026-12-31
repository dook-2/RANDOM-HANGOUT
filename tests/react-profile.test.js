import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const component = readFileSync(new URL('../src/react/WelcomeDashboard.jsx', import.meta.url), 'utf8');
const entry = readFileSync(new URL('../src/react/main.jsx', import.meta.url), 'utf8');
const pages = readFileSync(new URL('../pages.js', import.meta.url), 'utf8');
const index = readFileSync(new URL('../index-v2.html', import.meta.url), 'utf8');

test('React Profile mounts only on the profile screen and keeps the legacy fallback', () => {
  assert.match(component, /export function ProfileTab/);
  assert.match(entry, /mountProfileTab/);
  assert.match(index, /mountReactProfile\(\)/);
  assert.match(index, /rh-react-profile-root/);
  assert.match(index, /legacyProfilePage\(\)/);
  assert.match(index, /window\.rhUnmountProfile/);
  assert.match(pages, /function legacyProfilePage\(\)/);
});

test('Profile keeps allergies and food preferences as separate fields', () => {
  assert.match(component, /name="allergies"/);
  assert.match(component, /name="foodPreferences"/);
  assert.match(component, /Allergies/);
  assert.match(component, /Food preferences/);
});

test('Legacy combined food notes are explicitly unsorted and never classified as allergies', () => {
  assert.match(component, /Unsorted previous food note/);
  assert.match(component, /nothing has been assumed to be an allergy/);
  assert.match(component, /legacyFoodNoteReviewed/);
});

test('Profile updates retain the existing delegated mutation contract and avatar options', () => {
  assert.match(component, /data-type="profile_update"/);
  assert.match(component, /name="label"/);
  assert.match(component, /name="avatar"/);
  assert.match(index, /form\[data-type\]/);
  assert.match(index, /avatarOptions: AVATARS/);
});

test('Profile is unmounted before navigation replaces its React-owned subtree', () => {
  assert.match(index, /function render\(\)\{window\.rhUnmountProfile\?\.\(\)/);
});

test('Profile remains personal-account focused without group membership management props', () => {
  const profile = component.slice(component.indexOf('export function ProfileTab'), component.indexOf('export function GroupSettingsTab'));
  assert.doesNotMatch(profile, /isHost = false/);
  assert.doesNotMatch(profile, /isOwner = false/);
  assert.doesNotMatch(profile, /targets = \[\]/);
  assert.doesNotMatch(index, /targets: \(data\.members \|\| \[\]\)/);
  assert.match(profile, /Edit profile/);
});
