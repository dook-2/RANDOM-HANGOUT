import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const component=readFileSync(new URL('../src/react/WelcomeDashboard.jsx',import.meta.url),'utf8');
const entry=readFileSync(new URL('../src/react/main.jsx',import.meta.url),'utf8');
const pages=readFileSync(new URL('../pages.js',import.meta.url),'utf8');

test('Production chat renders its header immediately through the stable legacy renderer',()=>{
 assert.match(pages,/function chatPage\(\)\s*\{[\s\S]*?return legacyChatPage\(\)/);
 assert.match(pages,/class="chat-header"/);
 assert.match(pages,/class="chat-header-open" data-action="page" data-page="chat-info"/);
 assert.doesNotMatch(pages.slice(pages.indexOf('function chatPage()'),pages.indexOf('let mediaSyncPromise')),/Loading chat header|rh-react-chat-header-root/);
});

test('Chat header preserves group info navigation and live member count',()=>{
 assert.match(pages,/members\.length/);
 assert.match(component,/data-page="chat-info"/);
 assert.match(component,/memberCount/);
 assert.match(entry,/mountChatHeader/);
});

test('Chat header preserves search input and pinned-message jump actions',()=>{
 assert.match(pages,/id="chat-search"/);
 assert.match(pages,/data-chat-jump=/);
 assert.match(component,/id="chat-search"/);
 assert.match(component,/data-chat-jump=\{message\.id\}/);
});
