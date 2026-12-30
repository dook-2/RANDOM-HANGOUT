import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const component=readFileSync(new URL('../src/react/WelcomeDashboard.jsx',import.meta.url),'utf8');
const entry=readFileSync(new URL('../src/react/main.jsx',import.meta.url),'utf8');
const index=readFileSync(new URL('../index-v2.html',import.meta.url),'utf8');

test('Event Gallery is a React screen mounted only on its own route with a legacy fallback',()=>{
 assert.match(component,/export function GalleryTab/);
 assert.match(entry,/mountGalleryTab/);
 assert.match(index,/function galleryPage\(\)[\s\S]*?rh-react-gallery-root/);
 assert.match(index,/function legacyGalleryPage\(\)/);
 assert.match(index,/mountReactGallery\(\)/);
 assert.match(index,/window\.rhUnmountGallery/);
});

test('React Gallery preserves event grouping, Drive links and host/event-host visibility',()=>{
 assert.match(component,/group\.driveUrl && group\.canOpenDrive/);
 assert.match(index,/const host=!!data\.host \|\| !!event\.isEventHost/);
 assert.match(index,/driveUrl:driveLinks\[event\.id\]/);
 assert.match(component,/Open in Drive/);
});

test('React Gallery retains the authenticated event-photo loader and shared image viewer data attributes',()=>{
 assert.match(index,/window\.loadEventPhoto\(photo\.id\)/);
 assert.match(component,/data-event-photo=\{photo\.id\}/);
 assert.match(component,/data-event-gallery=\{group\.galleryIds\}/);
 assert.match(component,/download="event-photo\.jpg"/);
});

test('React Gallery supports retry, empty states and event media navigation',()=>{
 assert.match(component,/data-gallery-retry=\{photo\.id\}/);
 assert.match(index,/delete picErrors\[id\]/);
 assert.match(component,/data-section="media"/);
 assert.match(component,/data-action="new-event"/);
});

test('Drive media errors remain per-photo and do not mutate or discard event records',()=>{
 assert.match(index,/picErrors\[photo\.id\]=error\.message/);
 assert.match(index,/const stillAvailable=data\.events\.some/);
 assert.match(index,/URL\.revokeObjectURL\(src\)/);
});
