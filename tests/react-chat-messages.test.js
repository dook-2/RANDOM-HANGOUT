import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const component=readFileSync(new URL('../src/react/WelcomeDashboard.jsx',import.meta.url),'utf8');
const entry=readFileSync(new URL('../src/react/main.jsx',import.meta.url),'utf8');
const pages=readFileSync(new URL('../pages.js',import.meta.url),'utf8');
const index=readFileSync(new URL('../index-v2.html',import.meta.url),'utf8');

test('Production chat uses the stable renderer instead of an asynchronous React loading placeholder',()=>{
 assert.match(pages,/function chatPage\(\)\s*\{[\s\S]*?return legacyChatPage\(\)/);
 assert.match(pages,/function legacyChatPage\(\)/);
 assert.doesNotMatch(pages.slice(pages.indexOf('function chatPage()'),pages.indexOf('let mediaSyncPromise')),/Loading messages|rh-react-chat-messages-root/);
 assert.match(index,/mountReactChatMessages\(\)/);
});

test('Legacy chat message list preserves grouping, sender labels, timestamps and reply previews',()=>{
 assert.match(pages,/function chatMessageModels\(\)/);
 assert.match(pages,/gap > 120000/);
 assert.match(pages,/time - previousTime < 300000/);
 assert.match(pages,/chat-day/);
 assert.match(pages,/msg-sender/);
 assert.match(pages,/msg-timestamp/);
 assert.match(pages,/reply-preview/);
});

test('React message component remains available for a later verified migration',()=>{
 assert.match(component,/export function ChatMessageList/);
 assert.match(entry,/mountChatMessageList/);
 assert.match(component,/data-chat-attachment=\{item\.id\}/);
 assert.match(component,/data-chat-gallery=\{message\.galleryIds\}/);
 assert.match(component,/data-chat-thumb=\{item\.id\}/);
});

test('Chat message actions preserve reactions, pin, edit, delete and reply contracts',()=>{
 for(const action of ['data-chat-react','data-chat-pin','data-chat-edit','data-chat-delete','data-chat-reply','data-chat-jump'])assert.ok(pages.includes(action),action);
 assert.match(pages,/data-type="chat_save"/);
 assert.match(pages,/canEdit:message\.n===data\.me/);
 assert.match(pages,/canDelete:!message\.deleted/);
 assert.match(pages,/canPin:!!data\.host/);
});
