const post = body => fetch('/api/app-v2', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(async r => ({ status: r.status, ...await r.json() }));
const readPendingRSVP = () => { try { return JSON.parse(sessionStorage.getItem('rh2-rsvp') || 'null'); } catch { return null; } };
const savePendingRSVP = value => { try { sessionStorage.setItem('rh2-rsvp', JSON.stringify(value)); } catch {} };
function syncRouteTitle() {
  document.title = location.pathname === '/dashboard'
    ? 'Dashboard · The Random Hangout'
    : location.pathname === '/signin'
      ? 'Sign in · The Random Hangout'
      : 'The Random Hangout';
}
let startFirstEventAfterGroupCreation = false;
window.rhLoadReact = () => window.rhReactReady || (window.rhReactReady = import('/react-build/react-onboarding.js').catch(error => {
  console.error('React UI failed to load', error);
  $('#msg').textContent = 'The page could not load. Refresh and try again.';
  return null;
}));
const enter = (gid, openEventCreator = false) => {
  history.replaceState(null, '', '/dashboard');
  activeEvent = null; section = 'overview'; groupPage = openEventCreator ? 'create' : 'dashboard';
  syncRouteTitle();
  auth = { gid };
  const pending = readPendingRSVP();
  if (pending && !pending.gid) savePendingRSVP({ ...pending, gid });
  try { localStorage.setItem('rh2', JSON.stringify(auth)); } catch {}
  data = null; request({ type: 'load' });
};
try {
  const fragment = new URLSearchParams(location.hash.replace(/^#/, ''));
  const code = fragment.get('join'), eventId = fragment.get('event'), rsvp = fragment.get('rsvp');
  if (code) sessionStorage.setItem('rh2-join', code);
  if (code && eventId && rsvp === 'going') savePendingRSVP({ eventId, status: 'going' });
} catch {}

login = async () => {
  const footer = document.querySelector('.footer'); if (footer) { footer.textContent = ''; footer.hidden = true; }
  const subtitle = document.querySelector('.topbar .brand small'); if (subtitle) subtitle.textContent = '';
  const me = await post({ type: 'me' });
  const box = html => $('#app').innerHTML = `<div class="login">${html}</div>`;
  let code = '';
  try { code = sessionStorage.getItem('rh2-join') || ''; } catch {}
  if (me.status === 401) return void ($('#app').innerHTML = `<div class="login welcome-login" style="max-width:820px"><div class="welcome-hero"><span class="welcome-kicker">🎲 YOUR GROUP, YOUR KIND OF FUN</span><h2>Plan hangouts without the group-chat chaos</h2><p>Bring everyone together to plan, contribute and make memories.</p></div><p><a class="btn primary google-signin" href="/api/auth-v2?go=login" data-google-login>Continue with Google</a></p><div class="welcome-features"><div class="panel"><h3>🗓️ Plan</h3><p>RSVPs, tasks and who brings what.</p></div><div class="panel"><h3>💸 Split</h3><p>Contributions, receipts and expenses.</p></div><div class="panel"><h3>🎉 Play</h3><p>Record winners and climb the leaderboard.</p></div></div><p class="muted">Create a group or join friends after signing in.</p><p><a href="/privacy.html">Privacy</a> · <a href="/terms.html">Terms</a></p></div>`);
  const pendingRSVP = readPendingRSVP();
  if (code && pendingRSVP && me.status === 200) {
    const resolved = await post({ type: 'invite_check', label: code });
    if (resolved.gid && resolved.member) {
      savePendingRSVP({ ...pendingRSVP, gid: resolved.gid });
      try { sessionStorage.removeItem('rh2-join'); } catch {}
      enter(resolved.gid);
      return;
    }
    if (resolved.gid && !resolved.member) savePendingRSVP({ ...pendingRSVP, gid: resolved.gid });
    if (resolved.error) $('#msg').textContent = resolved.error;
  }
  if (me.error) return box(`<p>${esc(me.error)}</p>`);


  const groups = Array.isArray(me.groups) ? me.groups : [];
  const joinGroup = async payload => {
    const out = await post({ type: 'join', ...payload });
    if (!out.gid) return { error: out.error || 'Could not join the group. Check the invitation code.' };
    try { sessionStorage.removeItem('rh2-join'); } catch {}
    const pending = readPendingRSVP();
    if (pending) savePendingRSVP({ ...pending, gid: out.gid });
    history.replaceState(null, '', location.pathname + location.search);
    enter(out.gid);
    return { success: true };
  };
  const mountReact = async () => {
    const module = window.rhLoadReact ? await window.rhLoadReact() : null;
    if (!module) box('<h2>This page could not load</h2><p class="sub">Check your connection, then try again.</p><p><a class="btn primary" href="/signin">Try again</a></p><p><a href="/api/auth-v2?go=logout">Sign out</a></p>');
    return module;
  };
  const mountInviteJoin = isEventRsvp => {
    $('#app').innerHTML = '<div id="rh-react-invite-join-root"><p class="sub" role="status">Loading…</p></div>';
    const target = document.getElementById('rh-react-invite-join-root');
    mountReact().then(module => {
      if (target?.isConnected && module?.mountInviteJoin) {
        module.mountInviteJoin(target, {
          initialInviteCode: code,
          isEventRsvp,
          onJoinGroup: joinGroup,
          onCancel: () => {
            try { sessionStorage.removeItem('rh2-join'); } catch {}
            history.replaceState(null, '', '/signin');
            login();
          }
        });
      }
    });
  };
  if (groups.length && (code || (pendingRSVP?.gid && !groups.some(group => String(group.id) === String(pendingRSVP.gid))))) {
    mountInviteJoin(Boolean(pendingRSVP?.gid));
    return;
  }
  if (!groups.length) {
    $('#app').innerHTML = '<div id="rh-react-membership-root"><p class="sub" role="status">Loading…</p></div>';
    const target = document.getElementById('rh-react-membership-root');
    mountReact().then(module => {
      if (!target?.isConnected || !module?.mountMembership) return;
      module.mountMembership(target, {
        initialInviteCode: code,
        onCreateGroup: async payload => {
          const out = await post({ type: 'create', ...payload });
          if (!out.gid) return { error: out.error || 'Could not create the group. Try again.' };
          try { sessionStorage.removeItem('rh2-join'); } catch {}
          startFirstEventAfterGroupCreation = false;
          enter(out.gid, true);
          return { success: true };
        },
        onJoinGroup: joinGroup
      });
    });
    return;
  }
  if (pendingRSVP?.gid && groups.some(group => String(group.id) === String(pendingRSVP.gid))) {
    enter(pendingRSVP.gid);
    return;
  }
  $('#app').innerHTML = '<div id="rh-react-group-picker-root"><p class="sub" role="status">Loading…</p></div>';
  const target = document.getElementById('rh-react-group-picker-root');
  mountReact().then(module => {
    if (target?.isConnected && module?.mountGroupPicker) {
      module.mountGroupPicker(target, {
        groups,
        createdGroupCount: Number(me.createdGroupCount) || 0,
        groupCreationLimit: Number(me.groupCreationLimit) || 10,
        onSelectGroup: gid => enter(gid),
        onJoinWithCode: () => mountInviteJoin(false),
        onCreateGroup: async payload => {
          const out = await post({ type: 'create', ...payload });
          if (!out.gid) return { error: out.error || 'Could not create the group. Try again.' };
          try { sessionStorage.removeItem('rh2-join'); } catch {}
          enter(out.gid, true);
          return { success: true };
        }
      });
    }
  });

};

document.addEventListener('submit', async ev => {
  const type = ev.target.dataset.groupForm;
  if (!type) return;
  ev.preventDefault(); ev.stopImmediatePropagation();
  const out = await post({ type, ...Object.fromEntries(new FormData(ev.target)) });
  if (!out.gid) return void ($('#msg').textContent = out.error);
  try { sessionStorage.removeItem('rh2-join'); } catch {}
  if (type === 'join') {
    const pending = readPendingRSVP();
    if (pending) savePendingRSVP({ ...pending, gid: out.gid });
    history.replaceState(null, '', location.pathname + location.search);
  }
  const openEventCreator = type === 'create' && startFirstEventAfterGroupCreation;
  startFirstEventAfterGroupCreation = false;
  enter(out.gid, openEventCreator);
}, true);

document.addEventListener('click', async ev => {
  const b = ev.target.closest('button');
  if (!b) return;
  const stop = () => { ev.preventDefault(); ev.stopImmediatePropagation(); };
  if (b.dataset.welcomeAction) {
    stop();
    const action = b.dataset.welcomeAction;
    const createForm = document.querySelector('[data-group-form="create"]');
    const joinForm = document.querySelector('[data-group-form="join"]');
    if (action === 'create') { startFirstEventAfterGroupCreation = true; if (createForm) { createForm.hidden = false; createForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); createForm.querySelector('input[name="label"]')?.focus(); } if (joinForm) joinForm.hidden = true; }
    else if (action === 'join') { startFirstEventAfterGroupCreation = false; if (joinForm) { joinForm.hidden = false; joinForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); joinForm.querySelector('input[name="label"]')?.focus(); } if (createForm) createForm.hidden = true; }
    else if (action === 'back') { startFirstEventAfterGroupCreation = false; if (createForm) createForm.hidden = true; if (joinForm) joinForm.hidden = true; }
    return;
  }
  if (b.dataset.group) { stop(); try { sessionStorage.removeItem('rh2-join'); } catch {} enter(b.dataset.group); }
  else if (b.dataset.action === 'signout') { stop(); location.href = '/api/auth-v2?go=logout'; }
  else if (b.dataset.manage) {
    stop();
    const kind = b.dataset.manage;
    if (kind === 'switch') { history.replaceState(null, '', '/signin'); syncRouteTitle(); auth = null; data = null; try { localStorage.removeItem('rh2'); } catch {} return login(); }
    if (kind === 'drive') return void (location.href = '/api/auth-v2?go=drive&g=' + encodeURIComponent(auth.gid));
    const markCopied = () => { b.dataset.copied = 'true'; b.title = 'Copied'; b.setAttribute('aria-label', 'Copied'); };
    if (kind === 'copy') return navigator.clipboard.writeText(location.origin + '/signin#join=' + encodeURIComponent(data.invite)).then(markCopied).catch(() => { $('#msg').textContent = 'Could not copy the invitation link. Copy it manually.'; });
    if (kind === 'copycode') return navigator.clipboard.writeText(data.invite || '').then(markCopied).catch(() => { $('#msg').textContent = 'Could not copy the invitation code. Copy it manually.'; });
    if (kind === 'share') {
      const link = location.origin + '/signin#join=' + encodeURIComponent(data.invite || '');
      const title = 'Join our Random Hangout group';
      const text = 'You are invited to join our Random Hangout group.';
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share({ title, text, url: link });
        } catch (error) {
          if (error?.name !== 'AbortError') $('#msg').textContent = 'Could not open the share menu. You can copy the invitation link instead.';
        }
      } else {
        try {
          await navigator.clipboard.writeText(link);
          markCopied();
          $('#msg').textContent = 'Sharing is not supported in this browser. Invitation link copied instead.';
        } catch {
          $('#msg').textContent = 'Sharing is not supported in this browser. Copy the invitation link manually.';
        }
      }
      return;
    }
    const target = document.querySelector('#member-management-target')?.value || b.dataset.ref || '';
    if (['cohost_add', 'cohost_remove', 'transfer', 'remove'].includes(kind) && !target) { $('#msg').textContent = 'Choose a group member first.'; return; }
    if (kind === 'transfer' && !confirm('Transfer group ownership to ' + target + '? They will become the group owner. This cannot be undone.')) return;
    if (kind === 'remove' && !confirm('Remove ' + target + ' from this group?')) return;
    if (kind === 'leave') {
      if (!confirm('Leave this group? You will lose access to its events and shared content.')) return;
      const out = await post({ type: 'leave', gid: auth.gid, confirm: 'LEAVE' });
      if (out.error) { $('#msg').textContent = out.error; return; }
      auth = null; data = null; activeEvent = null; try { localStorage.removeItem('rh2'); } catch {}
      history.replaceState(null, '', '/signin'); syncRouteTitle(); return login();
    }
    if (kind === 'delete_account') {
      if (!confirm('Delete your Random Hangout account? Your group access will be removed. Shared event and financial history will be retained with your identity anonymised where possible.')) return;
      if (prompt('Type DELETE to confirm account deletion.') !== 'DELETE') return;
      const out = await post({ type: 'delete_account', confirm: 'DELETE' });
      if (out.error) { $('#msg').textContent = out.error; return; }
      auth = null; data = null; activeEvent = null; try { localStorage.removeItem('rh2'); } catch {}
      location.href = '/signin'; return;
    }
    const out = await post({ type: kind, gid: auth.gid, ref: target, ...(kind === 'transfer' ? { confirm: 'TRANSFER' } : {}) });
    if (out.error) $('#msg').textContent = out.error; else request({ type: 'load' });
  }
}, true);

const oldMembers = membersPage;
const legacyMembersPage = () => {
  const act = (kind, label) => kind === 'remove' ? `<button class="btn danger small icon-action" type="button" data-manage="${kind}" aria-label="Remove selected member" title="Remove selected member"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14M10 10v6m4-6v6"/></svg></button>` : `<button class="btn light small" data-manage="${kind}">${label}</button>`;
  const targets = (data.members || []).filter(n => n !== data.me);
  const memberManagement = data.host ? `<section class="panel member-management-panel"><h3>Host-only member management</h3><p class="sub">Choose a member before changing their role or group access.</p>${targets.length ? `<div class="field"><label for="member-management-target">Group member</label><select id="member-management-target">${targets.map(n => `<option value="${esc(n)}">${esc(n)}${data.roles?.[n] === 'host' ? ' · Co-host' : ''}</option>`).join('')}</select></div><div class="formactions member-management-actions">${act('cohost_add', 'Make co-host')} ${act('cohost_remove', 'Remove co-host')} ${act('remove', 'Remove member')}</div>` : emptyState('No other members to manage yet','Invite someone to the group before changing member roles or access.','<button type="button" class="btn light small" data-action="page" data-page="settings">Open invitations</button>')}</section>` : '';
  const ownership = data.host && data.isOwner && targets.length ? `<section class="panel ownership-management-panel"><h3>Transfer ownership</h3><p class="sub">This high-impact action is kept separate from routine member management. Select the intended member above before continuing.</p><button type="button" class="btn danger" data-manage="transfer">Transfer ownership</button></section>` : '';
  return oldMembers() + memberManagement + ownership;
};
membersPage = () => '<div id="rh-react-members-root"><p class="sub" role="status">Loading group members…</p><!-- Host-only member management and owner-only transfer controls render in React. --></div>';

let unmountReactMembers=null;
window.rhUnmountMembers=()=>{if(unmountReactMembers){unmountReactMembers();unmountReactMembers=null;}};
function mountReactMembers(){
 const target=document.getElementById('rh-react-members-root');
 if(!target||activeEvent||groupPage!=='members')return;
 const fallback=()=>{if(target.isConnected)target.innerHTML=legacyMembersPage();};
 if(!window.rhLoadReact){fallback();return;}
 const winCounts=wins();
 const names=(data.members||[]).slice().sort((a,b)=>(winCounts[b.toLowerCase()]||0)-(winCounts[a.toLowerCase()]||0)||a.localeCompare(b));
 const members=names.map(name=>{
  const profile=data.profiles?.[name]||{};
  const notes=['Allergies: '+(profile.allergies||'Not provided'),'Food preferences: '+(profile.foodPreferences||'Not provided'),...(profile.diet?['Unsorted previous food note: '+profile.diet]:[])].join(' · ');
  return{name:String(name),displayName:displayMemberName(name),avatar:avatar(name),wins:winCounts[name.toLowerCase()]||0,foodNotes:notes};
 });
 const targets=(data.members||[]).filter(name=>name!==data.me).map(name=>({name:String(name),isCohost:data.roles?.[name]==='host'}));
 window.rhLoadReact().then(module=>{
  if(!target.isConnected)return;
  if(!module?.mountMembersTab){fallback();return;}
  try{unmountReactMembers=module.mountMembersTab(target,{members,targets,isHost:!!data.host,isOwner:!!data.isOwner});}
  catch(error){console.warn('React Members could not mount; using the legacy view.',error);fallback();}
 }).catch(error=>{console.warn('React Members could not load; using the legacy view.',error);fallback();});
}
window.mountReactMembers=mountReactMembers;

const oldGroupSettings = groupSettingsPage;
groupSettingsPage = () => {
  const invitePanel = data.host ? `<section class="panel group-settings-card invite-management"><div class="group-settings-card-heading"><span class="group-settings-icon" aria-hidden="true">✉</span><div><h3>Invitations</h3><p class="sub">Share a code or link. Previous invitations continue working until they expire.</p></div></div><div class="invite-code-display"><span>GROUP INVITATION CODE</span><strong>${esc(data.invite || 'Unavailable')}</strong><small>${data.inviteExpires ? 'Expires ' + new Date(data.inviteExpires).toLocaleDateString() : 'Invite expiry applies'}</small></div><div class="formactions invite-icon-actions" aria-label="Invitation actions">
<button class="btn light small icon-action" type="button" data-manage="copycode" aria-label="Copy invitation code" title="Copy invitation code"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4 7 20M17 4l-2 16M4 9h16M3 15h16"/></svg><span class="icon-action-label">Copy code</span></button>
<button class="btn light small icon-action" type="button" data-manage="copy" aria-label="Copy invitation link" title="Copy invitation link"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.07 0l2-2a5 5 0 0 0-7.07-7.07l-1.14 1.14M14 11a5 5 0 0 0-7.07 0l-2 2a5 5 0 0 0 7.07 7.07l1.14-1.14"/></svg><span class="icon-action-label">Copy link</span></button>
<button class="btn light small icon-action" type="button" data-manage="share" aria-label="Share invitation" title="Share invitation"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.7 6.6-3.4M8.7 13.3l6.6 3.4"/></svg><span class="icon-action-label">Share</span></button>
<button class="btn light small icon-action" type="button" data-manage="newlink" aria-label="Regenerate invitation code" title="Regenerate invitation code"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.5 9a7 7 0 0 1 11.8-2L20 12M4 12l2.7 5a7 7 0 0 0 11.8-2"/></svg><span class="icon-action-label">Regenerate</span></button>
</div></section><section class="panel group-settings-card group-drive-panel"><div class="group-settings-card-heading"><span class="group-settings-icon" aria-hidden="true">☁</span><div><h3>Google Drive</h3><p class="sub">Chat attachments are stored in this group’s Chat Media folder in the connected Drive.</p></div></div><button class="btn light small" data-manage="drive">${data.hasDrive ? 'Reconnect Google Drive' : 'Connect Google Drive'}</button></section>` : '';
  const page = oldGroupSettings();
  const marker = '<section class="panel"><h3>Group membership</h3>';
  const at = page.indexOf(marker);
  return at < 0 ? page + invitePanel : page.slice(0, at) + invitePanel + page.slice(at);
};

if (sessionStorage.getItem('rh2-join')) {
  auth = null; data = null;
  try { localStorage.removeItem('rh2'); } catch {}
}
const requestBeforeRSVP = request;
request = async payload => {
  await requestBeforeRSVP(payload);
  // Keep /signin as the explicit group-selection screen. A saved group session
  // must not bypass the user's ability to create or join another group.
  if (payload.type !== 'load') return;
  const pending = readPendingRSVP();
  if (!pending || !pending.gid || pending.gid !== auth?.gid || !data) return;
  if (!(data.events || []).some(event => event.id === pending.eventId)) {
    try { sessionStorage.removeItem('rh2-rsvp'); } catch {}
    $('#msg').textContent = 'The shared event is not available in this group.';
    return;
  }
  window.rhPendingRSVP = pending;
  activeEvent = pending.eventId;
  section = 'overview';
  render();
};
let inviteWaiting = '';
try { inviteWaiting = sessionStorage.getItem('rh2-join') || ''; } catch {}
if (location.pathname === '/homepage' || location.pathname === '/index-v2.html' || (location.pathname === '/dashboard' && !auth?.gid)) {
  // /homepage was the former sign-in URL; its canonical replacement is /signin.
  // The public landing page remains / and group workspaces remain /dashboard.
  location.replace('/signin' + location.search + location.hash);
}
syncRouteTitle();
if (location.pathname === '/signin') {
  // /signin always presents My groups, Create group and Join group,
  // including when the user already has an active group session.
  login();
} else if (auth && !inviteWaiting) {
  request({ type: 'load' });
} else {
  auth = null;
  login();
}
