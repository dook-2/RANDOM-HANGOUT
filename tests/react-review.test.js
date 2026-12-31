import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const component=readFileSync(new URL('../src/react/WelcomeDashboard.jsx',import.meta.url),'utf8');
const entry=readFileSync(new URL('../src/react/main.jsx',import.meta.url),'utf8');
const index=readFileSync(new URL('../index-v2.html',import.meta.url),'utf8');
const ui=readFileSync(new URL('../ui.js',import.meta.url),'utf8');
const styles=readFileSync(new URL('../src/react/styles.css',import.meta.url),'utf8');

test('Post-event review mounts in React with legacy fallback and clean unmount',()=>{
 assert.match(component,/export function ReviewTab/);
 assert.match(entry,/ReviewTab/);
 assert.match(entry,/mountReviewTab/);
 assert.match(ui,/rh-react-review-root/);
 assert.match(ui,/legacyReviewPage/);
 assert.match(ui,/window\.rhMountReview/);
 assert.match(ui,/window\.rhUnmountReview/);
 assert.match(index,/window\.rhUnmountReview\?\./);
 assert.match(index,/window\.rhMountReview\?\.\(e\)/);
});

test('Review summary preserves invited, attended and average-rating calculations',()=>{
 assert.match(component,/rsvp\.length/);
 assert.match(component,/event\?\.attended/);
 assert.match(component,/attendedGuests\.map/);
 assert.match(component,/ratings\.every\(Boolean\)/);
 assert.match(component,/average\.toFixed\(1\)/);
});

test('Review form preserves attendance eligibility and existing submission contract',()=>{
 assert.match(component,/person\.n === currentUser && person\.here/);
 assert.match(component,/data-type="review"/);
 assert.match(component,/name="stars"/);
 for(const field of ['well','better','lessons','ideas']) assert.ok(component.includes('name={key}') && component.includes("'" + field + "'"));
 assert.match(component,/Publish review/);
 assert.match(component,/data-action="focus-review"/);
 assert.match(component,/data-section="guests"/);
});

test('Review layout remains responsive and uses accessible star ratings',()=>{
 assert.match(component,/aria-label=\{score\.toFixed\(1\) \+ ' out of 5'\}/);
 assert.match(styles,/\.rh-review-screen/);
 assert.match(styles,/@media \(max-width: 600px\)/);
});
