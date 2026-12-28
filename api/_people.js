import { randomUUID } from 'node:crypto';
const str = (v, n = 80) => String(v ?? '').trim().replace(/\s+/g, ' ').slice(0, n);
const fail = m => { throw new Error(m); };
const DEFAULTS = ['Uno', 'Jenga', 'Monopoly', 'Cards', 'Tic-tac-toe', 'Connect 4', '30 Seconds'];
export function ensureScoreIds(d) {
  let changed = false;
  for (const event of d.events || []) {
    event.scores ??= [];
    for (const score of event.scores) if (!score.id) { score.id = randomUUID(); changed = true; }
  }
  return changed;
}

export function gameList(d) {
  const seen = new Map();
  [...DEFAULTS, ...(d.games || []), ...d.events.flatMap(e => e.games || [])].forEach(g => seen.has(str(g).toLowerCase()) || seen.set(str(g).toLowerCase(), str(g)));
  return [...seen.values()];
}

export function people(d, e, b, me, eventHost) {
  const find = (list, ref = b.ref) => list.find(x => x.id === ref) || fail('That record no longer exists.');
  const own = who => eventHost || who === me || fail('You can only change your own entries.');
  e.items ??= []; e.scores ??= [];
  e.scores.forEach(score => { if (!score.id) score.id = randomUUID(); });
  e.items.forEach(i => i.claims ??= i.by ? [{ id: randomUUID(), n: i.by, qty: '' }] : []);
  switch (b.type) {
    case 'guest_del': {
      own(b.ref);
      if (!e.rsvp.some(r => r.n === b.ref)) fail('That guest is not on the list.');
      e.rsvp = e.rsvp.filter(r => r.n !== b.ref); break;
    }
    case 'dish_save': case 'dish_del': case 'order_del': {
      if (!eventHost) fail('Only hosts or this event’s host can change the menu.');
      const m = find(e.menu);
      if (b.type === 'dish_del') e.menu = e.menu.filter(x => x !== m);
      else if (b.type === 'order_del') m.orders = m.orders.filter(n => n !== b.who);
      else {
        const price = Math.round(Number(b.price) * 100) / 100;
        if (String(b.price).trim() === '' || !(price >= 0 && price <= 1e6)) fail('Enter a valid price.');
        Object.assign(m, { label: str(b.label) || fail('Enter the dish name.'), price });
      }
      break;
    }
    case 'task_save': case 'task_del': {
      const t = find(e.tasks || []); own(t.by);
      if (b.type === 'task_del') e.tasks = e.tasks.filter(x => x !== t);
      else Object.assign(t, { label: str(b.label, 200) || fail('Enter the task.'), assignee: str(b.assignee, 30), due: str(b.due, 10) });
      break;
    }
    case 'post_save': case 'post_del': {
      const p = find(e.posts || []);
      if (b.type === 'post_del') own(p.n);
      else if (p.n !== me || !(Date.now() - p.at < 900000)) fail('Messages can only be edited by their author within 15 minutes.');
      if (b.type === 'post_del') e.posts = e.posts.filter(x => x !== p);
      else { p.text = str(b.text, 300) || fail('Type a message.'); p.edited = true; }
      break;
    }
    case 'item_save': {
      const data = { label: str(b.label) || fail('Enter an item.'), qty: str(b.qty, 40), qtyAuto: false };
      if (b.ref) { const i = find(e.items); own(i.owner); Object.assign(i, data); }
      else {
        if (!eventHost) fail('Only hosts or this event’s host can add items.');
        e.items.push({ id: randomUUID(), ...data, owner: me, claims: [] });
      }
      break;
    }
    case 'item_del': {
      const i = find(e.items); own(i.owner);
      if (!eventHost && i.claims.some(c => c.n !== me)) fail('Other people have claimed this, so only a host can delete it.');
      e.items = e.items.filter(x => x !== i); break;
    }
    case 'claim_save': {
      const i = find(e.items), qty = str(b.qty, 40) || fail('Enter how much you are bringing.');
      const mine = i.claims.find(c => c.n === me);
      if (mine) mine.qty = qty; else i.claims.push({ id: randomUUID(), n: me, qty });
      break;
    }
    case 'claim_del': {
      const i = e.items.find(x => x.claims.some(c => c.id === b.ref)) || fail('That claim no longer exists.');
      own(find(i.claims).n); i.claims = i.claims.filter(c => c.id !== b.ref); break;
    }
    case 'game_add': {
      const g = str(b.label, 30) || fail('Enter a game name.');
      if (gameList(d).some(x => x.toLowerCase() === g.toLowerCase())) fail(`${g} is already on the list.`);
      (d.games ??= []).push(g); break;
    }
    case 'win_add': {
      const game = gameList(d).find(g => g === b.game) || fail('Choose a game.');
      const winner = Object.values(d.members).find(m => m.name === b.winner)?.name || fail('Choose a winner.');
      e.scores.push({ id: randomUUID(), game, winner, by: me }); break;
    }
    case 'win_del': {
      const s = find(e.scores);
      own(s.by); e.scores = e.scores.filter(score => score !== s); break;
    }
    default: return false;
  }
  return true;
}
