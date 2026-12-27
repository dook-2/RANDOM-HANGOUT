const day = s => s ? new Date(s).toLocaleString() : '';
const table = (head, rows, empty) => rows.length ? `<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;text-align:left"><tr>${head.map(h => `<th style="padding:6px">${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td style="padding:6px;border-top:1px solid #ddd">${c}</td>`).join('')}</tr>`).join('')}</table></div>` : `<p class="muted">${empty}</p>`;
const select = (name, label, options) => `<div class="field"><select name="${name}" aria-label="${label}">${options}</select></div>`;
const hidden = '<input type="hidden" name="ref">';
.payment-destination{display:grid;gap:7px;margin:0 0 15px;padding:13px;border:1px solid var(--line);border-radius:13px;background:var(--hangout-mint,#e5f7ef)}.payment-destination>div{display:flex;flex-wrap:wrap;gap:10px}.payment-destination small{color:var(--muted)}
const expenseCategories = ['Venue', 'Food & drinks', 'Transport', 'Supplies', 'Entertainment', 'Accommodation', 'Other'];
const categorySelect = (value = 'Other') => select('category', 'Expense category', expenseCategories.map(c => `<option ${c === value ? 'selected' : ''}>${c}</option>`).join(''));

const paymentEdit = (p, id) => `<details><summary>Correct payment details</summary><form data-type="pay_edit" data-id="${id}"><input type="hidden" name="ref" value="${p.id}"><div class="field"><label>Amount received (GH₵)</label><input name="amt" type="number" min="0" step="0.01" value="${p.amt}" required></div>${select('method', 'Method', ['Mobile Money', 'Bank transfer', 'Card', 'Cash'].map(m => `<option ${m === p.method ? 'selected' : ''}>${m}</option>`).join(''))}<div class="field"><label>Transaction reference</label><input name="txn" value="${esc(p.txn || '')}"></div><p class="muted">Original receipt evidence is retained and cannot be overwritten by a correction.</p><button class="btn primary small" type="submit">Save correction</button></form></details>`;


function moneyTab(e) {
  const h = data.host, t = e.totals, id = e.id;
  const edits = (kind, x) => h ? `<button class="btn light small" data-edit="${kind}" data-ref="${x.id}" aria-label="Edit">✏️</button> ${btn(kind + '_del', id, 'Delete', `data-ref="${x.id}" data-sure="1"`)}` : '';
  const owing = e.payStatus.map(s => {
    const paid = e.pays.filter(p => p.n === s.n && p.status === 'Confirmed').reduce((a, p) => a + p.amt, 0);
    const wait = e.pays.some(p => p.n === s.n && p.status === 'Pending Confirmation');
    return [esc(s.n), money(paid), wait ? 'Pending confirmation' : s.settled && e.fee ? 'Paid' : paid ? (e.fee ? 'Part paid' : 'Confirmed') : 'Not paid'];
  });
  const pct = (part, whole) => whole > 0 ? Math.min(100, Math.max(0, part / whole * 100)) : 0;
  const planned = Number(t.budget) || 0, spent = Number(t.spent) || 0, received = Number(t.confirmed) || 0;
  const categoryTotals = expenseCategories.map(category => ({ category, total: e.expenses.filter(x => !x.deleted && (x.category || 'Other') === category).reduce((sum, x) => sum + Number(x.amt || 0), 0) })).filter(x => x.total > 0);
  return `
  <section class="money-overview">
    <div class="money-metrics">
      <article class="money-metric"><small>Planned budget</small><strong>${money(planned)}</strong><span>Estimated from budget items</span></article>
      <article class="money-metric"><small>Confirmed contributions</small><strong>${money(received)}</strong><span>${money(t.pending)} pending confirmation</span></article>
      <article class="money-metric"><small>Actual expenditure</small><strong>${money(spent)}</strong><span>${planned > 0 ? Math.round(pct(spent, planned)) + '% of plan used' : 'No budget set yet'}</span></article>
      <article class="money-metric"><small>Remaining budget</small><strong class="${planned - spent < 0 ? 'money-negative' : ''}">${money(planned - spent)}</strong><span>Planned budget minus actual spend</span></article>
    </div>
    <div class="money-progress-block">
      <div class="row"><strong>Budget utilisation</strong><strong>${planned > 0 ? Math.round(pct(spent, planned)) : 0}%</strong></div>
      <div class="bar"><i style="width:${pct(spent, planned)}%"></i></div>
      <div class="money-footnotes"><span>Funding gap: <strong>${money(planned - received)}</strong></span><span>Confirmed funds are counted only after host approval.</span></div>
    </div>
    ${t.contributionTarget ? `<div class="money-progress-block"><div class="row"><strong>Contribution target</strong><strong>${money(received)} / ${money(t.contributionTarget)}</strong></div><div class="bar"><i style="width:${pct(received, t.contributionTarget)}%"></i></div></div>` : ''}
  </section>
  <section class="panel"><div class="panelhead"><h3>Budget plan</h3><span class="pill">${money(planned)} planned</span></div>
    ${table(['Item', 'Unit price', 'Qty', 'Planned total', ''], e.lines.map(l => [esc(l.label), money(l.price), l.qty, money(l.price * l.qty), edits('budget', l)]), 'No budget items yet.')}
    ${h ? form('budget_save', id, hidden + input('label', 'Budget item') + input('price', 'Unit price (GH₵)', 'number') + input('qty', 'Quantity', 'number'), '＋ Add budget item') : ''}
    ${h ? form('target_save', id, input('target', 'Contribution target (GH₵)', 'number'), 'Save contribution target') : ''}
  </section>
  <section class="panel"><div class="panelhead"><h3>Expenses</h3><span class="pill">${money(spent)} actual</span></div>
    ${table(['Expense', 'Category', 'Budgeted', 'Actual', 'Date', ''], e.expenses.filter(x => !x.deleted).map(x => [`<strong>${esc(x.label)}</strong>${x.notes ? `<small>${esc(x.notes)}</small>` : ''}${h && x.audit?.length ? `<details><summary>Expense audit (${x.audit.length})</summary>${x.audit.map(a => `<small><strong>${esc(a.action)}</strong> · ${esc(a.by)} · ${day(a.at)}</small>`).join('<br>')}</details>` : ''}`, esc(x.category || 'Other'), money(x.budgeted || 0), money(x.amt), esc(x.spentAt || day(x.at)), edits('spend', x)]), 'No expenses recorded yet.')}
    ${h ? form('spend_save', id, hidden + select('lineId', 'Link to budget item', '<option value="">Not linked</option>' + e.lines.map(l => `<option value="${l.id}">${esc(l.label)}</option>`).join('')) + input('label', 'Expense description') + categorySelect() + input('budgeted', 'Budgeted amount (GH₵)', 'number') + input('amt', 'Actual amount spent (GH₵)', 'number') + input('spentAt', 'Date paid', 'date') + '<div class="field"><label for="expense-notes">Notes</label><textarea id="expense-notes" name="notes" maxlength="300" placeholder="Supplier, context or details"></textarea></div>', '＋ Record expense') : ''}
    ${h && e.removedExpenses?.length ? `<details><summary>Deleted expenses (audit retained)</summary>${e.removedExpenses.map(x => `<small>${esc(x.label)}: ${money(x.amt)}, deleted by ${esc(x.deleted.by)} ${day(x.deleted.at)}</small>`).join('<br>')}</details>` : ''}
    ${categoryTotals.length ? `<div class="expense-breakdown"><h4>Spend by category</h4>${categoryTotals.map(x => `<div class="line"><span>${esc(x.category)}</span><strong>${money(x.total)}</strong></div>`).join('')}</div>` : ''}
  </section>
  <section class="panel"><div class="panelhead"><h3>Contributions & payments</h3><span class="pill">${e.pays.length} submissions</span></div>
    ${e.payToNumber || e.payToName ? `<div class="payment-destination" role="group" aria-label="Where to pay"><strong>Pay to · Mobile Money</strong><div>${e.payToName ? '<span>Account name: <b>' + esc(e.payToName) + '</b></span>' : ''}${e.payToNumber ? '<span>Number: <b>' + esc(e.payToNumber) + '</b></span>' : ''}</div><small>Use this destination when sending your contribution. Add the transaction reference below.</small></div>` : '<p class="muted">The event host has not added a Mobile Money destination yet.</p>'}
    ${e.pays.map(p => `<div class="line"><div><strong>${esc(p.n)}: ${money(p.amt)}</strong><small>${esc(p.method)} ${esc(p.txn || '')} · ${day(p.at)}</small>
      <span class="pill ${p.status === 'Confirmed' ? 'green' : p.status === 'Rejected' ? 'redpill' : 'yellow'}">${p.status}</span>${p.reason ? `<small>Reason: ${esc(p.reason)}</small>` : ''}${p.reviewedBy ? `<small>Reviewed by ${esc(p.reviewedBy)}, ${day(p.reviewedAt)}</small>` : ''}
      ${p.audit?.length ? `<details><summary>Audit trail (${p.audit.length})</summary>${p.audit.map(x => `<small><strong>${esc(x.action)}</strong> · ${esc(x.by)} · ${day(x.at)}${x.reason ? ' · ' + esc(x.reason) : ''}</small>`).join('<br>')}</details>` : ''}${h && p.history?.length > 1 ? `<details><summary>History</summary>${p.history.map(x => `<small>${esc(x.by)}: ${x.to} ${day(x.at)} ${esc(x.reason || '')}</small>`).join('<br>')}</details>` : ''}</div>
      <div>${p.receipt ? `<button class="btn light small" data-action="receipt" data-ref="${p.receipt}">View receipt</button> ` : ''}${h && p.status === 'Pending Confirmation' ? btn('pay_review', id, 'Confirm', `data-ref="${p.id}" data-status="Confirmed"`) + ' ' + btn('pay_review', id, 'Reject', `data-ref="${p.id}" data-status="Rejected" data-reason="1"`) : ''}${h ? paymentEdit(p, id) : ''}${h && p.status === 'Rejected' ? ' ' + btn('pay_del', id, 'Delete', `data-ref="${p.id}" data-sure="1"`) : ''}</div></div>`).join('') || '<p class="muted">No payments submitted yet.</p>'}
    <div id="receipt"></div><form id="payform" data-id="${id}">${input('amt', 'Amount paid (GH₵)', 'number')}${select('method', 'Payment method', ['Mobile Money', 'Bank transfer', 'Card', 'Cash'].map(m => `<option>${m}</option>`).join(''))}${input('txn', 'Transaction reference')}<label>Receipt image <input type="file" id="proof" accept="image/*"></label><button class="btn primary small">Submit payment</button></form>
  </section>
  <section class="panel"><h3>Contribution status by member</h3>${table(['Member', 'Confirmed', 'Status'], owing, 'No invited members yet.')}</section>`;
}

// Capture phase, so these run before the page's own handlers.
document.addEventListener('submit', async ev => {
  const f = ev.target;
  if (f.id !== 'payform') return;
  ev.preventDefault(); ev.stopPropagation();
  const body = { ...Object.fromEntries(new FormData(f)), type: 'pay_add', id: f.dataset.id };
  try {
    const file = f.querySelector('#proof').files[0];
    if (file) {
      const m = await createImageBitmap(file), k = Math.min(1, 1200 / Math.max(m.width, m.height)), c = document.createElement('canvas');
      c.width = m.width * k; c.height = m.height * k; c.getContext('2d').drawImage(m, 0, 0, c.width, c.height);
      body.img = c.toDataURL('image/jpeg', .7);
    }
    await request(body);
  } catch { $('#msg').textContent = 'That image could not be read. Try a JPEG or PNG.'; }
}, true);

document.addEventListener('click', async ev => {
  const b = ev.target.closest('button');
  if (!b) return;
  const stop = () => { ev.preventDefault(); ev.stopImmediatePropagation(); };
  if (b.dataset.sure && !b.dataset.armed) { stop(); b.dataset.armed = 1; b.textContent = 'Tap again to confirm'; return; }
  if (b.dataset.reason && !b.dataset.armed) { stop(); b.dataset.armed = 1; b.textContent = 'Tap again to reject'; b.insertAdjacentHTML('beforebegin', '<input placeholder="Reason" oninput="this.nextElementSibling.dataset.reason=this.value || 1">'); return; }
  if (b.dataset.reason === '1') delete b.dataset.reason;
  if (b.dataset.edit) {
    const e = data.events.find(e => e.id === activeEvent), kind = b.dataset.edit;
    const x = (kind === 'budget' ? e.lines : e.expenses).find(x => x.id === b.dataset.ref);
    const f = document.querySelector(`[data-type="${kind}_save"]`);
    for (const el of f.elements) if (el.name) el.value = el.name === 'ref' ? x.id : x[el.name] ?? '';
    f.closest('details')?.setAttribute('open', '');
    f.scrollIntoView({ block: 'center' });
  }
  if (b.dataset.export === 'finance') {
    const e = data.events.find(x => x.id === activeEvent);
    if (!e) return;
    const safe = value => { const v = String(value ?? ''); return /^[=+@-]/.test(v) || v.startsWith('\t') || v.startsWith('\r') ? "'" + v : v; };
    const rows = [['record_type','record_id','date','member_or_actor','description','category_or_method','amount_GH₵','status','transaction_reference']];
    (e.expenses || []).filter(x => !x.deleted).forEach(x => rows.push(['expense',x.id,x.at || '',x.by || '',x.label,x.category || 'Other',x.amt,'Recorded','']));
    (e.pays || []).filter(x => !x.deleted).forEach(x => rows.push(['payment',x.id,x.at || '',x.n || '', 'Contribution',x.method,x.amt,x.status || (x.ok ? 'Confirmed' : 'Pending Confirmation'),x.txn || '']));
    const csv = rows.map(row => row.map(v => '"' + safe(v).replace(/"/g,'""') + '"').join(',')).join('\\r\\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = (e.title || 'event').replace(/[^a-z0-9_-]+/gi,'-') + '-financial-records.csv'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }
  if (b.dataset.action === 'receipt') {
    const d = await api({ type: 'img', ref: b.dataset.ref });
    $('#receipt').innerHTML = d.img ? `<img src="${esc(d.img)}" alt="Receipt" style="max-width:100%">` : esc(d.error || 'Receipt not found.');
  }
}, true);
