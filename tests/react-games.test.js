import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const component = readFileSync(new URL('../src/react/WelcomeDashboard.jsx', import.meta.url), 'utf8');
const entry = readFileSync(new URL('../src/react/main.jsx', import.meta.url), 'utf8');
const people = readFileSync(new URL('../people.js', import.meta.url), 'utf8');
const index = readFileSync(new URL('../index-v2.html', import.meta.url), 'utf8');

test('React Games screen mounts only in the event Games tab and retains a legacy fallback', () => {
  assert.match(component, /export function GamesTab/);
  assert.match(entry, /mountGamesTab/);
  assert.match(index, /mountReactGames\(e\)/);
  assert.match(index, /rh-react-games-root/);
  assert.match(index, /legacyGamesTab\(event\)/);
  assert.match(people, /function legacyGamesTab/);
});

test('winner recording retains game and member selection contracts', () => {
  assert.match(component, /data-type="win_add"/);
  assert.match(component, /name="game"/);
  assert.match(component, /name="winner"/);
  assert.match(index, /games: Array\.isArray\(data\.games\) \? data\.games : \[\]/);
  assert.match(index, /members: Array\.isArray\(data\.members\) \? data\.members : \[\]/);
});

test('score deletion remains restricted to hosts or the score author', () => {
  assert.match(component, /isHost \|\| score\.by === me/);
  assert.match(component, /data-type="win_del"/);
  assert.match(component, /data-sure="1"/);
});

test('members can add games and the all-time leaderboard remains visible', () => {
  assert.match(component, /data-type="game_add"/);
  assert.match(component, /All-time leaderboard/);
  assert.match(index, /Object\.entries\(wins\(\)\)/);
  assert.match(index, /displayMemberName/);
});

test('Games actions continue through the existing delegated API handlers', () => {
  for (const action of ['win_add', 'win_del', 'game_add']) {
    assert.ok(people.includes(action) || component.includes(action), 'Missing action ' + action);
  }
  assert.match(index, /form\[data-type\]/);
  assert.match(index, /if\(t\)\{const p=\{\.\.\.b\.dataset\}/);
});
