import { createHash } from 'node:crypto';
import { chatOf } from '../api/_core-v2.js';

export const id = '005_normalized_records';

const stamp = value => {
  const numeric = Number(value);
  const date = Number.isFinite(numeric) && numeric > 0 ? new Date(numeric) : new Date(value || Date.now());
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
};

const stablePaymentId = (gid, eventId, index) =>
  createHash('sha256').update(gid + ':' + eventId + ':payment:' + index).digest('hex').slice(0, 24);

export async function up(sql) {
  await sql`alter table hg2_members add column if not exists member_id uuid default gen_random_uuid()`;
  await sql`update hg2_members set member_id = gen_random_uuid() where member_id is null`;
  await sql`alter table hg2_members alter column member_id set not null`;
  await sql`create unique index if not exists hg2_members_member_id_unique on hg2_members (member_id)`;
  await sql`create table if not exists hg2_member_identities (
    gid text not null references hg2_groups(id) on delete cascade,
    sub text not null,
    member_id uuid not null default gen_random_uuid(),
    created_at timestamptz not null default now(),
    primary key (gid, sub),
    unique (member_id)
  )`;
  await sql`insert into hg2_member_identities (gid, sub, member_id)
    select gid, sub, member_id from hg2_members
    on conflict (gid, sub) do nothing`;
  await sql`do $$ begin
    if not exists (select 1 from pg_constraint where conrelid = 'hg2_members'::regclass and conname = 'hg2_members_identity_fk') then
      alter table hg2_members add constraint hg2_members_identity_fk
        foreign key (gid, sub) references hg2_member_identities(gid, sub) on delete cascade;
    end if;
  end $$`;
  await sql`insert into hg2_member_identities (gid, sub)
    select g.id, refs.sub
    from hg2_groups g
    cross join lateral (
      select e.value->>'hostSub' as sub
      from jsonb_array_elements(coalesce(g.data->'events', '[]'::jsonb)) e(value)
      union
      select c.value->>'senderId' as sub
      from jsonb_array_elements(coalesce(g.data->'chat', '[]'::jsonb)) c(value)
      union
      select p.value->>'sub' as sub
      from jsonb_array_elements(coalesce(g.data->'events', '[]'::jsonb)) e(value)
      cross join lateral jsonb_array_elements(coalesce(e.value->'pays', '[]'::jsonb)) p(value)
    ) refs
    where nullif(refs.sub, '') is not null and refs.sub <> 'former-member'
    on conflict (gid, sub) do nothing`;

  await sql`create table if not exists hg2_events (
    gid text not null references hg2_groups(id) on delete cascade,
    event_id text not null,
    position integer not null,
    payload jsonb not null,
    host_member_id uuid,
    host_name_snapshot text,
    primary key (gid, event_id),
    foreign key (host_member_id) references hg2_member_identities(member_id) on delete set null
  )`;
  await sql`create index if not exists hg2_events_gid_position_idx on hg2_events (gid, position)`;

  await sql`create table if not exists hg2_chat_messages (
    gid text not null references hg2_groups(id) on delete cascade,
    message_id text not null,
    position integer not null,
    event_id text,
    actor_member_id uuid,
    actor_name_snapshot text,
    payload jsonb not null,
    created_at timestamptz not null,
    primary key (gid, message_id),
    foreign key (actor_member_id) references hg2_member_identities(member_id) on delete set null
  )`;
  await sql`create index if not exists hg2_chat_messages_gid_created_idx on hg2_chat_messages (gid, created_at, position)`;
  await sql`create index if not exists hg2_chat_messages_gid_event_idx on hg2_chat_messages (gid, event_id)`;

  await sql`create table if not exists hg2_payments (
    gid text not null references hg2_groups(id) on delete cascade,
    event_id text not null,
    payment_id text not null,
    position integer not null,
    payer_member_id uuid,
    payer_name_snapshot text,
    payload jsonb not null,
    created_at timestamptz not null,
    primary key (gid, event_id, payment_id),
    foreign key (payer_member_id) references hg2_member_identities(member_id) on delete set null
  )`;
  await sql`create index if not exists hg2_payments_gid_event_position_idx on hg2_payments (gid, event_id, position)`;

  const groups = await sql`select id, data from hg2_groups order by id`;
  for (const group of groups) {
    const gid = group.id;
    const original = group.data || {};
    const data = structuredClone(original);
    data.events = Array.isArray(data.events) ? data.events : [];
    const hasGroupChat = Array.isArray(data.chat);
    const members = await sql`select member_id, sub from hg2_member_identities where gid = ${gid}`;
    const bySubject = new Map(members.map(member => [member.sub, member]));
    const byMemberId = new Map(members.map(member => [member.member_id, member]));

    for (let position = 0; position < data.events.length; position++) {
      const event = data.events[position];
      if (!event || typeof event !== 'object') continue;
      if (!event.id) {
        event.id = createHash('sha256').update(gid + ':event:' + position + ':' + (event.title || '') + ':' + (event.when || '')).digest('hex').slice(0, 24);
      }
      const payments = Array.isArray(event.pays) ? event.pays : [];
      for (let index = 0; index < payments.length; index++) {
        const payment = payments[index] || {};
        if (!payment.id) payment.id = stablePaymentId(gid, event.id, index);
      }
      const host = event.hostMemberId ? byMemberId.get(event.hostMemberId) : (event.hostSub ? bySubject.get(event.hostSub) : null);
      await sql`insert into hg2_events
        (gid, event_id, position, payload, host_member_id, host_name_snapshot)
        values (${gid}, ${String(event.id)}, ${position}, ${JSON.stringify(event)}::jsonb,
          ${host?.member_id || null}, ${event.hostName || null})
        on conflict (gid, event_id) do nothing`;

      for (let index = 0; index < payments.length; index++) {
        const payment = payments[index];
        const payer = payment.memberId ? byMemberId.get(payment.memberId) : (payment.sub ? bySubject.get(payment.sub) : null);
        await sql`insert into hg2_payments
          (gid, event_id, payment_id, position, payer_member_id, payer_name_snapshot, payload, created_at)
          values (${gid}, ${String(event.id)}, ${String(payment.id)}, ${index},
            ${payer?.member_id || null}, ${payment.n || null}, ${JSON.stringify(payment)}::jsonb,
            ${stamp(payment.at)})
          on conflict (gid, event_id, payment_id) do nothing`;
      }
    }

    const messages = chatOf(data);
    for (let position = 0; position < messages.length; position++) {
      const message = messages[position] || {};
      if (!message.id) {
        message.id = createHash('sha256').update(gid + ':chat:' + position + ':' + (message.n || '') + ':' + (message.text || '') + ':' + (message.at || '')).digest('hex').slice(0, 24);
      }
      const actor = message.memberId ? byMemberId.get(message.memberId) : (message.senderId ? bySubject.get(message.senderId) : null);
      let eventId = null;
      if (!hasGroupChat) {
        for (const event of data.events) {
          const post = (event.posts || []).find((item, index) => {
            const legacyId = item.id || createHash('sha256')
              .update(event.id + index + item.n + item.text).digest('hex').slice(0, 16);
            return legacyId === message.id;
          });
          if (post) { eventId = event.id; break; }
        }
      }
      await sql`insert into hg2_chat_messages
        (gid, message_id, position, event_id, actor_member_id, actor_name_snapshot, payload, created_at)
        values (${gid}, ${String(message.id)}, ${position}, ${eventId},
          ${actor?.member_id || null}, ${message.n || null}, ${JSON.stringify(message)}::jsonb,
          ${stamp(message.at)})
        on conflict (gid, message_id) do nothing`;
    }
    data.chat = messages;
    if (JSON.stringify(data) !== JSON.stringify(original)) {
      await sql`update hg2_groups set data = ${JSON.stringify(data)}::jsonb, v = v + 1 where id = ${gid}`;
    }
    // Name-only historical actors remain display-name snapshots; they are never mapped to accounts.
  }
}
