import { randomUUID } from 'node:crypto';
const str = (v, n = 80) => String(v ?? '').trim().slice(0, n);
const fail = m => { throw new Error(m); };
const amount = (v, what) => { const n = Math.round(Number(v) * 100) / 100; return String(v ?? '').trim() !== '' && n >= 0 && n <= 1e7 ? n : fail(`Enter a valid ${what}.`); };
const sum = (list, f) => Math.round(list.reduce((t, x) => t + f(x), 0) * 100) / 100;
export const statusOf = p => p.status || (p.ok ? 'Confirmed' : 'Pending Confirmation');

export function money(e, b, me, host) {
  const needHost = () => host || fail('Only hosts can do that.');
  const find = list => list.find(x => x.id === b.ref) || fail('That record no longer exists.');
  const stamp = () => new Date().toISOString();
  e.lines ??= []; e.expenses ??= []; e.pays ??= [];
  const upsert = (list, data) => b.ref ? Object.assign(find(list), data, { by: me, at: stamp() }) : list.push({ id: randomUUID(), ...data, by: me, at: stamp() });
  switch (b.type) {
    case 'budget_save': needHost(); upsert(e.lines, { label: str(b.label) || fail('Enter a description.'), price: amount(b.price, 'unit price'), qty: amount(b.qty, 'quantity') }); break;
    case 'budget_del': needHost(); find(e.lines); e.lines = e.lines.filter(x => x.id !== b.ref); break;
    case 'spend_save': {
      needHost();
      const line = e.lines.find(x => x.id === b.lineId);
      upsert(e.expenses, { lineId: line?.id || '', label: str(b.label) || line?.label || fail('Enter a description.'),
        budgeted: line ? Math.round(line.price * line.qty * 100) / 100 : 0, amt: amount(b.amt, 'amount spent') });
      break;
    }
    case 'spend_del': needHost(); find(e.expenses); e.expenses = e.expenses.filter(x => x.id !== b.ref); break;
    case 'pay_add': {
      const method = ['Mobile Money', 'Bank transfer', 'Card', 'Cash'].includes(b.method) ? b.method : fail('Choose a payment method.');
      const amt = amount(b.amt, 'amount') || fail('Enter the amount you paid.'), txn = str(b.txn, 60), receipt = b.receipt || '';
      if (method !== 'Cash' && !txn && !receipt) fail('Add a transaction reference or a receipt image.');
      const at = stamp();
      e.pays.push({ id: randomUUID(), n: me, amt, method, txn, receipt, drive: !!b.drive, at, ok: false, status: 'Pending Confirmation',
        history: [{ by: me, at, to: 'Pending Confirmation' }] });
      break;
    }
    case 'pay_del': {
      needHost();
      const p = find(e.pays);
      if (statusOf(p) !== 'Rejected') fail('Only rejected payments can be deleted.');
      p.deleted = { by: me, at: stamp() };
      break;
    }
    case 'pay_review': {
      needHost();
      const p = find(e.pays), to = ['Confirmed', 'Rejected'].includes(b.status) ? b.status : fail('Choose confirm or reject.');
      if (statusOf(p) === to) break;
      (p.history ??= []).push({ by: me, at: stamp(), from: statusOf(p), to, reason: str(b.reason, 200) });
      Object.assign(p, { status: to, ok: to === 'Confirmed', reviewedBy: me, reviewedAt: stamp(), reason: to === 'Rejected' ? str(b.reason, 200) : '' });
      break;
    }
    default: return false;
  }
  return true;
}

export function summary(e, me, host) {
  const all = e.pays || [], pays = all.filter(p => !p.deleted), by = s => sum(pays.filter(p => statusOf(p) === s), p => p.amt);
  return {
    lines: e.lines || [],
    removed: host ? all.filter(p => p.deleted) : [],
    attended: (e.rsvp || []).filter(r => r.here).length,
    totals: { budget: sum(e.lines || [], l => l.price * l.qty), spent: sum(e.expenses || [], x => x.amt), confirmed: by('Confirmed'), pending: by('Pending Confirmation'), rejected: by('Rejected') },
    pays: pays.map(p => { const full = host || p.n === me; return { ...p, status: statusOf(p), txn: full ? p.txn : '', receipt: full ? p.receipt : '', history: host ? p.history : [] }; })
  };
}
