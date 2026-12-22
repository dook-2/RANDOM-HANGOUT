const del = (type, id, ref, text = 'Delete') => btn(type, id, text, `data-ref="${esc(ref)}" data-sure="1"`);
const drop = (name, label, list) => `<div class="field"><select name="${name}" aria-label="${label}" required><option value="">${label}</option>${list.map(x => `<option>${esc(x)}</option>`).join('')}</select></div>`;

function guestsTab(e) {
  const h = data.host, id = e.id, listed = e.rsvp.some(r => r.n === data.me);
  const rows = listed ? e.rsvp : [{ n: data.me, s: 'pending', ghost: true }, ...e.rsvp];
  const label = { going: 'Going', maybe: 'Maybe', no: 'Not going', pending: 'No reply' };
  const wait = r => e.waitlist.includes(r.n);
  return `<section class="panel"><h3>Guest list and RSVPs</h3>${h ? form('invite', id, input('guest', 'Guest name'), 'Invite guest') : ''}
  ${rows.map(r => line(`<div><strong>${esc(r.n)}${r.plus ? ' +' + r.plus : ''}</strong><small>${wait(r) ? 'Waitlist #' + (e.waitlist.indexOf(r.n) + 1) : label[r.s]} ${esc(r.diet || '')}</small></div>`,
    h || r.n === data.me ? `<div>${['going', 'maybe', 'no'].map(v => btn('rsvp', id, label[v], `data-status="${v}" data-guest="${esc(r.n)}"`)).join(' ')} ${r.ghost ? '' : del('guest_del', id, r.n, 'Remove')}</div>` : '')).join('')}
  ${listed ? form('plus', id, input('plus', 'Your plus-ones', 'number'), 'Save plus-ones') + form('diet', id, input('label', 'Allergies or food preferences'), 'Save preferences') : ''}</section>
  <section class="panel"><h3>Check-in (${e.attended} checked in)</h3>${e.rsvp.filter(r => r.here || (r.s === 'going' && !wait(r))).map(r => line(esc(r.n),
    h ? btn('checkin', id, r.here ? '✓ Checked in (undo)' : 'Check in', `data-ref="${esc(r.n)}"`) : r.here ? 'Checked in' : 'Not yet')).join('') || '<p class="muted">Nobody is marked as going yet.</p>'}</section>`;
}

function foodTab(e) {
  const h = data.host, id = e.id;
  return `<section class="panel"><h3>Who brings what</h3>${e.items.map(i => {
    const claims = i.claims || (i.by ? [{ n: i.by, qty: '' }] : []), mine = claims.find(c => c.n === data.me), edit = h || i.owner === data.me;
    return `<div style="border-top:1px solid #8884;padding:10px 0"><strong>${esc(i.label)}</strong> <span class="chip">Needed: ${esc(i.qty || 'not set')}</span>
    ${claims.map(c => line(`${esc(c.n)}: ${esc(c.qty || 'quantity not set')}`, c.id && (h || c.n === data.me) ? del('claim_del', id, c.id, 'Remove') : '')).join('')}
    ${form('claim_save', id, `<input type="hidden" name="ref" value="${i.id}">` + input('qty', mine ? `Your quantity (now ${esc(mine.qty)})` : 'Quantity you will bring'), mine ? 'Update mine' : 'I’ll bring some')}
    ${edit ? `<details><summary>Edit item</summary>${form('item_save', id, `<input type="hidden" name="ref" value="${i.id}"><input name="label" aria-label="Item" value="${esc(i.label)}" required><input name="qty" aria-label="Quantity" value="${esc(i.qty || '')}">`, 'Save')}${del('item_del', id, i.id)}</details>` : ''}</div>`;
  }).join('') || '<p class="muted">Nothing listed yet.</p>'}<h3>Add an item</h3>${form('item_save', id, input('label', 'Item') + input('qty', 'Quantity, e.g. 2 packs'), 'Add item')}</section>
  <section class="panel"><h3>Food menu</h3>${e.menu.map(m => line(`${esc(m.label)}, ${money(m.price)} (${m.count} ordered)`, btn('order', id, m.orders.includes(data.me) ? 'Cancel' : 'Order', `data-ref="${m.id}"`))).join('') || '<p class="muted">No food listed yet.</p>'}${h ? form('dish', id, input('label', 'Dish') + input('price', 'Price (GH₵)', 'number'), 'Add dish') : ''}</section>`;
}

function gamesTab(e) {
  return `<section class="panel"><h3>Record a winner</h3>${form('win_add', e.id, drop('game', 'Choose the game', data.games) + drop('winner', 'Choose the winner', data.members), 'Save winner')}
  ${e.scores.map((s, i) => line(`${esc(s.game)}: ${esc(s.winner)}`, data.host || s.by === data.me ? del('win_del', e.id, i) : '')).join('') || '<p class="muted">No games recorded.</p>'}</section>
  <section class="panel"><h3>Add a new game</h3>${form('game_add', e.id, input('label', 'Game name'), 'Add game')}</section>
  <section class="panel"><h3>All-time leaderboard</h3>${Object.entries(wins()).sort((a, b) => b[1] - a[1]).map(([n, c]) => line(esc(n), c + ' wins')).join('') || '<p class="muted">No wins yet.</p>'}</section>`;
}
