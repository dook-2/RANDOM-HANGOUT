(() => {
  const d = 'html[data-theme=dark]';
  document.head.insertAdjacentHTML('beforeend', `<style>
${d}{color-scheme:dark;--bg:#15112a;--surface:#211c3d;--ink:#f1eefc;--muted:#b4adcf;--line:#3a3361;--green:#5fd3ae;--red:#ff8fab}
${d} body{background:var(--bg);color:var(--ink)}
${d} :is(.sidebar,.stat,.panel,.event-card,.tab,.calendaritem,.login,.btn.light,.field input,.field select,.field textarea,input,select,textarea){background:var(--surface);color:var(--ink);border-color:var(--line)}
${d} :is(h1,h2,h3,strong,label,summary){color:var(--ink)}
${d} a{color:#c3b6ff}
${d} :is(.nav:hover,.nav.active,.stat .ico,.datebox,.pill,.chip){background:#332a5c;color:#f1eefc}
${d} .side-note{background:#3d3420;color:#ffe29a}
${d} .pill.yellow{background:#4a3c10;color:#ffe29a}
${d} .pill.green{background:#123d32;color:#8ff0cf}
${d} :is(.redpill,.btn.danger){background:#4a1d2b;color:#ffb3c4}
${d} .topbar :is(h1,strong),${d} .eventhero h2{color:#fff}
${d} .btn.yellow,${d} .btn.primary{color:#241b49}
${d} .tab.active{background:var(--purple2);color:#fff}
body,button,input,select,textarea,table{font-family:Nunito,system-ui,sans-serif}
h1,h2,h3,h4,.brand,.btn.yellow,.btn.primary,.stat strong{font-family:Fredoka,Nunito,system-ui,sans-serif;letter-spacing:.01em}
html body :is(small,.pill,.chip,.eyebrow,.muted,.sub,.side-note,.datebox,label,th,td,summary,.btn.small,.tab,.nav){font-size:max(13.5px,1em)}
#theme{font-size:13.5px}
#theme{position:fixed;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:20;border:1px solid var(--line);border-radius:99px;padding:10px 14px;background:var(--surface);color:var(--ink);cursor:pointer}
.art{display:block;width:100%;height:auto;max-height:130px;margin:0 0 14px;border-radius:18px}
#theme{position:static;padding:7px 12px}
.art{height:110px;max-height:110px}
${d} .nav{color:var(--muted)} ${d} .nav.active{color:#fff}
.tabs, :has(> .tab){flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:thin}
.tab{flex:0 0 auto;white-space:nowrap}
.panel{margin-bottom:14px}.panel h3{margin:0 0 12px}.panel form{margin-top:10px}
.panelhead{gap:8px;flex-wrap:wrap}.panelhead h3{margin:0 auto 0 0}
details.add{display:inline-block;vertical-align:top;margin:10px 8px 0 0}
details.add[open]{display:block;border:1px solid var(--line);border-radius:14px;padding:12px}
details.add>summary{list-style:none;cursor:pointer;font-weight:800;padding:9px 14px;border:1px solid var(--line);border-radius:10px;display:inline-block}
details.pen>summary{list-style:none;cursor:pointer;width:34px;height:34px;display:grid;place-items:center;border:1px solid var(--line);border-radius:10px;margin-left:auto}
.msg{width:fit-content;min-width:0;max-width:min(82%,560px);padding:10px 14px;margin:0 0 10px;border:1px solid var(--line);border-radius:16px;overflow-wrap:anywhere;word-break:break-word;touch-action:pan-y;transition:transform .16s ease;cursor:default}
.msg.swipe-active{border-color:var(--purple2);box-shadow:0 3px 14px #51409a24}
.swipe-reply-label{display:none;color:var(--muted);font-size:12px}
.msg.swipe-active .swipe-reply-label{display:inline}
.msg.mine{margin-left:auto;background:#51409a2e}
.msg-text{white-space:pre-wrap;overflow-wrap:anywhere}
.chat-panel{display:flex;flex-direction:column;min-height:0}
.chat-scroll{height:min(58vh,620px);min-height:240px;overflow-y:auto;overscroll-behavior:contain;padding:4px 4px 12px;scrollbar-gutter:stable}
.msg-actions{display:flex;align-items:center;justify-content:flex-end;gap:7px;flex-wrap:wrap;margin-top:7px}
.msg-actions small{margin-right:auto;color:var(--muted)}
.reply-preview,.replying-to{display:flex;align-items:center;gap:8px;max-width:100%;padding:7px 9px;margin:6px 0;border-left:3px solid var(--purple2);border-radius:8px;background:#51409a12;color:var(--muted);font-size:13px;text-align:left;overflow-wrap:anywhere}
.reply-preview{border:0;border-left:3px solid var(--purple2);cursor:pointer}
.chat-compose{position:sticky;bottom:0;background:var(--surface);padding-top:10px;border-top:1px solid var(--line)}
.chat-compose form{display:flex;align-items:center;gap:8px}
.chat-compose form .field{flex:1;margin:0}
.chat-compose form .formactions{flex:0 0 auto}
@media(max-width:540px){.msg{max-width:88%}.chat-scroll{height:55vh;min-height:220px}.chat-compose form{align-items:stretch}.chat-compose .btn{min-height:42px}}
</style>`);

  let saved;
  try { saved = localStorage.getItem('rh-theme'); } catch {}
  const button = Object.assign(document.createElement('button'), { id: 'theme', type: 'button' });
  const apply = t => { document.documentElement.dataset.theme = t; button.textContent = t === 'dark' ? '☀️ Light' : '🌙 Dark'; };
  apply(saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  button.onclick = () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    apply(next);
    try { localStorage.setItem('rh-theme', next); } catch {}
  };
  (document.querySelector('.topbar .user')?.parentElement || document.body).append(button);

  // Drawn in the page itself, so there is nothing to license or fail to load.
  const bits = Array.from({ length: 36 }, (_, i) => `<circle cx="${(i * 97) % 600}" cy="${(i * 53) % 130}" r="${3 + i % 4}" fill="${['#ffd34e', '#ff7aa8', '#6fe0c2', '#ffffff'][i % 4]}" opacity=".7"/>`).join('');
  const art = icons => `<svg class="art" viewBox="0 0 600 130" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Party illustration"><rect width="600" height="130" fill="#30216e"/>${bits}<text x="300" y="85" font-size="54" text-anchor="middle">${icons}</text></svg>`;
  // Forms stay closed until asked for.
  const closed = { invite: '＋ Invite guest', plus: '＋ Plus-ones', diet: '＋ Food preferences', budget_save: '＋ Budget entry', spend_save: '＋ Expense', item_save: '＋ Add item', dish: '＋ Add dish', game_add: '＋ New game', task: '＋ Add task', poll: '＋ New poll', announce: '＋ New announcement', edit: '✏️ Edit event' };
  const tidy = app => app.querySelectorAll('form[data-type], #payform').forEach(f => {
    const label = f.id === 'payform' ? '＋ Record a payment' : closed[f.dataset.type];
    if (!label || f.closest('details')) return;
    const box = document.createElement('details');
    box.className = 'add';
    box.innerHTML = `<summary>${label}</summary>`;
    f.replaceWith(box);
    box.append(f);
  });
  setInterval(() => document.querySelectorAll('[data-until]').forEach(x => Date.now() > Number(x.dataset.until) && x.remove()), 15000);
  const decorate = () => {
    const app = document.querySelector('#app');
    const spot = app.querySelector('.login') || app.querySelector('.head') || app.querySelector('.eventhero');
    tidy(app);
    const home = app.querySelector('.login') || (!activeEvent && groupPage === 'dashboard');
    if (!home || !spot || app.querySelector('.art')) return;
    const text = app.querySelector('.tab.active')?.textContent || spot.textContent;
    const icons = /Food/.test(text) ? '🍕 🥤 🍗' : /Games|Random/.test(text) ? '🎲 🃏 🎯' : /Calendar/.test(text) ? '📅 🏕️ ☀️' : /Gallery/.test(text) ? '📸 🌴 🎈' : '🎉 🎲 🍕';
    spot.insertAdjacentHTML(spot.matches('.login') ? 'afterbegin' : 'beforebegin', art(icons));
  };
  new MutationObserver(decorate).observe(document.querySelector('#app'), { childList: true });
  decorate();
})();

// Logo in the header, browser tab and home-screen icon.
(() => {
  const mark = document.querySelector('.brand .mark');
  if (mark) {
    mark.innerHTML = '<img src="/logo.png" alt="" style="width:100%;height:100%;border-radius:inherit">';
    mark.style.cssText = 'background:none;padding:0;box-shadow:none';
  }
  document.head.insertAdjacentHTML('beforeend', '<link rel="icon" type="image/png" href="/logo.png"><link rel="apple-touch-icon" href="/logo.png">');
  const addLogo = () => {
    const login = document.querySelector('#app .login');
    if (login && !login.querySelector('.logo')) login.insertAdjacentHTML('afterbegin', '<img class="logo" src="/logo.png" alt="The Random Hangout logo" style="display:block;width:96px;height:96px;margin:0 auto 14px">');
  };
  new MutationObserver(addLogo).observe(document.querySelector('#app'), { childList: true });
  addLogo();
})();
