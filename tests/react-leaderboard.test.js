import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const component=readFileSync(new URL('../src/react/WelcomeDashboard.jsx',import.meta.url),'utf8');
const entry=readFileSync(new URL('../src/react/main.jsx',import.meta.url),'utf8');
const index=readFileSync(new URL('../index-v2.html',import.meta.url),'utf8');
const ui=readFileSync(new URL('../ui.js',import.meta.url),'utf8');

test('Leaderboard mounts as a React screen with legacy fallback and unmount lifecycle',()=>{
 assert.match(component,/export function LeaderboardTab/);
 assert.match(entry,/import WelcomeDashboard, \{[^}]*LeaderboardTab/);
 assert.match(entry,/mountLeaderboardTab/);
 assert.match(ui,/window\.legacyLeaderboardPage = legacyLeaderboardPage/);
 assert.match(ui,/window\.boardPage = \(\) => '<div id="rh-react-leaderboard-root">/);
 assert.match(index,/mountReactLeaderboard\(\)/);
 assert.match(index,/window\.rhUnmountLeaderboard/);
 assert.match(index,/legacyLeaderboardPage\?\.\(\)/);
});

test('Leaderboard event, game and year filters use controlled React inputs and preserve filter state',()=>{
 for(const id of ['board-event','board-game','board-year'])assert.ok(component.includes('id="'+id+'"'));
 assert.match(component,/onFilterChange\('event'/);
 assert.match(component,/onFilterChange\('game'/);
 assert.match(component,/onFilterChange\('year'/);
 assert.match(ui,/window\.rhSetLeaderboardFilter/);
 assert.match(ui,/board-event':'event','board-game':'game','board-year':'year/);
 assert.match(ui,/ev\.target\.dataset\.reactFilter === 'true'/);
 for(const id of ['board-event','board-game','board-year'])assert.ok(component.includes('id="'+id+'" data-react-filter="true"'));
});

test('Leaderboard keeps existing win and attendance calculations and ranking order',()=>{
 assert.match(ui,/events\.flatMap\(event\s*=>\s*event\.scores\)/);
 assert.match(ui,/score\.winner === name && \(!boardGame \|\| score\.game === boardGame\)/);
 assert.match(ui,/event\.rsvp\.some\(rsvp => rsvp\.n === name && rsvp\.here\)/);
 assert.match(ui,/sort\(\(a,b\)=>b\.wins-a\.wins\|\|b\.attended-a\.attended\)/);
});

test('Leaderboard root is unmounted before the legacy renderer replaces the application',()=>{
 assert.match(index,/window\.rhUnmountRandomizer\?\.\(\);window\.rhUnmountLeaderboard\?\.\(\)/);
});
