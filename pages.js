let boardGame = '', boardYear = '';
const AVATARS = ['🎲', '🎉', '🍕', '🦊', '🐼', '🦁', '🎧', '⚽', '🌴', '🃏'];
const avatar = n => data.profiles?.[n]?.avatar || '🙂';
const options = (list, now, all) => (all ? `<option value="">${all}</option>` : '') + list.map(x => `<option ${String(x) === now ? 'selected' : ''}>${esc(x)}</option>`).join('');
const heading = (title, sub) => `<div class="head"><div><div class="eyebrow">GROUP</div><h2>${title}</h2><p class="sub">${sub}</p></div></div>`;

function statsFor(name, year) {
  const events = data.events.filter(e => !year || (e.when || '').startsWith(year));
  return {
    wins: events.flatMap(e => e.scores).filter(s => s.winner === name && (!boardGame || s.game === boardGame)).length,
    attended: events.filter(e => e.rsvp.some(r => r.n === name && r.here)).length
  };
}

function boardPage() {
  const years = [...new Set(data.events.map(e => (e.when || '').slice(0, 4)).filter(Boolean))];
  const rows = (data.members || []).map(n => ({ n, ...statsFor(n, boardYear) })).sort((a, b) => b.wins - a.wins || b.attended - a.attended || a.n.localeCompare(b.n));
  return heading('Leaderboard', 'Game wins and events attended in this group.')
    + `<section class="panel"><div class="field"><select id="board-game" aria-label="Game">${options(data.games || [], boardGame, 'All games')}</select></div><div class="field"><select id="board-year" aria-label="Year">${options(years, boardYear, 'All time')}</select></div>`
    + rows.map((r, i) => line(`<strong>${r.wins ? ['🥇', '🥈', '🥉'][i] || i + 1 + '.' : ''} ${avatar(r.n)} ${esc(r.n)}</strong>`, `<span><span class="pill">${r.wins} wins</span> <span class="pill">${r.attended} attended</span></span>`)).join('') + '</section>';
}

function profilePage() {
  const mine = data.profiles?.[data.me] || {}, s = statsFor(data.me, '');
  return heading('My profile', 'Visible to people in this group.')
    + `<section class="panel"><h3>${avatar(data.me)} ${esc(data.me)}</h3>${line('Events attended', s.attended)}${line('Game wins', s.wins)}
    <form data-type="profile" data-id=""><div class="field"><label>Avatar</label><select name="avatar">${options(AVATARS, mine.avatar)}</select></div>
    <div class="field"><label>Allergies or food preferences</label><input name="diet" value="${esc(mine.diet || '')}" maxlength="120"></div><button class="btn primary small">Save profile</button></form></section>`;
}

document.addEventListener('change', ev => {
  if (ev.target.id === 'board-game') boardGame = ev.target.value;
  else if (ev.target.id === 'board-year') boardYear = ev.target.value;
  else return;
  render();
});
