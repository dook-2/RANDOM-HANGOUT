import test from 'node:test';
import assert from 'node:assert/strict';
import { apply } from '../api/_core-v2.js';

const group = () => ({ events: [], chat: [] });

test('group chat replies retain message, sender, and group references', () => {
  const d = group();
  d.chat.push({ id: 'original-1', n: 'Bea', text: 'Original message', at: Date.now() - 1000 });
  apply(d, { type: 'chat_send', text: 'A reply', replyTo: 'original-1' }, 'Alex', false, 'google-sub-1', 'group-1');
  assert.equal(d.chat.length, 2);
  assert.equal(d.chat[1].replyTo, 'original-1');
  assert.equal(d.chat[1].senderId, 'google-sub-1');
  assert.equal(d.chat[1].groupId, 'group-1');
  assert.equal(d.chat[1].text, 'A reply');
});

test('chat rejects replies to messages that do not exist', () => {
  assert.throws(
    () => apply(group(), { type: 'chat_send', text: 'Reply', replyTo: 'missing' }, 'Alex', false, 'sub-1', 'group-1'),
    /no longer exists/
  );
});

test('chat edits are limited to the author and the 15-minute window', () => {
  const d = group();
  d.chat.push({ id: 'm1', n: 'Alex', text: 'Before', at: Date.now() - 1000 });
  apply(d, { type: 'chat_save', ref: 'm1', text: 'After' }, 'Alex', false);
  assert.equal(d.chat[0].text, 'After');
  assert.equal(d.chat[0].edited, true);
  assert.throws(() => apply(d, { type: 'chat_save', ref: 'm1', text: 'Hijack' }, 'Bea', false), /author/);
  d.chat[0].at = Date.now() - 16 * 60 * 1000;
  assert.throws(() => apply(d, { type: 'chat_save', ref: 'm1', text: 'Too late' }, 'Alex', false), /15 minutes/);
});

test('group quote can only be changed by a host', () => {
  const d = group();
  apply(d, { type: 'group_quote', quote: 'Good people, good memories.' }, 'Alex', true);
  assert.equal(d.quote, 'Good people, good memories.');
  assert.throws(() => apply(d, { type: 'group_quote', quote: 'Not allowed' }, 'Bea', false), /Only hosts/);
});
