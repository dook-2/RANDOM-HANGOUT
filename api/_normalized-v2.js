import { createHash } from 'node:crypto';
import { chatOf } from './_core-v2.js';

const stamp = value => {
  const numeric = Number(value);
  const date = Number.isFinite(numeric) && numeric > 0 ? new Date(numeric) : new Date(value || Date.now());
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
};

export async function loadNormalizedRecords(sql, gid, legacyData) {
  const data = structuredClone(legacyData || {});
  const [events, messages, payments] = await Promise.all([
    sql`select payload from hg2_events where gid = ${gid} order by position`,
    sql`select payload from hg2_chat_messages where gid = ${gid} order by position, created_at`,
    sql`select event_id, payload from hg2_payments where gid = ${gid} order by event_id, position`
  ]);
  const paymentMap = new Map();
  for (const row of payments) {
    if (!paymentMap.has(row.event_id)) paymentMap.set(row.event_id, []);
    paymentMap.get(row.event_id).push(row.payload);
  }
  data.events = events.map(row => {
    const event = row.payload;
    return { ...event, pays: paymentMap.get(String(event.id)) || [] };
  });
  data.chat = messages.map(row => row.payload);
  return data;
}

function eventForMessage(data, message) {
  for (const event of data.events || []) {
    for (let index = 0; index < (event.posts || []).length; index++) {
      const post = event.posts[index];
      const id = post.id || createHash('sha256').update(event.id + index + post.n + post.text).digest('hex').slice(0, 16);
      if (id === message.id) return event.id;
    }
  }
  return null;
}

export async function saveNormalizedRecords(sql, gid, expectedVersion, data) {
  const messages = chatOf(data);
  const eventRows = data.events || [];
  const chatRows = messages.map((message, position) => ({
    message,
    position,
    eventId: eventForMessage(data, message),
    actorSub: message.senderId || null,
    actorMemberId: message.memberId || null,
    actorName: message.n || null,
    createdAt: stamp(message.at)
  }));
  const paymentRows = eventRows.flatMap(event => (event.pays || []).map((payment, position) => ({
    eventId: String(event.id),
    paymentId: String(payment.id || createHash('sha256').update(gid + ':' + event.id + ':payment:' + position).digest('hex').slice(0, 24)),
    position,
    actorSub: null,
    actorMemberId: payment.memberId || null,
    actorName: payment.n || null,
    payment,
    createdAt: stamp(payment.at)
  })));
  const [saved] = await sql`
    with input as (
      select ${gid}::text as gid, ${expectedVersion}::int as expected_version,
        ${JSON.stringify(data)}::jsonb as payload,
        ${JSON.stringify(chatRows)}::jsonb as chat_rows,
        ${JSON.stringify(paymentRows)}::jsonb as payment_rows
    ),
    updated as (
      update hg2_groups g
      set data = i.payload, name = coalesce(i.payload->>'name', g.name), v = g.v + 1
      from input i
      where g.id = i.gid and g.v = i.expected_version
      returning g.id
    ),
    deleted_events as (
      delete from hg2_events e using updated u, input i
      where e.gid = u.id and not exists (
        select 1 from jsonb_array_elements(coalesce(i.payload->'events', '[]'::jsonb)) item
        where item->>'id' = e.event_id
      )
      returning e.event_id
    ),
    upsert_events as (
      insert into hg2_events (gid, event_id, position, payload, host_member_id, host_name_snapshot)
      select u.id, item.event->>'id', (item.ordinality - 1)::int, item.event,
        member.member_id, item.event->>'hostName'
      from updated u cross join input i
      cross join lateral jsonb_array_elements(coalesce(i.payload->'events', '[]'::jsonb))
        with ordinality as item(event, ordinality)
      left join lateral (select member_id from hg2_member_identities where gid = u.id and (member_id::text = item.event->>'hostMemberId' or sub = item.event->>'hostSub') order by case when member_id::text = item.event->>'hostMemberId' then 0 else 1 end limit 1) member on true
      where nullif(item.event->>'id', '') is not null
      on conflict (gid, event_id) do update set
        position = excluded.position, payload = excluded.payload,
        host_member_id = excluded.host_member_id, host_name_snapshot = excluded.host_name_snapshot
      returning event_id
    ),
    delete_messages as (
      delete from hg2_chat_messages m using updated u, input i
      where m.gid = u.id and not exists (
        select 1 from jsonb_array_elements(i.chat_rows) item
        where item->'message'->>'id' = m.message_id
      )
      returning m.message_id
    ),
    upsert_messages as (
      insert into hg2_chat_messages
        (gid, message_id, position, event_id, actor_member_id, actor_name_snapshot, payload, created_at)
      select u.id, item.value->'message'->>'id', (item.value->>'position')::int,
        nullif(item.value->>'eventId', ''), member.member_id, item.value->>'actorName',
        item.value->'message', (item.value->>'createdAt')::timestamptz
      from updated u cross join input i
      cross join lateral jsonb_array_elements(i.chat_rows) item(value)
      left join lateral (select member_id from hg2_members where gid = u.id and (member_id::text = item.value->>'actorMemberId' or sub = item.value->>'actorSub') order by case when member_id::text = item.value->>'actorMemberId' then 0 else 1 end limit 1) member on true
      where nullif(item.value->'message'->>'id', '') is not null
      on conflict (gid, message_id) do update set
        position = excluded.position,
        event_id = coalesce(excluded.event_id, hg2_chat_messages.event_id),
        actor_member_id = excluded.actor_member_id,
        actor_name_snapshot = excluded.actor_name_snapshot,
        payload = excluded.payload, created_at = excluded.created_at
      returning message_id
    ),
    delete_payments as (
      delete from hg2_payments p using updated u, input i
      where p.gid = u.id and (
        exists (select 1 from deleted_events removed where removed.event_id = p.event_id)
        or not exists (
          select 1 from jsonb_array_elements(i.payment_rows) item
          where item->>'eventId' = p.event_id and item->>'paymentId' = p.payment_id
        )
      )
      returning p.payment_id
    ),
    upsert_payments as (
      insert into hg2_payments
        (gid, event_id, payment_id, position, payer_member_id, payer_name_snapshot, payload, created_at)
      select u.id, item.value->>'eventId', item.value->>'paymentId', (item.value->>'position')::int,
        member.member_id, item.value->>'actorName', item.value->'payment',
        (item.value->>'createdAt')::timestamptz
      from updated u cross join input i
      cross join lateral jsonb_array_elements(i.payment_rows) item(value)
      left join lateral (select member_id from hg2_members where gid = u.id and (member_id::text = item.value->>'actorMemberId' or sub = item.value->>'actorSub') order by case when member_id::text = item.value->>'actorMemberId' then 0 else 1 end limit 1) member on true
      on conflict (gid, event_id, payment_id) do update set
        position = excluded.position, payer_member_id = excluded.payer_member_id,
        payer_name_snapshot = excluded.payer_name_snapshot, payload = excluded.payload,
        created_at = excluded.created_at
      returning payment_id
    )
    select u.id from updated u
    cross join (select count(*) from deleted_events) event_cleanup
    cross join (select count(*) from delete_payments) payment_cleanup
  `;
  return saved ? [saved] : [];
}
