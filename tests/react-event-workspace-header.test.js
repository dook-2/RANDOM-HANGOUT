import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const component=readFileSync(new URL('../src/react/WelcomeDashboard.jsx',import.meta.url),'utf8');
const entry=readFileSync(new URL('../src/react/main.jsx',import.meta.url),'utf8');
const index=readFileSync(new URL('../index-v2.html',import.meta.url),'utf8');
const ui=readFileSync(new URL('../ui.js',import.meta.url),'utf8');
const styles=readFileSync(new URL('../src/react/styles.css',import.meta.url),'utf8');

test('Event workspace header is a React component with a legacy-first fallback',()=>{
 assert.match(component,/export function EventWorkspaceHeader/);
 assert.match(entry,/EventWorkspaceHeader/);
 assert.match(entry,/export function mountEventWorkspaceHeader/);
 assert.match(index,/rh-react-event-workspace-header-root/);
 assert.match(index,/function eventWorkspace\(e\)/);
 assert.match(index,/mountReactEventWorkspaceHeader\(\)/);
 assert.match(index,/window\.rhUnmountEventWorkspaceHeader/);
 assert.match(index,/keeping the legacy header/);
});

test('React event workspace preserves all ten delegated section actions and active state',()=>{
 for(const key of ['overview','guests','budget','food','games','tasks','polls','media','review','settings']){
  assert.ok(component.includes("['"+key+"'"),key);
 }
 assert.match(component,/data-action="section"/);
 assert.match(component,/data-section=\{key\}/);
 assert.match(component,/aria-pressed=\{activeSection === key\}/);
 assert.match(index,/data-action="section" data-section=/);
});

test('React header restores horizontal tab position after replacing the fallback markup',()=>{
 assert.match(entry,/target\.querySelector\('\.tabs'\)\?\.scrollLeft/);
 assert.match(component,/initialScrollLeft/);
 assert.match(component,/strip\.scrollLeft = initialScrollLeft/);
 assert.match(ui,/const previousTabs = \$\('#app \.tabs'\)/);
 assert.match(ui,/const previousScrollLeft = previousTabs\?\.scrollLeft \|\| 0/);
 assert.match(ui,/tabs\.scrollLeft = previousScrollLeft/);
});

test('tab auto-reveal remains scoped to group, event and section changes',()=>{
 assert.ok(ui.includes("const contextKey = [auth?.gid || '', activeEvent || '', section || ''].join(':')"));
 assert.match(ui,/if \(tabKey === lastAutoScrolledTab\) return/);
 assert.match(ui,/tabs\.scrollBy\(\{ left: delta, behavior: 'smooth' \}\)/);
});

test('React event workspace header retains mobile-safe widths and tap targets',()=>{
 assert.match(styles,/#rh-react-event-workspace-header-root \{ width: 100%; min-width: 0; \}/);
 assert.match(styles,/@media \(max-width: 760px\)[\s\S]*?#rh-react-event-workspace-header-root \.tab \{ min-height: 44px/);
});
