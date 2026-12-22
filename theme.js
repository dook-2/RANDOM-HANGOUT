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
#theme{position:fixed;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:20;border:1px solid var(--line);border-radius:99px;padding:10px 14px;background:var(--surface);color:var(--ink);cursor:pointer}
.art{display:block;width:100%;height:auto;max-height:130px;margin:0 0 14px;border-radius:18px}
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
  document.body.append(button);

  // Drawn in the page itself, so there is nothing to license or fail to load.
  const bits = Array.from({ length: 36 }, (_, i) => `<circle cx="${(i * 97) % 600}" cy="${(i * 53) % 130}" r="${3 + i % 4}" fill="${['#ffd34e', '#ff7aa8', '#6fe0c2', '#ffffff'][i % 4]}" opacity=".7"/>`).join('');
  const art = icons => `<svg class="art" viewBox="0 0 600 130" role="img" aria-label="Party illustration"><rect width="600" height="130" fill="#30216e"/>${bits}<text x="300" y="85" font-size="54" text-anchor="middle">${icons}</text></svg>`;
  const decorate = () => {
    const app = document.querySelector('#app');
    const spot = app.querySelector('.login') || app.querySelector('.head') || app.querySelector('.eventhero');
    if (!spot || app.querySelector('.art')) return;
    const text = app.querySelector('.tab.active')?.textContent || spot.textContent;
    const icons = /Food/.test(text) ? '🍕 🥤 🍗' : /Games|Random/.test(text) ? '🎲 🃏 🎯' : /Calendar/.test(text) ? '📅 🏕️ ☀️' : /Gallery/.test(text) ? '📸 🌴 🎈' : '🎉 🎲 🍕';
    spot.insertAdjacentHTML(spot.matches('.login') ? 'afterbegin' : 'beforebegin', art(icons));
  };
  new MutationObserver(decorate).observe(document.querySelector('#app'), { childList: true });
  decorate();
})();
