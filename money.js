const day = s => s ? new Date(s).toLocaleString() : '';
const table = (head, rows, empty) => rows.length ? `<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;text-align:left"><tr>${head.map(h => `<th style="padding:6px">${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td style="padding:6px;border-top:1px solid #ddd">${c}</td>`).join('')}</tr>`).join('')}</table></div>` : `<p class="muted">${empty}</p>`;
const select = (name, label, options) => `<div class="field"><select name="${name}" aria-label="${label}">${options}</select></div>`;
const hidden = '<input type="hidden" name="ref">';
const expenseCategories = ['Venue', 'Food & drinks', 'Transport', 'Supplies', 'Entertainment', 'Accommodation', 'Other'];
const categorySelect = (value = 'Other') => select('category', 'Expense category', expenseCategories.map(c => `<option ${c === value ? 'selected' : ''}>${c}</option>`).join(''));

const paymentEdit = (p, id) => `<details><summary>Correct payment details</summary><form data-type="pay_edit" data-id="${id}"><input type="hidden" name="ref" value="${p.id}"><div class="field"><label>Amount received (GH₵)</label><input name="amt" type="number" min="0" step="0.01" value="${p.amt}" required></div>${select('method', 'Method', ['Mobile Money', 'Bank transfer', 'Card', 'Cash'].map(m => `<option ${m === p.method ? 'selected' : ''}>${m}</option>`).join(''))}<div class="field"><label>Transaction reference</label><input name="txn" value="${esc(p.txn || '')}"></div><p class="muted">Original receipt evidence is retained and cannot be overwritten by a correction.</p><button class="btn primary small" type="submit">Save correction</button></form></details>`;


function moneyTab(e) {
  const h = data.host, t = e.totals, id = e.id;
  const edits = (kind, x) => h ? `<button class="btn light small" data-edit="${kind}" data-ref="${x.id}" aria-label="Edit">✏️</button> ${btn(kind + '_del', id, 'Delete', `data-ref="${x.id}" data-sure="1"`)}` : '';
  const owing = e.payStatus.map(s => { const paid = e.pays.filter(p => p.n === s.n && p.status === 'Confirmed').reduce((a, p) => a + p.amt, 0), wait = e.pays.some(p => p.n === s.n && p.status === 'Pending Confirmation');
    return [esc(s.n), money(paid), wait ? 'Pending confirmation' : s.settled && e.fee ? 'Paid' : paid ? (e.fee ? 'Part paid' : 'Confirmed') : 'Not paid']; });
  return `<section class="panel"><div class="panelhead"><h3>Financial summary</h3><button class="btn light small" type="button" data-export="finance">Export CSV</button></div>${line('Confirmed contributions', money(t.confirmed))}${line('Pending contributions', money(t.pending))}${line('Actual expenditure', money(t.spent))}${line('Remaining balance', money(t.confirmed - t.spent))}<p class="muted">Payments are money received; expenses are money spent. Totals exclude deleted records.</p></section>
  <section class="panel"><h3>Budget (${money(t.budget)})</h3>${table(['Item', 'Unit price', 'Qty', 'Estimate', ''], e.lines.map(l => [esc(l.label), money(l.price), l.qty, money(l.price * l.qty), edits('budget', l)]), 'No budget entries yet.')}
  ${h ? form('budget_save', id, hidden + input('label', 'Item') + input('price', 'Unit price', 'number') + input('qty', 'Quantity', 'number'), 'Save budget entry') : ''}</section>
  <section class="panel"><h3>Expenses (${money(t.spent)})</h3>${table(['Item', 'Category', 'Budgeted', 'Actual', ''], e.expenses.filter(x => !x.deleted).map(x => [esc(x.label), esc(x.category || 'Other'), x.budgeted ? money(x.budgeted) : '—', money(x.amt), edits('spend', x)]), 'No expenses yet.')}
  ${h ? form('spend_save', id, hidden + select('lineId', 'Budget item', '<option value="">Not budgeted</option>' + e.lines.map(l => `<option value="${l.id}">${esc(l.label)}</option>`).join('')) + input('label', 'Description (blank uses budget item)') + categorySelect() + input('amt', 'Actual amount spent', 'number'), 'Save expense') : ''}${h && e.removedExpenses?.length ? `<details><summary>Deleted expenses (audit retained)</summary>${e.removedExpenses.map(x => `<small>${esc(x.label)}: ${money(x.amt)}, deleted by ${esc(x.deleted.by)} ${day(x.deleted.at)}</small>`).join('<br>')}</details>` : ''}</section>
  <section class="panel"><h3>Payments</h3>${e.pays.map(p => `<div class="line"><div><strong>${esc(p.n)}: ${money(p.amt)}</strong><small>${esc(p.method)} ${esc(p.txn || '')} ${day(p.at)}</small>
  <span class="pill ${p.status === 'Confirmed' ? 'green' : 'yellow'}" ${p.status === 'Rejected' ? 'style="color:var(--red)"' : ''}>${p.status}</span>${p.reason ? `<small>Reason: ${esc(p.reason)}</small>` : ''}${p.reviewedBy ? `<small>${esc(p.reviewedBy)}, ${day(p.reviewedAt)}</small>` : ''}
  ${p.audit?.length ? `<details><summary>Audit trail (${p.audit.length})</summary>${p.audit.map(x => `<small><strong>${esc(x.action)}</strong> · ${esc(x.by)} · ${day(x.at)}${x.reason ? ' · ' + esc(x.reason) : ''}</small>`).join('<br>')}</details>` : ''}${h && p.history?.length > 1 ? `<details><summary>History</summary>${p.history.map(x => `<small>${esc(x.by)}: ${x.to} ${day(x.at)} ${esc(x.reason || '')}</small>`).join('<br>')}</details>` : ''}</div>
  <div>${p.receipt ? `<button class="btn light small" data-action="receipt" data-ref="${p.receipt}">View receipt</button> ` : ''}${h && p.status === 'Pending Confirmation' ? btn('pay_review', id, 'Confirm', `data-ref="${p.id}" data-status="Confirmed"`) + ' ' + btn('pay_review', id, 'Reject', `data-ref="${p.id}" data-status="Rejected" data-reason="1"`) : ''}${h ? paymentEdit(p, id) : ''}${h && p.status === 'Rejected' ? ' ' + btn('pay_del', id, 'Delete', `data-ref="${p.id}" data-sure="1"`) : ''}</div></div>`).join('') || '<p class="muted">No payments yet.</p>'}<div id="receipt"></div>${h && e.removed.length ? `<details><summary>Deleted rejected payments</summary>${e.removed.map(p => `<small>${esc(p.n)}: ${money(p.amt)}, deleted by ${esc(p.deleted.by)} ${day(p.deleted.at)}</small>`).join('<br>')}</details>` : ''}
  <form id="payform" data-id="${id}">${input('amt', 'Amount paid', 'number')}${select('method', 'Method', ['Mobile Money', 'Bank transfer', 'Card', 'Cash'].map(m => `<option>${m}</option>`).join(''))}${input('txn', 'Transaction reference')}<label>Receipt image <input type="file" id="proof" accept="image/*"></label><button class="btn primary small">Submit payment</button></form></section>
  <section class="panel"><h3>Who has paid</h3>${table(['Member', 'Confirmed', 'Status'], owing, 'Nobody is marked as going yet.')}</section>`;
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
    const safe = value => { const v = String(value ?? ''); return /^[=+@-]/.test(v) || v.startsWith('\\t') || v.startsWith('\\r') ? "'" + v : v; };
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
