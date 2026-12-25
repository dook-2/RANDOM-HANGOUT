export const id = '004_invite_ip_rate_limit';

export async function up(sql) {
  await sql`create table if not exists hg2_invite_ip_attempts (ip_hash text primary key, attempts int not null default 0, window_start timestamptz not null default now())`;
  await sql`create index if not exists hg2_invite_ip_attempts_window_idx on hg2_invite_ip_attempts (window_start)`;
}
