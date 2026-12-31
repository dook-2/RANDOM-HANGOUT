import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const component = readFileSync(new URL('../src/react/WelcomeDashboard.jsx', import.meta.url), 'utf8');
const entry = readFileSync(new URL('../src/react/main.jsx', import.meta.url), 'utf8');
const pages = readFileSync(new URL('../pages.js', import.meta.url), 'utf8');

test('Production Group Info renders synchronously through the stable legacy screen', () => {
  assert.match(pages, /function chatInfoPage\(\)\s*\{[\s\S]*?return legacyChatInfoPage\(\)/);
  assert.match(pages, /function legacyChatInfoPage\(\)/);
  assert.doesNotMatch(pages.slice(pages.indexOf('function chatInfoPage()'), pages.indexOf('const beginChatReply')), /Loading group information|rh-react-chat-info-root/);
});

test('Group Info preserves Overview, Members, Media and Settings tabs and counts', () => {
  assert.match(pages, /tab\('overview', 'Overview'\)/);
  for (const key of ['members', 'media', 'settings']) {
    assert.ok(pages.includes('data-chat-info-tab="'+key+'"'), key);
  }
  assert.ok(component.includes("data-chat-info-tab"));
  assert.match(pages, /members\.length/);
  assert.match(pages, /media\.length/);
  assert.match(entry, /mountChatInfoTab/);
});

test('Group Info media thumbnails retain the authenticated loader and full-screen viewer contracts', () => {
  assert.match(pages, /data-chat-thumb=/);
  assert.match(pages, /data-chat-attachment=/);
  assert.match(pages, /chat-thumb-fallback/);
  assert.match(pages, /window\.syncDriveMedia\?\.\(\)/);
});

test('Group Info navigation preserves chat back action and separate Group Settings destination', () => {
  assert.match(pages, /data-page="chat"/);
  assert.match(pages, /data-page="settings"/);
  assert.match(pages, /data-chat-info-tab/);
});
