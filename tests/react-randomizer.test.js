import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const component = readFileSync(new URL('../src/react/WelcomeDashboard.jsx', import.meta.url), 'utf8');
const entry = readFileSync(new URL('../src/react/main.jsx', import.meta.url), 'utf8');
const index = readFileSync(new URL('../index-v2.html', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../src/react/styles.css', import.meta.url), 'utf8');

test('Gallery and Members mount adapters import their React components', () => {
  assert.match(entry, /import WelcomeDashboard, \{[^}]*GalleryTab, MembersTab/);
  assert.match(entry, /root\.render\(<GalleryTab/);
  assert.match(entry, /root\.render\(<MembersTab/);
});

test('Randomizer mounts as an isolated React screen with a legacy fallback', () => {
  assert.match(component, /export function RandomizerTab/);
  assert.match(entry, /mountRandomizerTab/);
  assert.match(index, /groupPage==='randomizer'\?randomizerPage\(\)/);
  assert.match(index, /mountReactRandomizer\(\)/);
  assert.match(index, /window\.rhUnmountRandomizer/);
  assert.match(index, /legacyRandomizerPage\(\)/);
});

test('Randomizer preserves the existing delegated form contract', () => {
  assert.match(component, /data-type="randomize"/);
  assert.match(component, /name="ideas"/);
  assert.match(component, /id="msg"/);
  assert.match(index, /if\(type==='randomize'\)/);
  assert.ok(index.includes("payload.ideas.split(',')"));
});

test('Randomizer provides a labelled input, mobile-sized action and accessible result status', () => {
  assert.match(component, /htmlFor="randomizer-ideas"/);
  assert.match(component, /id="randomizer-ideas"/);
  assert.match(component, /role="status"/);
  assert.match(component, /aria-live="polite"/);
  assert.match(styles, /\.rh-randomizer-form \.btn \{ min-height: 44px;/);
});

test('Randomizer unmounts before navigation replaces its React-owned screen', () => {
  assert.match(index, /window\.rhUnmountMembers\?\.\(\);window\.rhUnmountRandomizer\?\.\(\)/);
});
