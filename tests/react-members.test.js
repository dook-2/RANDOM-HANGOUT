import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const component=readFileSync(new URL('../src/react/WelcomeDashboard.jsx',import.meta.url),'utf8');
const entry=readFileSync(new URL('../src/react/main.jsx',import.meta.url),'utf8');
const index=readFileSync(new URL('../index-v2.html',import.meta.url),'utf8');
const v2=readFileSync(new URL('../v2.js',import.meta.url),'utf8');

test('Group Members renders through React and retains the complete legacy fallback',()=>{
 assert.match(component,/export function MembersTab/);
 assert.match(entry,/mountMembersTab/);
 assert.match(v2,/const legacyMembersPage = \(\) =>/);
 assert.match(v2,/function mountReactMembers\(\)/);
 assert.match(v2,/rh-react-members-root/);
 assert.match(index,/window\.mountReactMembers\?\.\(\)/);
 assert.match(index,/window\.rhUnmountMembers/);
});
test('Members list preserves win ranking, avatars and separate allergy/food-preference notes',()=>{
 assert.match(v2,/winCounts\[b\.toLowerCase\(\)\]/);
 assert.match(v2,/foodNotes:notes/);
 assert.match(component,/member\.displayName/);
 assert.match(component,/member\.avatar/);
 assert.match(component,/member\.foodNotes/);
 assert.match(v2,/Allergies: /);
 assert.match(v2,/Food preferences: /);
});
test('Host-only co-host and removal controls preserve existing delegated action contracts',()=>{
 assert.match(component,/isHost \?/);
 for(const action of ['cohost_add','cohost_remove','remove'])assert.ok(component.includes('data-manage="'+action+'"'));
 assert.match(component,/id="member-management-target"/);
 assert.match(v2,/data-manage=\"\$\{kind\}\"/);
});
test('Ownership transfer remains in a separate owner-only destructive section',()=>{
 assert.match(component,/isHost && isOwner && targets\.length/);
 assert.match(component,/ownership-management-panel/);
 assert.match(component,/data-manage="transfer"/);
 assert.match(v2,/Transfer group ownership to/);
 assert.match(v2,/confirm: 'TRANSFER'/);
});
test('Group Members unmounts before the application replaces the screen DOM',()=>{
 assert.match(index,/window\.rhUnmountMembers\?\.\(\)/);
});
