import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const component=readFileSync(new URL('../src/react/WelcomeDashboard.jsx',import.meta.url),'utf8');
const entry=readFileSync(new URL('../src/react/main.jsx',import.meta.url),'utf8');
const index=readFileSync(new URL('../index-v2.html',import.meta.url),'utf8');
const styles=readFileSync(new URL('../src/react/styles.css',import.meta.url),'utf8');
const extra=readFileSync(new URL('../api/_extra.js',import.meta.url),'utf8');

test('Polls screen mounts through React and retains a legacy fallback',()=>{
 assert.match(component,/export function PollsTab/);
 assert.match(entry,/PollsTab/);
 assert.match(entry,/mountPollsTab/);
 assert.match(index,/rh-react-polls-root/);
 assert.match(index,/mountReactPolls/);
 assert.match(index,/legacyPollsTab\(event,host\)/);
 assert.match(index,/window\.rhUnmountPolls/);
});

test('Poll voting preserves single/multiple choices, vote locking and result visibility',()=>{
 assert.match(component,/poll\.type === 'multiple'/);
 assert.match(component,/name=\{multiple \? 'opts' : 'opt'\}/);
 assert.match(component,/poll\.allowChange/);
 assert.match(component,/poll\.resultsVisible/);
 assert.match(component,/data-type="poll_vote"/);
 assert.match(component,/data-type="poll_finalize"/);
});

test('Host poll actions and creation retain delegated action/form contracts',()=>{
 assert.match(component,/data-type=\{poll\.closed \? 'poll_reopen' : 'poll_close'\}/);
 assert.match(component,/data-type="poll_delete"/);
 for(const formType of ['poll','poll_vote','poll_finalize']) assert.ok(component.includes('data-type="'+formType+'"'));
 assert.match(component,/data-action="focus-poll"/);
 assert.match(component,/data-action="page" data-page="chat"/);
 assert.match(component,/name="allowChange" value="false"/);
 assert.match(component,/name="anonymous" value="false"/);
 assert.match(component,/name="resultsVisibility"/);
 assert.match(component,/name="deadline"/);
});

test('Poll deadline picker uses the existing delegated date picker contract',()=>{
 assert.match(component,/data-date-picker-wrap/);
 assert.match(component,/data-picker-trigger/);
 assert.match(component,/data-picker-panel/);
 assert.match(component,/data-mode="datetime"/);
});

test('Polls screen includes responsive host controls and accessible vote controls',()=>{
 assert.match(component,/type=\{multiple \? 'checkbox' : 'radio'\}/);
 assert.match(styles,/\.rh-polls-screen/);
 assert.match(styles,/@media \(max-width: 600px\)/);
});

test('Date poll creator must explicitly opt in before finalisation changes the event date', () => {
  assert.match(component, /name="setEventDate"/);
  assert.match(extra, /setEventDate === 'true'/);
  assert.match(component, /poll-option-builder/);
  assert.match(component, /data-poll-date-option/);
  assert.match(component, /data-poll-text-option/);
  assert.match(index, /data-poll-add-option/);
});
test('Poll creation forms are collapsed until the creator opens them', () => {
  assert.match(component, /details className="rh-entry-form rh-poll-entry"/);
});
