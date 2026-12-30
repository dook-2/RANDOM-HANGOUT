import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const component=readFileSync(new URL('../src/react/WelcomeDashboard.jsx',import.meta.url),'utf8');
const entry=readFileSync(new URL('../src/react/main.jsx',import.meta.url),'utf8');
const pages=readFileSync(new URL('../pages.js',import.meta.url),'utf8');
const index=readFileSync(new URL('../index-v2.html',import.meta.url),'utf8');

test('Chat composer renders through React and retains its legacy fallback',()=>{
 assert.match(component,/export function ChatComposer/);
 assert.match(entry,/mountChatComposer/);
 assert.match(pages,/function legacyChatComposerMarkup\(\)/);
 assert.match(pages,/function chatPage\(\)[\s\S]*?rh-react-chat-composer-root/);
 assert.match(index,/mountReactChatComposer\(\)/);
 assert.match(index,/window\.rhUnmountChatComposer/);
});
test('Chat composer preserves the existing send, reply, upload and attachment selectors',()=>{
 for(const selector of ['data-type="chat_send"','name="replyTo"','id="chat-compose-input"','id="chat-attachment"','id="chat-selected-attachment"','id="chat-upload-status"','data-chat-attach','data-chat-drive-needed','data-chat-cancel'])assert.ok(component.includes(selector),selector);
 assert.match(component,/accept="image\/\*,\.heic,\.heif"/);
 assert.match(component,/multiple hidden/);
});
test('Chat composer preserves emoji category and insertion controls',()=>{
 assert.match(component,/data-chat-emoji-toggle/);
 assert.match(component,/data-chat-emoji-category=\{name\}/);
 assert.match(component,/data-chat-insert-emoji=\{emoji\}/);
 assert.match(pages,/CHAT_EMOJI_CATEGORIES/);
});
test('Chat composer restores an unsent draft and focus after chat polling rerenders',()=>{
 assert.match(pages,/window\.rhChatDraftRestore = \{ value: draft, focused \}/);
 assert.match(index,/window\.rhChatDraftRestore/);
 assert.match(index,/renderSelectedChatAttachments\(\)/);
});
test('Chat composer keeps upload progress and disabled state connected to existing upload handlers',()=>{
 assert.match(component,/uploadStatus\.error/);
 assert.match(component,/uploadStatus\.percent/);
 assert.match(component,/disabled=\{uploadInProgress\}/);
 assert.match(pages,/setChatUploadControlsBusy/);
 assert.match(pages,/setChatUploadStatus/);
});
