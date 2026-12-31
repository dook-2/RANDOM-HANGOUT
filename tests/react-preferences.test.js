import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const component=readFileSync(new URL('../src/react/WelcomeDashboard.jsx',import.meta.url),'utf8');
const entry=readFileSync(new URL('../src/react/main.jsx',import.meta.url),'utf8');
const index=readFileSync(new URL('../index-v2.html',import.meta.url),'utf8');
const styles=readFileSync(new URL('../src/react/styles.css',import.meta.url),'utf8');

test('Preferences screen mounts in React and retains legacy fallback and unmount cleanup',()=>{
 assert.match(component,/export function PreferencesTab/);
 assert.match(entry,/PreferencesTab/);
 assert.match(entry,/mountPreferencesTab/);
 assert.match(index,/rh-react-preferences-root/);
 assert.match(index,/function legacyPreferencesPage/);
 assert.match(index,/mountReactPreferences/);
 assert.match(index,/window\.rhUnmountPreferences/);
 assert.match(index,/mountReactPreferences\(\)/);
});

test('Preferences preserves theme and palette controls and their delegated change handlers',()=>{
 assert.match(component,/id="theme-mode"/);
 assert.match(component,/id="palette-theme"/);
 assert.match(index,/ev\.target\.id==='theme-mode'/);
 assert.match(index,/ev\.target\.id==='palette-theme'/);
 assert.match(component,/rh-theme-mode/);
 assert.match(component,/rh-palette/);
});

test('Preferences preserves browser notification permission and alert controls',()=>{
 assert.match(component,/Notification\.permission/);
 assert.match(component,/data-action="notify"/);
 assert.match(component,/data-action="alerts-off"/);
 assert.match(component,/rh-alerts-enabled/);
 assert.match(index,/a==='notify'/);
 assert.match(index,/a==='alerts-off'/);
});

test('Preferences retains help content and clean legal links',()=>{
 assert.match(component,/How do I invite someone/);
 assert.match(component,/Where do I manage events/);
 assert.match(component,/How do alerts work/);
 assert.match(component,/How do I manage membership/);
 assert.match(component,/href="\/privacy"/);
 assert.match(component,/href="\/terms"/);
});

test('Preferences screen remains responsive on mobile',()=>{
 assert.match(styles,/\.rh-preferences-screen/);
 assert.match(styles,/@media \(max-width: 760px\)/);
 assert.match(styles,/\.rh-preferences-screen \.formgrid \{ grid-template-columns: 1fr; \}/);
});
