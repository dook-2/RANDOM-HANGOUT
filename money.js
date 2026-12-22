const day = s => s ? new Date(s).toLocaleString() : '';
const table = (head, rows, empty) => rows.length ? `<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;text-align:left"><tr>${head.map(h => `<th style="padding:6px">${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td style="padding:6px;border-top:1px solid #ddd">${c}</td>`).join('')}</tr>`).join('')}</table></div>` : `<p class="muted">${empty}</p>`;
const select = (name, label, options) => `<div class="field"><select name="${name}" aria-label="${label}">${options}</select></div>`;
const hidden = '<input type="hidden" name="ref">';

function moneyTab(e) {
  const h = data.host, t = e.totals, id = e.id;
  const edits = (kind, x) => h ? `<button class="btn light small" data-edit="${kind}" data-ref="${x.id}" aria-label="Edit">✏️</button> ${btn(kind + '_del', id, 'Delete', `data-ref="${x.id}" data-sure="1"`)}` : '';
  const owing = e.payStatus.map(s => { const paid = e.pays.filter(p => p.n === s.n && p.status === 'Confirmed').reduce((a, p) => a + p.amt, 0), wait = e.pays.some(p => p.n === s.n && p.status === 'Pending Confirmation');
    return [esc(s.n), money(paid), wait ? 'Pending confirmation' : s.settled && e.fee ? 'Paid' : paid ? (e.fee ? 'Part paid' : 'Confirmed') : 'Not paid']; });
  return `<section class="panel"><h3>Summary</h3>${line('Confirmed contributions', money(t.confirmed))}${line('Pending contributions', money(t.pending))}${line('Actual expenditure', money(t.spent))}${line('Remaining balance', money(t.confirmed - t.spent))}</section>
  <section class="panel"><h3>Budget (${money(t.budget)})</h3>${table(['Item', 'Unit price', 'Qty', 'Estimate', ''], e.lines.map(l => [esc(l.label), money(l.price), l.qty, money(l.price * l.qty), edits('budget', l)]), 'No budget entries yet.')}
  ${h ? form('budget_save', id, hidden + input('label', 'Item') + input('price', 'Unit price', 'number') + input('qty', 'Quantity', 'number'), 'Save budget entry') : ''}</section>
  <section class="panel"><h3>Expenses (${money(t.spent)})</h3>${table(['Item', 'Budgeted', 'Actual', ''], e.expenses.map(x => [esc(x.label), x.budgeted ? money(x.budgeted) : '—', money(x.amt), edits('spend', x)]), 'No expenses yet.')}
  ${h ? form('spend_save', id, hidden + select('lineId', 'Budget item', '<option value="">Not budgeted</option>' + e.lines.map(l => `<option value="${l.id}">${esc(l.label)}</option>`).join('')) + input('label', 'Description (blank uses budget item)') + input('amt', 'Actual amount spent', 'number'), 'Save expense') : ''}</section>
  <section class="panel"><h3>Payments</h3>${e.pays.map(p => `<div class="line"><div><strong>${esc(p.n)}: ${money(p.amt)}</strong><small>${esc(p.method)} ${esc(p.txn || '')} ${day(p.at)}</small>
  <span class="pill ${p.status === 'Confirmed' ? 'green' : 'yellow'}" ${p.status === 'Rejected' ? 'style="color:var(--red)"' : ''}>${p.status}</span>${p.reason ? `<small>Reason: ${esc(p.reason)}</small>` : ''}${p.reviewedBy ? `<small>${esc(p.reviewedBy)}, ${day(p.reviewedAt)}</small>` : ''}
  ${h && p.history?.length > 1 ? `<details><summary>History</summary>${p.history.map(x => `<small>${esc(x.by)}: ${x.to} ${day(x.at)} ${esc(x.reason || '')}</small>`).join('<br>')}</details>` : ''}</div>
  <div>${p.receipt ? `<button class="btn light small" data-action="receipt" data-ref="${p.receipt}">View receipt</button> ` : ''}${h && p.status === 'Pending Confirmation' ? btn('pay_review', id, 'Confirm', `data-ref="${p.id}" data-status="Confirmed"`) + ' ' + btn('pay_review', id, 'Reject', `data-ref="${p.id}" data-status="Rejected" data-reason="1"`) : ''}${h && p.status === 'Rejected' ? ' ' + btn('pay_del', id, 'Delete', `data-ref="${p.id}" data-sure="1"`) : ''}</div></div>`).join('') || '<p class="muted">No payments yet.</p>'}<div id="receipt"></div>${h && e.removed.length ? `<details><summary>Deleted rejected payments</summary>${e.removed.map(p => `<small>${esc(p.n)}: ${money(p.amt)}, deleted by ${esc(p.deleted.by)} ${day(p.deleted.at)}</small>`).join('<br>')}</details>` : ''}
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
  if (b.dataset.action === 'receipt') {
    const d = await api({ type: 'img', ref: b.dataset.ref });
    $('#receipt').innerHTML = d.img ? `<img src="${esc(d.img)}" alt="Receipt" style="max-width:100%">` : esc(d.error || 'Receipt not found.');
  }
}, true);
