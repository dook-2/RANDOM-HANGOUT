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

let chatReplyTo = '';
let chatWasOpen = false;
function chatPage() {
  const messages = data.chat || [];
  const quote = p => {
    const original = messages.find(x => x.id === p.replyTo);
    return original ? `<button type="button" class="reply-preview" data-chat-jump="${esc(original.id)}">↪ ${esc(original.n)}: ${esc(original.text.slice(0, 90))}${original.text.length > 90 ? '…' : ''}</button>` : '';
  };
  const replying = messages.find(p => p.id === chatReplyTo);
  return `<section class="panel chat-panel"><div class="panelhead"><h3>Group chat</h3><span class="muted">${messages.length} messages</span></div>
    <div id="chat-scroll" class="chat-scroll" aria-label="Chat messages" aria-live="polite">${messages.map(p => {
      const mine = p.n === data.me, until = (p.at || 0) + 900000;
      return `<article class="msg${mine ? ' mine' : ''}" id="chat-${esc(p.id)}"><strong>${esc(p.n)}</strong>${quote(p)}
        <div class="msg-text">${esc(p.text)}${p.edited ? ' <small>(edited)</small>' : ''}</div>
        <div class="msg-actions"><small>${p.at ? new Date(p.at).toLocaleString() : ''}</small>
          <button type="button" class="btn light small" data-chat-reply="${esc(p.id)}">Reply</button>
          ${mine && Date.now() < until ? `<details class="pen" data-until="${until}"><summary aria-label="Edit message" title="Edit message">✏️</summary>${form('chat_save', '', `<input type="hidden" name="ref" value="${esc(p.id)}"><input name="text" aria-label="Message" value="${esc(p.text)}" required>`, 'Save')}</details>` : ''}
        </div></article>`;
    }).join('') || '<div class="empty">No messages yet. Start the conversation.</div>'}</div>
    <div class="chat-compose">${replying ? `<div class="replying-to"><span>Replying to <strong>${esc(replying.n)}</strong>: ${esc(replying.text.slice(0, 100))}${replying.text.length > 100 ? '…' : ''}</span><button type="button" class="btn light small" data-chat-cancel>Cancel</button></div>` : ''}
      ${form('chat_send', '', `<input type="hidden" name="replyTo" value="${esc(chatReplyTo)}">${input('text', 'Write a message')}`, 'Send')}</div></section>`;
}
document.addEventListener('click', ev => {
  const reply = ev.target.closest('[data-chat-reply]');
  if (reply) { chatReplyTo = reply.dataset.chatReply; render(); $('#app input[name="text"]')?.focus(); return; }
  if (ev.target.closest('[data-chat-cancel]')) { chatReplyTo = ''; render(); return; }
  const jump = ev.target.closest('[data-chat-jump]');
  if (jump) { document.getElementById('chat-' + jump.dataset.chatJump)?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
});
document.addEventListener('submit', ev => {
  if (ev.target.matches('form[data-type="chat_send"]')) chatReplyTo = '';
}, true);
const renderBeforeChat = render;
render = () => {
  const box = $('#chat-scroll');
  const nearBottom = !box || box.scrollHeight - box.scrollTop - box.clientHeight < 90;
  const wasChat = chatWasOpen;
  renderBeforeChat();
  if (groupPage === 'chat' && !activeEvent) {
    requestAnimationFrame(() => {
      const next = $('#chat-scroll');
      if (next && (!wasChat || nearBottom)) next.scrollTop = next.scrollHeight;
    });
    chatWasOpen = true;
  } else chatWasOpen = false;
};

document.addEventListener('change', ev => {
  if (ev.target.id === 'board-game') boardGame = ev.target.value;
  else if (ev.target.id === 'board-year') boardYear = ev.target.value;
  else return;
  render();
});
