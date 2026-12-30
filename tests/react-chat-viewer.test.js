import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const component=readFileSync(new URL('../src/react/WelcomeDashboard.jsx',import.meta.url),'utf8');
const entry=readFileSync(new URL('../src/react/main.jsx',import.meta.url),'utf8');
const pages=readFileSync(new URL('../pages.js',import.meta.url),'utf8');

test('Shared image viewer is rendered by React with the existing viewer DOM contract',()=>{
 assert.match(component,/export function ChatImageViewer/);
 for(const selector of ['id="chat-image-viewer"','data-chat-viewer-image','data-chat-viewer-count','data-chat-viewer-caption','data-chat-viewer-download','data-chat-viewer-close','data-chat-viewer-prev','data-chat-viewer-next'])assert.ok(component.includes(selector),selector);
 assert.match(entry,/mountChatImageViewer/);
 assert.match(entry,/flushSync/);
});
test('Chat and event image viewer retains the legacy fallback and lazy React mount',()=>{
 assert.match(pages,/function ensureChatImageViewer\(\)/);
 assert.match(pages,/window\.rhLoadReact\(\)/);
 assert.match(pages,/legacyChatImageViewerMarkup/);
 assert.match(pages,/function openChatImageViewer\(ids, index = 0\)/);
});
test('Existing image loading, navigation, keyboard, swipe and download behavior remains imperative and connected',()=>{
 assert.match(pages,/function updateChatImageViewer\(\)/);
 assert.match(pages,/data-chat-viewer-prev/);
 assert.match(pages,/data-chat-viewer-next/);
 assert.match(pages,/ArrowLeft/);
 assert.match(pages,/ArrowRight/);
 assert.match(pages,/chatViewerSwipe/);
 assert.match(pages,/data-chat-viewer-download/);
});
