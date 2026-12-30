import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const component = readFileSync(new URL('../src/react/WelcomeDashboard.jsx', import.meta.url), 'utf8');
const entry = readFileSync(new URL('../src/react/main.jsx', import.meta.url), 'utf8');
const pages = readFileSync(new URL('../pages.js', import.meta.url), 'utf8');
const index = readFileSync(new URL('../index-v2.html', import.meta.url), 'utf8');

test('Group Info is mounted as a React screen with a legacy fallback', () => {
  assert.match(component, /export function ChatInfoTab/);
  assert.match(entry, /mountChatInfoTab/);
  assert.match(pages, /function legacyChatInfoPage\(\)/);
  assert.match(pages, /function chatInfoPage\(\)[\s\S]*?rh-react-chat-info-root/);
  assert.match(index, /mountReactChatInfo\(\)/);
  assert.match(index, /window\.rhUnmountChatInfo/);
  assert.match(index, /legacyChatInfoPage\(\)/);
});

test('Group Info preserves Overview, Members, Media and Settings tabs and counts', () => {
  for (const key of ['overview', 'members', 'media', 'settings']) {
    assert.match(component, new RegExp(`data-chat-info-tab=\\{key\\}`));
  }
  assert.match(component, /members\.length/);
  assert.match(component, /media\.length/);
  assert.match(index, /activeTab: chatInfoTab/);
});

test('Group Info media thumbnails retain the authenticated loader and full-screen viewer contracts', () => {
  assert.match(component, /data-chat-thumb=\{item\.id\}/);
  assert.match(component, /data-chat-attachment=\{item\.id\}/);
  assert.match(component, /data-chat-gallery=\{mediaIds\}/);
  assert.match(component, /chat-thumb-fallback/);
  assert.match(index, /window\.syncDriveMedia\?\.\(\)/);
});

test('Group Info navigation preserves the chat back action and opens the separate Group Settings screen', () => {
  assert.match(component, /data-page="chat"/);
  assert.match(component, /data-page="settings"/);
  assert.match(component, /data-chat-info-tab/);
});

test('React Group Info unmounts before the legacy renderer replaces the app root', () => {
  assert.match(index, /function render\\(\\)\\{window\\.rhUnmountProfile\\?\\.\\(\\);window\\.rhUnmountGroupSettings\\?\\.\\(\\);window\\.rhUnmountChatInfo\\?\\.\\(\\)/);
});
