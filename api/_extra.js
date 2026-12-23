import { randomUUID } from 'node:crypto';
const str = (v, n = 80) => String(v ?? '').trim().slice(0, n);
const num = v => Math.min(1e6, Math.max(0, Math.round((Number(v) || 0) * 100) / 100));
const fail = m => { throw new Error(m); };

export function extra(d, e, b, me, host) {
  const needHost = () => host || fail('Only hosts can do that.');
  const text = (n = 200) => str(b.label, n) || fail('Type something first.');
  const mine = () => e.rsvp.find(r => r.n === me) || fail('RSVP first.');
  e.polls ??= []; e.posts ??= []; e.games ??= [];
  e.tasks ??= [];
  const copy = (title, status) => d.events.push({ ...structuredClone(e), id: randomUUID(), title, status, when: '', rsvp: [], pays: [], log: [], expenses: [], scores: [], polls: [], posts: [], photos: [], files: [], reviews: {},
    tasks: e.tasks.map(t => ({ ...t, done: false })), items: e.items.map(i => ({ ...i, by: '', claims: [] })), menu: e.menu.map(m => ({ ...m, orders: [] })) });
  switch (b.type) {
    case 'invite': {
      needHost(); const n = str(b.guest, 30);
      if (n && !e.rsvp.some(r => r.n === n)) e.rsvp.push({ n, s: 'pending' });
      break;
    }
    case 'task': e.tasks.push({ id: randomUUID(), by: me, label: text(), assignee: str(b.assignee, 30), due: str(b.due, 10), done: false }); break;
    case 'done': { const t = e.tasks.find(t => t.id === b.ref) || fail('Task not found.'); t.done = !t.done; break; }
    case 'message': e.posts.push({ n: me, text: str(b.text, 300), at: Date.now() }); break;
    case 'lifecycle': needHost(); e.status = str(b.status, 20); break;
    case 'review': (e.reviews ??= {})[me] = Object.fromEntries(['well', 'better', 'lessons', 'ideas'].map(k => [k, str(b[k], 500)])); e.reviews[me].stars = Math.min(5, Math.max(0, Math.round(Number(b.stars) || 0))); break;
    case 'template': needHost(); copy('Template: ' + e.title, 'draft'); break;
    case 'clone': needHost(); copy(e.title + ' (copy)', 'planning'); break;
    case 'edit':
      needHost();
      for (const k of ['title', 'when', 'venue', 'deadline']) if (b[k]) e[k] = str(b[k]);
      if (b.notes != null) e.notes = str(b.notes, 400);
      if (b.about) e.about = str(b.about, 400);
      if (b.map) e.map = str(b.map, 300);
      for (const k of ['fee', 'cap']) if (b[k] !== '' && b[k] != null) e[k] = num(b[k]);
      break;
    case 'copy':
      needHost();
      d.events.push({ ...structuredClone(e), id: randomUUID(), title: e.title + ' (copy)', when: '', deadline: '', cancelled: false,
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
      const opts = str(b.options, 300).split(',').map(s => s.trim()).filter(Boolean);
      if (opts.length < 2) fail('Add at least two options, separated by commas.');
      e.polls.push({ id: randomUUID(), q: str(b.question, 200) || text(), opts: opts.map(label => ({ label, votes: [] })) }); break;
    }
    case 'vote': {
      const p = e.polls.find(x => x.id === b.ref) || fail('Poll not found.');
      p.opts.forEach((o, i) => { o.votes = o.votes.filter(n => n !== me); if (i === Number(b.opt)) o.votes.push(me); }); break;
    }
    case 'post': e.posts.push({ n: me, text: text(), kind: b.kind === 'feedback' ? 'Feedback' : host ? 'Announcement' : 'Comment' }); break;
    case 'game': e.games.push(text(30)); break;
    default: fail('Unknown action.');
  }
}
