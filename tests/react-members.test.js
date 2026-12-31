import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const component=readFileSync(new URL('../src/react/WelcomeDashboard.jsx',import.meta.url),'utf8');
const entry=readFileSync(new URL('../src/react/main.jsx',import.meta.url),'utf8');
const index=readFileSync(new URL('../index-v2.html',import.meta.url),'utf8');
const v2=readFileSync(new URL('../v2.js',import.meta.url),'utf8');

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


test('Host member management is in Group Members edit mode with delegated role/removal actions',()=>{
 assert.match(component,/Edit members/);
 assert.match(component,/Save changes/);
 assert.match(component,/data-manage=\{target\.isCohost/);
 assert.match(component,/data-manage="remove" data-ref={member.name}/);
 assert.match(index,/isHost:!!data\.host/);
 assert.match(v2,/data-manage=/);
});
test('Ownership transfer remains separate, owner-only and protected by the existing confirmation',()=>{
 assert.match(component,/isHost && isOwner && targets\.length/);
 assert.match(component,/ownership-management-panel/);
 assert.match(component,/data-manage="transfer"/);
 assert.match(v2,/Transfer group ownership to/);
 assert.match(v2,/confirm: 'TRANSFER'/);
});
test('Legacy fallback retains host management when the React bundle is unavailable',()=>{
 assert.match(v2,/legacyMembersPageWithManagement/);
 assert.match(index,/legacyMembersPageWithManagement/);
});

test('Host membership controls are absent from Profile and live in Group Members edit mode',()=>{
 assert.doesNotMatch(component,/Host-only member management/);
 const profileScreen=component.slice(component.indexOf('export function ProfileTab'),component.indexOf('export function GroupSettingsTab'));
 assert.doesNotMatch(profileScreen,/ownership-management-panel/);
 assert.match(component,/Edit members/);
 assert.match(component,/Save changes/);
 assert.match(component,/rh-member-remove/);
 assert.match(component,/data-manage="remove" data-ref={member.name}/);
 assert.match(component,/isHost && isOwner && targets.length/);
 assert.match(index,/function mountReactMembers/);
 assert.doesNotMatch(index,/isHost: !!data.host,[\s\S]*?targets:/);
});
test('Member removal uses the selected row as the action target and retains confirmation',()=>{
 assert.match(v2,/b\.dataset\.ref \|\| document\.querySelector/);
 assert.match(v2,/Remove ' \+ target \+ ' from this group\?/);
});

test('Guest and RSVP screen does not expose manual guest-name invitation controls',()=>{
 const guestTab=component.slice(component.indexOf('export function GuestTab'),component.indexOf('export function BudgetTab'));
 assert.doesNotMatch(guestTab,/name="guest"|Guest name|Invite guest|focus-guest|Invite a guest/);
 assert.match(guestTab,/Ask guests to RSVP/);
});

test('Food & Items contribution action is placed with its item before the claim separator/list',()=>{
 const foodTab=component.slice(component.indexOf('export function FoodTab'),component.indexOf('export function GamesTab'));
 const action=foodTab.indexOf("{mine ? 'Update my quantity' : 'I’ll bring some'}");
 const claims=foodTab.indexOf('{claims.map((claim, index)');
 assert.ok(action >= 0 && claims > action, 'bring/update action should appear before the existing claim rows');
});

test('member removal uses a recognizable trash icon instead of the x glyph',()=>{
 assert.match(component,/className="btn danger small rh-member-remove"[\s\S]*?<svg viewBox="0 0 24 24"[\s\S]*?aria-hidden="true"><path d="M4 7h16/);
 assert.doesNotMatch(component,/className="btn danger small rh-member-remove"[\s\S]*?>\s*<span aria-hidden="true">×<\/span>/);
});
