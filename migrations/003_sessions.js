export const id = '003_sessions';

export async function up(sql) {
  await sql`create table if not exists hg2_sessions (sid text primary key, sub text not null, created_at timestamptz not null default now(), expires_at timestamptz not null, revoked_at timestamptz)`;
  await sql`create index if not exists hg2_sessions_sub_active_idx on hg2_sessions (sub, expires_at) where revoked_at is null`;
}
