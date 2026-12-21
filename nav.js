const PAGES = ['Home', 'Event', 'Food', 'Money', 'Games', 'Chat'];
const PAGE_OF = { 'Who brings what': 'Food', 'Food menu': 'Food', 'Money': 'Money', 'Expenses': 'Money', 'Payment history': 'Money',
  'Game winners': 'Games', 'Polls and game votes': 'Games', 'Teams and leaderboard': 'Games',
  'Announcements and comments': 'Chat', 'Photos and receipts': 'Chat' };
let page = 'Home', chosen = '';

document.head.insertAdjacentHTML('beforeend', `<style>
nav{position:sticky;top:0;z-index:1;background:var(--bg);display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:8px 0}
nav button{margin:0;background:#fff}nav button[aria-current]{background:var(--pop)}[hidden]{display:none!important}
</style>`);

const cardBefore = card, renderBefore = render;
card = (e, me, host) => `<div class="ev" data-ev="${e.id}">${cardBefore(e, me, host)}</div>`;

function show() {
  const events = [...document.querySelectorAll('.ev')];
  if (!events.some(x => x.dataset.ev === chosen)) chosen = events[0]?.dataset.ev || '';
  document.querySelectorAll('#app > section').forEach(s => s.hidden = page !== 'Home');
  events.forEach(x => {
    x.hidden = page === 'Home' || x.dataset.ev !== chosen;
    x.querySelectorAll('[data-page]').forEach(el => el.hidden = el.dataset.page !== page);
  });
  document.querySelectorAll('nav button').forEach(b => b.toggleAttribute('aria-current', b.dataset.go === page));
  const pick = $('#pick');
  if (pick) { pick.hidden = page === 'Home' || events.length < 2; pick.value = chosen; }
}

render = d => {
  renderBefore(d);
  document.querySelectorAll('.ev').forEach(ev => [...ev.children].forEach((section, n) => {
    let current = 'Event';
    [...section.childNodes].forEach(node => {
      if (node.nodeType === 3) {
        if (!node.textContent.trim()) return;
        const span = document.createElement('div'); node.replaceWith(span); span.append(node); node = span;
      }
      if (node.tagName === 'H2') { if (n) node.hidden = true; return; }
      if (node.tagName === 'H3') current = PAGE_OF[node.textContent] || 'Event';
      node.dataset.page = node.querySelector('[data-type=remove]') ? 'Event' : current;
    });
  }));
  const options = d.events.map(e => `<option value="${e.id}">${esc(e.title)}</option>`).join('');
  $('#app').firstElementChild.insertAdjacentHTML('afterend',
    `<nav>${PAGES.map(p => `<button data-go="${p}">${p}</button>`).join('')}</nav><select id="pick" aria-label="Choose event">${options}</select>`);
  show();
};

document.addEventListener('click', ev => {
  const b = ev.target.closest('button[data-go]');
  if (b) { page = b.dataset.go; show(); scrollTo(0, 0); }
});
document.addEventListener('change', ev => { if (ev.target.id === 'pick') { chosen = ev.target.value; show(); } });
