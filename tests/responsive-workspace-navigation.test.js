import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');

test('desktop workspace keeps a sticky independently scrolling sidebar and wrapped event tabs', async () => {
  const css = await read('polish.css');
  assert.match(css, /@media\(min-width:761px\)[\s\S]*?\.sidebar\{[\s\S]*?position:sticky!important[\s\S]*?overflow-y:auto/);
  assert.match(css, /\.tabs\{display:flex!important;flex-wrap:wrap!important;overflow:visible!important/);
  assert.match(css, /\.task-row-actions>details\.task-edit\{grid-column:2;grid-row:1/);
});

test('mobile event tabs provide a trailing swipe affordance and upload controls are styled', async () => {
  const css = await read('polish.css');
  assert.match(css, /\.tabs::after/);
  assert.match(css, /file-selector-button/);
});

test('workspace navigation writes history state and restores it on browser Back', async () => {
  const js = await read('ui.js');
  assert.match(js, /history\.pushState\(next/);
  assert.match(js, /window\.addEventListener\('popstate'/);
  assert.match(js, /activeEvent = state\.activeEvent \|\| null/);
});

test('switching groups selects the dashboard as the active workspace route', async () => {
  const js = await read('ui.js');
  assert.match(js, /target\.hasAttribute\('data-switch-gid'\)[\s\S]*?groupPage = 'dashboard'/);
  assert.match(js, /history\.replaceState\(routeSnapshot\(\), '', '\/dashboard'\)/);
});

test('ownership transfer is separated from routine member actions', async () => {
  const js = await read('v2.js');
  assert.match(js, /ownership-management-panel/);
  assert.match(js, /member-management-actions/);
  const actions = js.match(/member-management-actions\">([^<]*)/);
  assert.doesNotMatch(js, /member-management-actions[\s\S]{0,500}act\('transfer'/);
});


test('mobile budget plan gives quantity a dedicated readable column', async () => {
  const css = await read('polish.css');
  const money = await read('money.js');
  assert.match(money, /'budget-plan-table'\)/);
  assert.match(css, /\.budget-plan-table tbody tr\{[\s\S]*?grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
  assert.match(css, /\.budget-plan-table td:nth-child\(3\)/);
  assert.match(css, /\.budget-plan-table td\[data-label\]:not\(:first-child\)::before/);
});


test('mobile event tab auto-scroll only reacts to active-tab changes and reveals the nearest edge', async () => {
  const js = await read('ui.js');
  assert.match(js, /let lastAutoScrolledTab = null/);
  assert.ok(js.includes('const contextKey = ['));
  assert.ok(js.includes("activeEvent || '', section || ''"));
  assert.match(js, /if \(tabKey === lastAutoScrolledTab\) return/);
  assert.match(js, /tabKey = contextKey \+ ':'/);
  assert.match(js, /item\.left < leftInset \+ safeGap/);
  assert.match(js, /item\.right > rightInset - safeGap/);
  assert.match(js, /tabs\.scrollBy\(\{ left: delta, behavior: 'smooth' \}\)/);
  assert.doesNotMatch(js, /tabs\.scrollTo\(\{ left: Math\.max\(0, activeTab\.offsetLeft/);
});


test('event tab selection preserves visible page context and reveals the tab strip only when off-screen', async () => {
  const js = await read('index-v2.html');
  assert.match(js, /const previousScrollY=window\.scrollY/);
  assert.match(js, /const tabsVisible=!!tabRect&&tabRect\.bottom>0&&tabRect\.top<window\.innerHeight/);
  assert.match(js, /if\(tabsVisible\)window\.scrollTo\(0,previousScrollY\)/);
  assert.match(js, /nextTabs\.scrollIntoView\(\{block:'nearest',behavior:'smooth'\}\)/);
});


test('event tab horizontal scroll position survives unrelated app redraws', async () => {
  const js = await read('ui.js');
  assert.match(js, /const previousTabs = \$\('#app \.tabs'\)/);
  assert.match(js, /const previousScrollLeft = previousTabs\?\.scrollLeft \|\| 0/);
  assert.match(js, /const previousContext = \[auth\?\.gid \|\| '', activeEvent \|\| '', section \|\| ''\]\.join\(': '\)/);
  assert.match(js, /if \(tabs && previousTabs && previousContext === nextContext && previousActive === nextActive\)/);
  assert.match(js, /tabs\.scrollLeft = previousScrollLeft/);
});
