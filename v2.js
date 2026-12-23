const post = body => fetch('/api/app-v2', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(async r => ({ status: r.status, ...await r.json() }));
const enter = gid => { auth = { gid }; try { localStorage.setItem('rh2', JSON.stringify(auth)); } catch {} data = null; request({ type: 'load' }); };
if (location.hash.startsWith('#join=')) try { sessionStorage.setItem('rh2-join', location.hash.slice(6)); } catch {}

login = async () => {
  const me = await post({ type: 'me' });
  const box = html => $('#app').innerHTML = `<div class="login">${html}</div>`;
  if (me.status === 401) return void ($('#app').innerHTML = `<div class="login" style="max-width:820px"><h2>Plan hangouts without the group-chat chaos</h2><p><a class="btn primary" href="/api/auth-v2?go=login">Sign in with Google</a></p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px"><div class="panel"><h3>Plan</h3><p>RSVPs, tasks and who brings what.</p></div><div class="panel"><h3>Split</h3><p>Contributions, receipts and expenses.</p></div><div class="panel"><h3>Play</h3><p>Record winners and climb the leaderboard.</p></div></div><h3>How it works</h3><p>Create a group, share the invite link, then plan your first event.</p><p><a href="/privacy.html">Privacy</a> · <a href="/terms.html">Terms</a></p></div>`);
  if (me.error) return box(`<p>${esc(me.error)}</p>`);
  let code = '';
  try { code = sessionStorage.getItem('rh2-join') || ''; } catch {}
  box(`<h2>Welcome back</h2><h3>My groups</h3>${me.groups.map(g => `<p><button class="btn light" data-group="${g.id}">${esc(g.name)} (${g.role})</button></p>`).join('') || '<p>You are not in a group yet.</p>'}
  <form data-group-form="join">${input('label', 'Invite link')}${input('username', 'Your username in this group')}<button class="btn primary">Join group</button></form>
  <form data-group-form="create">${input('label', 'New group name')}${input('username', 'Your username in this group')}<button class="btn light">Create group</button></form>
  <p><a href="/api/auth-v2?go=logout">Sign out of Google</a></p>`);
  if (code) $('[data-group-form=join] input').value = code;
};

document.addEventListener('submit', async ev => {
  const type = ev.target.dataset.groupForm;
  if (!type) return;
  ev.preventDefault(); ev.stopImmediatePropagation();
  const out = await post({ type, ...Object.fromEntries(new FormData(ev.target)) });
  if (!out.gid) return void ($('#msg').textContent = out.error);
  try { sessionStorage.removeItem('rh2-join'); } catch {}
  enter(out.gid);
}, true);

document.addEventListener('click', async ev => {
  const b = ev.target.closest('button');
  if (!b) return;
  const stop = () => { ev.preventDefault(); ev.stopImmediatePropagation(); };
  if (b.dataset.group) { stop(); enter(b.dataset.group); }
  else if (b.dataset.action === 'signout') { stop(); location.href = '/api/auth-v2?go=logout'; }
  else if (b.dataset.manage) {
    stop();
    const kind = b.dataset.manage;
    if (kind === 'switch') { auth = null; data = null; try { localStorage.removeItem('rh2'); } catch {} return login(); }
    if (kind === 'drive') return void (location.href = '/api/auth-v2?go=drive&g=' + encodeURIComponent(auth.gid));
    if (kind === 'copy') return navigator.clipboard.writeText(location.origin + '/index-v2.html#join=' + data.invite).then(() => b.textContent = 'Copied');
    if (kind === 'remove' && !b.dataset.armed) { b.dataset.armed = 1; b.textContent = 'Tap again to remove'; return; }
    const out = await post({ type: kind, gid: auth.gid, ref: b.dataset.ref });
    if (out.error) $('#msg').textContent = out.error; else request({ type: 'load' });
  }
}, true);

const oldMembers = membersPage;
membersPage = () => {
  const act = (kind, label, ref = '') => `<button class="btn light small" data-manage="${kind}" data-ref="${esc(ref)}">${label}</button>`;
  const manage = data.host ? `<section class="panel"><h3>Manage group</h3>${act('copy', 'Copy invite link')} ${act('newlink', 'Replace link')} ${act('drive', data.hasDrive ? 'Reconnect Google Drive' : 'Connect Google Drive')}
  ${data.members.map(n => line(`<strong>${esc(n)}</strong>`, `<span>${act('role', data.roles[n] === 'host' ? 'Make member' : 'Make co-host', n)} ${act('remove', 'Remove', n)}</span>`)).join('')}</section>` : '';
  return oldMembers().replace(/<button[^>]*data-type="pin_reset"[^>]*>[^<]*<\/button>/g, '') + manage + `<section class="panel">${act('switch', 'Switch group')}</section>`;
};

if (auth) request({ type: 'load' }); else login();
