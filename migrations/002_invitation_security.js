export const id = '002_invitation_security';

export async function up(sql) {
  await sql`alter table hg2_groups add column if not exists invite_code_hash text`;
  await sql`alter table hg2_groups add column if not exists invite_code_secret text`;
  await sql`create unique index if not exists hg2_groups_invite_code_hash_unique on hg2_groups (invite_code_hash) where invite_code_hash is not null`;
  await sql`create table if not exists hg2_invite_attempts (sub text primary key, attempts int not null default 0, window_start timestamptz not null default now())`;
  await sql`create table if not exists hg2_invite_history (gid text not null, token_hash text not null, expires timestamptz not null, primary key (gid, token_hash))`;
}
