import { extra } from './_extra.js';
import { money, summary } from './_money.js';
import { people, gameList } from './_people.js';
import { neon } from '@neondatabase/serverless';
import { createHash, randomUUID } from 'node:crypto';

const hash = s => createHash('sha256').update(s).digest('hex');
const str = (v, n = 80) => String(v ?? '').trim().slice(0, n);
const num = v => Math.min(1e6, Math.max(0, Math.round((Number(v) || 0) * 100) / 100));
const fail = m => { throw new Error(m); };

function waitlistOf(e) {
  let heads = 0, full = false;
  return e.rsvp.filter(r => r.s === 'going').filter(r => {
    const size = 1 + (r.plus || 0);
    if (!full && (!e.cap || heads + size <= e.cap)) { heads += size; return false; }
    return (full = true);
  }).map(r => r.n);
}

const snapshot = d => new Map(d.events.map(e => [e.id, waitlistOf(e)]));
function alertChanges(d, before) {
  d.alerts ??= {};
  for (const e of d.events) {
    const was = before.get(e.id) || [], now = waitlistOf(e);
    const tell = (n, text) => (d.alerts['u:' + n.toLowerCase()] ??= []).push(text);
    now.filter(n => !was.includes(n)).forEach(n => tell(n, `You are on the waitlist for ${e.title}.`));
    was.filter(n => !now.includes(n) && e.rsvp.some(r => r.n === n && r.s === 'going'))
      .forEach(n => tell(n, `You have a spot at ${e.title}. You moved up from the waitlist.`));
  }
}

async function drive(body) {
  const r = await fetch(process.env.DRIVE_SCRIPT_URL, { method: 'POST', body: JSON.stringify({ ...body, secret: process.env.DRIVE_SECRET }) });
  const out = await r.json().catch(() => ({}));
  if (!out.ok) throw new Error('Google Drive: ' + (out.error || 'check the script deployment.'));
  return out;
}

// Group chat. Older event messages are carried over the first time.
function chatOf(d) {
  return d.chat ||= d.events.flatMap(e => (e.posts || []).filter(p => p.kind !== 'Feedback')
    .map((p, i) => ({ ...p, id: p.id || createHash('sha256').update(e.id + i + p.n + p.text).digest('hex').slice(0, 16) }))).sort((x, y) => (x.at || 0) - (y.at || 0));
}

function apply(d, b, me, host) {
  if (b.type === 'load') return;
  if (b.type === 'rename') {
    if (!host) fail('Only hosts can rename the group.');
    d.name = str(b.group, 40) || fail('Enter a group name.'); return;
  }
  if (b.type === 'announce' || b.type === 'unannounce') {
    if (!host) fail('Only hosts can post announcements.');
    d.announcements ??= [];
    if (b.type === 'unannounce') d.announcements = d.announcements.filter(x => x.id !== b.ref);
    else d.announcements.unshift({ id: randomUUID(), n: me, text: str(b.label, 300) || fail('Type something first.'), at: new Date().toISOString().slice(0, 10) });
    return;
  }
  if (b.type === 'pin_reset') {
    if (!host) fail('Only hosts can reset a PIN.');
    const member = d.members['u:' + String(b.ref).toLowerCase()] || fail('Member not found.');
    member.secret = ''; return;
  }
  if (['chat_send', 'chat_save'].includes(b.type)) {
    const chat = chatOf(d), text = str(b.text, 300);
    if (b.type === 'chat_send') {
      chat.push({ id: randomUUID(), n: me, text: text || fail('Type a message.'), at: Date.now() });
      d.chat = chat.slice(-500); return;
    }
    const p = chat.find(x => x.id === b.ref) || fail('That message no longer exists.');
    if (p.n !== me || !(Date.now() - p.at < 900000)) fail('Messages can only be edited by their author within 15 minutes.');
      p.text = text || fail('Type a message.'); p.edited = true;
    return;
  }
  if (b.type === 'profile') {
    (d.profiles ??= {})[me] = { avatar: str(b.avatar, 4), diet: str(b.diet, 120) }; return;
  }
  if (b.type === 'seen') { delete d.alerts?.['u:' + me.toLowerCase()]; return; }
  const needHost = () => host || fail('Only hosts can do that.');
  if (b.type === 'event') {
    needHost();
    d.events.push({ id: randomUUID(), title: str(b.title) || 'Game night', when: str(b.when), venue: str(b.venue),
      fee: num(b.fee), cap: num(b.cap), rsvp: [], notes: str(b.notes, 400), status: 'planning', tasks: (b.template ? ['Confirm venue', 'Send invites', 'Plan food'] : []).map(label => ({ id: randomUUID(), label, assignee: '', due: '', done: false })), items: [], menu: [], pays: [], expenses: [], scores: [] });
    return;
  }
  const e = d.events.find(x => x.id === b.id) || fail('That event no longer exists.');
  if (money(e, b, me, host) || people(d, e, b, me, host)) return;
  const find = (list) => list.find(x => x.id === b.ref) || fail('That entry no longer exists.');
  const label = () => str(b.label) || fail('Enter a name first.');
  switch (b.type) {
    case 'remove': needHost(); d.events = d.events.filter(x => x !== e); break;
    case 'rsvp': {
      const who = host && b.guest ? str(b.guest, 30) : me;
      const going = b.status === 'going';
      if (!host && e.deadline && new Date().toISOString().slice(0, 10) > e.deadline) fail('RSVPs have closed.');
      const cur = e.rsvp.find(r => r.n === who);
      if (cur && cur.s === b.status) break;
      e.rsvp = e.rsvp.filter(r => r.n !== who);
      e.rsvp.push({ n: who, s: going ? 'going' : b.status === 'maybe' ? 'maybe' : 'no' });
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
    case 'expense': needHost(); e.expenses.push({ id: randomUUID(), label: label(), amt: num(b.amt) }); break;
    case 'score': e.scores.push({ game: str(b.game, 30), winner: label() }); break;
    default: extra(d, e, b, me, host);
  }
}

function view(d, me, host) {
  return d.events.map(e => {
    const going = e.rsvp.filter(r => r.s === 'going').map(r => r.n);
    const waitlist = waitlistOf(e);
    const due = n => waitlist.includes(n) ? 0 : e.fee * (1 + (e.rsvp.find(r => r.n === n)?.plus || 0)) + e.menu.reduce((t, m) => t + (m.orders.includes(n) ? m.price : 0), 0);
    const paid = n => e.pays.reduce((t, p) => t + (p.n === n && p.ok ? p.amt : 0), 0);
    const people = [...new Set([...going, ...e.pays.filter(p => !p.deleted).map(p => p.n)])];
    const sums = summary(e, me, host);
    const polls = (e.polls || []).map(p => {
      const visible = host || p.resultsVisibility !== 'after_close' || p.closed;
      const opts = (p.opts || []).map((o, i) => {
        const voters = o.votes || [];
        return { ...o, count: visible ? voters.length : null, votes: visible && !p.anonymous ? voters : [], myVote: voters.includes(me) };
      });
      return { ...p, opts, myVotes: (p.opts || []).map((o, i) => (o.votes || []).includes(me) ? i : -1).filter(i => i >= 0),
        resultsVisible: visible, totalVotes: visible ? [...new Set((p.opts || []).flatMap(o => o.votes || []))].length : null };
    });
    return { ...e, polls, waitlist, menu: e.menu.map(m => ({ ...m, count: m.orders.filter(n => !waitlist.includes(n)).length })), log: host ? e.log : [],
      pays: e.pays.filter(p => host || p.n === me),
      collected: e.pays.reduce((t, p) => t + (p.ok ? p.amt : 0), 0),
      mine: { due: due(me), paid: paid(me) },
      payStatus: people.map(n => ({ n, settled: paid(n) >= due(n), part: paid(n) > 0 })), ...sums };
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { DATABASE_URL, GROUP_CODE, HOST_CODE } = process.env;
  if (!DATABASE_URL || !GROUP_CODE || !HOST_CODE) return res.status(500).json({ error: 'Set DATABASE_URL, GROUP_CODE and HOST_CODE in Vercel.' });
  try {
    const b = req.body || {};
    const host = b.code === HOST_CODE;
    const limiter = neon(DATABASE_URL);
    await limiter`create table if not exists hangout_fail (k text not null, at timestamptz not null default now())`;
    const ip = 'ip:' + String(req.headers['x-forwarded-for'] || '').split(',')[0], who = 'name:' + str(b.name, 30).toLowerCase();
    const [tries] = await limiter`select count(*) filter (where k = ${ip})::int as ip, count(*) filter (where k = ${who})::int as who from hangout_fail where at > now() - interval '15 minutes'`;
    if (tries.ip >= 20 || tries.who >= 10) return res.status(429).json({ error: 'Too many wrong attempts. Wait 15 minutes and try again.' });
    const miss = () => limiter`insert into hangout_fail (k) values (${ip}), (${who})`;
    if (!host && b.code !== GROUP_CODE) { await miss(); return res.status(401).json({ error: 'Wrong group code.' }); }
    const me = str(b.name, 30), pin = str(b.pin, 20);
    if (!me || pin.length < 4) return res.status(401).json({ error: 'Enter your name and a PIN of 4 or more characters.' });

    const sql = neon(DATABASE_URL);
    await sql`create table if not exists hangout (id int primary key, data jsonb not null, v int not null)`;
    await sql`insert into hangout values (1, '{"members":{},"events":[]}', 0) on conflict do nothing`;
    for (let attempt = 0; attempt < 5; attempt++) {
      const [row] = await sql`select data, v from hangout where id = 1`;
      const d = row.data, key = 'u:' + me.toLowerCase(), secret = hash(key + pin);
      const known = d.members[key];
      d.events.forEach(e => (e.posts || []).forEach((p, n) => p.id ??= hash(e.id + n + p.n + p.text).slice(0, 16)));
      if (known?.secret && known.secret !== secret) await miss();
      if (known?.secret && known.secret !== secret) return res.status(401).json({ error: 'Wrong PIN for that name.' });
      const name = known ? known.name : me;
      if (!known?.secret) d.members[key] = { name, secret };
      await sql`create table if not exists hangout_img (id text primary key, data text not null)`;
      const useDrive = process.env.DRIVE_SCRIPT_URL && process.env.DRIVE_SECRET;
      if (b.type === 'img') {
        const photo = d.events.flatMap(e => e.photos || []).find(p => p.id === b.ref);
        const pay = d.events.flatMap(e => e.pays || []).find(p => p.receipt === b.ref);
        if (pay) {
          if (!host && pay.n !== name) return res.status(403).json({ error: 'Only the host can view that receipt.' });
          if (pay.drive) return res.json({ img: (await drive({ action: 'get', file: pay.receipt })).img });
        }
        if (photo?.drive) return res.json({ img: (await drive({ action: 'get', file: photo.id })).img });
        const [p] = await sql`select data from hangout_img where id = ${str(b.ref)}`;
        return res.json({ img: p?.data });
      }
      if (b.type === 'drivelinks') {
        const out = useDrive ? await drive({ action: 'links', events: d.events.map(e => e.id) }).catch(() => ({})) : {};
        return res.json({ links: out.links || {} });
      }
      const before = snapshot(d);
      if (b.type === 'upload') {
        const e = d.events.find(x => x.id === b.id), img = String(b.img || '');
        if (!e || !img.startsWith('data:image/jpeg;base64,') || img.length > 900000) throw new Error('That photo could not be uploaded.');
        const kind = b.kind === 'Receipt' && host ? 'Receipt' : 'Photo';
        let id = hash(img).slice(0, 24);
        if (useDrive) id = (await drive({ action: 'upload', event: e.id, title: e.title, kind, img })).file;
        else await sql`insert into hangout_img values (${id}, ${img}) on conflict do nothing`;
        (e.photos ??= []).push({ id, n: name, kind, drive: !!useDrive });
      } else {
        if (b.type === 'pay_add') {
          const e = d.events.find(x => x.id === b.id), img = String(b.img || '');
          b.receipt = ''; b.drive = false;
          if (img && e) {
            if (!img.startsWith('data:image/jpeg;base64,') || img.length > 900000) throw new Error('That receipt image is too large or not supported.');
            if (useDrive) { b.receipt = (await drive({ action: 'upload', event: e.id, title: e.title, kind: 'Receipt', img })).file; b.drive = true; }
            else { b.receipt = hash(img).slice(0, 24); await sql`insert into hangout_img values (${b.receipt}, ${img}) on conflict do nothing`; }
          }
        }
        apply(d, b, name, host);
      }
      alertChanges(d, before);
      if (b.type !== 'load' || !known?.secret) {
        const saved = await sql`update hangout set data = ${JSON.stringify(d)}::jsonb, v = v + 1 where id = 1 and v = ${row.v} returning v`;
        if (!saved.length) continue;
        if (b.type === 'event' && useDrive) {
          const e = d.events.at(-1);
          await drive({ action: 'folders', event: e.id, title: e.title }).catch(err => console.error(err));
        }
      }
      return res.json({ me: name, host, group: d.name, chat: chatOf(d), profiles: d.profiles || {}, announcements: d.announcements || [], games: gameList(d), events: view(d, name, host), alerts: d.alerts?.['u:' + name.toLowerCase()] || [], members: Object.values(d.members).map(m => m.name), invite: host ? GROUP_CODE : undefined });
    }
    res.status(409).json({ error: 'Busy. Try again.' });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message });
  }
}
