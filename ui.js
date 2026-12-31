(() => {
  document.head.insertAdjacentHTML('beforeend', `<style>
.art,.topbar .user,.topbar [data-action="signout"],.topbar [data-action="refresh"],#menu{display:none!important}
.sidebar .out{display:block;width:100%;margin-top:8px}
.stars{color:#f5b301;letter-spacing:2px;font-size:20px}
.review{border:1px solid var(--line);border-left:4px solid var(--purple2);border-radius:14px;padding:16px;margin-bottom:12px}
.sidebar #close-menu{display:none}
@media(max-width:760px){
 #menu{display:grid!important;place-items:center;margin-left:auto;background:none;border:0;color:#fff}
 .sidebar{position:fixed!important;inset:0 auto 0 0;width:260px;max-width:82vw;height:100dvh;max-height:100dvh;overflow-y:auto;z-index:40;transform:translateX(-105%);transition:transform .2s;background:var(--surface,#fff);display:flex!important;flex-direction:column!important;border-radius:0}
 .sidebar .nav{display:flex;width:100%}
 body.open .sidebar{transform:none;box-shadow:0 0 0 100vmax #0008}
 .layout{display:block!important} .tabs{display:flex!important} .stats{grid-template-columns:repeat(2,1fr)!important}
 .line{flex-wrap:wrap;gap:8px} input,select,textarea{max-width:100%;font-size:16px}
 .btn{min-height:40px;max-width:100%;white-space:normal;text-align:center}
 .formactions,.actions,.event-bottom,.head{flex-wrap:wrap}
 #close-menu{display:block!important;width:100%;margin-bottom:12px}
 .sidebar{max-height:100dvh;padding-bottom:calc(14px + env(safe-area-inset-bottom,0px))}
}
@media(max-width:430px){.formactions>.btn,.actions>.btn{flex:1 1 auto}.panelhead{align-items:flex-start}.eventhero{padding:16px}}

/* Playful visual system and hybrid mobile navigation. */
:root{--hangout-lilac:#eee8ff;--hangout-peach:#fff0df;--hangout-mint:#e5f7ef}
body{background-image:radial-gradient(circle at 4% 9%,#ffd34e20 0 90px,transparent 91px),radial-gradient(circle at 96% 18%,#a58ce51b 0 120px,transparent 121px)}
.panel,.stat,.event-card{border-radius:20px}
.event-card{transition:transform .16s ease,box-shadow .16s ease}
.event-card:hover{transform:translateY(-2px);box-shadow:0 12px 26px #26195912}
.stat .ico{border-radius:12px;background:linear-gradient(145deg,var(--hangout-lilac),var(--hangout-peach))}
.welcome-login{overflow:hidden;border:1px solid #e9e1f7}
.welcome-hero{position:relative;margin:-25px -25px 20px;padding:27px 25px 24px;background:linear-gradient(135deg,#30216e,#6551ad);color:#fff;overflow:hidden;border-radius:20px 20px 0 0}
.welcome-hero:after{content:"🎲";position:absolute;right:18px;bottom:-18px;font-size:100px;opacity:.18;transform:rotate(-12deg)}
.welcome-hero h2{position:relative;z-index:1;color:#fff;font-size:clamp(25px,4vw,34px);max-width:540px}
.welcome-hero p{position:relative;z-index:1;color:#eee8ff;max-width:510px}
.welcome-kicker{font-size:12px;font-weight:900;letter-spacing:1px;color:#ffe38b}
.invite-prefill-field{padding:14px;border:1px dashed #b8a8e8;border-radius:14px;background:#f8f5ff}
.invite-prefill-field small{color:var(--muted)}
.google-signin{min-height:48px;min-width:190px}
.welcome-features{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.welcome-features .panel{padding:13px;background:linear-gradient(145deg,#fff,#faf8ff)}
.welcome-features p{margin-bottom:0;color:var(--muted);font-size:13px}
.invite-code-display{display:grid;gap:3px;margin:12px 0;padding:16px;border:1px dashed #a995dd;border-radius:15px;background:linear-gradient(135deg,#f8f4ff,#fff8e8)}
.invite-code-display span{font-size:11px;font-weight:900;letter-spacing:1.1px;color:#75649e}
.invite-code-display strong{font:700 clamp(21px,4vw,29px)/1.25 ui-monospace,SFMono-Regular,Consolas,monospace;letter-spacing:.06em;color:#30216e}
.invite-code-display small{color:var(--muted)}
.mobile-bottom-nav{display:none}
@media(max-width:760px){
 body{padding-bottom:calc(76px + env(safe-area-inset-bottom,0px))}
 .mobile-bottom-nav{position:fixed;left:0;right:0;bottom:0;z-index:30;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3px;padding:7px 8px calc(7px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--line);background:color-mix(in srgb,var(--surface) 94%,transparent);backdrop-filter:blur(14px);box-shadow:0 -5px 22px #26195912}
 .mobile-nav-item{position:relative;display:flex;min-width:0;min-height:48px;flex-direction:column;align-items:center;justify-content:center;gap:1px;border:0;border-radius:12px;background:transparent;color:var(--muted);font-weight:800}
 .mobile-nav-item span{display:grid;place-items:center;line-height:1.15}.nav-svg{display:block;width:20px;height:20px;flex:0 0 auto}.nav .nav-icon{display:grid;place-items:center;width:22px;flex:0 0 22px}
 .mobile-nav-item small{font-size:11px}
 .mobile-nav-item.active{background:var(--hangout-lilac);color:var(--purple)}
 .mobile-nav-item:focus-visible{outline:3px solid #9b83d3;outline-offset:2px}
 .welcome-features{grid-template-columns:1fr}
 .welcome-login{margin:3vh auto}
}
@media(min-width:761px){.mobile-bottom-nav{display:none!important}}
html[data-theme=dark] body{background-image:radial-gradient(circle at 4% 9%,#ffd34e0c 0 90px,transparent 91px),radial-gradient(circle at 96% 18%,#a58ce50d 0 120px,transparent 121px)}
html[data-theme=dark] .invite-code-display,html[data-theme=dark] .invite-prefill-field{background:#2a2444;border-color:#66558f}
html[data-theme=dark] .invite-code-display strong{color:#eee8ff}
html[data-theme=dark] .mobile-nav-item.active{background:#393052;color:#fff}


.chat-header-tools{display:flex;align-items:center;gap:8px;min-width:0}.chat-header-tools input{width:min(220px,35vw);min-width:0;border:1px solid var(--line);border-radius:10px;padding:8px 10px;background:var(--surface);color:var(--ink)}
.chat-pinned-banner{display:flex;flex-wrap:wrap;align-items:center;gap:7px;padding:9px 12px;background:var(--hangout-peach);border-radius:12px;margin:8px 12px;font-size:13px}.chat-pinned-banner button{border:0;background:transparent;color:var(--purple);font-weight:800;text-align:left}
.chat-reaction-bar{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}.chat-reaction,.chat-pin-action,.chat-attachment-link{border:1px solid var(--line);border-radius:99px;background:var(--surface);color:var(--ink);padding:3px 8px;font-size:12px}.chat-reaction.selected{background:var(--hangout-lilac);border-color:#9b83d3}.chat-pin-action{padding:2px 7px}.chat-attachment-link{display:block;margin-top:7px;border-radius:9px}.chat-attach-btn{display:grid;place-items:center;min-width:38px;min-height:38px;border:1px solid var(--line);border-radius:50%;cursor:pointer;font-size:22px}.chat-attach-btn input{display:none}.chat-attachment-preview{padding:0 14px}.chat-reaction:focus-visible,.chat-pin-action:focus-visible,.chat-attachment-link:focus-visible,.chat-attach-btn:focus-within,.chat-header-tools input:focus-visible{outline:3px solid var(--yellow);outline-offset:2px}.chat-reaction:focus-visible,.chat-pin-action:focus-visible,.chat-attachment-link:focus-visible{border-color:var(--purple)}
.chat-unread-badge{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 5px;border-radius:99px;background:#e44869;color:white;font-size:11px;font-weight:900;margin-left:6px}
@media(max-width:760px){.chat-header-tools input{width:min(150px,32vw)}.chat-pinned-banner{margin:7px 8px}.chat-unread-badge{position:absolute;transform:translate(9px,-18px);margin:0}}

/* Chat interaction controls: revealed on hover, keyboard focus, or a deliberate long press. */
.chat-scroll .msg{position:relative;touch-action:pan-y}
.chat-reaction-bar{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px;opacity:0;visibility:hidden;pointer-events:none;transform:translateY(4px);transition:opacity .14s ease,transform .14s ease,visibility .14s}
@media(hover:hover){.chat-scroll .msg:hover .chat-reaction-bar{opacity:1;visibility:visible;pointer-events:auto;transform:none}}
.chat-scroll .msg:focus-visible .chat-reaction-bar,.chat-scroll .msg.context-open .chat-reaction-bar{opacity:1;visibility:visible;pointer-events:auto;transform:none}
.chat-context-menu{display:none;position:absolute;z-index:8;right:8px;bottom:calc(100% - 10px);min-width:132px;padding:6px;background:var(--surface);border:1px solid var(--line);border-radius:12px;box-shadow:0 8px 28px #21133b2b;gap:3px}
.chat-scroll .msg.context-open .chat-context-menu,.chat-scroll .msg:focus-visible .chat-context-menu{display:grid}
.chat-context-menu button{min-height:38px;padding:8px 12px;border:0;border-radius:8px;background:transparent;color:var(--ink);text-align:left;font:inherit;font-size:13px}
.chat-context-menu button:hover,.chat-context-menu button:focus-visible{background:var(--hangout-lilac);outline:2px solid var(--purple);outline-offset:-2px}
.chat-context-menu button.danger{color:var(--red)}
.chat-scroll .msg .pen{display:none}
.chat-scroll .msg .pen[open]{display:block;margin-top:8px}
.chat-scroll .msg .pen summary{cursor:pointer}
.deleted-message{color:var(--muted);font-size:13px}
.chat-settings{position:relative}
.chat-settings>summary{display:grid;place-items:center;width:38px;height:38px;border:1px solid var(--line);border-radius:50%;background:var(--surface);color:var(--ink);cursor:pointer;list-style:none;font-size:19px}
.chat-settings>summary::-webkit-details-marker{display:none}
.chat-settings-panel{position:absolute;z-index:12;right:0;top:calc(100% + 8px);width:min(270px,78vw);padding:12px;background:var(--surface);border:1px solid var(--line);border-radius:14px;box-shadow:0 8px 28px #21133b2b}
.chat-settings-panel label{display:block;margin-bottom:6px;font-size:12px;font-weight:800;color:var(--ink)}
.chat-settings-panel input{width:100%;min-width:0;padding:10px;border:1px solid var(--line);border-radius:9px;background:var(--surface);color:var(--ink)}
.chat-settings>summary:focus-visible,.chat-settings-panel input:focus-visible{outline:3px solid var(--yellow);outline-offset:2px}
.chat-viewer-download{display:inline-flex;align-items:center;justify-content:center;margin-top:10px;padding:9px 14px;border:1px solid var(--line);border-radius:999px;background:var(--surface);color:var(--ink);font-weight:800;text-decoration:none}
.chat-viewer-download:focus-visible{outline:3px solid var(--yellow);outline-offset:2px}
.chat-image-viewer [data-chat-viewer-image]{touch-action:pan-y}
.chat-attachment-unavailable{margin-top:7px;color:var(--muted);font-size:12px;font-style:italic}
@media(hover:none){.chat-scroll .msg:hover .chat-reaction-bar{opacity:0;visibility:hidden;pointer-events:none}}
@media(prefers-reduced-motion:reduce){.chat-reaction-bar{transition:none}}

/* New-user welcome, onboarding checklist and consistent next-step empty states. */
.welcome-dashboard,.welcome-onboarding{width:100%;max-width:760px;margin:clamp(18px,5vh,56px) auto;padding:0;overflow:hidden;border:1px solid var(--line);border-radius:22px;background:var(--surface);box-shadow:var(--shadow)}
.welcome-dashboard-hero{position:relative;padding:clamp(22px,5vw,38px);overflow:hidden;background:linear-gradient(135deg,var(--purple),var(--purple2));color:#fff}
.welcome-dashboard-hero:after{content:"🎲";position:absolute;right:clamp(12px,4vw,30px);bottom:-26px;font-size:clamp(78px,13vw,116px);opacity:.16;transform:rotate(-12deg);pointer-events:none}
.welcome-dashboard-hero .welcome-kicker{position:relative;z-index:1}
.welcome-dashboard-hero h2{position:relative;z-index:1;max-width:540px;margin:9px 0;color:#fff;font-size:clamp(27px,4vw,38px);line-height:1.12}
.welcome-dashboard-hero p{position:relative;z-index:1;max-width:540px;margin:0;color:#eee8ff;font-size:15px}
.welcome-dashboard-actions{display:flex;flex-wrap:wrap;gap:10px;padding:22px clamp(18px,4vw,32px) 10px}
.welcome-dashboard-actions .btn{min-height:48px;min-width:min(190px,100%);text-decoration:none}
.welcome-dashboard-note{margin:8px clamp(18px,4vw,32px) 24px;color:var(--muted);font-size:13px}
.welcome-flow-form{display:grid;gap:9px;margin:14px clamp(18px,4vw,32px);padding:17px;border:1px solid var(--line);border-radius:15px;background:color-mix(in srgb,var(--purple2) 4%,var(--surface))}
.welcome-flow-form h3,.welcome-flow-form p{margin:0}
.welcome-flow-form .formactions{display:flex;flex-wrap:wrap;gap:8px}
.welcome-flow-form .btn{min-height:44px}
.welcome-flow-form[hidden]{display:none!important}
.onboarding-checklist{padding:17px}
.onboarding-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:13px}
.onboarding-heading .eyebrow{margin:0 0 3px}
.onboarding-heading h3{margin:0 0 3px;font-size:18px}
.onboarding-dismiss{display:grid;place-items:center;flex:0 0 42px;width:42px;height:42px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--muted);font-size:24px;line-height:1}
.onboarding-checklist-steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
.onboarding-step{display:flex;align-items:center;gap:10px;min-width:0;min-height:72px;padding:11px;border:1px solid var(--line);border-radius:13px;background:var(--surface);color:var(--ink);text-align:left;text-decoration:none}
button.onboarding-step{cursor:pointer}
.onboarding-step:hover{border-color:var(--purple2);background:color-mix(in srgb,var(--purple2) 5%,var(--surface))}
.onboarding-icon{display:grid;place-items:center;flex:0 0 34px;width:34px;height:34px;border-radius:10px;background:var(--hangout-lilac,#eee8ff);color:var(--purple);font-size:18px;font-weight:900}
.onboarding-step-copy{display:grid;gap:2px;min-width:0;flex:1}
.onboarding-step-copy strong{font-size:13px;line-height:1.25}
.onboarding-step-copy small{color:var(--muted);font-size:11px;line-height:1.3}
.onboarding-arrow{color:var(--purple2);font-size:18px}
.onboarding-step.is-done{background:color-mix(in srgb,var(--green) 6%,var(--surface));border-color:color-mix(in srgb,var(--green) 28%,var(--line))}
.onboarding-step.is-done .onboarding-icon{background:color-mix(in srgb,var(--green) 15%,var(--surface));color:var(--green)}
.onboarding-state{flex:0 0 auto;color:var(--green);font-size:11px;font-weight:900}
.empty-state{display:grid;justify-items:center;gap:7px;padding:23px 16px;text-align:center}
.empty-state>strong{color:var(--ink);font-size:15px}
.empty-state>p{max-width:470px;margin:0;color:var(--muted);font-size:13px;line-height:1.45}
.empty-actions{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;margin-top:5px}
.empty-actions .btn{min-height:44px}
@media(max-width:760px){
 .welcome-dashboard,.welcome-onboarding{margin:12px auto;border-radius:17px}
 .welcome-dashboard-actions{display:grid;grid-template-columns:1fr;padding-top:17px}
 .welcome-dashboard-actions .btn{width:100%;min-width:0}
 .welcome-dashboard-note{margin-bottom:18px}
 .onboarding-checklist{padding:14px}
 .onboarding-checklist-steps{grid-template-columns:1fr;gap:7px}
 .onboarding-step{min-height:60px}
 .welcome-flow-form{padding:13px}
 .welcome-flow-form .formactions{display:grid;grid-template-columns:1fr}
 .welcome-flow-form .btn{width:100%}
}
@media(prefers-reduced-motion:reduce){.welcome-dashboard *,.onboarding-checklist *{scroll-behavior:auto!important;transition:none!important}}

/* Keep the native file input out of the chat composer layout.
   Author-level input rules can otherwise override the browser's hidden attribute. */
#chat-attachment[hidden],
.chat-send-form > input[type="file"][hidden] {
  display: none !important;
  position: absolute !important;
  width: 1px !important;
  height: 1px !important;
  padding: 0 !important;
  margin: -1px !important;
  overflow: hidden !important;
  clip: rect(0, 0, 0, 0) !important;
  white-space: nowrap !important;
  border: 0 !important;
  pointer-events: none !important;
}
.chat-shell,
.chat-compose,
.chat-send-form { min-width: 0; }
.chat-send-form {
  position: relative;
  display: flex;
  align-items: flex-end;
  gap: 8px;
  isolation: isolate;
}
.chat-send-form > .chat-attach-btn,
.chat-send-form > .chat-emoji-wrap,
.chat-send-form > .chat-send-btn {
  position: relative;
  z-index: 2;
  flex: 0 0 auto;
}
.chat-send-form > #chat-compose-input {
  position: relative;
  z-index: 1;
  flex: 1 1 auto;
  width: 100%;
  min-width: 0;
  max-width: 100%;
}
@media (max-width: 760px) {
  .chat-send-form { gap: 6px; }
  .chat-send-form > .chat-attach-btn,
  .chat-send-form > .chat-send-btn { flex-basis: 40px; }
}
</style>`);
  const brand = document.querySelector('.topbar .brand');
  // The brand action is contextual: group workspace -> dashboard;
  // landing and sign-in surfaces -> public landing page.
  const brandDestination = () => location.pathname === '/dashboard' ? '/dashboard' : '/';
  if (brand && brand.tagName !== 'A') {
    const link = document.createElement('a'); link.href = brandDestination(); link.className = 'brand';
    link.setAttribute('aria-label', 'The Random Hangout home'); link.style.textDecoration = 'none';
    link.innerHTML = brand.innerHTML; brand.replaceWith(link);
  }
  const brandLink = document.querySelector('.topbar .brand');
  if (brandLink) brandLink.addEventListener('click', ev => {
    ev.preventDefault();
    location.assign(brandDestination());
  });
  document.querySelector('.topbar .brand').parentElement.insertAdjacentHTML('beforeend', '<button id="menu" aria-label="Open navigation menu" aria-expanded="false">'+(window.rhIcon?.('menu')||'Menu')+'</button>');
  document.addEventListener('click', ev => {
    if (ev.target.closest('#menu, [data-open-menu]')) { ev.preventDefault(); document.body.classList.add('open'); $('#menu')?.setAttribute('aria-expanded', 'true'); }
    else if (!ev.target.closest('.sidebar') || ev.target.closest('.sidebar button')) { document.body.classList.remove('open'); $('#menu')?.setAttribute('aria-expanded', 'false'); }
  });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') { document.body.classList.remove('open'); $('#menu')?.setAttribute('aria-expanded', 'false'); } });


  const rating = e => {
    const here = e.rsvp.filter(r => r.here).map(r => r.n);
    const stars = here.map(n => e.reviews?.[n]?.stars);
    return here.length && stars.every(Boolean) ? stars.reduce((a, b) => a + b, 0) / here.length : 0;
  };
  const star = n => `<span class="stars" aria-label="${n.toFixed(1)} out of 5">${'★'.repeat(Math.round(n))}${'☆'.repeat(5 - Math.round(n))}</span>`;
  const sentence = s => { const t = String(s).trim(); return t && t[0].toUpperCase() + t.slice(1) + (/[.!?]$/.test(t) ? '' : '.'); };
  const questions = [['well', 'What went well?'], ['better', 'What could have been better?'], ['lessons', 'Lessons learned'], ['ideas', 'Suggestions for future events']];

  function legacyReviewPage(e) {
    const mine = e.reviews?.[data.me], went = e.rsvp.some(r => r.n === data.me && r.here), score = rating(e);
    const card = (label, n) => `<div class="stat"><strong>${n}</strong><small>${label}</small></div>`;
    const fields = questions.map(([k, l]) => `<div class="field"><label>${l}</label><textarea name="${k}">${esc(mine?.[k] || '')}</textarea></div>`).join('');
    const stars = `<div class="field"><label>Your rating</label><select name="stars" required><option value="">Choose stars</option>${[5, 4, 3, 2, 1].map(n => `<option value="${n}" ${mine?.stars === n ? 'selected' : ''}>${'★'.repeat(n)}</option>`).join('')}</select></div>`;
    return `<div class="stats">${card('Invited', e.rsvp.length)}${card('Attended', e.attended)}</div>
    <section class="panel"><h3>Reviews</h3>${score ? `<p>${star(score)} ${score.toFixed(1)}</p>` : ''}
    ${Object.entries(e.reviews || {}).map(([n, r]) => `<article class="review"><strong>${esc(n)}</strong> ${r.stars ? star(r.stars) : ''}${questions.filter(([k]) => r[k]).map(([k, l]) => `<p><small>${l}</small><br>${esc(sentence(r[k]))}</p>`).join('')}</article>`).join('') || emptyState('No reviews yet','Reviews help your group learn what worked well after an event.',went?'<button type="button" class="btn light small" data-action="focus-review">Write a review</button>':'<button type="button" class="btn light small" data-action="section" data-section="guests">Check your attendance</button>')}
    ${went ? `<details class="add"><summary>${mine ? 'Edit my review' : 'Leave a review'}</summary>${form('review', e.id, stars + fields, 'Publish review')}</details>` : '<p class="muted">Members who are checked in can leave a review.</p>'}</section>`;
  }
  window.reviewPage = e => `<div id="rh-react-review-root">${legacyReviewPage(e)}</div>`;

  let unmountReactReview = null;
  window.rhUnmountReview = () => { if (unmountReactReview) { unmountReactReview(); unmountReactReview = null; } };
  window.rhMountReview = event => {
    const target = document.getElementById('rh-react-review-root');
    if (!target || !event) return;
    const fallback = () => { if (target.isConnected) target.innerHTML = legacyReviewPage(event); };
    if (!window.rhLoadReact) { fallback(); return; }
    window.rhLoadReact().then(module => {
      if (!target.isConnected) return;
      if (!module?.mountReviewTab) { fallback(); return; }
      try { unmountReactReview = module.mountReviewTab(target, { event, currentUser: data.me || '' }); }
      catch (error) { console.warn('React Review could not mount; using the legacy view.', error); fallback(); }
    }).catch(error => { console.warn('React Review could not load; using the legacy view.', error); fallback(); });
  };

  window.mediaPage = e => {
    const photos = (Array.isArray(e.photos) ? e.photos : []).filter(p => p && p.id);
    const files = Array.isArray(e.files) ? e.files.filter(f => f && f.id) : [];
    return `<section class="panel"><h3>Photos</h3>
      ${photos.length ? `<div class="media-grid">${photos.map((p, i) => `<figure class="media-tile"><a data-thumb="${esc(p.id)}" data-event-photo="${esc(p.id)}" data-event-id="${esc(e.id)}" data-event-gallery="${esc(JSON.stringify(photos.map(x=>x.id)))}" data-download="event-photo-${i + 1}.jpg" tabindex="0" aria-label="Loading event photo ${i + 1}">Loading…</a><figcaption>Added by ${esc(p.n || 'A member')}</figcaption></figure>`).join('')}</div>` : emptyState('No photos yet','Photos added here become part of this event’s shared gallery.','<button type="button" class="btn light small" data-action="focus-event-photo">Choose a photo</button>')}
      <label class="upload">Add a photo (up to 10 MB)<input type="file" accept="image/*,.heic,.heif" data-kind="Photo" data-id="${esc(e.id)}"></label></section>
      <section class="panel"><h3>Files</h3>${files.map(f => `<div class="line"><span>${esc(f.name || 'File')} <small>${esc(f.n || 'A member')}</small></span><button type="button" class="btn light small" data-file="${esc(f.id)}" data-name="${esc(f.name || 'download')}">Download</button></div>`).join('') || emptyState('No files yet','Share documents and other event files with the group.','<button type="button" class="btn light small" data-action="focus-event-file">Choose a file</button>')}
      <label class="upload">Add a file (up to 10 MB)<input type="file" id="doc" data-kind="File" data-id="${esc(e.id)}"></label></section>`;
  };

  // Load only the thumbnails rendered in the active event Media tab.
  // Successful responses are cached; failed requests can retry on the next render.
  const mediaThumbCache = new Map();
  window.clearEventMediaCache=ids=>{for(const id of ids||[]){const pending=mediaThumbCache.get(id);if(pending)pending.then(url=>URL.revokeObjectURL(url)).catch(()=>{});mediaThumbCache.delete(id)}};
  async function loadMediaThumbs() {
    const anchors = [...document.querySelectorAll('#app a[data-thumb]:not([data-thumb-loaded])')];
    await Promise.all(anchors.map(async a => {
      const id = a.dataset.thumb;
      if (!mediaThumbCache.has(id)) {
        mediaThumbCache.set(id, window.loadEventPhoto(id).catch(error => {
          mediaThumbCache.delete(id);
          throw error;
        }));
      }
      try {
        const src = await mediaThumbCache.get(id);
        if (!a.isConnected) return;
        const img = new Image();
        img.src = src;
        img.alt = 'Event photo';
        img.loading = 'lazy';
        img.decoding = 'async';
        a.href = src;
        a.download = a.dataset.download || 'event-photo.jpg';
        a.title = 'Download photo';
        a.dataset.thumbLoaded = '1';
        a.setAttribute('aria-label', 'Download event photo');
        a.replaceChildren(img);
      } catch {
        if (a.isConnected) {
          a.textContent = 'Image unavailable';
          a.setAttribute('aria-label', 'Event photo unavailable');
        }
      }
    }));
  }

  // Event file uploads use the shared chunked media transport in index-v2.html.
  document.addEventListener('click', async ev => {
    const b = ev.target.closest('[data-file]');
    if (!b) return;
    try { await window.downloadEventMedia(b.dataset.file, b.dataset.name, 'File'); }
    catch (error) { $('#msg').textContent = error.message || 'File download failed.'; }
  });

  let filterEvent = '', open = false;
  const displayMemberName = value => String(value).toLowerCase().replace(/(^|[\s'-])([a-z])/g, (_, prefix, letter) => prefix + letter.toUpperCase());
  const legacyLeaderboardPage = window.boardPage;
  window.legacyLeaderboardPage = legacyLeaderboardPage;
  window.boardPage = () => '<div id="rh-react-leaderboard-root"><p class="sub" role="status">Loading leaderboard…</p></div>';
  window.rhGetLeaderboardModel = () => {
    const events = data.events.filter(event => (!filterEvent || event.id === filterEvent) && (!boardYear || (event.when || '').startsWith(boardYear)));
    const count = name => events.flatMap(event => event.scores).filter(score => score.winner === name && (!boardGame || score.game === boardGame)).length;
    const went = name => events.filter(event => event.rsvp.some(rsvp => rsvp.n === name && rsvp.here)).length;
    const years = [...new Set(data.events.map(event => (event.when || '').slice(0, 4)).filter(Boolean))];
    const rows = (data.members || []).map(name => ({name:String(name),avatar:avatar(name),displayName:displayMemberName(name),wins:count(name),attended:went(name)}))
      .sort((a,b)=>b.wins-a.wins||b.attended-a.attended);
    return {
      events:(data.events||[]).map(event=>({id:String(event.id),title:String(event.title||'Event')})),
      games:(data.games||[]).map(String),years,rows,
      selectedEvent:filterEvent,selectedGame:boardGame,selectedYear:boardYear,filtersOpen:open
    };
  };
  window.rhSetLeaderboardFilter = (key, value) => {
    if (key === 'event') filterEvent = value;
    else if (key === 'game') boardGame = value;
    else if (key === 'year') boardYear = value;
    render();
  };
  document.addEventListener('change', ev => {
    const match = {'board-event':'event','board-game':'game','board-year':'year'}[ev.target.id];
    if (!match || ev.target.dataset.reactFilter === 'true') return;
    window.rhSetLeaderboardFilter(match, ev.target.value);
  }, true);

  const oldProfile = profilePage;
  window.profilePage = () => oldProfile() + `<section class="panel"><h3>Account</h3><p class="muted">Account deletion is managed separately from group membership.</p><button class="btn danger" data-manage="delete_account">Delete my account</button></section>`;

  let lastAutoScrolledTab = null;
  const revealActiveEventTab = tabs => {
    if (!tabs || !matchMedia('(max-width:760px)').matches) {
      lastAutoScrolledTab = null;
      return;
    }
    const activeTab = tabs.querySelector('.tab.active');
    if (!activeTab) { lastAutoScrolledTab = null; return; }
    const contextKey = [auth?.gid || '', activeEvent || '', section || ''].join(':');
    const tabKey = contextKey + ':' + (activeTab.dataset.section || activeTab.dataset.tab || activeTab.textContent.trim());
    // Do not animate on unrelated renders, but do re-evaluate when the group,
    // event or active section changes (including switching between events).
    if (tabKey === lastAutoScrolledTab) return;
    lastAutoScrolledTab = tabKey;
    const strip = tabs.getBoundingClientRect(), item = activeTab.getBoundingClientRect();
    const leftInset = strip.left + tabs.clientLeft;
    const rightInset = leftInset + tabs.clientWidth;
    const safeGap = 12;
    let delta = 0;
    if (item.left < leftInset + safeGap) delta = item.left - leftInset - safeGap;
    else if (item.right > rightInset - safeGap) delta = item.right - rightInset + safeGap;
    // Keep the user's current scroll position when the active tab is already visible.
    if (delta) tabs.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const oldRender = render;
  render = () => {
    open = !!$('#app [aria-label=Filter]')?.parentElement.open;
    const previousTabs = $('#app .tabs');
    const previousScrollLeft = previousTabs?.scrollLeft || 0;
    const previousContext = [auth?.gid || '', activeEvent || '', section || ''].join(':');
    const previousActive = previousTabs?.querySelector('.tab.active')?.dataset.section || '';
    oldRender();
    if (activeEvent && section === 'media') void loadMediaThumbs();
    const side = $('#app .sidebar'), tabs = $('#app .tabs');
    const nextContext = [auth?.gid || '', activeEvent || '', section || ''].join(':');
    const nextActive = tabs?.querySelector('.tab.active')?.dataset.section || '';
    // Preserve a manually chosen horizontal position across unrelated redraws.
    // A group/event/section change is a new navigation context and is revealed.
    if (tabs && previousTabs && previousContext === nextContext && previousActive === nextActive) {
      tabs.scrollLeft = previousScrollLeft;
    }
    revealActiveEventTab(tabs);
    $('#app .mobile-bottom-nav')?.remove();
    if (!$('#app .login')) {
      const active = page => !activeEvent && groupPage === page;
      const mobileNav = `<nav class="mobile-bottom-nav" aria-label="Primary navigation">
        <button class="mobile-nav-item ${active('dashboard') ? 'active' : ''}" data-action="page" data-page="dashboard"><span>${window.rhIcon('home')}</span><small>Home</small></button>
        <button class="mobile-nav-item ${active('events') || !!activeEvent ? 'active' : ''}" data-action="page" data-page="events"><span>${window.rhIcon('calendar')}</span><small>Events</small></button>
        <button class="mobile-nav-item ${active('chat') ? 'active' : ''}" data-action="page" data-page="chat"><span>${window.rhIcon('message')}</span><small>Chat</small>${data.chatUnread ? `<b class="chat-unread-badge">${data.chatUnread > 99 ? "99+" : data.chatUnread}</b>` : ""}</button>
        <button class="mobile-nav-item" type="button" data-open-menu aria-label="Open more navigation options"><span>${window.rhIcon('menu')}</span><small>More</small></button>
      </nav>`;
      $('#app .layout')?.insertAdjacentHTML('afterend', mobileNav);
    }
    if (side) {
      side.insertAdjacentHTML('afterbegin', '<button type="button" id="close-menu" class="btn light small" aria-label="Close navigation menu">'+(window.rhIcon?.('close')||'Close')+' Close menu</button>');
      if (tabs && matchMedia('(max-width:760px)').matches) side.insertAdjacentHTML('afterbegin', '<div class="eyebrow">This event</div>' + [...tabs.children].map(t => t.outerHTML.replace('class="', 'class="nav ')).join(''));
      side.insertAdjacentHTML('beforeend', '<button class="btn light out" data-action="signout">Sign out</button><div class="sidebar-legal" aria-label="Legal information"><a href="/privacy.html">Privacy Policy</a><span aria-hidden="true">·</span><a href="/terms.html">Terms of Service</a></div>');
    }
    if (!activeEvent && groupPage === 'dashboard') document.querySelectorAll('#app .event-card').forEach(c => {
      const e = data.events.find(e => c.textContent.includes(e.title)), score = e && rating(e);
      if (score) c.insertAdjacentHTML('beforeend', `<div>${star(score)} ${score.toFixed(1)}</div>`);
    });
  };

  const oldRequest = request;
  request = async payload => {
    const count = data?.events.length;
    const result = await oldRequest(payload);
    if (payload.type === 'event' && data?.events.length > count) { activeEvent = null; groupPage = 'dashboard'; render(); }
    return result;
  };
  // Lightweight revision checks; fetch full data only when the group changes.
  setInterval(async () => {
    const backgroundAlertsEnabled = (() => { try { return localStorage.getItem('rh-alerts-enabled') === 'true' && window.Notification?.permission === 'granted'; } catch { return false; } })();
    if (!auth || !data || (document.hidden && !backgroundAlertsEnabled) || groupPage === 'chat' || document.querySelector('#app details[open]') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || [...document.querySelectorAll('#app input,#app textarea')].some(x => x.value !== x.defaultValue)) return;
    try {
      const previousAlerts = data.alerts || [];
      const check = await api({ type: 'change_check', since: data.groupRevision || 0 });
      if (!check || check.error || check.unchanged) return;
      await oldRequest({ type: 'load' });
      const fresh = (data.alerts || []).slice(previousAlerts.length);
      if (fresh.length && window.Notification?.permission === 'granted' && (() => { try { return localStorage.getItem('rh-alerts-enabled') === 'true'; } catch { return false; } })()) { const sw = await navigator.serviceWorker.ready; fresh.forEach(body => sw.showNotification('The Random Hangout', { body })); }
    } catch {}
  }, 8000);

  // Keep client-side workspace navigation in browser history. Each entry stores
  // only UI state; no API calls or persisted group/event data are changed.
  const routeSnapshot = () => ({
    rhWorkspace: true,
    path: location.pathname,
    groupPage,
    activeEvent,
    section
  });
  const pushWorkspaceRoute = () => {
    const next = routeSnapshot(), current = history.state;
    if (!current?.rhWorkspace || current.groupPage !== next.groupPage ||
        current.activeEvent !== next.activeEvent || current.section !== next.section ||
        current.path !== next.path) history.pushState(next, '', next.path);
  };
  if (!history.state?.rhWorkspace) history.replaceState(routeSnapshot(), '', location.href);
  document.addEventListener('click', ev => {
    const target = ev.target.closest('[data-action="page"],[data-action="open"],[data-action="section"],[data-switch-gid],[data-manage="switch"],[data-type="back"]');
    if (!target) return;
    if (target.matches('[data-action="page"]')) { activeEvent = null; groupPage = target.dataset.page; }
    else if (target.matches('[data-action="open"]')) { activeEvent = target.dataset.id; section = target.dataset.section || 'overview'; }
    else if (target.matches('[data-action="section"]')) section = target.dataset.section;
    else if (target.hasAttribute('data-switch-gid')) { activeEvent = null; groupPage = 'dashboard'; }
    else if (target.dataset.manage === 'switch') { activeEvent = null; groupPage = 'dashboard'; }
    else if (target.dataset.type === 'back') { activeEvent = null; groupPage = 'events'; }
    pushWorkspaceRoute();
  }, true);
  window.addEventListener('popstate', ev => {
    const state = ev.state;
    if (!state?.rhWorkspace) {
      activeEvent = null; groupPage = 'dashboard'; section = 'overview';
      if (typeof render === 'function' && data) render();
      return;
    }
    activeEvent = state.activeEvent || null;
    groupPage = state.groupPage || 'dashboard';
    section = state.section || 'overview';
    if (typeof render === 'function' && data) render();
    if (section === 'media') window.syncDriveMedia?.();
  });
  document.addEventListener('click', ev => {
    const switchButton = ev.target.closest('[data-switch-gid]');
    if (!switchButton) return;
    activeEvent = null; groupPage = 'dashboard'; section = 'overview';
    history.replaceState(routeSnapshot(), '', '/dashboard');
  }, true);

})();