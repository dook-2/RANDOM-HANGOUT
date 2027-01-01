const del = (type, id, ref, text = 'Delete') => btn(type, id, text, `data-ref="${esc(ref)}" data-sure="1"`);
const drop = (name, label, list) => `<div class="field"><select name="${name}" aria-label="${label}" required><option value="">${label}</option>${list.map(x => `<option>${esc(x)}</option>`).join('')}</select></div>`;

function legacyGuestsTab(e) {
  const h = data.host, id = e.id, listed = e.rsvp.some(r => r.n === data.me);
  const rows = listed ? e.rsvp : [{ n: data.me, s: 'pending', ghost: true }, ...e.rsvp];
  const label = { going: 'Going', maybe: 'Maybe', no: 'Not going', pending: 'No reply' };
  const wait = r => e.waitlist.includes(r.n);
  return `<section class="panel"><h3>Guest list and RSVPs</h3>${h ? form('invite', id, input('guest', 'Guest name'), 'Invite guest') : ''}
  ${rows.map(r => line(`<div><strong>${esc(r.n)}${r.plus ? ' +' + r.plus : ''}</strong><small>${wait(r) ? 'Waitlist #' + (e.waitlist.indexOf(r.n) + 1) : label[r.s]} ${esc(r.diet || data.profiles?.[r.n]?.diet || '')}</small></div>`,
    h || r.n === data.me ? `<div>${['going', 'maybe', 'no'].map(v => btn('rsvp', id, (r.s === v ? '✓ ' : '') + label[v], `data-status="${v}" data-guest="${esc(r.n)}"`)).join(' ')} ${r.ghost ? '' : del('guest_del', id, r.n, 'Remove')}</div>` : '')).join('')}
  ${listed ? form('plus', id, input('plus', 'Your plus-ones', 'number'), 'Save plus-ones') + form('diet', id, input('label', 'Allergies or food preferences'), 'Save preferences') : ''}</section>
  <section class="panel"><h3>Check-in (${e.attended} checked in)</h3>${e.rsvp.filter(r => r.here || (r.s === 'going' && !wait(r))).map(r => line(esc(r.n),
    h ? btn('checkin', id, r.here ? '✓ Checked in (undo)' : 'Check in', `data-ref="${esc(r.n)}"`) : r.here ? 'Checked in' : 'Not yet')).join('') || emptyState('Nobody is marked as going yet','Guests need to RSVP before they appear in the check-in list.',h?'<button type="button" class="btn light small" data-action="focus-guest">Invite a guest</button>':'<button type="button" class="btn light small" data-action="page" data-page="chat">Ask guests to RSVP</button>')}</section>`;
}

function legacyFoodTab(e) {
  const h = !!data.host || !!e.canManage || !!e.isEventHost, id = e.id;
  return `<section class="panel"><h3>Who brings what</h3>${e.items.map(i => {
    const claims = i.claims || (i.by ? [{ n: i.by, qty: '' }] : []), mine = claims.find(c => c.n === data.me), edit = h || i.owner === data.me;
    return `<div style="border-top:1px solid #8884;padding:10px 0"><strong>${esc(i.label)}</strong> ${i.qty ? `<span class="chip food-needed-quantity">Needed: ${esc(i.qty)}</span>` : ''}
    ${claims.map(c => line(`${esc(c.n)}: ${esc(c.qty || 'quantity not set')}`, c.id && (h || c.n === data.me) ? del('claim_del', id, c.id, 'Remove') : '')).join('')}
    <details class="rh-entry-form food-claim-entry"><summary class="btn light small">${mine ? 'Update my quantity' : 'I’ll bring some'}</summary>${form('claim_save', id, `<input type="hidden" name="ref" value="${i.id}">` + input('qty', mine ? `Your quantity (now ${esc(mine.qty)})` : 'Quantity you will bring'), 'Save quantity')}</details>
    ${edit ? `<details class="pen"><summary aria-label="Edit item" title="Edit item">✏️</summary><div class="food-edit-actions">${form('item_save', id, `<input type="hidden" name="ref" value="${i.id}"><input name="label" aria-label="Item" value="${esc(i.label)}" required><input name="qty" aria-label="Quantity" value="${esc(i.qty || '')}">`, 'Save item')}${del('item_del', id, i.id)}</div></details>` : ''}</div>`;
  }).join('') || emptyState('No items yet','Use Add an item below to start the list.')}<details class="rh-entry-form"><summary class="btn light">＋ Add an item</summary>${form('item_save', id, input('label', 'Item') + input('qty', 'Quantity, e.g. 2 packs'), 'Add item')}</details></section>
  <section class="panel"><h3>Food menu</h3>${e.menu.map(m => `<div style="border-top:1px solid #8884;padding:8px 0">${line(`${esc(m.label)}, ${money(m.price,e)} (${m.count} ordered)`, btn('order', id, m.orders.includes(data.me) ? 'Cancel' : 'Order', `data-ref="${m.id}"`))}
  ${h ? `<details class="pen"><summary aria-label="Edit dish and orders" title="Edit dish and orders">✏️</summary>${form('dish_save', id, `<input type="hidden" name="ref" value="${m.id}"><input name="label" aria-label="Dish" value="${esc(m.label)}" required><input name="price" type="number" min="0" step="0.01" aria-label="Price" value="${m.price}">`, 'Save dish')}${m.orders.map(n => line(esc(n), btn('order_del', id, 'Remove order', `data-ref="${m.id}" data-who="${esc(n)}" data-sure="1"`))).join('')}${del('dish_del', id, m.id, 'Delete dish')}</details>` : ''}</div>`).join('') || emptyState('No dishes listed yet','Use Add a dish below to list the first menu item.')}${h ? `<details class="rh-entry-form"><summary class="btn light">＋ Add a dish</summary>${form('dish', id, input('label', 'Dish') + input('price', 'Price (' + (window.RH_CURRENCY?.currencySymbol(e.currency)||'GHS') + ')', 'number'), 'Add dish')}</details>` : ''}</section>`;
}

function legacyGamesTab(e) {
  return `<section class="panel"><h3>Record a winner</h3>${form('win_add', e.id, drop('game', 'Choose the game', data.games) + drop('winner', 'Choose the winner', data.members), 'Save winner')}
  ${e.scores.map(s => line(`${esc(s.game)}: ${esc(displayMemberName(s.winner))}`, data.host || s.by === data.me ? del('win_del', e.id, s.id) : '')).join('') || emptyState('No winners recorded yet','Record a winner after a game to build the event results.','<button type="button" class="btn light small" data-action="focus-game">Record a winner</button>')}</section>
  <section class="panel"><h3>Add a new game</h3>${form('game_add', e.id, input('label', 'Game name'), 'Add game')}</section>
  <section class="panel"><h3>All-time leaderboard</h3>${Object.entries(wins()).sort((a, b) => b[1] - a[1]).map(([n, c]) => line(esc(displayMemberName(n)), c + ' wins')).join('') || emptyState('No wins yet','The leaderboard updates when game results are recorded.','<button type="button" class="btn light small" data-action="focus-game">Record a winner</button>')}</section>`;
}

function legacyTasksTab(e) {
  const h = !!data.host || !!e.canManage || !!e.isEventHost;
  const tasks = e.tasks || [];
  // Only guests who have responded Going or Maybe to this event can be assigned.
  const names = [...new Set((Array.isArray(e.rsvp) ? e.rsvp : [])
    .filter(r => r && ['going', 'maybe'].includes(r.s) && typeof r.n === 'string' && r.n.trim())
    .map(r => r.n))].sort((a, b) => a.localeCompare(b));
  const who = now => {
    const selected = names.includes(now) ? now : '';
    return `<div class="field rh-assignee-field"><label>Assign to</label><input type="hidden" name="assignee" value="${esc(selected)}"><details class="rh-choice-picker"><summary class="rh-choice-trigger">${esc(selected || 'Unassigned')} <span aria-hidden="true">▾</span></summary><div class="rh-choice-options" role="listbox" aria-label="Assign task to"><button type="button" role="option" aria-selected="${!selected}" data-choice-value="">Unassigned</button>${names.map(n => `<button type="button" role="option" aria-selected="${n === selected}" data-choice-value="${esc(n)}">${esc(n)}</button>`).join('')}</div></details></div>`;
  };
  return `<section class="panel"><h3>Event tasks</h3>${tasks.map(t => `<div class="task-item"><div class="task-row"><div class="task-row-copy"><strong>${esc(t.label)}</strong><small>${t.assignee ? 'Assigned to ' + esc(t.assignee) : 'Unassigned'}${t.due ? ' · Due ' + esc(t.due) : ''}</small></div><div class="task-row-actions">${btn('done', e.id, t.done ? '✓ Done' : 'Mark done', `data-ref="${t.id}"`)}${h || t.by === data.me ? `<details class="pen task-edit"><summary aria-label="Edit task" title="Edit task">✏️</summary><div class="task-edit-actions">${form('task_save', e.id, `<input type="hidden" name="ref" value="${esc(t.id)}"><div class="task-edit-fields"><div class="field"><label>Task</label><input name="label" aria-label="Task" value="${esc(t.label)}" required></div>${who(t.assignee || '')}${dateTimeField('due', 'Due date', t.due || '', 'date')}</div>`, 'Save task')}<div class="task-edit-delete">${del('task_del', e.id, t.id)}</div></div></details>` : ''}</div></div></div>`).join('') || emptyState('No tasks yet','Tasks help the group split up preparation and see what still needs doing.',h?'<button type="button" class="btn light small" data-action="focus-task-form">Add a task</button>':'<button type="button" class="btn light small" data-action="page" data-page="chat">Ask the host about tasks</button>')}
  ${h ? `<details class="rh-entry-form"><summary class="btn light">＋ Add a task</summary>${form('task', e.id, input('label', 'Task description') + who('') + dateTimeField('due', 'Due date', '', 'date'), 'Add task')}</details>` : '<p class="muted">The event host manages and assigns tasks.</p>'}</section>`;
}
function chatPage() {
  return `<section class="panel"><h3>Group chat</h3><p class="muted">Messages update automatically while this conversation is open.</p>${(data.chat || []).map(p => {
    const mine = p.n === data.me, until = (p.at || 0) + 900000;
    return `<div class="msg${mine ? ' mine' : ''}"><strong>${esc(p.n)}</strong><div>${esc(p.text)}${p.edited ? ' <small>(edited)</small>' : ''}</div>
    <div style="display:flex;gap:6px;justify-content:flex-end">${mine && Date.now() < until ? `<details class="pen" data-until="${until}"><summary aria-label="Edit message" title="Edit message">✏️</summary>${form('chat_save', '', `<input type="hidden" name="ref" value="${p.id}"><input name="text" aria-label="Message" value="${esc(p.text)}" required>`, 'Save')}</details>` : ''}</div></div>`;
  }).join('') || emptyState('No messages yet','Use event chat to coordinate details with the people attending.','<button type="button" class="btn light small" data-action="focus-chat-compose">Write a message</button>')}
  ${form('chat_send', '', input('text', 'Write a message'), 'Send')}</section>`;
}

function helpPage() {
  const topic = (title, text) => `<section class="panel"><h3>${title}</h3><p>${text}</p></section>`;
  return `<div class="head"><div><div class="eyebrow">ABOUT</div><h2>Help &amp; about</h2><p class="sub">The Random Hangout helps friends plan events together.</p></div></div>`
    + topic('Events', 'Each event has its own guests, budget, payments, food, games and tasks. Open an event and use the tabs.')
    + topic('Payments', 'Record what you paid with a transaction reference or a receipt image. It stays pending until a host confirms it.')
    + topic('Editing', 'Use the pencil to change something. Chat messages can be edited for 15 minutes.')
    + topic('Who can do what', 'Hosts manage events, budgets and payment approvals. Members RSVP, claim items, record payments and chat.');
}

function editForm(e) {
  const field = (name, label, value, type = 'text') => `<div class="field"><label>${label}</label><input name="${name}" type="${type}" value="${esc(value ?? '')}" ${type === 'number' ? 'min="0" step="0.01"' : ''}></div>`;
  return form('edit', e.id, field('title', 'Name', e.title) + field('when', 'Date and time', e.when, 'datetime-local') + field('venue', 'Venue', e.venue) + field('notes', 'Description', e.notes)
    + field('fee', 'Fee per person (' + (window.RH_CURRENCY?.currencySymbol(e.currency)||'GHS') + ')', e.fee, 'number') + field('cap', 'Capacity (0 for no limit)', e.cap, 'number') + field('deadline', 'RSVP deadline', e.deadline, 'date'), 'Save changes');
}

function myPlans() {
  const open = data.events.filter(e => !['completed', 'cancelled', 'archived'].includes(e.status));
  return `<section class="panel"><h3>What I owe and what I’m bringing</h3>${open.map(e => {
    const rsvp = e.rsvp.find(r => r.n === data.me)?.s;
    const bring = e.items.flatMap(i => (i.claims || []).filter(c => c.n === data.me).map(c => `${i.label} (${c.qty || 'quantity not set'})`)).join(', ');
    return line(`<div><strong>${esc(e.title)}</strong><small>RSVP: ${{ going: 'Going', maybe: 'Maybe', no: 'Not going' }[rsvp] || 'No reply'}. Bringing: ${esc(bring || 'nothing yet')}</small></div>`, `<strong>${money(Math.max(0, e.mine.due - e.mine.paid),e)} owed</strong>`);
  }).join('') || emptyState('No upcoming events','This panel summarises what you owe and what you are bringing for active events.','<button type="button" class="btn light small" data-action="new-event">Plan an event</button>')}</section>`;
}


function guestsTab(e) {
  return '<div id="rh-react-guests-root"><p class="sub" role="status">Loading guests…</p></div>';
}


function tasksTab(e) {
  return '<div id="rh-react-tasks-root"><p class="sub" role="status">Loading tasks…</p></div>';
}


function foodTab(e) {
  return '<div id="rh-react-food-root"><p class="sub" role="status">Loading food &amp; items…</p></div>';
}


function gamesTab(e) {
  return '<div id="rh-react-games-root"><p class="sub" role="status">Loading games…</p></div>';
}
