import { randomUUID } from 'node:crypto';
import { isSupportedCurrency, isCurrencyLocked, DEFAULT_CURRENCY } from '../src/react/currency.js';
import { isSupportedCurrency, isCurrencyLocked, DEFAULT_CURRENCY } from '../src/react/currency.js';
const str = (v, n = 80) => String(v ?? '').trim().slice(0, n);
const num = v => Math.min(1e6, Math.max(0, Math.round((Number(v) || 0) * 100) / 100));
const fail = m => { throw new Error(m); };

export function pollView(p, me, eventHost) {
  const resultsVisible = !!eventHost || (p.resultsVisibility || 'immediate') !== 'after_close' || !!p.closed;
  const opts = (p.opts || []).map(o => {
    const voters = o.votes || [];
    return { ...o, count: resultsVisible ? voters.length : null, votes: resultsVisible && !p.anonymous ? voters : [], myVote: voters.includes(me) };
  });
  return { ...p, allowChange: p.allowChange !== false, anonymous: !!p.anonymous,
    resultsVisibility: p.resultsVisibility || 'immediate', opts,
    myVotes: (p.opts || []).map((o, i) => (o.votes || []).includes(me) ? i : -1).filter(i => i >= 0),
    resultsVisible, totalVotes: resultsVisible ? [...new Set((p.opts || []).flatMap(o => o.votes || []))].length : null };
}

export function extra(d, e, b, me, eventHost, senderId = '') {
  const needHost = () => eventHost || fail('Only hosts or this event’s host can do that.');
  const text = (n = 200) => str(b.label, n) || fail('Type something first.');
  const mine = () => e.rsvp.find(r => r.n === me) || fail('RSVP first.');
  e.polls ??= []; e.posts ??= []; e.games ??= [];
  e.tasks ??= [];
  const copy = (title, status) => d.events.push({ ...structuredClone(e), id: randomUUID(), hostSub: senderId, hostName: me, title, status, when: '', rsvp: [], pays: [], log: [], expenses: [], scores: [], polls: [], posts: [], photos: [], files: [], reviews: {},
    tasks: e.tasks.map(t => ({ ...t, done: false })), items: e.items.map(i => ({ ...i, by: '', claims: [] })), menu: e.menu.map(m => ({ ...m, orders: [] })) });
  switch (b.type) {
    case 'invite': {
      needHost(); const n = str(b.guest, 30);
      if (n && !e.rsvp.some(r => r.n === n)) e.rsvp.push({ n, s: 'pending' });
      break;
    }
    case 'task': needHost(); e.tasks.push({ id: randomUUID(), by: me, label: text(), assignee: str(b.assignee, 30), due: str(b.due, 10), done: false }); break;
    case 'done': { const t = e.tasks.find(t => t.id === b.ref) || fail('Task not found.'); t.done = !t.done; break; }
    case 'message': e.posts.push({ n: me, text: str(b.text, 300), at: Date.now() }); break;
    case 'lifecycle': needHost(); e.status = str(b.status, 20); break;
    case 'review': (e.reviews ??= {})[me] = Object.fromEntries(['well', 'better', 'lessons', 'ideas'].map(k => [k, str(b[k], 500)])); e.reviews[me].stars = Math.min(5, Math.max(0, Math.round(Number(b.stars) || 0))); break;
    case 'template': {
      needHost();
      const saved = {
        id: randomUUID(), name: str(b.name, 80) || str(e.title, 80) || 'My template',
        bring: (e.items || []).map(item => ({ label: str(item.label, 120), qty: str(item.qty, 40), perPerson: Number(item.perPerson) || 0, unit: str(item.unit, 24) })).filter(item => item.label),
        buy: (e.lines || []).map(item => ({ label: str(item.label, 120), qty: Number(item.qty) || 1, perPerson: Number(item.perPerson) || 0, unit: str(item.unit, 24) })).filter(item => item.label),
        todo: (e.tasks || []).map(item => str(item.label, 200)).filter(Boolean)
      };
      (d.templates ??= []).push(saved);
      break;
    }
    case 'clone': needHost(); copy(e.title + ' (copy)', 'planning'); break;
    case 'edit':
      needHost();
      for (const k of ['title', 'when', 'venue', 'deadline']) if (Object.prototype.hasOwnProperty.call(b, k)) e[k] = str(b[k]);
      if (b.notes != null) e.notes = str(b.notes, 400);
      if (b.about != null) e.about = str(b.about, 400);
      if (b.map != null) e.map = str(b.map, 300);
      for (const k of ['fee', 'cap']) if (b[k] !== '' && b[k] != null) e[k] = num(b[k]);
      if (Object.prototype.hasOwnProperty.call(b, 'currency')) {
        if (!isSupportedCurrency(b.currency)) fail('Choose a supported event currency.');
        if (b.currency !== (e.currency || DEFAULT_CURRENCY) && isCurrencyLocked(e)) fail('Currency cannot be changed after financial amounts or records have been added.');
        e.currency = b.currency;
      }
      if (b.payToNumber != null) e.payToNumber = str(b.payToNumber, 30);
      if (b.payToName != null) e.payToName = str(b.payToName, 80);
      break;
    case 'copy':
      needHost();
      d.events.push({ ...structuredClone(e), id: randomUUID(), hostSub: senderId, hostName: me, title: e.title + ' (copy)', when: '', deadline: '', cancelled: false,
        rsvp: [], pays: [], log: [], expenses: [], scores: [], polls: [], posts: [], photos: [],
        items: e.items.map(i => ({ ...i, by: '' })), menu: e.menu.map(m => ({ ...m, orders: [] })) });
      break;
    case 'cancel': needHost(); e.cancelled = !e.cancelled; break;
    case 'plus': mine().plus = Math.min(5, Math.floor(num(b.plus))); break;
    case 'diet': mine().diet = str(b.label, 120); break;
    case 'checkin': {
      needHost(); const r = e.rsvp.find(x => x.n === b.ref) || fail('Guest not found.'); r.here = !r.here; break;
    }
    case 'poll': {
      needHost();
      const type = ['single', 'multiple', 'yesno', 'date'].includes(b.pollType) ? b.pollType : 'single';
      const raw = type === 'yesno' ? ['Yes', 'No'] : str(b.options, 600).split(',').map(s => s.trim()).filter(Boolean);
      const opts = [...new Map(raw.map(label => [label.toLocaleLowerCase(), label])).values()];
      if (opts.length < 2 || opts.length > 12) fail('Add between 2 and 12 unique options.');
      const deadline = str(b.deadline, 30);
      if (deadline && !Number.isFinite(Date.parse(deadline))) fail('Choose a valid poll deadline.');
      e.polls.push({
        id: randomUUID(), q: str(b.question, 200) || text(), type, opts: opts.map(label => ({ label, votes: [] })),
        allowChange: b.allowChange !== 'false', anonymous: b.anonymous === 'true',
        resultsVisibility: b.resultsVisibility === 'after_close' ? 'after_close' : 'immediate',
        deadline, closed: false, createdBy: me, createdAt: new Date().toISOString(), finalizedOption: null
      }); break;
    }
    case 'vote': case 'poll_vote': {
      const p = e.polls.find(x => x.id === b.ref) || fail('Poll not found.');
      if (p.closed) fail('This poll is closed.');
      if (p.deadline && Date.now() > Date.parse(p.deadline)) fail('The voting deadline has passed.');
      const selected = p.type === 'multiple'
        ? (Array.isArray(b.opts) ? b.opts : String(b.opts || '').split(',')).map(Number)
        : [Number(b.opt)];
      const valid = [...new Set(selected)].filter(i => Number.isInteger(i) && i >= 0 && i < p.opts.length);
      if (!valid.length) fail('Select at least one option.');
      const alreadyVoted = p.opts.some(o => (o.votes || []).includes(me));
      if (alreadyVoted && p.allowChange === false) fail('This poll does not allow vote changes.');
      p.opts.forEach((o, i) => { o.votes = (o.votes || []).filter(n => n !== me); if (valid.includes(i)) o.votes.push(me); });
      break;
    }
    case 'poll_close': case 'poll_reopen': {
      needHost();
      const p = e.polls.find(x => x.id === b.ref) || fail('Poll not found.');
      p.closed = b.type === 'poll_close'; p.closedAt = p.closed ? new Date().toISOString() : null; p.closedBy = p.closed ? me : null;
      if (!p.closed) p.finalizedOption = null;
      break;
    }
    case 'poll_finalize': {
      needHost();
      const p = e.polls.find(x => x.id === b.ref) || fail('Poll not found.');
      const option = Number(b.opt);
      if (!Number.isInteger(option) || option < 0 || option >= p.opts.length) fail('Choose a valid winning option.');
      if (p.type === 'date') {
        const selectedDate = p.opts[option]?.label;
        if (!selectedDate || !Number.isFinite(Date.parse(selectedDate))) fail('Date poll options must contain a valid date or date and time.');
        if (b.setEventDate === 'true') e.when = selectedDate;
      }
      p.closed = true; p.closedAt ||= new Date().toISOString(); p.closedBy ||= me; p.finalizedOption = option; p.finalizedBy = me; p.finalizedAt = new Date().toISOString();
      break;
    }
    case 'poll_delete': {
      needHost(); const index = e.polls.findIndex(x => x.id === b.ref);
      if (index < 0) fail('Poll not found.');
      e.polls.splice(index, 1); break;
    }
    case 'post': e.posts.push({ n: me, text: text(), kind: b.kind === 'feedback' ? 'Feedback' : eventHost ? 'Announcement' : 'Comment' }); break;
    case 'game': e.games.push(text(30)); break;
    default: fail('Unknown action.');
  }
}
