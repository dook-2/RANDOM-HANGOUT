import { extra } from './_extra.js';
import { neon } from '@neondatabase/serverless';
import { createHash, randomUUID } from 'node:crypto';

const hash = s => createHash('sha256').update(s).digest('hex');
const str = (v, n = 80) => String(v ?? '').trim().slice(0, n);
const num = v => Math.min(1e6, Math.max(0, Math.round((Number(v) || 0) * 100) / 100));
const fail = m => { throw new Error(m); };

function apply(d, b, me, host) {
  if (b.type === 'load') return;
  const needHost = () => host || fail('Only hosts can do that.');
  if (b.type === 'event') {
    needHost();
    d.events.push({ id: randomUUID(), title: str(b.title) || 'Game night', when: str(b.when), venue: str(b.venue),
      fee: num(b.fee), cap: num(b.cap), rsvp: [], items: [], menu: [], pays: [], expenses: [], scores: [] });
    return;
  }
  const e = d.events.find(x => x.id === b.id) || fail('That event no longer exists.');
  const find = (list) => list.find(x => x.id === b.ref) || fail('That entry no longer exists.');
  const label = () => str(b.label) || fail('Enter a name first.');
  switch (b.type) {
    case 'remove': needHost(); d.events = d.events.filter(x => x !== e); break;
    case 'rsvp': {
      const going = b.status === 'going';
      if (!host && e.deadline && new Date().toISOString().slice(0, 10) > e.deadline) fail('RSVPs have closed.');
      const cur = e.rsvp.find(r => r.n === me);
      if (cur && cur.s === b.status) break;
      e.rsvp = e.rsvp.filter(r => r.n !== me);
      e.rsvp.push({ n: me, s: going ? 'going' : b.status === 'maybe' ? 'maybe' : 'no' });
      break;
    }
    case 'item': e.items.push({ id: randomUUID(), label: label(), by: '' }); break;
    case 'claim': {
      const i = find(e.items);
      if (i.by && i.by !== me && !host) fail(i.by + ' is already bringing that.');
      i.by = i.by ? '' : me; break;
    }
    case 'dish': needHost(); e.menu.push({ id: randomUUID(), label: label(), price: num(b.price), orders: [] }); break;
    case 'order': {
      const m = find(e.menu);
      m.orders = m.orders.includes(me) ? m.orders.filter(n => n !== me) : [...m.orders, me]; break;
    }
    case 'pay':
      if (!num(b.amt)) fail('Enter the amount you paid.');
      e.pays.push({ id: randomUUID(), n: me, amt: num(b.amt), method: str(b.method, 20), txn: str(b.txn, 40), ok: false }); (e.log ??= []).push(`${me} recorded ${num(b.amt)}`); break;
    case 'confirm': { needHost(); const p = find(e.pays); p.ok = !p.ok; (e.log ??= []).push(`${me} ${p.ok ? 'confirmed' : 'unconfirmed'} ${p.amt} from ${p.n}`); break; }
    case 'expense': needHost(); e.expenses.push({ id: randomUUID(), label: label(), amt: num(b.amt) }); break;
    case 'score': e.scores.push({ game: str(b.game, 30), winner: label() }); break;
    default: extra(d, e, b, me, host);
  }
}

function view(d, me, host) {
  return d.events.map(e => {
    const going = e.rsvp.filter(r => r.s === 'going').map(r => r.n);
    const due = n => e.fee * (1 + (e.rsvp.find(r => r.n === n)?.plus || 0)) + e.menu.reduce((t, m) => t + (m.orders.includes(n) ? m.price : 0), 0);
    const paid = n => e.pays.reduce((t, p) => t + (p.n === n && p.ok ? p.amt : 0), 0);
    const people = [...new Set([...going, ...e.pays.map(p => p.n)])];
    return { ...e, log: host ? e.log : [],
      pays: e.pays.filter(p => host || p.n === me),
      collected: e.pays.reduce((t, p) => t + (p.ok ? p.amt : 0), 0),
      mine: { due: due(me), paid: paid(me) },
      status: people.map(n => ({ n, settled: paid(n) >= due(n), part: paid(n) > 0 })) };
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { DATABASE_URL, GROUP_CODE, HOST_CODE } = process.env;
  if (!DATABASE_URL || !GROUP_CODE || !HOST_CODE) return res.status(500).json({ error: 'Set DATABASE_URL, GROUP_CODE and HOST_CODE in Vercel.' });
  try {
    const b = req.body || {};
    const host = b.code === HOST_CODE;
    if (!host && b.code !== GROUP_CODE) return res.status(401).json({ error: 'Wrong group code.' });
    const me = str(b.name, 30), pin = str(b.pin, 20);
    if (!me || pin.length < 4) return res.status(401).json({ error: 'Enter your name and a PIN of 4 or more characters.' });

    const sql = neon(DATABASE_URL);
    await sql`create table if not exists hangout (id int primary key, data jsonb not null, v int not null)`;
    await sql`insert into hangout values (1, '{"members":{},"events":[]}', 0) on conflict do nothing`;
    for (let attempt = 0; attempt < 5; attempt++) {
      const [row] = await sql`select data, v from hangout where id = 1`;
      const d = row.data, key = 'u:' + me.toLowerCase(), secret = hash(key + pin);
      const known = d.members[key];
      if (known && known.secret !== secret) return res.status(401).json({ error: 'Wrong PIN for that name.' });
      const name = known ? known.name : me;
      if (!known) d.members[key] = { name, secret };
      await sql`create table if not exists hangout_img (id text primary key, data text not null)`;
      if (b.type === 'img') {
        const [p] = await sql`select data from hangout_img where id = ${str(b.ref)}`;
        return res.json({ img: p?.data });
      }
      if (b.type === 'upload') {
        const e = d.events.find(x => x.id === b.id), img = String(b.img || '');
        if (!e || !img.startsWith('data:image/jpeg;base64,') || img.length > 900000) throw new Error('That photo could not be uploaded.');
        const id = hash(img).slice(0, 24);
        await sql`insert into hangout_img values (${id}, ${img}) on conflict do nothing`;
        (e.photos ??= []).push({ id, n: name, kind: b.kind === 'Receipt' && host ? 'Receipt' : 'Photo' });
      } else apply(d, b, name, host);
      if (b.type !== 'load' || !known) {
        const saved = await sql`update hangout set data = ${JSON.stringify(d)}::jsonb, v = v + 1 where id = 1 and v = ${row.v} returning v`;
        if (!saved.length) continue;
      }
      return res.json({ me: name, host, events: view(d, name, host), invite: host ? GROUP_CODE : undefined });
    }
    res.status(409).json({ error: 'Busy. Try again.' });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message });
  }
}
