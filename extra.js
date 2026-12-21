const baseCard = card, baseRender = render;
let last;
card = (e, me, host) => {
  const r = e.rsvp.find(x => x.n === me), id = e.id;
  const going = e.rsvp.filter(x => x.s === 'going');
  const heads = going.reduce((t, x) => t + 1 + (x.plus || 0), 0);
  const spent = e.expenses.reduce((t, x) => t + x.amt, 0);
  const open = e.items.filter(i => !i.by).length;
  const orders = e.menu.reduce((t, m) => t + m.price * m.orders.length, 0);
  const wins = {}; e.scores.forEach(s => wins[s.winner] = (wins[s.winner] || 0) + 1);
  const map = /^https?:\/\//.test(e.map || '') ? `<a href="${esc(e.map)}" target="_blank" rel="noopener">Open map</a>` : '';
  const more = `<section><h2>${esc(e.title)}: more</h2>${e.cancelled ? '<strong>This event is cancelled.</strong>' : ''}
  <p>${esc(e.about || '')} ${map}</p>${e.deadline ? `<div>RSVP by ${esc(e.deadline)}</div>` : ''}
  <div>${heads} coming, ${open} items unclaimed, food total ${ghs(orders)}</div>
  <div>Expense share per head: ${ghs(heads ? spent / heads : 0)}</div>
  ${btn('cal', id, 'Add reminder to calendar')} ${btn('invite', id, 'Copy invite')}
  ${r?.s === 'going' ? form('plus', id, input('plus', 'Number of plus-ones (now ' + (r.plus || 0) + ')', 'number'), 'Save plus-ones') : ''}
  ${r ? form('diet', id, input('label', 'Allergies or food preferences'), 'Save preferences') : ''}
  ${going.map(x => line(esc(x.n) + (x.plus ? ' +' + x.plus : '') + (x.diet ? ': ' + esc(x.diet) : ''), host ? btn('checkin', id, x.here ? '✓ Here' : 'Check in', `data-ref="${esc(x.n)}"`) : x.here ? 'Here' : '')).join('')}
  <h3>Polls and game votes</h3>${(e.polls || []).map(p => `<div>${esc(p.q)}</div>` + p.opts.map((o, i) => btn('vote', id, `${o.votes.includes(me) ? '✓ ' : ''}${esc(o.label)} (${o.votes.length})`, `data-ref="${p.id}" data-opt="${i}"`)).join(' ')).join('')}
  ${host ? form('poll', id, input('label', 'Question, e.g. Which date?') + input('options', 'Options, separated by commas'), 'Create poll') : ''}
  <h3>Teams and leaderboard</h3>${btn('teams', id, 'Pick two teams')}<div id="t${id}"></div>
  ${Object.entries(wins).sort((a, b) => b[1] - a[1]).map(([n, w]) => line(esc(n), w + ' wins here')).join('')}
  ${form('game', id, input('label', 'Add a game you’re bringing'), 'Add game')}
  <h3>Announcements and comments</h3>${(e.posts || []).map(p => `<p><strong>${esc(p.n)}</strong> (${p.kind}): ${esc(p.text)}</p>`).join('')}
  ${form('post', id, input('label', 'Message') + '<select name="kind" aria-label="Type"><option value="post">Comment or announcement</option><option value="feedback">Event feedback</option></select>', 'Post')}
  <h3>Photos and receipts</h3>${(e.photos || []).map((p, i) => btn('show', id, `${p.kind} ${i + 1} by ${esc(p.n)}`, `data-ref="${p.id}"`)).join(' ')}
  <div id="p${id}"></div>
  <label>Add a photo<input type="file" accept="image/*" data-kind="Photo" data-id="${id}"></label>
  ${host ? `<label>Add a receipt<input type="file" accept="image/*" data-kind="Receipt" data-id="${id}"></label>` : ''}
  ${host && e.log?.length ? '<h3>Payment history</h3>' + e.log.map(x => `<div>${esc(x)}</div>`).join('') : ''}
  ${host ? '<h3>Edit event</h3>' + form('edit', id, input('title', 'New title') + input('when', 'New date', 'datetime-local') + input('venue', 'New venue') + input('map', 'Map link') + input('about', 'Description') + input('deadline', 'RSVP deadline', 'date') + input('fee', 'New fee', 'number') + input('cap', 'New capacity', 'number'), 'Save changes') + btn('copy', id, 'Duplicate') + ' ' + btn('cancel', id, e.cancelled ? 'Restore event' : 'Cancel event') : ''}</section>`;
  return baseCard(e, me, host) + more;
};

render = d => {
  last = d;
  baseRender(d);
  const rows = d.events.filter(e => !e.cancelled).map(e => {
    const s = e.rsvp.find(x => x.n === d.me)?.s || 'not answered';
    const bring = e.items.filter(i => i.by === d.me).map(i => i.label).join(', ') || 'nothing yet';
    return `<p><strong>${esc(e.title)}</strong><br>RSVP: ${s}. You owe ${ghs(Math.max(0, e.mine.due - e.mine.paid))}. Bringing: ${esc(bring)}.</p>`;
  }).join('');
  $('#app').firstElementChild.insertAdjacentHTML('afterend', `<section><h2>Your plans</h2>${rows || 'Nothing coming up.'}</section>`);
};

const api = body => fetch('/api/app', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, ...auth }) }).then(r => r.json());

document.addEventListener('click', async ev => {
  const b = ev.target.closest('button[data-type]');
  if (!b) return;
  const { type, id, ref } = b.dataset, e = last?.events.find(x => x.id === id);
  if (type === 'teams') {
    const p = e.rsvp.filter(x => x.s === 'going').map(x => x.n).sort(() => Math.random() - .5);
    $('#t' + id).textContent = 'Team A: ' + p.filter((_, i) => i % 2 === 0).join(', ') + '. Team B: ' + p.filter((_, i) => i % 2).join(', ');
  }
  if (type === 'invite') {
    const url = location.origin + '/#join=' + encodeURIComponent(last.invite || auth.code);
    const msg = `Join ${e.title} on ${e.when.replace('T', ' at ')}, ${e.venue}. ${url}`;
    navigator.clipboard.writeText(msg).then(() => b.textContent = 'Invite copied', () => b.textContent = 'Could not copy');
  }
  if (type === 'cal') {
    if (!e.when) return void (b.textContent = 'No date set yet');
    const t = e.when.replace(/[-:]/g, '') + '00';
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:hangout', 'BEGIN:VEVENT', 'UID:' + id, 'DTSTAMP:' + t, 'DTSTART:' + t, 'SUMMARY:' + e.title, 'LOCATION:' + e.venue, 'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:Tomorrow', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'hangout.ics'; a.click();
  }
  if (type === 'show') {
    const { img } = await api({ type: 'img', ref });
    if (img) $('#p' + id).innerHTML = `<img src="${esc(img)}" alt="Event photo" style="max-width:100%">`;
  }
});

document.addEventListener('change', async ev => {
  const f = ev.target;
  if (f.type !== 'file' || !f.files[0]) return;
  try {
    const bmp = await createImageBitmap(f.files[0]), k = Math.min(1, 1000 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = bmp.width * k; c.height = bmp.height * k;
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    send({ type: 'upload', id: f.dataset.id, kind: f.dataset.kind, img: c.toDataURL('image/jpeg', .7) });
  } catch { $('#msg').textContent = 'That image could not be read. Try a JPEG or PNG.'; }
});

const join = location.hash.match(/^#join=(.+)/);
if (auth) send();
else { login(); if (join) $('[name=code]').value = decodeURIComponent(join[1]); }
