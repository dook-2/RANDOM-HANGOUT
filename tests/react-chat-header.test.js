import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const component=readFileSync(new URL('../src/react/WelcomeDashboard.jsx',import.meta.url),'utf8');
const entry=readFileSync(new URL('../src/react/main.jsx',import.meta.url),'utf8');
const pages=readFileSync(new URL('../pages.js',import.meta.url),'utf8');
const index=readFileSync(new URL('../index-v2.html',import.meta.url),'utf8');

test('Chat header and pinned banner render through React with legacy fallback',()=>{
 assert.match(component,/export function ChatHeader/);
 assert.match(entry,/mountChatHeader/);
 assert.match(pages,/function legacyChatHeaderMarkup\(\)/);
 assert.match(pages,/rh-react-chat-header-root/);
 assert.match(index,/mountReactChatHeader\(\)/);
 assert.match(index,/window\.rhUnmountChatHeader/);
});
test('Chat header preserves group info navigation and live member count',()=>{
 assert.match(component,/data-page="chat-info"/);
 assert.match(component,/memberCount/);
 assert.match(index,/memberCount:\(data\.members\|\|\[\]\)\.length/);
});
test('Chat header preserves search input contract and pinned-message jump actions',()=>{
 assert.match(component,/id="chat-search"/);
 assert.match(component,/data-chat-jump=\{message\.id\}/);
 assert.match(index,/pinnedMessages/);
});
test('Chat header unmounts with the chat screen before the application replaces its DOM',()=>{
 assert.ok(index.includes('window.rhUnmountChatMessages?.();window.rhUnmountChatHeader?.();'));
});
