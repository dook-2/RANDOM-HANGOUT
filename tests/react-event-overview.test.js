import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const component=readFileSync(new URL('../src/react/WelcomeDashboard.jsx',import.meta.url),'utf8');
const entry=readFileSync(new URL('../src/react/main.jsx',import.meta.url),'utf8');
const index=readFileSync(new URL('../index-v2.html',import.meta.url),'utf8');

test('Event overview mounts in React with the legacy renderer as fallback',()=>{
 assert.match(component,/export function EventOverviewTab/);
 assert.match(entry,/EventOverviewTab/);
 assert.match(entry,/mountEventOverviewTab/);
 assert.match(index,/rh-react-event-overview-root/);
 assert.match(index,/mountReactEventOverview/);
 assert.match(index,/legacyEventOverview\(event,eventStats\)/);
 assert.match(index,/window\.rhUnmountEventOverview/);
});

test('Event overview retains event stats, details and payment destination fields',()=>{
 for(const field of ['Invited','Going','Attended','Tasks completed','Contribution per person','Pay to · Mobile Money']) {
  assert.ok(component.includes(field) || index.includes(field), 'Missing '+field);
 }
 assert.match(index,/eventStats\.invited/);
 assert.match(index,/eventStats\.going/);
 assert.match(index,/money\(event\.fee\)/);
 assert.match(index,/event\.payToNumber\|\|event\.payToName/);
});

test('Event overview preserves copy, share, reminder, RSVP and section navigation actions',()=>{
 for(const action of ['copy','share-event','remind','confirm-rsvp','dismiss-rsvp','section']) {
  assert.ok(component.includes('data-action="'+action+'"'), 'Missing '+action);
 }
 for(const section of ['guests','budget','tasks']) assert.ok(component.includes('data-section="'+section+'"'));
 assert.match(index,/window\.rhPendingRSVP\?\.eventId===event\.id/);
});

test('Event overview progress is derived from the event task records',()=>{
 assert.match(index,/tasks\.filter\(task=>task\.done\)\.length/);
 assert.match(index,/percent:total\?done\/total\*100:0/);
 assert.match(component,/role="progressbar"/);
});
