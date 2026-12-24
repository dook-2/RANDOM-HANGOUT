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

test('profile stores allergies and food preferences separately and preserves an unsorted legacy note', () => {
  const d = group();
  d.profiles = { Alex: { diet: 'Old combined note: peanuts; vegetarian' } };
  apply(d, { type: 'profile', allergies: 'Peanuts', foodPreferences: 'Vegetarian' }, 'Alex', false);
  assert.equal(d.profiles.Alex.allergies, 'Peanuts');
  assert.equal(d.profiles.Alex.foodPreferences, 'Vegetarian');
  assert.equal(d.profiles.Alex.diet, 'Old combined note: peanuts; vegetarian');
  apply(d, { type: 'profile', allergies: 'Peanuts', foodPreferences: 'Vegetarian', legacyFoodNoteReviewed: 'yes' }, 'Alex', false);
  assert.equal(d.profiles.Alex.diet, undefined);
});


test('chat reactions toggle per member and accept only supported emoji', () => {
  const d = group();
  d.chat.push({ id: 'react-1', n: 'Bea', text: 'Nice', at: Date.now() });
  apply(d, { type: 'chat_react', ref: 'react-1', emoji: '👍' }, 'Alex', false);
  assert.deepEqual(d.chat[0].reactions['👍'], ['Alex']);
  apply(d, { type: 'chat_react', ref: 'react-1', emoji: '👍' }, 'Alex', false);
  assert.equal(d.chat[0].reactions['👍'], undefined);
  assert.throws(() => apply(d, { type: 'chat_react', ref: 'react-1', emoji: '💣' }, 'Alex', false), /supported reaction/);
});

test('only hosts can pin messages and pins can be toggled', () => {
  const d = group();
  d.chat.push({ id: 'pin-1', n: 'Bea', text: 'Meet at 7', at: Date.now() });
  assert.throws(() => apply(d, { type: 'chat_pin', ref: 'pin-1' }, 'Alex', false), /Only hosts/);
  apply(d, { type: 'chat_pin', ref: 'pin-1' }, 'Host', true);
  assert.deepEqual(d.chatPinned, ['pin-1']);
  apply(d, { type: 'chat_pin', ref: 'pin-1' }, 'Host', true);
  assert.deepEqual(d.chatPinned, []);
});

test('chat seen state records the member read timestamp', () => {
  const d = group();
  apply(d, { type: 'chat_seen' }, 'Alex', false);
  assert.ok(d.chatReads['u:alex'] > 0);
});

test('chat messages can include an image attachment without losing reply references', () => {
  const d = group();
  d.chat.push({ id: 'original-2', n: 'Bea', text: 'Look', at: Date.now() - 1000 });
  apply(d, { type: 'chat_send', text: 'See this', replyTo: 'original-2', attachment: { id: 'img-1', name: 'photo.jpg' } }, 'Alex', false, 'sub-1', 'group-1');
  assert.equal(d.chat[1].attachment.id, 'img-1');
  assert.equal(d.chat[1].attachment.kind, 'image');
  assert.equal(d.chat[1].replyTo, 'original-2');
});


test('Drive attachment metadata is retained on chat messages', () => {
  const d = group();
  apply(d, { type: 'chat_send', text: 'Image', attachment: { id: 'drive-file-1', name: 'photo.png', drive: true, mimeType: 'image/png', size: 2048 } }, 'Alex', false);
  assert.deepEqual(d.chat[0].attachment, { id: 'drive-file-1', name: 'photo.png', kind: 'image', drive: true, mimeType: 'image/png', size: 2048 });
});

test('chat mutations increment the chat revision but read acknowledgements do not', () => {
  const d = group();
  apply(d, { type: 'chat_send', text: 'Hello' }, 'Alex', false);
  assert.equal(d.chatRevision, 1);
  apply(d, { type: 'chat_react', ref: d.chat[0].id, emoji: '👍' }, 'Bea', false);
  assert.equal(d.chatRevision, 2);
  apply(d, { type: 'chat_pin', ref: d.chat[0].id }, 'Host', true);
  assert.equal(d.chatRevision, 3);
  apply(d, { type: 'chat_seen' }, 'Alex', false);
  assert.equal(d.chatRevision, 3);
});


test('chat deletion is a tombstone, removes pins and increments chat revision', () => {
  const d = group();
  d.chat.push({ id: 'message-1', n: 'Alex', text: 'Sensitive message', at: Date.now(), attachment: { id: 'img-1', name: 'photo.jpg' }, reactions: { '👍': ['Bea'] } });
  d.chatPinned = ['message-1'];
  apply(d, { type: 'chat_delete', ref: 'message-1' }, 'Alex', false, 'sub-a', 'group-a');
  assert.equal(d.chat[0].deleted, true);
  assert.equal(d.chat[0].text, '');
  assert.equal(d.chat[0].attachment, undefined);
  assert.deepEqual(d.chat[0].reactions, {});
  assert.deepEqual(d.chatPinned, []);
  assert.equal(d.chatRevision, 1);
});

test('chat deletion is limited to the author or a group host', () => {
  const d = group();
  d.chat.push({ id: 'message-1', n: 'Alex', text: 'Keep me', at: Date.now() });
  assert.throws(() => apply(d, { type: 'chat_delete', ref: 'message-1' }, 'Bea', false), /only delete your own messages/);
  apply(d, { type: 'chat_delete', ref: 'message-1' }, 'Host', true);
  assert.equal(d.chat[0].deleted, true);
});
