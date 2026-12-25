import { neon } from '@neondatabase/serverless';
import { migrations } from '../migrations/index.js';

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is required to run database migrations.');
  process.exitCode = 1;
} else {
  try {
    const sql = neon(process.env.DATABASE_URL);
    await sql`create table if not exists hg2_schema_migrations (id text primary key, applied_at timestamptz not null default now())`;

    for (const migration of migrations) {
      const [applied] = await sql`select id from hg2_schema_migrations where id = ${migration.id}`;
      if (applied) {
        console.log(`Already applied: ${migration.id}`);
        continue;
      }
      await migration.up(sql);
      await sql`insert into hg2_schema_migrations (id) values (${migration.id}) on conflict (id) do nothing`;
      console.log(`Applied: ${migration.id}`);
    }
  } catch {
    console.error('Migration failed. Check database connectivity, schema privileges and migration state before retrying.');
    process.exitCode = 1;
  }
}
