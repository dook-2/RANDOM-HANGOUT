import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const component=readFileSync(new URL('../src/react/WelcomeDashboard.jsx',import.meta.url),'utf8');
const entry=readFileSync(new URL('../src/react/main.jsx',import.meta.url),'utf8');
const index=readFileSync(new URL('../index-v2.html',import.meta.url),'utf8');
const styles=readFileSync(new URL('../src/react/styles.css',import.meta.url),'utf8');

test('Event settings screen mounts in React with a legacy fallback and clean unmount',()=>{
 assert.match(component,/export function EventSettingsTab/);
 assert.match(entry,/EventSettingsTab/);
 assert.match(entry,/mountEventSettingsTab/);
 assert.match(index,/rh-react-event-settings-root/);
 assert.match(index,/mountReactEventSettings/);
 assert.match(index,/legacyEventSettings\(event,host\)/);
 assert.match(index,/window\.rhUnmountEventSettings/);
});

test('Event lifecycle and edit forms retain existing delegated form contracts',()=>{
 for(const type of ['lifecycle','edit']) assert.ok(component.includes('data-type="'+type+'"'));
 for(const name of ['status','title','when','venue','fee','cap','deadline','payToNumber','payToName','notes','map']) assert.ok(component.includes('name="'+name+'"') || component.includes('name={name}'), 'Missing '+name);
 assert.match(component,/Update status/);
 assert.match(component,/Save event details/);
});

test('Event reuse and deletion actions remain host-only and delegated',()=>{
 for(const type of ['template','clone','remove']) assert.ok(component.includes('data-type="'+type+'"'));
 assert.match(component,/isHost &&/);
 assert.match(index,/!!event\.canManage\|\|!!event\.isEventHost/);
});

test('Event date and RSVP pickers preserve the existing date-picker DOM contract',()=>{
 assert.match(component,/data-date-picker-wrap/);
 assert.match(component,/data-picker-trigger/);
 assert.match(component,/data-picker-panel/);
 assert.match(component,/data-mode=\{mode\}/);
});

test('Event settings controls adapt to mobile widths',()=>{
 assert.match(styles,/\.rh-event-settings-screen/);
 assert.match(styles,/@media \(max-width: 600px\)/);
});
