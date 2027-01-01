import { extra, pollView } from './_extra.js';
import { money, summary } from './_money.js';
import { people, gameList } from './_people.js';
import { neon } from '@neondatabase/serverless';
import { createHash, randomUUID } from 'node:crypto';
import { isSupportedCurrency, DEFAULT_CURRENCY } from '../src/react/currency.js';
import { isSupportedCurrency, DEFAULT_CURRENCY } from '../src/react/currency.js';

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

function apply(d, b, me, host, senderId = '', groupId = '', memberId = '') {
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
      const replyTo = str(b.replyTo, 80);
      if (replyTo && !chat.some(p => p.id === replyTo)) fail('The message you are replying to no longer exists.');
      const attachment = b.attachment?.id ? { id: str(b.attachment.id, 200), name: str(b.attachment.name, 100) || 'Image', kind: 'image', ...(b.attachment.drive ? { drive: true, mimeType: str(b.attachment.mimeType, 80) || 'image/jpeg', size: Number(b.attachment.size) || 0 } : {}) } : null;
      if (!text && !attachment) fail('Type a message or attach an image.');
      chat.push({ id: randomUUID(), n: me, senderId, groupId, memberId: memberId || null, text, at: Date.now(), ...(replyTo ? { replyTo } : {}), ...(attachment ? { attachment } : {}) });
      d.chat = chat.slice(-500); d.chatRevision = (Number(d.chatRevision) || 0) + 1;
      (d.chatReads ??= {})['u:' + me.toLowerCase()] = Date.now();
      return;
    }
    const p = chat.find(x => x.id === b.ref) || fail('That message no longer exists.');
    if (p.n !== me || !(Date.now() - p.at < 900000)) fail('Messages can only be edited by their author within 15 minutes.');
    p.text = text || fail('Type a message.'); p.edited = true; d.chatRevision = (Number(d.chatRevision) || 0) + 1;
    return;
  }
  if (b.type === 'chat_react') {
    const p = chatOf(d).find(x => x.id === b.ref) || fail('That message no longer exists.');
    const emoji = ['👍', '❤️', '😂', '😮', '🎉'].includes(b.emoji) ? b.emoji : fail('Choose a supported reaction.');
    p.reactions ??= {};
    const users = p.reactions[emoji] || [];
    p.reactions[emoji] = users.includes(me) ? users.filter(n => n !== me) : [...users, me];
    if (!p.reactions[emoji].length) delete p.reactions[emoji];
    d.chatRevision = (Number(d.chatRevision) || 0) + 1;
    return;
  }
  if (b.type === 'chat_delete') {
    const p = chatOf(d).find(x => x.id === b.ref) || fail('That message no longer exists.');
    if (p.n !== me && !host) fail('You can only delete your own messages.');
    if (p.deleted) return;
    p.deleted = true; p.deletedAt = Date.now(); p.deletedBy = me;
    p.text = ''; delete p.attachment; p.reactions = {};
    d.chatPinned = (d.chatPinned || []).filter(id => id !== p.id);
    d.chatRevision = (Number(d.chatRevision) || 0) + 1;
    return;
  }
  if (b.type === 'chat_pin') {
    if (!host) fail('Only hosts can pin group messages.');
    const p = chatOf(d).find(x => x.id === b.ref) || fail('That message no longer exists.');
    d.chatPinned ??= [];
    d.chatPinned = d.chatPinned.includes(p.id) ? d.chatPinned.filter(id => id !== p.id) : [...d.chatPinned.slice(-4), p.id];
    d.chatRevision = (Number(d.chatRevision) || 0) + 1;
    return;
  }
  if (b.type === 'chat_seen') {
    (d.chatReads ??= {})['u:' + me.toLowerCase()] = Date.now();
    return;
  }
  if (b.type === 'profile') {
    const profile = { ...(d.profiles?.[me] || {}), avatar: str(b.avatar, 4), allergies: str(b.allergies, 200), foodPreferences: str(b.foodPreferences, 200) };
    if (b.legacyFoodNoteReviewed === 'yes') delete profile.diet;
    (d.profiles ??= {})[me] = profile; return;
  }
  if (b.type === 'seen') { delete d.alerts?.['u:' + me.toLowerCase()]; return; }
  if (b.type === 'event') {
    let selection = {};
    try { selection = JSON.parse(String(b.templateSelection || '{}')); } catch { selection = {}; }
    const selected = key => Array.isArray(selection[key]) ? selection[key].slice(0, 100) : [];
    const bring = selected('bring').map(item => {
      const perPerson = Math.min(1000, Math.max(0, Number(item.perPerson) || 0));
      return { id: randomUUID(), label: str(item.label, 120) || fail('A Bring item is missing its name.'), qty: str(item.qty, 40), perPerson, unit: str(item.unit, 24), qtyAuto: perPerson > 0, owner: me, claims: [] };
    });
    const buy = selected('buy').map(item => {
      const perPerson = Math.min(1000, Math.max(0, Number(item.perPerson) || 0));
      return { id: randomUUID(), label: str(item.label, 120) || fail('A Buy / book item is missing its name.'), price: 0,
        qty: Math.max(0, num(item.qty) || 1), perPerson, unit: str(item.unit, 24), qtyAuto: perPerson > 0, by: me, at: new Date().toISOString() };
    });
    const tasks = selected('todo').map(label => ({ id: randomUUID(), by: me, label: str(label, 200) || fail('A To do item is missing its name.'), assignee: '', due: '', done: false }));
    const title = str(b.title) || 'New event';
    const currency = b.currency == null || b.currency === '' ? DEFAULT_CURRENCY : b.currency;
    if (!isSupportedCurrency(currency)) fail('Choose a supported event currency.');
    d.hasCreatedEvent = true;
    d.events.push({ id: randomUUID(), title, currency, hostSub: senderId, hostName: me, when: str(b.when), venue: str(b.venue),
      payToNumber: str(b.payToNumber, 30), payToName: str(b.payToName, 80), fee: num(b.fee), cap: num(b.cap), rsvp: [],
      notes: str(b.notes, 400), status: 'planning', tasks, items: bring, lines: buy, menu: [], pays: [], expenses: [], scores: [] });
    return;
  }
  const e = d.events.find(x => x.id === b.id) || fail('That event no longer exists.');
  const legacyEventHost = !e.hostSub && typeof e.hostName === 'string' && e.hostName.toLowerCase() === me.toLowerCase();
  const eventHost = host || (!!senderId && (e.hostSub === senderId || legacyEventHost));
  const needEventHost = () => eventHost || fail('Only hosts or this event’s host can do that.');
  if (money(e, b, me, eventHost, memberId) || people(d, e, b, me, eventHost)) return;
  const find = (list) => list.find(x => x.id === b.ref) || fail('That entry no longer exists.');
  const label = () => str(b.label) || fail('Enter a name first.');
  switch (b.type) {
    case 'remove': needEventHost(); d.hasCreatedEvent = true; d.events = d.events.filter(x => x !== e); break;
    case 'rsvp': {
      const who = eventHost && b.guest ? str(b.guest, 30) : me;
      const going = b.status === 'going';
      if (!eventHost && e.deadline && new Date().toISOString().slice(0, 10) > e.deadline) fail('RSVPs have closed.');
      const cur = e.rsvp.find(r => r.n === who);
      if (cur && cur.s === b.status) break;
      e.rsvp = e.rsvp.filter(r => r.n !== who);
      e.rsvp.push({ n: who, s: going ? 'going' : b.status === 'maybe' ? 'maybe' : 'no' });
      break;
    }
    case 'item': e.items.push({ id: randomUUID(), label: label(), by: '' }); break;
    case 'claim': {
      const i = find(e.items);
      if (i.by && i.by !== me && !eventHost) fail(i.by + ' is already bringing that.');
      i.by = i.by ? '' : me; break;
    }
    case 'dish': needEventHost(); e.menu.push({ id: randomUUID(), label: label(), price: num(b.price), orders: [] }); break;
    case 'order': {
      const m = find(e.menu);
      m.orders = m.orders.includes(me) ? m.orders.filter(n => n !== me) : [...m.orders, me]; break;
    }
    case 'expense': needEventHost(); e.expenses.push({ id: randomUUID(), label: label(), amt: num(b.amt) }); break;
    case 'score': e.scores.push({ id: randomUUID(), game: str(b.game, 30), winner: label(), by: me }); break;
    default: extra(d, e, b, me, eventHost, senderId);
  }
}

function view(d, me, host, subject = '') {
  return d.events.map(e => {
    const legacyEventHost = !e.hostSub && typeof e.hostName === 'string' && e.hostName.toLowerCase() === me.toLowerCase();
    const eventHost = host || (!!subject && (e.hostSub === subject || legacyEventHost));
    const { hostSub, ...publicEvent } = e;
    const going = e.rsvp.filter(r => r.s === 'going').map(r => r.n);
    const waitlist = waitlistOf(e);
    const due = n => waitlist.includes(n) ? 0 : e.fee * (1 + (e.rsvp.find(r => r.n === n)?.plus || 0)) + e.menu.reduce((t, m) => t + (m.orders.includes(n) ? m.price : 0), 0);
    const paid = n => e.pays.reduce((t, p) => t + (p.n === n && p.ok ? p.amt : 0), 0);
    const people = [...new Set([...going, ...e.pays.filter(p => !p.deleted).map(p => p.n)])];
    const sums = summary(e, me, eventHost);
    const headcount = Math.max(1, e.rsvp.filter(r => r.s === 'going').reduce((total, r) => total + 1 + Math.max(0, Number(r.plus) || 0), 0));
    const scaledItems = (e.items || []).map(item => item.perPerson > 0 && item.qtyAuto !== false
      ? { ...item, qty: `${Number(item.perPerson) * headcount} ${item.unit || 'items'}` } : item);
    const scaledLines = (e.lines || []).map(item => item.perPerson > 0 && item.qtyAuto !== false
      ? { ...item, qty: Number((Number(item.perPerson) * headcount).toFixed(2)) } : item);
    return { ...publicEvent, currency: e.currency || DEFAULT_CURRENCY, isEventHost: !!subject && (e.hostSub === subject || legacyEventHost), canManage: eventHost, polls: (e.polls || []).map(p => pollView(p, me, eventHost)), expenses: eventHost ? (e.expenses || []) : (e.expenses || []).map(({ audit, ...x }) => x), waitlist, menu: e.menu.map(m => ({ ...m, count: m.orders.filter(n => !waitlist.includes(n)).length })), log: eventHost ? e.log : [],
      pays: e.pays.filter(p => eventHost || p.n === me),
      collected: e.pays.reduce((t, p) => t + (p.ok ? p.amt : 0), 0),
      mine: { due: due(me), paid: paid(me) },
      payStatus: people.map(n => ({ n, settled: paid(n) >= due(n), part: paid(n) > 0 })), ...sums, items: scaledItems, lines: scaledLines };
  });
}

export { apply, view, snapshot, alertChanges, gameList, chatOf };
