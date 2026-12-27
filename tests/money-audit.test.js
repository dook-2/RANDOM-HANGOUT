import test from 'node:test';
import assert from 'node:assert/strict';
import { money, summary } from '../api/_money.js';

const event = () => ({ lines: [], expenses: [], pays: [], rsvp: [] });

test('payment submission, review and correction append immutable audit entries', () => {
  const e = event();
  money(e, { type: 'pay_add', amt: '125.50', method: 'Mobile Money', txn: 'TX-001', receipt: 'receipt-1' }, 'Mina', false);
  const p = e.pays[0];
  assert.equal(p.audit[0].action, 'submitted');
  assert.equal(p.audit[0].by, 'Mina');
  assert.equal(p.audit[0].receiptRef, 'receipt-1');
  const submittedAt = p.audit[0].at;

  money(e, { type: 'pay_review', ref: p.id, status: 'Confirmed' }, 'Host', true);
  assert.equal(p.audit[1].action, 'confirmed');
  assert.equal(p.audit[1].from, 'Pending Confirmation');
  assert.equal(p.audit[1].to, 'Confirmed');

  money(e, { type: 'pay_edit', ref: p.id, amt: '120', method: 'Mobile Money', txn: 'TX-002' }, 'Host', true);
  assert.equal(p.audit[2].action, 'modified');
  assert.equal(p.audit[2].before.amount, 125.5);
  assert.equal(p.audit[2].after.amount, 120);
  assert.equal(p.receipt, 'receipt-1');
  assert.equal(p.audit[0].at, submittedAt);
  assert.equal(p.audit[0].transactionReference, 'TX-001');
});

test('payment corrections are host-only and do not overwrite receipt evidence', () => {
  const e = event();
  money(e, { type: 'pay_add', amt: '20', method: 'Cash' }, 'Member', false);
  const p = e.pays[0];
  assert.throws(() => money(e, { type: 'pay_edit', ref: p.id, amt: '30', method: 'Cash' }, 'Member', false), /Only hosts/);
  assert.equal(p.amt, 20);
});

test('expense create, edit and delete are audited; deleted expenses leave totals', () => {
  const e = event();
  money(e, { type: 'spend_save', label: 'Venue deposit', category: 'Venue', amt: '300' }, 'Host', true);
  const x = e.expenses[0];
  assert.equal(x.audit[0].action, 'created');
  money(e, { type: 'spend_save', ref: x.id, label: 'Venue deposit revised', category: 'Venue', amt: '350' }, 'Host', true);
  assert.equal(x.audit[1].action, 'modified');
  assert.equal(x.audit[1].before.amt, 300);
  assert.equal(x.audit[1].after.amt, 350);
  money(e, { type: 'spend_del', ref: x.id }, 'Host', true);
  assert.equal(x.audit[2].action, 'deleted');
  assert.ok(x.deleted);
  assert.equal(summary(e, 'Host', true).totals.spent, 0);
  assert.equal(summary(e, 'Host', true).removedExpenses.length, 1);
});

test('unknown expense categories safely fall back to Other', () => {
  const e = event();
  money(e, { type: 'spend_save', label: 'Miscellaneous', category: 'Unknown', amt: '5' }, 'Host', true);
  assert.equal(e.expenses[0].category, 'Other');
});

test('payment audit is visible to the payer and host, not another member', () => {
  const e = event();
  money(e, { type: 'pay_add', amt: '10', method: 'Cash' }, 'Mina', false);
  const payer = summary(e, 'Mina', false).pays[0];
  const other = summary(e, 'Noah', false).pays[0];
  assert.equal(payer.audit.length, 1);
  assert.deepEqual(other.audit, []);
});

test('expense records retain budget variance notes and date in audit history', () => {
  const e=event();
  money(e,{type:'spend_save',label:'Catering',category:'Food & drinks',budgeted:'500',amt:'560',spentAt:'2026-12-25',notes:'Final invoice'},'Host',true);
  const x=e.expenses[0];
  assert.equal(x.budgeted,500);
  assert.equal(x.amt,560);
  assert.equal(x.spentAt,'2026-12-25');
  assert.equal(x.notes,'Final invoice');
  assert.equal(x.audit[0].after.budgeted,500);
});

test('financial summary derives remaining budget and funding gap from source records', () => {
  const e = event();
  money(e, { type: 'budget_save', label: 'Venue', price: '400', qty: '1' }, 'Host', true);
  money(e, { type: 'target_save', target: '500' }, 'Host', true);
  money(e, { type: 'spend_save', label: 'Venue deposit', budgeted: '400', amt: '250' }, 'Host', true);
  money(e, { type: 'pay_add', amt: '200', method: 'Cash' }, 'Mina', false);
  const totals = summary(e, 'Host', true).totals;
  assert.equal(totals.budget, 400);
  assert.equal(totals.spent, 250);
  assert.equal(totals.confirmed, 0);
  assert.equal(totals.pending, 200);
  assert.equal(totals.remaining, 150);
  assert.equal(totals.fundingGap, 400);
  assert.equal(totals.contributionTarget, 500);
});

test('non-host payment records are private while aggregate totals include the whole group', () => {
  const e = event();
  money(e, { type: 'pay_add', amt: '25', method: 'Cash' }, 'Mina', false);
  money(e, { type: 'pay_add', amt: '75', method: 'Cash' }, 'Noah', false);
  const mina = summary(e, 'Mina', false);
  assert.deepEqual(mina.pays.map(p => p.n), ['Mina']);
  assert.equal(mina.totals.pending, 100);
  const host = summary(e, 'Host', true);
  assert.deepEqual(host.pays.map(p => p.n), ['Mina', 'Noah']);
  assert.equal(host.totals.pending, 100);
});
