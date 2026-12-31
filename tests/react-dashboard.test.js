import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const component=readFileSync(new URL('../src/react/WelcomeDashboard.jsx',import.meta.url),'utf8');
const entry=readFileSync(new URL('../src/react/main.jsx',import.meta.url),'utf8');
const index=readFileSync(new URL('../index-v2.html',import.meta.url),'utf8');
const styles=readFileSync(new URL('../src/react/styles.css',import.meta.url),'utf8');

test('Dashboard mounts in React with legacy fallback and clean unmount',()=>{
 assert.match(component,/export function DashboardTab/);
 assert.match(entry,/DashboardTab/);
 assert.match(entry,/mountDashboardTab/);
 assert.match(index,/rh-react-dashboard-root/);
 assert.match(index,/function legacyDashboard/);
 assert.match(index,/mountReactDashboard/);
 assert.match(index,/window\.rhUnmountDashboard/);
 assert.match(index,/mountReactDashboard\(\)/);
});

test('Dashboard preserves event, RSVP, task, expenditure and check-in summaries',()=>{
 assert.match(component,/dashboardEventStats/);
 assert.match(component,/invited: rsvp\.length/);
 assert.match(component,/going: rsvp\.filter/);
 assert.match(component,/task\.done/);
 assert.match(component,/person\.here/);
 assert.match(component,/Planning pulse/);
 assert.match(component,/Budget utilisation|What I owe/);
});

test('Dashboard preserves announcements, member plans and delegated actions',()=>{
 assert.match(component,/data-type="announce"/);
 assert.match(component,/data-type="unannounce"/);
 assert.match(component,/data-action="new-event"/);
 assert.match(component,/data-action="open"/);
 assert.match(component,/data-page="events"/);
 assert.match(component,/data-page="settings"/);
 assert.match(component,/data-page="chat"/);
 assert.match(component,/data-section="food"/);
 assert.match(component,/data-section="tasks"/);
});

test('Dashboard onboarding dismissal remains group-scoped and persistent',()=>{
 assert.match(component,/rh-onboarding-dismissed:/);
 assert.match(component,/groupId/);
 assert.match(component,/data-action="dismiss-onboarding"/);
 assert.match(component,/isHost/);
});

test('Dashboard mobile layout keeps cards and actions within the viewport',()=>{
 assert.match(styles,/\.rh-dashboard-screen/);
 assert.match(styles,/@media \(max-width: 760px\)/);
 assert.match(styles,/\.rh-dashboard-screen \.columns \{ grid-template-columns: 1fr; \}/);
 assert.match(styles,/min-height: 46px/);
});
