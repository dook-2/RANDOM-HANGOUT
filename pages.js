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
const chatTime = p => {
  const n = Number(p.at);
  return Number.isFinite(n) && n > 0 ? n : (Date.parse(p.at) || 0);
};
const chatDay = p => {
  const t = chatTime(p);
  if (!t) return 'Earlier';
  const d = new Date(t), today = new Date(), yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
};
function chatPage() {
  const messages = data.chat || [];
  const members = data.members || [];
  const quote = p => {
    const original = messages.find(x => x.id === p.replyTo);
    return original ? `<button type="button" class="reply-preview" data-chat-jump="${esc(original.id)}"><strong>${esc(original.n)}</strong><span>${esc(original.text.slice(0, 110))}${original.text.length > 110 ? '…' : ''}</span></button>` : '';
  };
  const replying = messages.find(p => p.id === chatReplyTo);
  let previousDay = '', previousSender = '', previousTime = 0;
  const rows = messages.map((p, i) => {
    const mine = p.n === data.me, time = chatTime(p), day = chatDay(p);
    const sameGroup = p.n === previousSender && day === previousDay && time && previousTime && time - previousTime < 300000;
    const next = messages[i + 1], nextTime = next ? chatTime(next) : 0;
    const continues = !!next && next.n === p.n && chatDay(next) === day && time && nextTime && nextTime - time < 300000;
    const until = time + 900000;
    const dateLabel = day !== previousDay ? `<div class="chat-day"><span>${esc(day)}</span></div>` : '';
    const face = sameGroup ? '<span class="chat-avatar-spacer" aria-hidden="true"></span>' : `<span class="chat-avatar" aria-label="${esc(p.n)}">${esc(avatar(p.n))}</span>`;
    const sender = !mine && !sameGroup ? `<div class="msg-sender">${esc(p.n)}</div>` : '';
    const stamp = time ? new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
    previousDay = day; previousSender = p.n; previousTime = time;
    return dateLabel + `<div class="chat-row ${mine ? 'outgoing' : 'incoming'} ${sameGroup ? 'grouped' : 'group-start'} ${continues ? 'group-continues' : 'group-end'}">
      ${mine ? '' : face}
      <article class="msg${mine ? ' mine' : ''}${sameGroup ? ' grouped' : ''}" id="chat-${esc(p.id)}" data-chat-message>
        ${sender}${quote(p)}
        <div class="msg-text">${esc(p.text)}${p.edited ? ' <small class="edited-label">edited</small>' : ''}</div>
        <div class="msg-actions"><small class="msg-timestamp" aria-label="Sent at ${esc(stamp)}">${stamp}</small><span class="swipe-reply-label" aria-hidden="true">↪ Reply</span>
          ${mine && Date.now() < until ? `<details class="pen" data-until="${until}"><summary aria-label="Edit message" title="Edit message">✏️</summary>${form('chat_save', '', `<input type="hidden" name="ref" value="${esc(p.id)}"><input name="text" aria-label="Edit message" value="${esc(p.text)}" required>`, 'Save')}</details>` : ''}
        </div>
        <button type="button" class="chat-reply-action" data-chat-reply="${esc(p.id)}" aria-label="Reply to ${esc(p.n)}" title="Reply">↩</button>
      </article>
      ${mine ? '<span class="chat-avatar-spacer" aria-hidden="true"></span>' : ''}
    </div>`;
  }).join('');
  return `<section class="chat-shell">
    <header class="chat-header">
      <div class="chat-group-avatar" aria-hidden="true">👥</div>
      <div class="chat-header-copy"><strong>${esc(groupName())}</strong><span>${members.length} ${members.length === 1 ? 'member' : 'members'} · Group conversation</span></div>
      <button type="button" class="chat-members-btn" data-action="page" data-page="members" aria-label="View group members" title="Group members">ⓘ</button>
    </header>
    <div id="chat-scroll" class="chat-scroll" aria-label="Group chat messages" aria-live="polite" aria-relevant="additions text">
      ${rows || '<div class="chat-empty"><span>👋</span><strong>Start the conversation</strong><small>Messages sent here are visible to everyone in this group.</small></div>'}
    </div>
    <div class="chat-compose">
      ${replying ? `<div class="replying-to"><div><strong>Replying to ${esc(replying.n)}</strong><span>${esc(replying.text.slice(0, 110))}${replying.text.length > 110 ? '…' : ''}</span></div><button type="button" class="chat-cancel-reply" data-chat-cancel aria-label="Cancel reply">×</button></div>` : ''}
      <form data-type="chat_send" data-id="" class="chat-send-form">
        <input type="hidden" name="replyTo" value="${esc(chatReplyTo)}">
        <textarea id="chat-compose-input" name="text" rows="1" maxlength="300" placeholder="Message the group…" aria-label="Message the group" required></textarea>
        <button class="chat-send-btn" type="submit" aria-label="Send message" title="Send message">➤</button>
      </form>
      <div class="chat-compose-hint">Enter to send · Shift + Enter for a new line</div>
    </div>
  </section>`;
}
const beginChatReply = id => {
  if (!id) return;
  chatReplyTo = id;
  render();
  $('#app input[name="text"]')?.focus();
};
let chatSwipe = null;
document.addEventListener('pointerdown', ev => {
  const message = ev.target.closest('.chat-scroll .msg');
  if (!message || !ev.isPrimary || ev.button !== 0 || ev.target.closest('button,input,textarea,select,summary,a,[contenteditable="true"]')) return;
  chatSwipe = { id: message.id.slice(5), x: ev.clientX, y: ev.clientY, pointerId: ev.pointerId, message };
});
document.addEventListener('pointermove', ev => {
  if (!chatSwipe || ev.pointerId !== chatSwipe.pointerId) return;
  const dx = ev.clientX - chatSwipe.x, dy = ev.clientY - chatSwipe.y;
  if (dx > 0 && Math.abs(dx) > Math.abs(dy) * 1.15) {
    chatSwipe.message.style.transform = `translateX(${Math.min(dx, 76)}px)`;
    chatSwipe.message.classList.add('swipe-active');
  }
});
const finishChatSwipe = ev => {
  if (!chatSwipe || ev.pointerId !== chatSwipe.pointerId) return;
  const dx = ev.clientX - chatSwipe.x, dy = ev.clientY - chatSwipe.y;
  const id = chatSwipe.id, message = chatSwipe.message;
  message.style.transform = '';
  message.classList.remove('swipe-active');
  chatSwipe = null;
  if (dx >= 64 && dx > Math.abs(dy) * 1.2) beginChatReply(id);
};
document.addEventListener('pointerup', finishChatSwipe);
document.addEventListener('pointercancel', () => {
  if (!chatSwipe) return;
  chatSwipe.message.style.transform = '';
  chatSwipe.message.classList.remove('swipe-active');
  chatSwipe = null;
});
document.addEventListener('click', ev => {
  const reply = ev.target.closest('[data-chat-reply]');
  if (reply) { beginChatReply(reply.dataset.chatReply); return; }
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

// Keep the open group conversation fresh without interrupting a draft.
setInterval(async () => {
  if (!auth?.gid || !data || groupPage !== 'chat' || activeEvent || document.hidden) return;
  try {
    const response = await fetch('/api/app-v2', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'load', ...auth }) });
    if (!response.ok) return;
    const next = await response.json();
    if (JSON.stringify(next.chat || []) === JSON.stringify(data.chat || [])) return;
    const field = $('#chat-compose-input');
    const draft = field?.value || '';
    const focused = document.activeElement === field;
    data = next;
    render();
    const restored = $('#chat-compose-input');
    if (restored) {
      restored.value = draft;
      if (focused) restored.focus();
    }
  } catch {}
}, 6000);

document.addEventListener('keydown', ev => {
  if (ev.target?.id !== 'chat-compose-input' || ev.key !== 'Enter' || ev.shiftKey || ev.isComposing) return;
  ev.preventDefault();
  ev.target.form?.requestSubmit();
});

document.addEventListener('change', ev => {
  if (ev.target.id === 'board-game') boardGame = ev.target.value;
  else if (ev.target.id === 'board-year') boardYear = ev.target.value;
  else return;
  render();
});
