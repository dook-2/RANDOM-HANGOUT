import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const component=readFileSync(new URL('../src/react/WelcomeDashboard.jsx',import.meta.url),'utf8');
const entry=readFileSync(new URL('../src/react/main.jsx',import.meta.url),'utf8');
const pages=readFileSync(new URL('../pages.js',import.meta.url),'utf8');
const index=readFileSync(new URL('../index-v2.html',import.meta.url),'utf8');

test('Chat messages render through React while retaining the complete legacy fallback',()=>{
 assert.match(component,/export function ChatMessageList/);
 assert.match(entry,/mountChatMessageList/);
 assert.match(pages,/function legacyChatPage\(\)/);
 assert.match(pages,/function chatPage\(\)[\s\S]*?rh-react-chat-messages-root/);
 assert.match(pages,/function legacyChatMessagesMarkup\(\)/);
 assert.match(index,/mountReactChatMessages\(\)/);
 assert.match(index,/window\.rhUnmountChatMessages/);
});
test('React chat messages preserve grouping, sender labels, timestamps and reply previews',()=>{
 assert.match(pages,/function chatMessageModels\(\)/);
 assert.match(pages,/gap > 120000/);
 assert.match(pages,/time - previousTime < 300000/);
 assert.match(component,/chat-day/);
 assert.match(component,/msg-sender/);
 assert.match(component,/msg-timestamp/);
 assert.match(component,/reply-preview/);
});
test('React chat messages preserve image grids and existing image viewer data contracts',()=>{
 assert.match(component,/data-chat-attachment=\{item\.id\}/);
 assert.match(component,/data-chat-gallery=\{message\.galleryIds\}/);
 assert.match(component,/data-chat-thumb=\{item\.id\}/);
 assert.match(component,/chat-media-grid/);
 assert.match(index,/hydrateChatThumbnails/);
});
test('React chat messages preserve reaction, pin, edit, delete and reply actions',()=>{
 for(const action of ['data-chat-react','data-chat-pin','data-chat-edit','data-chat-delete','data-chat-reply','data-chat-jump'])assert.ok(component.includes(action),action);
 assert.match(component,/data-type="chat_save"/);
 assert.match(pages,/canEdit:message\.n === data\.me/);
 assert.match(pages,/canDelete:!message\.deleted/);
 assert.match(pages,/canPin:!!data\.host/);
});
test('React chat message root unmounts before the legacy application replaces its DOM',()=>{
 assert.ok(index.includes('function render(){window.rhUnmountProfile?.();window.rhUnmountGroupSettings?.();window.rhUnmountChatInfo?.();window.rhUnmountChatMessages?.();'));
});
