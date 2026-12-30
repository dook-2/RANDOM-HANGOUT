import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const component=readFileSync(new URL('../src/react/WelcomeDashboard.jsx',import.meta.url),'utf8');
const entry=readFileSync(new URL('../src/react/main.jsx',import.meta.url),'utf8');
const index=readFileSync(new URL('../index-v2.html',import.meta.url),'utf8');

test('Group Members is a React screen with a legacy fallback and route-scoped mount',()=>{
 assert.match(component,/export function MembersTab/);
 assert.match(entry,/mountMembersTab/);
 assert.match(index,/function membersPage\(\)[\s\S]*?rh-react-members-root/);
 assert.match(index,/function legacyMembersPage\(\)/);
 assert.match(index,/mountReactMembers\(\)/);
 assert.match(index,/window\.rhUnmountMembers/);
});

test('Member ordering and win counts preserve the existing game-win ranking',()=>{
 assert.match(index,/const scores=wins\(\)/);
 assert.match(index,/sort\(\(a,b\)=>\(scores\[b\.toLowerCase\(\)\]/);
 assert.match(component,/member\.rank/);
 assert.match(component,/member\.wins/);
});

test('Member dietary information preserves separate fields and legacy combined notes',()=>{
 assert.match(index,/allergies:String\(profile\.allergies\|\|''\)/);
 assert.match(index,/foodPreferences:String\(profile\.foodPreferences\|\|''\)/);
 assert.match(index,/legacyFoodNote:String\(profile\.diet\|\|''\)/);
 assert.match(component,/Allergies:/);
 assert.match(component,/Food preferences:/);
 assert.match(component,/Unsorted previous food note:/);
});

test('Empty member list retains the invite navigation to Group Settings',()=>{
 assert.match(component,/No members to show/);
 assert.match(component,/data-page="settings"/);
});
