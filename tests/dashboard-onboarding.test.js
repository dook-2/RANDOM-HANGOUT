import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');

test('signed-in accounts without groups receive create and invitation-code choices', async () => {
  const js = await read('v2.js');
  assert.match(js, /if \(!groups\.length && !pendingRSVP\?\.gid\)/);
  assert.match(js, /Welcome! What would you like to do\?/);
  assert.match(js, /data-welcome-action="create">[^<]*Start a hangout/);
  assert.match(js, /data-welcome-action="join">Join with a code/);
  assert.match(js, /placeholder="bowling-chess-dart"/);
  assert.match(js, /value="\$\{esc\(code\)\}"/);
});

test('creating the first group opens the existing event creator', async () => {
  const js = await read('v2.js');
  const html = await read('index-v2.html');
  assert.match(js, /enter\(out\.gid, openEventCreator\)/);
  assert.match(js, /groupPage = openEventCreator \? 'create' : 'dashboard'/);
  const template = html.indexOf('for="event-template-picker"');
  const details = html.indexOf('Event details', template);
  assert.ok(template >= 0 && details > template, 'template picker should precede event details');
});

test('a signed-in group with no events sees event creation, not group joining', async () => {
  const html = await read('index-v2.html');
  const v2 = await read('v2.js');
  assert.match(html, /if\(!es\.length\)return welcomeDashboard\(\)/);
  assert.match(html, /Your group is ready for its first hangout/);
  assert.match(html, /data-action="new-event">Create your first event/);
  assert.doesNotMatch(html.slice(html.indexOf('function welcomeDashboard'), html.indexOf('function onboardingChecklist')), /Join with a code|href="\/signin"/);
  assert.match(html, /mountGroupEmptyState/);
  assert.match(v2, /if \(!groups\.length && !pendingRSVP\?\.gid\)/);
  assert.match(v2, /data-welcome-action="join">Join with a code/);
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
  assert.match(money, /No expenses recorded yet[\s\S]*focus-expense-form/);
  assert.match(money, /No payments submitted yet[\s\S]*focus-payform/);
  assert.match(people, /No items yet[\s\S]*focus-item-form/);
  assert.match(people, /No tasks yet[\s\S]*focus-task-form/);
  assert.match(people, /No winners recorded yet[\s\S]*focus-game/);
});

test('welcome, checklist and empty-state layouts include compact mobile rules', async () => {
  const css = await read('ui.js');
  assert.match(css, /\.welcome-dashboard-actions\{display:grid;grid-template-columns:1fr/);
  assert.match(css, /\.onboarding-checklist-steps\{grid-template-columns:1fr/);
  assert.match(css, /\.empty-actions \.btn\{min-height:44px\}/);
});
