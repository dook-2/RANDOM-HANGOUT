import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const component=readFileSync(new URL('../src/react/WelcomeDashboard.jsx',import.meta.url),'utf8');
const entry=readFileSync(new URL('../src/react/main.jsx',import.meta.url),'utf8');
const index=readFileSync(new URL('../index-v2.html',import.meta.url),'utf8');
const styles=readFileSync(new URL('../src/react/styles.css',import.meta.url),'utf8');

test('Create Event is mounted through React with a legacy fallback and clean unmount',()=>{
 assert.match(component,/export function CreateEventTab/);
 assert.match(entry,/CreateEventTab/);
 assert.match(entry,/mountCreateEventTab/);
 assert.match(index,/rh-react-create-event-root/);
 assert.match(index,/mountReactCreateEvent/);
 assert.match(index,/legacyCreateEvent\(\)/);
 assert.match(index,/window\.rhUnmountCreateEvent/);
 assert.match(index,/mountReactCreateEvent\(\)/);
});

test('Create Event preserves the delegated event submission contract and all field names',()=>{
 assert.match(component,/<form data-type="event" data-id="">/);
 for(const name of ['template','title','when','venue','fee','cap','payToNumber','payToName','notes']) assert.match(component,new RegExp('name="'+name+'"'));
 assert.match(component,/Create event workspace/);
 assert.match(index,/if\(type==='event'\)payload\.templateSelection=JSON\.stringify\(selectedEventTemplate\(f\)\)/);
 assert.match(index,/request\(\{\.\.\.payload,type,id:f\.dataset\.id\}\)/);
});

test('Template preview keeps the existing DOM contract and selected template logic',()=>{
 assert.match(component,/id="event-template-picker"/);
 assert.match(component,/id="event-template-preview"/);
 assert.match(index,/function updateEventTemplatePreview/);
 assert.match(index,/function selectedEventTemplate/);
 assert.match(index,/data-template-kind/);
 assert.match(index,/data-template-qty/);
 assert.match(index,/event-template-picker/);
});

test('Create Event date control retains the existing custom date-picker hooks',()=>{
 assert.match(component,/data-date-picker-wrap/);
 assert.match(component,/data-picker-trigger/);
 assert.match(component,/data-picker-panel/);
 assert.match(component,/name="when"/);
});

test('Create Event layout is responsive and form actions remain touch-friendly',()=>{
 assert.match(styles,/\.rh-create-event-screen/);
 assert.match(styles,/@media \(max-width: 600px\)/);
 assert.match(styles,/min-height: 46px/);
});
