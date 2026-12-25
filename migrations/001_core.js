export const id = '001_core';

export async function up(sql) {
  await sql`create table if not exists hg2_groups (id text primary key, name text not null, owner text not null, data jsonb not null, v int not null default 0, invite text unique not null, expires timestamptz not null, drive text)`;
  await sql`create table if not exists hg2_members (gid text not null, sub text not null, name text not null, role text not null, primary key (gid, sub), unique (gid, name))`;
  await sql`create table if not exists hg2_img (gid text not null, id text not null, data text not null, primary key (gid, id))`;
}
