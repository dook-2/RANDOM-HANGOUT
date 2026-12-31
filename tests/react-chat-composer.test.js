import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const component=readFileSync(new URL('../src/react/WelcomeDashboard.jsx',import.meta.url),'utf8');
const entry=readFileSync(new URL('../src/react/main.jsx',import.meta.url),'utf8');
const pages=readFileSync(new URL('../pages.js',import.meta.url),'utf8');

test('Production chat renders the working legacy composer immediately',()=>{
 assert.match(pages,/function chatPage\(\)\s*\{[\s\S]*?return legacyChatPage\(\)/);
 assert.match(pages,/function legacyChatComposerMarkup\(\)/);
 assert.match(pages,/class="chat-send-form"/);
 assert.match(pages,/data-type="chat_send"/);
 assert.doesNotMatch(pages.slice(pages.indexOf('function chatPage()'),pages.indexOf('let mediaSyncPromise')),/Loading composer|rh-react-chat-composer-root/);
});

test('Composer preserves send, reply, upload and attachment selectors in React parity component',()=>{
 for(const selector of ['data-type="chat_send"','name="replyTo"','id="chat-compose-input"','id="chat-attachment"','id="chat-selected-attachment"','id="chat-upload-status"','data-chat-attach','data-chat-drive-needed','data-chat-cancel'])assert.ok(component.includes(selector),selector);
 assert.match(component,/accept="image\/\*,\.heic,\.heif"/);
 assert.match(component,/multiple hidden/);
 assert.match(entry,/mountChatComposer/);
});

test('Composer preserves emoji category and insertion controls',()=>{
 assert.match(component,/data-chat-emoji-toggle/);
 assert.match(component,/data-chat-emoji-category=\{name\}/);
 assert.match(component,/data-chat-insert-emoji=\{emoji\}/);
 assert.match(pages,/CHAT_EMOJI_CATEGORIES/);
});

test('Chat redraw preserves draft, focus and caret selection',()=>{
 assert.match(pages,/window\.rhChatDraftRestore = \{ value: draft, focused, selectionStart, selectionEnd \}/);
 assert.match(pages,/restored\.setSelectionRange\(saved\.selectionStart, saved\.selectionEnd\)/);
 assert.match(pages,/restored\.value = saved\.value/);
});

test('Composer keeps upload progress and disabled state connected to existing upload handlers',()=>{
 assert.match(component,/uploadStatus\.error/);
 assert.match(component,/uploadStatus\.percent/);
 assert.match(component,/disabled=\{uploadInProgress\}/);
 assert.match(pages,/setChatUploadControlsBusy/);
 assert.match(pages,/setChatUploadStatus/);
});
