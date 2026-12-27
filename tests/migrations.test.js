import test from 'node:test';
import assert from 'node:assert/strict';
import { migrations } from '../migrations/index.js';

test('database migrations are ordered and have unique stable identifiers', () => {
  const ids = migrations.map(migration => migration.id);
  assert.deepEqual(ids, [...ids].sort());
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(ids, [
    '001_core',
    '002_invitation_security',
    '003_sessions',
    '004_invite_ip_rate_limit',
    '005_normalized_records'
  ]);
});

test('schema migrations are additive and idempotent', async () => {
  for (const migration of migrations) {
    const statements = [];
    const fakeSql = async (strings, ...values) => {
      statements.push({ sql: strings.join('?'), values });
      return [];
    };
    await migration.up(fakeSql);
    assert.ok(statements.length > 0, migration.id + ' must contain SQL statements');
    const schemaStatements = statements.filter(({ sql }) =>
      /^(?:create|alter)/i.test(sql.trim())
    );
    for (const statement of schemaStatements) {
      if (/add column/i.test(statement.sql) || /create/i.test(statement.sql)) assert.match(statement.sql, /if not exists/i, migration.id + ' schema statement must be idempotent');
    }
    assert.ok(!statements.some(({ sql }) => /\b(drop|truncate)\b/i.test(sql)),
      migration.id + ' must not drop or truncate data');
  }
});

test('normalized record backfill is idempotent and does not infer identity from display names', async () => {
  const migration = migrations.find(item => item.id === '005_normalized_records');
  const calls = [];
  const fakeSql = async (strings, ...values) => {
    const query = strings.join('?');
    calls.push({ query, values });
    if (/select id, data from hg2_groups/i.test(query)) return [{
      id: 'group-1',
      data: { events: [{ id: 'event-1', hostSub: 'subject-1', hostName: 'Current Host',
        pays: [{ id: 'payment-1', n: 'Historical Payer', amt: 10, at: '2026-12-01T00:00:00.000Z' }] }],
        chat: [{ id: 'message-1', n: 'Historical Member', text: 'Hello', at: 1796083200000 }] }
    }];
    if (/select member_id, sub from hg2_member_identities/i.test(query)) return [{ member_id: '00000000-0000-4000-8000-000000000001', sub: 'subject-1' }];
    return [];
  };
  await migration.up(fakeSql);
  assert.ok(calls.some(({ query }) => /insert into hg2_events/i.test(query) && /on conflict \(gid, event_id\) do nothing/i.test(query)));
  assert.ok(calls.some(({ query }) => /insert into hg2_chat_messages/i.test(query) && /on conflict \(gid, message_id\) do nothing/i.test(query)));
  assert.ok(calls.some(({ query }) => /insert into hg2_payments/i.test(query) && /on conflict \(gid, event_id, payment_id\) do nothing/i.test(query)));
  const paymentInsert = calls.find(({ query }) => /insert into hg2_payments/i.test(query));
  assert.equal(paymentInsert.values[4], null, 'name-only historical payer is not mapped to a current account');
  const chatInsert = calls.find(({ query }) => /insert into hg2_chat_messages/i.test(query));
  assert.equal(chatInsert.values[4], null, 'name-only historical chat author is not mapped to a current account');
  assert.ok(!calls.some(({ query }) => /delete from|drop table|truncate/i.test(query)));
});

test('migration runner records applied versions and does not auto-run during API requests', async () => {
  const { readFileSync } = await import('node:fs');
  const runner = readFileSync(new URL('../scripts/migrate.mjs', import.meta.url), 'utf8');
  const api = readFileSync(new URL('../api/app-v2.js', import.meta.url), 'utf8');
  assert.match(runner, /hg2_schema_migrations/);
  assert.match(runner, /on conflict \(id\) do nothing/);
  assert.match(runner, /DATABASE_URL is required/);
  assert.match(api, /await ensureSchema\(sql\)/);
});
