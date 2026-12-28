import { randomUUID } from 'node:crypto';
const str = (v, n = 80) => String(v ?? '').trim().slice(0, n);
const fail = m => { throw new Error(m); };
const amount = (v, what) => { const n = Math.round(Number(v) * 100) / 100; return String(v ?? '').trim() !== '' && n >= 0 && n <= 1e7 ? n : fail(`Enter a valid ${what}.`); };
const sum = (list, f) => Math.round(list.reduce((t, x) => t + f(x), 0) * 100) / 100;
const CATEGORIES = ['Venue', 'Food & drinks', 'Transport', 'Supplies', 'Entertainment', 'Accommodation', 'Other'];
export const statusOf = p => p.status || (p.ok ? 'Confirmed' : 'Pending Confirmation');

function audit(record, action, by, at, details = {}) {
  (record.audit ??= []).push({ id: randomUUID(), action, by, at, ...details });
}

export function money(e, b, me, eventHost, memberId = '') {
  const needHost = () => eventHost || fail('Only hosts or this event’s host can do that.');
  const find = list => list.find(x => x.id === b.ref) || fail('That record no longer exists.');
  const stamp = () => new Date().toISOString();
  e.lines ??= []; e.expenses ??= []; e.pays ??= [];
  const upsert = (list, data) => b.ref ? Object.assign(find(list), data, { by: me, at: stamp() }) : list.push({ id: randomUUID(), ...data, by: me, at: stamp() });
  switch (b.type) {
    case 'budget_save': needHost(); upsert(e.lines, { label: str(b.label) || fail('Enter a description.'), price: amount(b.price, 'unit price'), qty: amount(b.qty, 'quantity'), perPerson: 0, qtyAuto: false }); break;
    case 'budget_del': needHost(); find(e.lines); e.lines = e.lines.filter(x => x.id !== b.ref); break;
    case 'target_save': needHost(); e.contributionTarget = amount(b.target, 'contribution target'); break;
    case 'spend_save': {
      needHost();
      const line = e.lines.find(x => x.id === b.lineId);
      const category = CATEGORIES.includes(b.category) ? b.category : 'Other';
      const data = { lineId: line?.id || '', label: str(b.label) || line?.label || fail('Enter a description.'),
        category, budgeted: line ? Math.round(line.price * line.qty * 100) / 100 : (String(b.budgeted ?? '').trim() ? amount(b.budgeted, 'budgeted amount') : 0),
        amt: amount(b.amt, 'amount spent'), notes: str(b.notes, 300), spentAt: str(b.spentAt, 30) || new Date().toISOString().slice(0, 10) };
      const at = stamp();
      if (b.ref) {
        const x = find(e.expenses), before = { label: x.label, category: x.category || 'Other', amt: x.amt, budgeted: x.budgeted, lineId: x.lineId || '', notes: x.notes || '', spentAt: x.spentAt || '' };
        Object.assign(x, data, { updatedBy: me, updatedAt: at });
        audit(x, 'modified', me, at, { before, after: { ...data } });
      } else {
        const x = { id: randomUUID(), ...data, by: me, at, audit: [] };
        audit(x, 'created', me, at, { after: { ...data } });
        e.expenses.push(x);
      }
      break;
    }
    case 'spend_del': {
      needHost();
      const x = find(e.expenses);
      if (!x.deleted) {
        const at = stamp();
        x.deleted = { by: me, at };
        audit(x, 'deleted', me, at, { before: { label: x.label, category: x.category || 'Other', amt: x.amt, budgeted: x.budgeted, notes: x.notes || '' } });
      }
      break;
    }
    case 'pay_add': {
      const method = ['Mobile Money', 'Bank transfer', 'Card', 'Cash'].includes(b.method) ? b.method : fail('Choose a payment method.');
      const amt = amount(b.amt, 'amount') || fail('Enter the amount you paid.'), txn = str(b.txn, 60), receipt = b.receipt || '';
      if (method !== 'Cash' && !txn && !receipt) fail('Add a transaction reference or a receipt image.');
      const at = stamp();
      const p = { id: randomUUID(), n: me, memberId: memberId || null, amt, method, txn, receipt, drive: !!b.drive, at, ok: false, status: 'Pending Confirmation',
        history: [{ by: me, at, to: 'Pending Confirmation' }], audit: [] };
      audit(p, 'submitted', me, at, { amount: amt, method, transactionReference: txn, receiptRef: receipt || null });
      e.pays.push(p);
      break;
    }
    case 'pay_edit': {
      needHost();
      const p = find(e.pays), before = { amount: p.amt, method: p.method, transactionReference: p.txn || '', receiptRef: p.receipt || null };
      const method = ['Mobile Money', 'Bank transfer', 'Card', 'Cash'].includes(b.method) ? b.method : fail('Choose a payment method.');
      const amt = amount(b.amt, 'amount'), txn = str(b.txn, 60);
      if (method !== 'Cash' && !txn && !p.receipt) fail('Keep a transaction reference or the original receipt evidence.');
      const at = stamp();
      Object.assign(p, { amt, method, txn, modifiedBy: me, modifiedAt: at });
      // Receipt evidence is intentionally immutable; corrections never replace the original upload.
      audit(p, 'modified', me, at, { before, after: { amount: amt, method, transactionReference: txn, receiptRef: p.receipt || null } });
      break;
    }
    case 'pay_del': {
      needHost();
      const p = find(e.pays);
      if (statusOf(p) !== 'Rejected') fail('Only rejected payments can be deleted.');
      const at = stamp();
      p.deleted = { by: me, at };
      audit(p, 'deleted', me, at, { status: statusOf(p) });
      break;
    }
    case 'pay_review': {
      needHost();
      const p = find(e.pays), to = ['Confirmed', 'Rejected'].includes(b.status) ? b.status : fail('Choose confirm or reject.');
      if (statusOf(p) === to) break;
      const at = stamp(), from = statusOf(p), reason = to === 'Rejected' ? str(b.reason, 200) : '';
      (p.history ??= []).push({ by: me, at, from, to, reason });
      Object.assign(p, { status: to, ok: to === 'Confirmed', reviewedBy: me, reviewedAt: at, reason });
      audit(p, to.toLowerCase(), me, at, { from, to, reason });
      break;
    }
    default: return false;
  }
  return true;
}

export function summary(e, me, eventHost) {
  const all = e.pays || [], pays = all.filter(p => !p.deleted), visiblePays = pays.filter(p => eventHost || p.n === me), expenses = (e.expenses || []).filter(x => !x.deleted), by = s => sum(pays.filter(p => statusOf(p) === s), p => p.amt);
  return {
    lines: e.lines || [],
    removed: eventHost ? all.filter(p => p.deleted) : [],
    removedExpenses: eventHost ? (e.expenses || []).filter(x => x.deleted) : [],
    attended: (e.rsvp || []).filter(r => r.here).length,
    totals: {
      budget: sum(e.lines || [], l => l.price * l.qty),
      spent: sum(expenses, x => x.amt),
      confirmed: by('Confirmed'),
      pending: by('Pending Confirmation'),
      rejected: by('Rejected'),
      remaining: sum(e.lines || [], l => l.price * l.qty) - sum(expenses, x => x.amt),
      fundingGap: sum(e.lines || [], l => l.price * l.qty) - by('Confirmed'),
      contributionTarget: Number(e.contributionTarget) || 0
    },
    pays: visiblePays.map(p => { const full = eventHost || p.n === me; return { ...p, status: statusOf(p), txn: full ? p.txn : '', receipt: full ? p.receipt : '', history: eventHost ? p.history : [], audit: full ? p.audit : [] }; })
  };
}
