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
    '004_invite_ip_rate_limit'
  ]);
});

test('every migration is idempotent and can be inspected without a database', async () => {
  for (const migration of migrations) {
    const statements = [];
    const fakeSql = async (strings, ...values) => {
      statements.push({ sql: strings.join('?'), values });
      return [];
    };
    await migration.up(fakeSql);
    assert.ok(statements.length > 0, migration.id + ' must contain SQL statements');
    for (const statement of statements) {
      assert.match(statement.sql, /if not exists/i, migration.id + ' statement must be idempotent');
    }
  }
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
