import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { anonymizeMemberData, renameMemberReferences } from '../api/_privacy-v2.js';

const normalized = readFileSync(new URL('../api/_normalized-v2.js', import.meta.url), 'utf8');
const media = readFileSync(new URL('../api/chat-media-v2.js', import.meta.url), 'utf8');
const app = readFileSync(new URL('../api/app-v2.js', import.meta.url), 'utf8');
const migration = readFileSync(new URL('../migrations/005_normalized_records.js', import.meta.url), 'utf8');
const helper = readFileSync(new URL('../api/_normalized-v2.js', import.meta.url), 'utf8');

test('events, chat messages and payments are read from their normalized tables', () => {
  assert.match(normalized, /select payload from hg2_events/);
  assert.match(normalized, /select payload from hg2_chat_messages/);
  assert.match(normalized, /select event_id, payload from hg2_payments/);
  assert.match(normalized, /data\.events = events\.map/);
  assert.match(normalized, /data\.chat = messages\.map/);
  assert.match(normalized, /pays: paymentMap\.get/);
});

test('group JSON and normalized records share one version-checked atomic write', () => {
  assert.match(normalized, /with input as/);
  assert.match(normalized, /update hg2_groups g/);
  assert.match(normalized, /where g\.id = i\.gid and g\.v = i\.expected_version/);
  assert.match(normalized, /insert into hg2_events/);
  assert.match(normalized, /insert into hg2_chat_messages/);
  assert.match(normalized, /insert into hg2_payments/);
  assert.match(normalized, /on conflict \(gid, event_id\) do update/);
  assert.match(normalized, /on conflict \(gid, message_id\) do update/);
  assert.match(normalized, /on conflict \(gid, event_id, payment_id\) do update/);
  assert.match(normalized, /return saved \? \[saved\] : \[\]/);
  assert.match(normalized, /deleted_events as \([\\s\\S]*?delete from hg2_events/);
  assert.match(normalized, /exists \(select 1 from deleted_events removed where removed.event_id = p.event_id\)/);
  assert.match(normalized, /cross join \(select count\(\*\) from deleted_events\)/);
  assert.match(normalized, /cross join \(select count\(\*\) from delete_payments\)/);
});

test('normalized actor references use member UUIDs and never infer identities from display names', () => {
  assert.match(migration, /member_id uuid default gen_random_uuid\(\)/);
  assert.match(migration, /create table if not exists hg2_member_identities/);
  assert.match(migration, /foreign key \(gid, sub\) references hg2_member_identities\(gid, sub\) on delete cascade/);
  assert.match(app, /insert into hg2_member_identities \(gid, sub\)/);
  assert.match(app, /delete from hg2_member_identities where gid = \$\{member\.gid\} and sub = \$\{me\.sub\}/);
  assert.match(helper, /from hg2_member_identities where gid = u\.id/);
  assert.match(normalized, /actorMemberId: message\.memberId/);
  assert.match(normalized, /actorMemberId: payment\.memberId/);
  assert.match(normalized, /member_id::text = item\.value->>'actorMemberId'/);
  assert.doesNotMatch(normalized, /member\.name\s*=/);
  assert.match(migration, /Name-only historical actors remain display-name snapshots/);
});

test('chat media endpoint retains session, group membership, origin and Drive verification checks', () => {
  assert.match(media, /isAllowedAppOrigin\(/);
  assert.match(media, /const me = session\(req\)/);
  assert.match(media, /select 1 from hg2_sessions/);
  assert.match(media, /select name, role, member_id from hg2_members where gid = \$\{gid\} and sub = \$\{me\.sub\}/);
  assert.match(media, /verifyChatUpload\(fileId\)/);
  assert.match(media, /saveNormalizedRecords\(sql, gid, group\.v, d\)/);
  assert.match(app, /startsWith\('chat_media_'\)/);
});

test('normalized migration uses valid PostgreSQL dollar quoting for its membership constraint', () => {
  assert.ok(migration.includes('do $$ begin'));
  assert.ok(migration.includes('end $$`;'));
  assert.ok(!migration.includes('do $ begin'));
});

test('normalized migration is additive and preserves the legacy JSON mirror', () => {
  assert.match(migration, /on conflict \(gid, event_id\) do nothing/);
  assert.match(migration, /on conflict \(gid, message_id\) do nothing/);
  assert.match(migration, /on conflict \(gid, event_id, payment_id\) do nothing/);
  assert.match(migration, /update hg2_groups set data =/);
  assert.doesNotMatch(migration, /\b(drop|truncate|delete from)\b/i);
});

test('unchanged chat polls use a compact normalized unread count without loading all records', () => {
  const poll = app.indexOf("if (b.type === 'chat_poll' && Number(b.since)");
  const read = app.indexOf("loadNormalizedRecords(sql, gid, g.data)");
  assert.ok(poll >= 0 && read > poll, 'unchanged poll check occurs before normalized record loading');
  assert.match(app, /select count\(\*\)::int as count from hg2_chat_messages/);
  assert.match(app, /actor_name_snapshot is distinct from/);
});

test('member deletion anonymizes snapshots and clears stable member references', () => {
  const memberId = '00000000-0000-4000-8000-000000000001';
  const original = {
    events: [{ hostSub: 'google-subject', hostName: 'Current Name', pays: [{ n: 'Current Name', memberId }] }],
    chat: [{ n: 'Current Name', senderId: 'google-subject', memberId }]
  };
  const cleaned = anonymizeMemberData(original, 'google-subject', 'Current Name', memberId);
  assert.equal(cleaned.events[0].hostSub, 'former-member');
  assert.equal(cleaned.events[0].hostName, 'Former member');
  assert.equal(cleaned.events[0].pays[0].memberId, null);
  assert.equal(cleaned.chat[0].senderId, 'former-member');
  assert.equal(cleaned.chat[0].memberId, null);
  assert.equal(cleaned.chat[0].n, 'Former member');
  assert.equal(original.chat[0].memberId, memberId, 'anonymization does not mutate the original JSON mirror');
  const former = anonymizeMemberData({ chat: [{ n: 'Last Username', senderId: 'google-subject', memberId }] },
    'google-subject', '', memberId);
  assert.equal(former.chat[0].n, 'Last Username', 'former members keep historical display-name snapshots');
  assert.equal(former.chat[0].senderId, 'former-member');
  assert.equal(former.chat[0].memberId, null);
});

test('username changes retain stable member IDs while updating display-name snapshots', () => {
  const memberId = '00000000-0000-4000-8000-000000000001';
  const changed = renameMemberReferences({
    chat: [{ n: 'Old Name', memberId }],
    events: [{ hostName: 'Old Name' }]
  }, 'Old Name', 'New Name');
  assert.equal(changed.chat[0].n, 'New Name');
  assert.equal(changed.chat[0].memberId, memberId);
  assert.equal(changed.events[0].hostName, 'New Name');
});

test('membership UUID survives leaving and rejoining; account deletion removes the retained identity', () => {
  assert.match(migration, /create table if not exists hg2_member_identities/);
  assert.match(migration, /foreign key \(actor_member_id\) references hg2_member_identities\(member_id\) on delete set null/);
  assert.match(migration, /foreign key \(payer_member_id\) references hg2_member_identities\(member_id\) on delete set null/);
  assert.match(app, /insert into hg2_member_identities \(gid, sub\)[\s\S]*?returning member_id/);
  assert.match(app, /insert into hg2_members \(gid, sub, name, role, member_id\)/);
  const leave = app.slice(app.indexOf("if (b.type === 'leave')"), app.indexOf("if (['newlink'", app.indexOf("if (b.type === 'leave')")));
  assert.doesNotMatch(leave, /delete from hg2_member_identities/);
  assert.match(app, /delete from hg2_member_identities where gid = \$\{member\.gid\} and sub = \$\{me\.sub\}/);
});
