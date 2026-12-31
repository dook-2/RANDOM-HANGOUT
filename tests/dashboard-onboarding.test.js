import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');

test('accounts without group memberships receive the React create/join flow', async () => {
  const js = await read('v2.js');
  const component = await read('src/react/WelcomeDashboard.jsx');
  const entry = await read('src/react/main.jsx');
  assert.match(js, /if \(!groups\.length\)/);
  assert.match(js, /module\.mountMembership\(target/);
  assert.match(js, /initialInviteCode: code/);
  assert.match(component, /Join with a code/);
  assert.match(component, /onCreateGroup/);
  assert.match(component, /onJoinGroup/);
  assert.match(entry, /export function mountMembership/);
});
test('the Group settings Switch group action navigates to the React group selection page', async () => {
  const html = await read('index-v2.html');
  assert.ok(html.includes("if(b.hasAttribute('data-switch-groups')){location.assign('/signin');return}"));
  assert.doesNotMatch(html, /if\(b\.hasAttribute\('data-switch-groups'\)\)\{\$\('#group-switch-list'\)/);
});

test('switching groups always opens the picker, including for one group, with a create option', async () => {
  const js = await read('v2.js');
  const component = await read('src/react/WelcomeDashboard.jsx');
  const entry = await read('src/react/main.jsx');
  assert.equal(js.includes('if (groups.length === 1)'), false);
  assert.ok(js.includes('module.mountGroupPicker'));
  assert.ok(js.includes('createdGroupCount: Number(me.createdGroupCount)'));
  assert.match(component, /export function GroupPicker/);
  const picker = component.slice(component.indexOf('export function GroupPicker'), component.indexOf('export function InviteJoin'));
  assert.match(picker, /Create a new group/);
  assert.match(picker, /onCreateGroup/);
  assert.match(picker, /groupCreationLimit/);
  assert.match(picker, /if \(atLimit\)/);
  assert.doesNotMatch(picker, /Groups created:|You have reached the limit/);
  assert.match(entry, /export function mountGroupPicker/);
});

test('group creation is capped at ten groups per account on the server', async () => {
  const api = await read('api/app-v2.js');
  assert.ok(api.includes('count(*)::int as n from hg2_groups where owner = ${me.sub}'));
  assert.ok(api.includes('n >= 10'));
  assert.ok(api.includes('You can create up to 10 groups'));
  assert.ok(api.includes('groupCreationLimit: 10'));
});

test('event RSVP invitations retain a join path when the user belongs to a different group', async () => {
  const js = await read('v2.js');
  const component = await read('src/react/WelcomeDashboard.jsx');
  assert.match(js, /module\.mountInviteJoin/);
  assert.match(component, /Join the group for this event/);
});

test('creating the first group opens the existing event creator', async () => {
  const js = await read('v2.js');
  const html = await read('index-v2.html');
  assert.match(js, /enter\(out\.gid, true\)/);
  assert.match(js, /groupPage = openEventCreator \? 'create' : 'dashboard'/);
  const template = html.indexOf('for="event-template-picker"');
  const details = html.indexOf('Event details', template);
  assert.ok(template >= 0 && details > template, 'template picker should precede event details');
});

test('a signed-in group with no events sees event creation, not group joining', async () => {
  const html = await read('index-v2.html');
  const v2 = await read('v2.js');
  assert.match(html, /if\(!es\.length&&!data\.hasCreatedEvent\)return welcomeDashboard\(\)/);
  assert.match(html, /Your group is ready for its first hangout/);
  assert.match(html, /data-action="new-event">Create your first event/);
  assert.doesNotMatch(html.slice(html.indexOf('function welcomeDashboard'), html.indexOf('function onboardingChecklist')), /Join with a code|href="\/signin"/);
  assert.match(html, /mountGroupEmptyState/);
  assert.match(v2, /if \(!groups\.length\)/);
  assert.match(v2, /module\.mountMembership/);
  const membership = await read('src/react/WelcomeDashboard.jsx');
  assert.match(membership, /Join with a code/);
});

test('host checklist is group-scoped, dismissible and links to existing features', async () => {
  const html = await read('index-v2.html');
  assert.match(html, /rh-onboarding-dismissed:/);
  assert.match(html, /data-action="dismiss-onboarding"/);
  assert.match(html, /data-page="settings"/);
  assert.match(html, /data-section="food"/);
  const ui = await read('ui.js');
  assert.match(ui, /section = target\.dataset\.section \|\| 'overview'/);
  assert.match(html, /data-page="chat"/);
  assert.ok(html.includes('No other groups linked') && html.includes('Join or create a group'));
  const v2 = await read('v2.js');
  assert.ok(v2.includes('No other members to manage yet') && v2.includes('Open invitations'));
  assert.match(html, /if\(!data\.host\|\|!\(data\.events\|\|\[\]\)\.length\)return ''/);
});

test('finance and event-planning empty states explain the section and offer next steps', async () => {
  const money = await read('money.js');
  const people = await read('people.js');
  assert.match(money, /No budget items yet[\s\S]*focus-budget-form/);
  assert.match(money, /No expenses recorded yet[\s\S]*Record an expense below/);
  assert.match(money, /No payments submitted yet[\s\S]*Submit a payment below/);
  assert.match(people, /No items yet[\s\S]*Add an item below/);
  assert.match(money, /details class=\"rh-entry-form\"/);
  assert.match(people, /details class=\"rh-entry-form\"/);
  assert.match(people, /No tasks yet[\s\S]*focus-task-form/);
  assert.match(people, /No winners recorded yet[\s\S]*focus-game/);
});

test('welcome, checklist and empty-state layouts include compact mobile rules', async () => {
  const css = await read('ui.js');
  assert.match(css, /\.welcome-dashboard-actions\{display:grid;grid-template-columns:1fr/);
  assert.match(css, /\.onboarding-checklist-steps\{grid-template-columns:1fr/);
  assert.match(css, /\.empty-actions \.btn\{min-height:44px\}/);
});
