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

/* Dedicated messenger-style group conversation */
.chat-shell{display:flex;flex-direction:column;height:min(760px,calc(100dvh - 190px));min-height:440px;overflow:hidden;border:1px solid var(--line);border-radius:18px;background:var(--surface);box-shadow:var(--shadow)}
.chat-header{display:flex;align-items:center;gap:12px;padding:13px 16px;background:var(--surface);border-bottom:1px solid var(--line);flex:0 0 auto}
.chat-group-avatar{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:#eee9ff;color:#51409a;font-size:22px;flex:0 0 auto}
.chat-header-copy{display:grid;gap:2px;min-width:0;flex:1}
.chat-header-copy strong{font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.chat-header-copy span{font-size:12px;color:var(--muted)}
.chat-members-btn{width:40px;height:40px;border:0;border-radius:50%;background:transparent;color:var(--muted);font-size:23px;cursor:pointer}
.chat-members-btn:hover{background:#51409a12;color:var(--purple2)}
.chat-scroll{flex:1;min-height:0;height:auto;overflow-y:auto;overscroll-behavior:contain;padding:18px clamp(12px,3vw,28px);scrollbar-gutter:stable;background-color:#f3f0f8;background-image:radial-gradient(#b9afd31a 1px,transparent 1px);background-size:18px 18px}
.chat-day{display:flex;justify-content:center;margin:8px 0 18px;position:sticky;top:4px;z-index:2;pointer-events:none}
.chat-day span{padding:5px 12px;border-radius:99px;background:#e6e0f1;color:#625b78;font-size:11px;font-weight:800;box-shadow:0 1px 3px #211c3d12}
.chat-row{display:flex;align-items:flex-end;gap:7px;margin:2px 0;min-width:0}
.chat-row.group-start{margin-top:10px}
.chat-row.grouped{margin-top:2px}
.chat-row.outgoing{justify-content:flex-end}
.chat-avatar,.chat-avatar-spacer{width:28px;height:28px;flex:0 0 28px}
.chat-avatar{display:grid;place-items:center;border-radius:50%;background:#e8e2f4;font-size:16px;margin-bottom:3px}
.msg{position:relative;width:fit-content;min-width:0;max-width:min(78%,560px);padding:8px 11px 6px;margin:0;border:1px solid #e8e2ef;border-radius:15px 15px 15px 5px;background:#fff;color:#28243a;box-shadow:0 1px 2px #211c3d0d;touch-action:pan-y;transition:transform .16s ease;overflow-wrap:anywhere;word-break:break-word}
.msg.grouped{border-top-left-radius:7px}
.msg.mine{margin-left:0;border-color:#ddd3f7;border-radius:15px 15px 5px 15px;background:#e9e1fb;color:#28243a}
.msg.grouped{border-radius:7px 15px 15px 7px}.msg.mine.grouped{border-radius:15px 7px 7px 15px}
.msg-sender{font-size:12px;font-weight:850;color:#6952a5;margin:0 0 3px}
.msg-text{font-size:14px;line-height:1.42;white-space:pre-wrap;overflow-wrap:anywhere}
.edited-label{font-size:10px;color:#827a91;font-style:italic;margin-left:3px}
.msg-actions{display:flex;align-items:center;justify-content:flex-end;gap:7px;min-height:16px;margin-top:3px}
.msg-actions small{margin:0;color:#777187;font-size:10px;line-height:1}
.msg-actions details.pen{margin-left:2px}
.msg-actions details.pen>summary{width:25px;height:25px;border:0;background:transparent;font-size:13px;opacity:.55}
.msg-actions details.pen[open]{position:relative}
.msg-actions details.pen form{position:absolute;right:0;bottom:28px;z-index:5;width:min(280px,75vw);padding:10px;border:1px solid var(--line);border-radius:12px;background:var(--surface);box-shadow:var(--shadow)}
.msg-actions details.pen form .field{margin:0 0 8px}
.msg-actions details.pen form input{width:100%;min-width:0}
.msg.swipe-active{border-color:var(--purple2);box-shadow:0 3px 14px #51409a24}
.swipe-reply-label{display:none;color:#6d58a7;font-size:10px;font-weight:800}
.msg.swipe-active .swipe-reply-label{display:inline}
.reply-preview{display:grid;gap:2px;width:100%;padding:6px 9px;margin:2px 0 7px;border:0;border-left:3px solid #9279ce;border-radius:5px;background:#51409a12;color:#625b78;text-align:left;cursor:pointer}
.reply-preview strong{font-size:11px;color:#6952a5}
.reply-preview span{font-size:12px;overflow:hidden;text-overflow:ellipsis}
.chat-empty{height:100%;min-height:230px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;color:var(--muted)}
.chat-empty>span{font-size:34px}.chat-empty strong{color:var(--ink)}.chat-empty small{max-width:260px}
.chat-compose{position:relative;bottom:auto;flex:0 0 auto;padding:10px 13px calc(9px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--line);background:var(--surface)}
.chat-send-form{display:flex;align-items:flex-end;gap:9px;margin:0}
.chat-send-form textarea{display:block;flex:1;min-width:0;min-height:44px;max-height:120px;resize:vertical;padding:12px 14px;border:1px solid var(--line);border-radius:22px;background:var(--bg);color:var(--ink);font:inherit;font-size:14px;line-height:1.35;outline:none}
.chat-send-form textarea:focus{border-color:var(--purple2);box-shadow:0 0 0 3px #8874d01c}
.chat-send-btn{width:44px;height:44px;flex:0 0 44px;display:grid;place-items:center;border:0;border-radius:50%;background:var(--purple);color:#fff;font-size:19px;cursor:pointer;box-shadow:0 2px 5px #211c3d24}
.chat-send-btn:active{transform:scale(.96)}
.chat-compose-hint{padding:4px 5px 0;color:var(--muted);font-size:10px}
.replying-to{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 10px;margin:0 0 8px;border-left:3px solid var(--purple2);border-radius:8px;background:#51409a10;color:var(--muted)}
.replying-to>div{display:grid;gap:2px;min-width:0}.replying-to strong{font-size:11px;color:var(--purple2)}.replying-to span{font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.chat-cancel-reply{width:30px;height:30px;flex:0 0 30px;border:0;border-radius:50%;background:transparent;color:var(--muted);font-size:23px;cursor:pointer}
html[data-theme=dark] .chat-scroll{background-color:#171426;background-image:radial-gradient(#8c7cb51a 1px,transparent 1px)}
html[data-theme=dark] .chat-day span{background:#342d4d;color:#e4def4}
html[data-theme=dark] .chat-avatar{background:#39314f}
html[data-theme=dark] .msg{background:#29243e;border-color:#3c3557;color:#f1eefc}
html[data-theme=dark] .msg.mine{background:#403363;border-color:#59478a;color:#fff}
html[data-theme=dark] .msg-sender,html[data-theme=dark] .reply-preview strong,html[data-theme=dark] .replying-to strong{color:#c5b2ff}
html[data-theme=dark] .msg-actions small,html[data-theme=dark] .edited-label{color:#b4adcf}
html[data-theme=dark] .reply-preview,html[data-theme=dark] .replying-to{background:#51409a2b;color:#d0c8e5}
html[data-theme=dark] .chat-send-form textarea{background:#171426;border-color:#484064;color:#f1eefc}
@media(max-width:760px){
 .chat-shell{height:calc(100dvh - 185px);min-height:390px;border-radius:15px}
 .chat-scroll{padding:14px 10px}
 .msg{max-width:84%;padding:8px 10px 6px}
 .chat-compose{padding-left:9px;padding-right:9px}
 .chat-compose-hint{display:none}
}
@media(max-width:430px){
 .chat-shell{height:calc(100dvh - 174px);min-height:360px}
 .chat-header{padding:10px 12px}
 .chat-group-avatar{width:40px;height:40px}
 .msg{max-width:86%}
 .chat-send-form textarea{min-height:42px}
 .chat-send-btn{width:42px;height:42px;flex-basis:42px}
}

/* Refined conversation bubbles: clearer hierarchy, softer surfaces and compact tails. */
.chat-scroll{padding:20px clamp(13px,3.2vw,30px);row-gap:0}
.chat-row{gap:8px;margin:3px 0;align-items:flex-end}
.chat-row.group-start{margin-top:12px}
.chat-avatar{width:30px;height:30px;flex-basis:30px;margin-bottom:2px;border:1px solid #ddd5ed;background:#f0ebf8;box-shadow:0 1px 2px #211c3d0c}
.msg{max-width:min(76%,540px);padding:9px 13px 7px;border:1px solid #e9e4ef;border-radius:17px 17px 17px 6px;background:linear-gradient(145deg,#fff 0%,#fcfbff 100%);box-shadow:0 2px 5px #211c3d0c,0 1px 1px #211c3d08;line-height:1.45}
.msg.mine{border-color:#d9cef5;border-radius:17px 17px 6px 17px;background:linear-gradient(145deg,#f0eaff 0%,#e8e0fa 100%);box-shadow:0 2px 6px #51409a12}
.msg.grouped{border-radius:7px 16px 16px 7px}
.msg.mine.grouped{border-radius:16px 7px 7px 16px}
.msg:not(.grouped):not(.mine)::after,.msg.mine:not(.grouped)::after{content:"";position:absolute;bottom:1px;width:8px;height:9px;background:inherit}
.msg:not(.grouped):not(.mine)::after{left:-4px;clip-path:polygon(100% 0,100% 100%,0 100%)}
.msg.mine:not(.grouped)::after{right:-4px;clip-path:polygon(0 0,100% 100%,0 100%)}
.msg-sender{font-size:11.5px;letter-spacing:.01em;margin:0 0 4px;color:#7258ad}
.msg-text{font-size:14px;line-height:1.48;letter-spacing:.002em}
.msg-actions{gap:8px;min-height:15px;margin-top:5px}
.msg-actions small{font-variant-numeric:tabular-nums;letter-spacing:.015em;color:#817a90}
.edited-label{font-size:10px}
.reply-preview{padding:7px 10px;margin:1px 0 8px;border-left-width:3px;border-radius:7px;background:#f3effa;color:#625b78;transition:background .15s ease}
.reply-preview:hover{background:#eae3f7}
.msg.swipe-active{transform:translateX(3px);border-color:#9b83d3;box-shadow:0 4px 13px #51409a20}
.chat-day{margin:12px 0 17px}
.chat-day span{padding:5px 13px;border:1px solid #e4deed;background:#fff;color:#6f687f;font-size:11px;font-weight:750;letter-spacing:.02em}
.chat-empty{padding:20px}
.chat-send-form textarea{border-radius:24px;padding:12px 16px;background:#f8f6fc}
.chat-send-btn{background:linear-gradient(145deg,var(--purple2),var(--purple));box-shadow:0 3px 8px #51409a30;transition:transform .14s ease,box-shadow .14s ease}
.chat-send-btn:hover{box-shadow:0 5px 12px #51409a3d;transform:translateY(-1px)}
.replying-to{background:#f4f0fa}
.chat-members-btn:focus-visible,.chat-send-btn:focus-visible,.chat-cancel-reply:focus-visible,.reply-preview:focus-visible{outline:3px solid #9b83d3;outline-offset:2px}
html[data-theme=dark] .chat-avatar{background:#39314f;border-color:#51476d}
html[data-theme=dark] .msg{background:linear-gradient(145deg,#302a47,#29243e);border-color:#49415f;box-shadow:0 2px 6px #0003;color:#f3efff}
html[data-theme=dark] .msg.mine{background:linear-gradient(145deg,#4b3c70,#403363);border-color:#62518e;box-shadow:0 2px 7px #0003;color:#fff}
html[data-theme=dark] .msg-sender{color:#c5b2ff}
html[data-theme=dark] .msg-actions small{color:#c0b8d3}
html[data-theme=dark] .reply-preview,html[data-theme=dark] .replying-to{background:#39314f;color:#e0d9ef}
html[data-theme=dark] .reply-preview:hover{background:#443a60}
html[data-theme=dark] .chat-day span{border-color:#4a4263;background:#29243e;color:#e4def4}
html[data-theme=dark] .chat-send-form textarea{background:#211c35}
@media(max-width:760px){.msg{max-width:82%;padding:9px 11px 7px}.chat-scroll{padding:15px 11px}}
@media(max-width:430px){.msg{max-width:85%;font-size:14px}.chat-row{gap:6px}.chat-avatar,.chat-avatar-spacer{width:25px;height:25px;flex-basis:25px}}
@media(hover:hover){.msg{transition:box-shadow .16s ease,transform .16s ease,border-color .16s ease}.msg:hover{box-shadow:0 3px 9px #211c3d12}}
@media(prefers-reduced-motion:reduce){.msg,.chat-send-btn,.reply-preview{transition:none}}


/* WhatsApp-inspired bubble geometry and palette (override earlier theme layers). */
.chat-scroll{background-color:#efeae2;background-image:none;padding:18px clamp(12px,3vw,26px)}
.chat-row{gap:7px;margin:2px 0;align-items:flex-end}
.chat-row.group-start{margin-top:9px}
.chat-row.grouped{margin-top:2px}
.msg{
  --bubble-bg:#fff;
  position:relative;isolation:isolate;
  max-width:min(76%,560px);width:fit-content;
  padding:8px 10px 6px;margin:0;
  border:0;border-radius:18px 18px 18px 5px;
  background:var(--bubble-bg);color:#202c33;
  box-shadow:0 1px 1px #00000012;
}
.msg.mine{
  --bubble-bg:#d9fdd3;
  border:0;border-radius:18px 18px 5px 18px;
  background:var(--bubble-bg);color:#202c33;
  box-shadow:0 1px 1px #00000012;
}
.msg.grouped{border-radius:6px 18px 18px 6px}
.msg.mine.grouped{border-radius:18px 6px 6px 18px}
.msg:not(.grouped)::before{
  content:"";position:absolute;z-index:-1;bottom:0;left:-8px;
  width:10px;height:14px;background:radial-gradient(12px at top left,transparent 98%,var(--bubble-bg) 102%);
}
.msg.mine:not(.grouped)::before{
  left:auto;right:-8px;
  background:radial-gradient(12px at top right,transparent 98%,var(--bubble-bg) 102%);
}
.msg:not(.grouped)::after,.msg.mine:not(.grouped)::after{content:none}
.msg-sender{color:#027eb5;font-size:12px;margin:0 0 3px}
.msg-text{font-size:14px;line-height:1.42;letter-spacing:0}
.msg-actions{margin-top:3px;min-height:13px;gap:6px}
.msg-actions small{font-size:10px;color:#667781}
.edited-label{color:#667781}
.reply-preview{background:#f0f2f5;border-left-color:#06a884;border-radius:5px}
.chat-day span{background:#fff;border:0;color:#54656f;box-shadow:0 1px 1px #00000012}
.chat-avatar{border:0;background:#dce5e9}
.chat-avatar-spacer{width:30px;flex-basis:30px}
html[data-theme=dark] .chat-scroll{background-color:#0b141a;background-image:none}
html[data-theme=dark] .msg{--bubble-bg:#202c33;background:var(--bubble-bg);color:#e9edef;box-shadow:0 1px 1px #0006}
html[data-theme=dark] .msg.mine{--bubble-bg:#005c4b;background:var(--bubble-bg);color:#e9edef}
html[data-theme=dark] .msg-sender{color:#53bdeb}
html[data-theme=dark] .msg-actions small,html[data-theme=dark] .edited-label{color:#aebac1}
html[data-theme=dark] .reply-preview{background:#182229;color:#d1d7db;border-left-color:#00a884}
html[data-theme=dark] .chat-day span{background:#182229;color:#d1d7db}
html[data-theme=dark] .chat-avatar{background:#263840}
@media(max-width:760px){.msg{max-width:83%;padding:8px 9px 6px}.chat-scroll{padding:14px 10px}}
@media(max-width:430px){.msg{max-width:86%}.chat-row{gap:6px}}


/* Compact timestamps and desktop hover-to-reply affordance. */
html body .chat-shell .msg .msg-actions .msg-timestamp{display:inline-block;font-size:9px!important;line-height:1.05;letter-spacing:0;font-weight:500;color:#667781;white-space:nowrap;opacity:.9}
html[data-theme=dark] body .chat-shell .msg .msg-actions .msg-timestamp{color:#aebac1}
.chat-reply-action{position:absolute;z-index:3;top:7px;right:-38px;width:30px;height:30px;display:none;place-items:center;border:1px solid #e1e5e8;border-radius:50%;background:#fff;color:#54656f;font-size:16px;line-height:1;cursor:pointer;box-shadow:0 1px 3px #0002}
.msg.mine .chat-reply-action{right:auto;left:-38px}
.chat-reply-action:hover,.chat-reply-action:focus-visible{background:#e9edef;color:#075e54;outline:2px solid #25d366;outline-offset:1px}
@media(hover:hover) and (min-width:761px){.msg:hover .chat-reply-action,.msg:focus-within .chat-reply-action{display:grid}}
@media(hover:none),(max-width:760px){.chat-reply-action{display:none!important}}

/* Mobile-first group chat layout and five-second upload notice. */
.chat-drive-notice{
  display:flex;align-items:center;gap:8px;width:fit-content;max-width:100%;
  padding:8px 12px;margin:0 0 8px;border:1px solid #ead9a6;border-radius:12px;
  background:#fff7dc;color:#71551b;font-size:12px;line-height:1.35;font-weight:750;
  animation:chatNoticeIn .18s ease-out both;
}
.chat-drive-notice>span{display:grid;place-items:center;width:20px;height:20px;flex:0 0 20px;border-radius:50%;background:#f2e4b9;font-size:13px}
@keyframes chatNoticeIn{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
html[data-theme=dark] .chat-drive-notice{background:#3d321d;border-color:#66512a;color:#ffe5a1}
html[data-theme=dark] .chat-drive-notice>span{background:#594722}
@media(max-width:760px){
  main:has(.chat-shell){padding:10px 9px 18px}
  .content:has(.chat-shell){min-width:0;width:100%}
  .chat-shell{
    width:100%;min-width:0;height:min(760px,calc(100dvh - 220px));
    min-height:340px;border-radius:14px;
  }
  .chat-header{gap:9px;padding:9px 10px}
  .chat-group-avatar{width:36px;height:36px;font-size:19px}
  .chat-header-copy strong{font-size:14px}
  .chat-header-copy span{font-size:11px;line-height:1.25}
  .chat-header-tools{gap:4px;flex:0 0 auto}
  .chat-settings>summary,.chat-members-btn{width:36px;height:36px;min-width:36px}
  .chat-header-tools input{width:min(130px,30vw)}
  .chat-pinned-banner{flex-wrap:nowrap;overflow-x:auto;white-space:nowrap;max-width:100%;margin:6px 7px;padding:8px 10px;scrollbar-width:thin}
  .chat-pinned-banner button{flex:0 0 auto;max-width:70vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .chat-scroll{padding:12px 8px;scrollbar-width:thin;-webkit-overflow-scrolling:touch;overscroll-behavior-y:contain}
  .chat-row{gap:5px;margin:2px 0}
  .chat-avatar,.chat-avatar-spacer{width:22px;height:22px;flex-basis:22px}
  .chat-avatar{font-size:13px}
  .msg{max-width:calc(100% - 27px);min-width:0;padding:8px 10px 6px;border-radius:15px 15px 15px 5px}
  .msg.mine{max-width:calc(100% - 27px)}
  .msg-text{font-size:14px;line-height:1.4;overflow-wrap:anywhere}
  .msg-actions{margin-top:4px}
  .chat-reaction-bar{opacity:1;visibility:visible;pointer-events:auto;transform:none;gap:5px}
  .chat-reaction{min-height:30px;padding:4px 8px}
  .chat-context-menu{right:4px;bottom:calc(100% - 5px);min-width:120px}
  .chat-context-menu button{min-height:44px}
  .chat-compose{padding:8px 8px calc(8px + env(safe-area-inset-bottom,0px))}
  .chat-send-form{align-items:flex-end;gap:7px}
  .chat-send-form textarea{min-height:44px;max-height:120px;resize:none;padding:11px 13px;font-size:16px;line-height:1.35}
  .chat-send-btn{width:44px;height:44px;flex-basis:44px;min-width:44px}
  .chat-compose-hint{display:none}
  .replying-to{margin-bottom:7px;padding:7px 9px}
  .chat-cancel-reply{width:36px;height:36px;flex-basis:36px}
  .chat-drive-notice{width:100%;margin:0 0 7px;padding:7px 9px;font-size:11.5px;border-radius:10px}
}
@media(max-width:390px){
  .chat-header{gap:6px;padding:8px}
  .chat-group-avatar{width:32px;height:32px}
  .chat-header-tools{gap:2px}
  .chat-settings>summary,.chat-members-btn{width:33px;height:33px;min-width:33px}
  .chat-header-tools input{width:100px}
  .chat-scroll{padding-right:6px;padding-left:6px}
  .chat-avatar,.chat-avatar-spacer{width:19px;height:19px;flex-basis:19px}
  .msg,.msg.mine{max-width:calc(100% - 23px);padding:7px 9px 5px}
}
@media(max-height:620px) and (max-width:760px){
  .chat-shell{height:calc(100dvh - 185px);min-height:300px}
}
@media(prefers-reduced-motion:reduce){.chat-drive-notice{animation:none}}

/* Content-sized messenger bubbles: let short messages stay short and wrap only when needed. */
.chat-shell .chat-row{min-width:0}
.chat-shell .chat-row .msg{
  display:flow-root;
  flex:0 1 auto;
  inline-size:fit-content;
  min-inline-size:0;
  max-inline-size:min(76%,520px);
  padding:7px 10px 5px;
}
.chat-shell .msg-text{
  display:block;
  inline-size:auto;
  max-inline-size:100%;
  white-space:pre-wrap;
  overflow-wrap:break-word;
  word-break:normal;
  text-wrap:pretty;
  line-height:1.42;
}
.chat-shell .msg-actions{
  display:flex;
  inline-size:max-content;
  max-inline-size:100%;
  min-height:12px;
  margin:2px 0 0 auto;
  justify-content:flex-end;
  gap:5px;
}
.chat-shell .msg-actions .msg-timestamp{font-size:9px!important;line-height:1;white-space:nowrap}
.chat-shell .chat-reaction-bar{inline-size:fit-content;max-inline-size:100%;margin-top:4px}
.chat-shell .chat-reaction-bar:empty{display:none!important}
.chat-shell .reply-preview{inline-size:100%;min-inline-size:0;max-inline-size:100%;box-sizing:border-box}
.chat-shell .reply-preview span{min-width:0;overflow-wrap:break-word;word-break:normal}
.chat-shell .chat-attachment-link{max-inline-size:100%;width:fit-content}
@media(max-width:760px){
  .chat-shell .chat-row .msg{max-inline-size:min(84%,520px);padding:7px 9px 5px}
  .chat-shell .msg-text{font-size:14px;line-height:1.4}
  .chat-shell .msg-actions{margin-top:2px}
}
@media(max-width:390px){
  .chat-shell .chat-row .msg{max-inline-size:min(86%,520px);padding:6px 8px 4px}
}


/* WhatsApp reference refinement: timestamps flow with the final text line. */
.chat-shell .msg{
  box-sizing:border-box;
  width:fit-content;
  inline-size:fit-content;
  min-inline-size:0;
  max-inline-size:min(76%,560px);
  padding:7px 10px 7px;
  overflow-wrap:break-word;
  word-break:normal;
}
.chat-shell .msg-text{
  display:block;
  min-inline-size:0;
  white-space:pre-wrap;
  overflow-wrap:anywhere;
  word-break:normal;
  line-height:1.42;
}
.chat-shell .msg-text .msg-timestamp{
  float:right;
  display:inline-block;
  margin:2px 0 0 9px;
  padding-left:2px;
  font-size:9px!important;
  line-height:1.05;
  font-weight:500;
  letter-spacing:0;
  white-space:nowrap;
  color:#667781;
  opacity:.95;
  vertical-align:baseline;
}
.chat-shell .msg-actions{
  display:block;
  width:0;
  height:0;
  min-height:0;
  margin:0;
  padding:0;
  overflow:visible;
}
.chat-shell .msg-actions .msg-timestamp{
  display:block;
  width:max-content;
  margin:4px 0 0 auto;
  font-size:9px!important;
  line-height:1.05;
  white-space:nowrap;
}
.chat-shell .swipe-reply-label{
  position:absolute;
  left:10px;
  bottom:-17px;
  z-index:1;
  white-space:nowrap;
}
.chat-shell .msg-text:after{content:"";display:table;clear:both}
.chat-shell .chat-reaction-bar{margin-top:3px}
@media(max-width:760px){
  .chat-shell .msg{max-inline-size:min(83%,560px);padding:7px 9px 7px}
  .chat-shell .msg-text{font-size:14px;line-height:1.4}
}
@media(max-width:430px){
  .chat-shell .msg{max-inline-size:min(86%,560px);padding:6px 8px 6px}
}
html[data-theme=dark] .chat-shell .msg-text .msg-timestamp{color:#aebac1}


/* Intrinsic chat layout: message content determines bubble height and width. */
.chat-shell .chat-row .msg,
.chat-shell .msg{
  display:block;
  position:relative;
  box-sizing:border-box;
  flex:0 1 auto;
  align-self:flex-end;
  width:fit-content;
  inline-size:fit-content;
  min-width:0;
  min-inline-size:0;
  max-width:min(76%,560px);
  max-inline-size:min(76%,560px);
  height:auto;
  min-height:0;
  padding:8px 10px 6px;
  margin:0;
  overflow:visible;
}
.chat-shell .msg-sender{
  display:inline-block;
  max-width:100%;
  margin:0 0 3px;
  overflow-wrap:anywhere;
}
.chat-shell .reply-preview{
  display:inline-flex;
  flex-direction:column;
  width:fit-content;
  inline-size:fit-content;
  min-width:0;
  max-width:100%;
  box-sizing:border-box;
  margin:2px 0 6px;
}
.chat-shell .reply-preview span{
  display:block;
  min-width:0;
  max-width:100%;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.chat-shell .msg-text{
  display:flow-root;
  width:auto;
  min-width:0;
  max-width:100%;
  white-space:pre-wrap;
  overflow-wrap:anywhere;
  word-break:normal;
  font-size:14px;
  line-height:1.42;
}
.chat-shell .msg-text .msg-timestamp{
  float:right;
  display:inline-block;
  margin:3px 0 0 9px;
  padding-left:2px;
  font-size:9px!important;
  line-height:1.05;
  font-weight:500;
  white-space:nowrap;
  vertical-align:baseline;
}
.chat-shell .msg-attachment-meta{
  display:flex;
  justify-content:flex-end;
  min-width:0;
  margin-top:2px;
  line-height:1;
}
.chat-shell .msg-attachment-meta .msg-timestamp{
  display:inline-block;
  margin:0;
  font-size:9px!important;
  line-height:1.05;
  white-space:nowrap;
}
.chat-shell .chat-reaction-bar{
  position:absolute;
  z-index:7;
  top:-15px;
  left:8px;
  display:flex;
  flex-wrap:wrap;
  gap:4px;
  width:max-content;
  max-width:min(280px,85vw);
  margin:0;
  padding:2px 4px;
  border-radius:999px;
  background:var(--surface);
  box-shadow:0 2px 8px #0002;
}
.chat-shell .msg-actions{
  position:absolute;
  width:0;
  height:0;
  min-height:0;
  margin:0;
  padding:0;
  overflow:visible;
}
.chat-shell .swipe-reply-label{
  position:absolute;
  left:10px;
  bottom:-17px;
  white-space:nowrap;
}
.chat-shell .chat-context-menu{
  position:absolute;
}
.chat-shell .chat-reaction-bar:empty{display:none!important}
@media(max-width:760px){
  .chat-shell .chat-row .msg,.chat-shell .msg{
    max-width:min(83%,560px);
    max-inline-size:min(83%,560px);
    padding:7px 9px 6px;
  }
}
@media(max-width:430px){
  .chat-shell .chat-row .msg,.chat-shell .msg{
    max-width:min(86%,560px);
    max-inline-size:min(86%,560px);
    padding:6px 8px 5px;
  }
}
html[data-theme=dark] .chat-shell .msg-text .msg-timestamp,
html[data-theme=dark] .chat-shell .msg-attachment-meta .msg-timestamp{color:#aebac1}

/* Final WhatsApp bubble layer: explicit flex sizing, tail geometry and inline metadata. */
.chat-shell .chat-row{
  display:flex;
  align-items:flex-end;
  min-width:0;
  width:100%;
}
.chat-shell .chat-row .msg,
.chat-shell .msg{
  display:block;
  position:relative;
  box-sizing:border-box;
  flex:0 1 auto;
  align-self:flex-end;
  width:max-content;
  inline-size:max-content;
  min-width:0;
  min-inline-size:0;
  max-width:min(76%,560px);
  max-inline-size:min(76%,560px);
  padding:8px 10px 6px;
  margin:0;
  overflow:visible;
  border:0;
  border-radius:18px 18px 18px 4px;
  background:#fff;
  color:#202c33;
  box-shadow:0 1px 1px #0002;
  line-height:1.42;
}
.chat-shell .msg.mine{
  margin-left:auto;
  border-radius:18px 18px 4px 18px;
  background:#d9fdd3;
  color:#202c33;
}
.chat-shell .msg.grouped{border-radius:5px 18px 18px 5px}
.chat-shell .msg.mine.grouped{border-radius:18px 5px 5px 18px}
.chat-shell .msg:not(.grouped)::before,
.chat-shell .msg.mine:not(.grouped)::before{
  content:"";
  position:absolute;
  z-index:-1;
  bottom:0;
  left:-7px;
  width:9px;
  height:12px;
  background:#fff;
  clip-path:polygon(100% 0,100% 100%,0 100%);
}
.chat-shell .msg.mine:not(.grouped)::before{
  left:auto;
  right:-7px;
  background:#d9fdd3;
  clip-path:polygon(0 0,100% 100%,0 100%);
}
.chat-shell .msg-text{
  display:block;
  width:auto;
  min-width:0;
  max-width:100%;
  white-space:pre-wrap;
  overflow-wrap:anywhere;
  word-break:normal;
  font-size:14px;
  line-height:1.42;
}
.chat-shell .msg-text .msg-timestamp{
  float:right;
  display:inline-block;
  margin:3px 0 0 9px;
  padding-left:2px;
  font-size:9px!important;
  line-height:1.05;
  font-weight:500;
  color:#667781;
  white-space:nowrap;
  vertical-align:baseline;
}
.chat-shell .msg-text:after{content:"";display:table;clear:both}
.chat-shell .msg-actions{
  display:block;
  position:absolute;
  width:0;
  height:0;
  min-height:0;
  margin:0;
  padding:0;
  overflow:visible;
}
.chat-shell .msg-actions .msg-timestamp{
  display:block;
  width:max-content;
  margin:4px 0 0 auto;
  font-size:9px!important;
  line-height:1.05;
  white-space:nowrap;
}
.chat-shell .swipe-reply-label{position:absolute;left:10px;bottom:-17px;white-space:nowrap}
.chat-shell .chat-reaction-bar:empty{display:none!important}
html[data-theme=dark] .chat-shell .msg{background:#202c33;color:#e9edef}
html[data-theme=dark] .chat-shell .msg.mine{background:#005c4b;color:#e9edef}
html[data-theme=dark] .chat-shell .msg:not(.grouped)::before{background:#202c33}
html[data-theme=dark] .chat-shell .msg.mine:not(.grouped)::before{background:#005c4b}
html[data-theme=dark] .chat-shell .msg-text .msg-timestamp,
html[data-theme=dark] .chat-shell .msg-actions .msg-timestamp{color:#aebac1}
@media(max-width:760px){
  .chat-shell .chat-row .msg,.chat-shell .msg{max-width:min(83%,560px);max-inline-size:min(83%,560px);padding:7px 9px 6px}
}
@media(max-width:430px){
  .chat-shell .chat-row .msg,.chat-shell .msg{max-width:min(86%,560px);max-inline-size:min(86%,560px);padding:6px 8px 5px}
}

/* Final intrinsic sizing overrides: keep metadata and controls out of bubble flow. */
.chat-shell .msg-sender{
  display:inline-block;
  max-width:100%;
  overflow-wrap:anywhere;
}
.chat-shell .reply-preview{
  display:inline-flex;
  flex-direction:column;
  width:fit-content;
  inline-size:fit-content;
  min-width:0;
  max-width:100%;
  box-sizing:border-box;
}
.chat-shell .reply-preview span{
  display:block;
  min-width:0;
  max-width:100%;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.chat-shell .chat-row .msg,
.chat-shell .msg{
  width:fit-content;
  inline-size:fit-content;
  height:auto;
  min-height:0;
  max-width:min(76%,560px);
  max-inline-size:min(76%,560px);
}
.chat-shell .msg-sender{
  display:inline-block;
  max-width:100%;
  overflow-wrap:anywhere;
}
.chat-shell .reply-preview{
  display:inline-flex;
  flex-direction:column;
  width:fit-content;
  inline-size:fit-content;
  min-width:0;
  max-width:100%;
  box-sizing:border-box;
}
.chat-shell .reply-preview span{
  display:block;
  min-width:0;
  max-width:100%;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.chat-shell .msg-text{display:flow-root}
.chat-shell .msg-attachment-meta{
  display:flex;
  justify-content:flex-end;
  min-width:0;
  margin-top:2px;
  line-height:1;
}
.chat-shell .msg-attachment-meta .msg-timestamp{
  display:inline-block;
  margin:0;
  font-size:9px!important;
  line-height:1.05;
  white-space:nowrap;
}
.chat-shell .chat-reaction-bar{
  position:absolute;
  z-index:7;
  top:-15px;
  left:8px;
  width:max-content;
  max-width:min(280px,85vw);
  margin:0;
  padding:2px 4px;
  border-radius:999px;
  background:var(--surface);
  box-shadow:0 2px 8px #0002;
}
.chat-shell .msg-actions{
  position:absolute;
  width:0;
  height:0;
  min-height:0;
  margin:0;
  padding:0;
  overflow:visible;
}
html[data-theme=dark] .chat-shell .msg-attachment-meta .msg-timestamp{color:#aebac1}
@media(max-width:760px){
  .chat-shell .chat-row .msg,.chat-shell .msg{max-width:min(83%,560px);max-inline-size:min(83%,560px)}
}
@media(max-width:430px){
  .chat-shell .chat-row .msg,.chat-shell .msg{max-width:min(86%,560px);max-inline-size:min(86%,560px)}
}

/* Compact native emoji picker and multiline composer. Emoji glyphs use the platform's colour emoji font. */
.chat-send-form{position:relative}
.chat-send-form textarea{
  min-height:44px;
  max-height:120px;
  overflow-y:auto;
  resize:none;
  white-space:pre-wrap;
  overflow-wrap:anywhere;
}
.chat-emoji-wrap{position:relative;flex:0 0 40px;align-self:flex-end}
.chat-emoji-toggle{
  width:40px;height:44px;display:grid;place-items:center;
  padding:0;border:0;border-radius:50%;background:transparent;
  color:var(--ink);font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif;
  font-size:25px;cursor:pointer;
}
.chat-emoji-toggle:hover,.chat-emoji-toggle[aria-expanded=true]{background:var(--bg)}
.chat-emoji-picker{
  position:absolute;z-index:30;left:0;bottom:calc(100% + 10px);
  width:min(340px,calc(100vw - 34px));max-height:min(360px,48vh);
  display:flex;flex-direction:column;gap:8px;padding:10px;
  border:1px solid var(--line);border-radius:16px;background:var(--surface);
  box-shadow:0 10px 32px #17112635;
}
.chat-emoji-picker[hidden]{display:none!important}
.chat-emoji-categories{display:flex;gap:4px;overflow-x:auto;padding-bottom:5px;border-bottom:1px solid var(--line)}
.chat-emoji-category{
  flex:0 0 auto;padding:6px 8px;border:0;border-radius:9px;
  background:transparent;color:var(--muted);font:inherit;font-size:11px;cursor:pointer
}
.chat-emoji-category.active{background:var(--purple);color:#fff}
.chat-emoji-grid{
  display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:3px;
  overflow-y:auto;overscroll-behavior:contain;padding:2px
}
.chat-emoji-option{
  min-width:0;aspect-ratio:1;display:grid;place-items:center;padding:2px;
  border:0;border-radius:9px;background:transparent;
  font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif;
  font-size:25px;line-height:1;cursor:pointer
}
.chat-emoji-option:hover,.chat-emoji-option:focus-visible{background:var(--bg);outline:2px solid var(--purple2);outline-offset:-2px}
.chat-hint-mobile{display:none}
.chat-compose-hint{padding:4px 5px 0;color:var(--muted);font-size:10px}
@media(max-width:600px){
  .chat-emoji-picker{left:0;bottom:calc(100% + 8px);width:min(340px,calc(100vw - 30px));max-height:38vh}
  .chat-emoji-grid{grid-template-columns:repeat(7,minmax(0,1fr))}
  .chat-emoji-option{font-size:27px}
  .chat-hint-desktop{display:none}
  .chat-hint-mobile{display:inline}
}
@media(prefers-reduced-motion:no-preference){
  .chat-emoji-picker{animation:chatEmojiPop .12s ease-out}
  @keyframes chatEmojiPop{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
}

/* Poll decision cards and financial overview */
.money-overview{display:grid;gap:12px;margin-bottom:14px}
.money-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.money-metric{min-width:0;padding:14px;border:1px solid var(--line);border-radius:14px;background:var(--surface);box-shadow:var(--shadow)}
.money-metric small,.money-metric span{display:block;color:var(--muted);font-size:12px}
.money-metric strong{display:block;margin:6px 0;font-size:clamp(16px,2vw,22px);overflow-wrap:anywhere}
.money-metric .money-negative{color:var(--red)}
.money-progress-block{padding:13px 15px;border:1px solid var(--line);border-radius:13px;background:var(--surface)}
.money-progress-block .bar{margin:9px 0}
.money-footnotes{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;color:var(--muted);font-size:12px}
.expense-breakdown{margin-top:16px}
.expense-breakdown h4{margin-bottom:5px}
.poll-card{padding:15px;margin:12px 0;border:1px solid var(--line);border-radius:15px;background:var(--surface);box-shadow:var(--shadow)}
.poll-card-top,.poll-option-head,.poll-admin-actions{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.poll-state,.poll-meta,.poll-voters{color:var(--muted);font-size:12px}
.poll-card h4{margin:10px 0 5px;font-size:16px}
.poll-option{padding:9px 0;border-bottom:1px solid var(--line)}
.poll-option:last-child{border-bottom:0}
.poll-option.selected{color:var(--purple)}
.poll-option-head{font-size:13px}
.poll-you{margin-left:5px;font-size:10px}
.poll-bar{height:6px;margin:7px 0}
.poll-voters{display:block;margin-top:5px}
.poll-check{display:flex;align-items:center;gap:9px;padding:9px 2px;font-size:13px}
.poll-check input,.poll-settings input{width:18px;height:18px;accent-color:var(--purple)}
.poll-vote-form{margin-top:7px}
.poll-settings{display:grid;gap:8px;margin:10px 0}
.poll-settings label{display:flex;align-items:center;gap:8px;font-size:13px}
.poll-admin-actions{margin-top:12px;padding-top:10px;border-top:1px solid var(--line)}
.poll-finalize-label{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--muted)}
.poll-finalize-label select{max-width:190px;padding:7px;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink)}
.poll-winner{display:inline-block;margin-top:5px;color:var(--green);font-size:11px;font-weight:800}
@media(max-width:760px){.money-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.money-metric{padding:11px}.poll-admin-actions{align-items:stretch}.poll-finalize-label{width:100%;justify-content:space-between}}
@media(max-width:420px){.money-footnotes{display:grid}.poll-card{padding:12px}}


/* Budget tab: compact financial hierarchy and responsive data tables. */
.money-table-wrap{width:100%;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch}
.money-table{width:100%;border-collapse:separate;border-spacing:0;text-align:left;font-size:13px}
.money-table th{padding:10px 9px;color:var(--muted);font-size:11px;font-weight:800;letter-spacing:.035em;text-transform:uppercase;border-bottom:1px solid var(--line);white-space:nowrap}
.money-table td{padding:11px 9px;border-bottom:1px solid var(--line);vertical-align:middle}
.money-table tbody tr:last-child td{border-bottom:0}
.money-table td:first-child{font-weight:650}
.money-table td:first-child details{font-weight:400}
.money-actions-cell{white-space:nowrap;text-align:right}
.money-actions-cell .btn{margin:2px}
.money-empty{margin:8px 0}
.money-metric{padding:12px 14px}
.money-metric small{font-size:12px;font-weight:700;letter-spacing:.01em}
.money-metric strong{margin:5px 0 0;font-size:clamp(17px,2vw,23px);line-height:1.2;font-variant-numeric:tabular-nums}
.money-footnotes{font-size:12px}
.money-row-details{margin-top:5px;color:var(--muted);font-size:12px}
.money-row-details summary{display:inline-block;cursor:pointer;font-size:11px;font-weight:700}
.money-row-details>span{display:block;margin-top:4px;font-size:12px;line-height:1.4;overflow-wrap:anywhere}
.money-payment-copy{display:grid;justify-items:start;gap:4px;min-width:0}
.money-payment-heading{display:flex;justify-content:space-between;align-items:baseline;gap:12px;width:100%}
.money-payment-heading strong:last-child{font-variant-numeric:tabular-nums;white-space:nowrap}
.money-evidence-note{margin:8px 0;color:var(--muted);font-size:12px}
.money-evidence-note summary{cursor:pointer;font-size:11px}
.money-evidence-note p{margin:5px 0 0;font-size:12px}
@media(max-width:560px){
 .money-table-wrap{overflow:visible}
 .money-table,.money-table tbody{display:block;width:100%}
 .money-table thead{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
 .money-table tbody tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px;padding:8px 0;border-bottom:1px solid var(--line)}
 .money-table tbody tr:last-child{border-bottom:0}
 .money-table td{display:flex;justify-content:space-between;align-items:center;gap:8px;min-width:0;padding:7px 2px;border:0;text-align:right;font-size:12px}
 .money-table td:first-child{grid-column:1/-1;justify-content:flex-start;text-align:left;padding:5px 2px 8px;font-size:14px}
 .money-table td[data-label]:not(:first-child)::before{content:attr(data-label);color:var(--muted);font-size:10px;font-weight:700;text-align:left}
 .money-table td.money-actions-cell{grid-column:1/-1;justify-content:flex-end;padding-top:5px}
 .money-actions-cell .btn{min-height:34px}
 .money-metrics{gap:8px}
 .money-metric{padding:10px}
 .money-metric small{font-size:11px}
 .money-metric strong{font-size:17px}
}

</style>`);

  // Theme controls live in the dedicated Settings page, not the navigation drawer.
  const read = (key, fallback) => { try { return localStorage.getItem(key) || fallback; } catch { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  const palettes = {
    carnival:{bg:'#fff8f4',surface:'#fff',ink:'#29213d',muted:'#756b83',line:'#f0dfdf',primary:'#49308b',secondary:'#7652c8',accent:'#ffd166'},
    ocean:{bg:'#f1f9fc',surface:'#fff',ink:'#163247',muted:'#587184',line:'#dcebf0',primary:'#075985',secondary:'#0e9ab5',accent:'#ffc857'},
    sunset:{bg:'#fff6f0',surface:'#fff',ink:'#3b2531',muted:'#806778',line:'#f1dfd7',primary:'#9a3458',secondary:'#e45d73',accent:'#ffbd59'},
    garden:{bg:'#f4faf5',surface:'#fff',ink:'#20372d',muted:'#66796e',line:'#dfece2',primary:'#285b4a',secondary:'#548d67',accent:'#f4c95d'},
    midnight:{bg:'#f4f3fb',surface:'#fff',ink:'#28243e',muted:'#706b88',line:'#e5e1f1',primary:'#29264f',secondary:'#7064c8',accent:'#f4cb67'}
  };
  const darkPalettes = {
    carnival:['#171323','#211b31','#f4efff','#bdb4ce','#40364f','#49308b','#a78bfa','#ffd166'],
    ocean:['#101c27','#172b39','#eaf7ff','#a8c2d2','#2c4557','#075985','#38bdf8','#ffc857'],
    sunset:['#24151e','#35202c','#fff0f3','#d1afbd','#523342','#9a3458','#fb7185','#ffbd59'],
    garden:['#142019','#1e3025','#effaf1','#b5c9ba','#344b3b','#285b4a','#6dbb86','#f4c95d'],
    midnight:['#171525','#24213a','#f4efff','#bdb6d6','#413b60','#29264f','#a78bfa','#f4cb67']
  };
  const setVars = values => Object.entries(values).forEach(([key,value]) => document.documentElement.style.setProperty(key,value));
  const applyPalette = value => {
    const name = Object.prototype.hasOwnProperty.call(palettes,value) ? value : 'carnival';
    const p = palettes[name], root = document.documentElement;
    root.dataset.palette = name;
    setVars({'--bg':p.bg,'--surface':p.surface,'--ink':p.ink,'--muted':p.muted,'--line':p.line,'--purple':p.primary,'--purple2':p.secondary,'--yellow':p.accent});
    write('rh-palette',name);
    if (root.dataset.theme === 'dark') {
      const v = darkPalettes[name];
      ['--bg','--surface','--ink','--muted','--line','--purple','--purple2','--yellow'].forEach((key,i)=>root.style.setProperty(key,v[i]));
    }
  };
  const applyTheme = mode => {
    const chosen = ['light','dark','system'].includes(mode) ? mode : 'system';
    const effective = chosen === 'system' ? (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : chosen;
    document.documentElement.dataset.theme = effective;
    document.documentElement.style.colorScheme = effective;
    write('rh-theme-mode',chosen);
    applyPalette(read('rh-palette','carnival'));
    return effective;
  };
  window.applyHangoutTheme = applyTheme;
  window.applyHangoutPalette = applyPalette;
  applyTheme(read('rh-theme-mode',read('rh-theme','system')));
  const systemPreference = window.matchMedia?.('(prefers-color-scheme: dark)');
  systemPreference?.addEventListener?.('change',()=>{if(read('rh-theme-mode',read('rh-theme','system'))==='system')applyTheme('system')});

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


/* Palette-aware components and complete light/dark surface coverage. */
(() => {
 const css=`
 html[data-theme="light"]{color-scheme:light}
 html[data-theme="dark"]{color-scheme:dark}
 html[data-palette] body{background:var(--bg);color:var(--ink)}
 html[data-palette] .topbar{background:linear-gradient(112deg,var(--purple),var(--purple2))}
 html[data-palette] .topbar .brand h1{color:var(--yellow)}
 html[data-palette] .btn.primary{background:var(--yellow);border-color:var(--yellow);color:#28213d}
 html[data-palette] .btn.dark,html[data-palette] .tab.active{background:var(--purple);border-color:var(--purple);color:#fff}
 html[data-palette] .nav.active{background:color-mix(in srgb,var(--purple2),transparent 86%);color:var(--purple)}
 html[data-palette] .eventhero{background:linear-gradient(120deg,var(--purple),var(--purple2))}
 html[data-palette] .stat .ico,html[data-palette] .datebox{background:color-mix(in srgb,var(--purple2),var(--surface) 88%);color:var(--purple)}
 html[data-palette] .bar i{background:var(--purple2)}
 html[data-theme="dark"] body{background:var(--bg)!important;color:var(--ink)!important}
 html[data-theme="dark"] :is(.sidebar,.stat,.panel,.event-card,.tab,.calendaritem,.login,.btn.light,.field input,.field select,.field textarea,input,select,textarea,.chat-shell,.chat-header,.chat-compose,.mobile-bottom-nav){background-color:var(--surface)!important;color:var(--ink)!important;border-color:var(--line)!important}
 html[data-theme="dark"] :is(h1,h2,h3,h4,strong,label,summary,.event-title,.line strong,.settings-help summary){color:var(--ink)}
 html[data-theme="dark"] :is(.sub,.muted,.field label,.meta,.stat small,.settings-note){color:var(--muted)}
 html[data-theme="dark"] a{color:#c3b6ff}
 html[data-theme="dark"] .topbar :is(h1,strong),html[data-theme="dark"] .eventhero h2{color:#fff}
 html[data-theme="dark"] :is(.nav:hover,.nav.active,.stat .ico,.datebox,.pill,.chip){background:#332a5c;color:#f1eefc}
 html[data-theme="dark"] .nav{color:var(--muted)}
 html[data-theme="dark"] .nav.active{color:#fff}
 html[data-theme="dark"] .side-note{background:#3d3420;color:#ffe29a}
 html[data-theme="dark"] .pill.yellow{background:#4a3c10;color:#ffe29a}
 html[data-theme="dark"] .pill.green{background:#123d32;color:#8ff0cf}
 html[data-theme="dark"] :is(.redpill,.btn.danger){background:#4a1d2b;color:#ffb3c4}
 html[data-theme="dark"] .btn.primary{background:var(--yellow)!important;color:#241b49!important}
 html[data-theme="dark"] .tab.active{background:var(--purple2)!important;color:#fff!important}
 html[data-theme="dark"] .chat-scroll{background-color:#171323;background-image:radial-gradient(#b9afd31a 1px,transparent 1px)}
 html[data-theme="dark"] .chat-day span{background:#332a4b;color:#e9e2ff}
 html[data-theme="dark"] .msg{background:#282338;color:#f4efff;border-color:#49405e}
 html[data-theme="dark"] .msg.mine{background:#3a3155;color:#fff;border-color:#62558b}
 html[data-theme="dark"] .msg-sender{color:#c5b3ff}
 html[data-theme="dark"] .chat-pinned-banner,html[data-theme="dark"] .reply-preview,html[data-theme="dark"] .replying-to{background:#302943;color:#ddd4f4}
 html[data-theme="dark"] .chat-attach-btn,html[data-theme="dark"] .chat-reaction,html[data-theme="dark"] .chat-pin-action,html[data-theme="dark"] .chat-attachment-link{background:#29243b;color:#eee8ff;border-color:#49405e}
 html[data-theme="dark"] .invite-code-display,html[data-theme="dark"] .invite-prefill-field{background:#2a2444;border-color:#66558f}
 html[data-theme="dark"] .invite-code-display strong{color:#eee8ff}
 html[data-theme="dark"] .mobile-nav-item.active{background:#393052;color:#fff}
 html[data-theme="dark"] .sidebar-legal{background:var(--surface)}
 html[data-theme="dark"] .settings-alert-status{background:#173c33;color:#d5fff0}
 html[data-theme="dark"] .settings-icon{background:#332a5c}
 /* Expand the conversation to use the available space between the app header and composer. */
 .chat-shell{height:clamp(520px,calc(100dvh - 145px),920px);min-height:520px;max-height:none}
 /* Keep the chat canvas, bubbles and date separators tied to the active palette. */
 .chat-scroll{background-color:color-mix(in srgb,var(--bg),var(--surface) 38%)!important;background-image:none!important}
 .chat-scroll .msg{background:var(--surface)!important;color:var(--ink)!important;border-color:var(--line)!important}
 .chat-scroll .msg.mine{background:color-mix(in srgb,var(--purple2),var(--surface) 88%)!important;color:var(--ink)!important;border-color:color-mix(in srgb,var(--purple2),var(--line) 60%)!important}
 .chat-scroll .chat-day{position:relative!important;top:auto!important;z-index:1;display:flex;justify-content:center;margin:14px 0 16px;pointer-events:none}
 .chat-scroll .chat-day span{display:inline-flex;align-items:center;min-height:26px;padding:4px 12px;border:1px solid var(--line)!important;border-radius:999px;background:color-mix(in srgb,var(--purple2),var(--surface) 93%)!important;color:var(--ink)!important;font-size:11px;font-weight:800;line-height:1.2;box-shadow:0 1px 3px #17112612}
 .chat-header,.chat-compose{background:var(--surface)!important;color:var(--ink)}
 @media(max-width:760px){.chat-shell{height:calc(100dvh - 190px);min-height:360px}}
 @media(max-width:430px){.chat-shell{height:calc(100dvh - 180px);min-height:340px}}
 @media(max-height:620px) and (max-width:760px){.chat-shell{height:calc(100dvh - 150px);min-height:280px}}

 /* Global readability and touch-target system: consistent across palettes and breakpoints. */
 :root{
   --rh-font-xs:12px;--rh-font-sm:14px;--rh-font-base:16px;
   --rh-font-md:18px;--rh-font-lg:22px;--rh-font-xl:26px;
   --rh-icon-sm:18px;--rh-icon-md:22px;--rh-icon-lg:26px;
   --rh-touch-target:44px;
 }
 html body{font-size:var(--rh-font-base);line-height:1.5}
 html body :is(p,li,.sub,.muted,.meta,.empty,.line,.settings-alert-status){font-size:15px}
 html body :is(.nav,.sidebar .nav){font-size:16px!important;line-height:1.35;min-height:48px;padding:11px 12px;gap:12px}
 html body .nav span:first-child{width:24px;min-width:24px;font-size:23px;line-height:1;display:inline-grid;place-items:center}
 html body .sidebar-legal{font-size:13px}
 html body :is(.head h2,.eventhero h2){font-size:clamp(23px,2.3vw,28px);line-height:1.2}
 html body :is(.panel h3,.settings-title h3,.event-title){font-size:18px;line-height:1.3}
 html body :is(.stat strong,.stats .stat strong){font-size:27px;line-height:1.15}
 html body .stat .ico{width:40px;height:40px;font-size:24px;border-radius:12px}
 html body :is(.stat small,.sub,.meta,.pill,.chip,.eyebrow,.datebox small,.settings-note,.settings-alert-status){font-size:14px}
 html body .event-card{padding:18px}
 html body .event-card .event-title{font-size:18px}
 html body .event-card .chip{font-size:14px;padding:6px 10px}
 html body :is(.panel,.settings-section){padding:19px}
 html body :is(.btn,.formactions .btn){font-size:15px;min-height:44px;padding:10px 15px}
 html body .btn.small{font-size:14px;min-height:40px;padding:8px 12px}
 html body :is(.field label,.field input,.field select,.field textarea){font-size:15px}
 html body :is(.field input,.field select,.field textarea){min-height:44px;padding:11px 13px}
 html body .tab{font-size:14px;min-height:42px;padding:9px 13px}
 html body .settings-icon{width:46px;height:46px;flex-basis:46px;font-size:24px}
 html body .palette-swatches .swatch{width:34px;height:34px}
 html body .chat-header{padding:14px 17px}
 html body .chat-group-avatar{width:48px;height:48px;font-size:25px}
 html body .chat-header-copy strong{font-size:16px}
 html body .chat-header-copy span{font-size:13px}
 html body .chat-members-btn{width:44px;height:44px;font-size:25px}
 html body .chat-scroll .msg-text{font-size:15px;line-height:1.48}
 html body .chat-scroll .msg-sender{font-size:13px}
 html body .chat-scroll .msg-actions .msg-timestamp{font-size:11px!important;line-height:1.15}
 html body .chat-scroll .edited-label{font-size:11px}
 html body .chat-scroll .chat-day span{font-size:12px;min-height:28px;padding:5px 13px}
 html body .chat-send-form textarea{font-size:16px;line-height:1.4;min-height:46px;padding:12px 16px}
 html body .chat-send-btn{width:46px;height:46px;flex-basis:46px;font-size:21px}
 html body :is(.chat-attach-btn,.chat-reaction,.chat-pin-action,.chat-attachment-link){font-size:15px}
 html body :is(.mobile-nav-item,.mobile-bottom-nav .nav){font-size:13px}
 html body .mobile-nav-item :is(svg,i,.icon){width:23px;height:23px;font-size:23px}
 html body :is(button,a,[role="button"],input,select,textarea):focus-visible{outline-offset:3px}
 @media(max-width:760px){
   html body{font-size:16px}
   html body .nav{min-height:48px}
   html body .chat-shell{min-height:340px}
   html body .chat-scroll .msg{max-width:86%;padding:9px 11px 7px}
   html body .chat-send-form textarea{font-size:16px}
   html body :is(.panel,.settings-section){padding:16px}
   html body .event-card{padding:16px}
   html body .stat strong{font-size:25px}
 }
 @media(max-width:390px){
   html body .chat-scroll .msg-text{font-size:15px}
   html body .nav{font-size:15px!important}
   html body .event-card .event-title{font-size:17px}
 }
 #theme{display:none!important}
 `;
 document.head.insertAdjacentHTML('beforeend',`<style>${css}</style>`);
})();


/* Accessibility and interaction consistency baseline. */
(() => {
  const css = `
    :where(button,a,[role="button"],input,select,textarea,summary,[tabindex]):focus-visible {
      outline: 3px solid var(--yellow, #ffd34e) !important;
      outline-offset: 3px !important;
      box-shadow: 0 0 0 2px var(--purple, #30216e) !important;
    }
    :where(button,a,[role="button"],summary) { -webkit-tap-highlight-color: transparent; }
    :where(button,a,[role="button"],input,select,textarea) { touch-action: manipulation; }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        scroll-behavior: auto !important;
        animation-duration: .01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: .01ms !important;
      }
    }
    @media (forced-colors: active) {
      :where(button,a,[role="button"],input,select,textarea,summary):focus-visible {
        outline: 2px solid Highlight !important;
        outline-offset: 3px !important;
      }
      .pill, .chip, .tab.active, .nav.active { border: 1px solid CanvasText; }
    }
    @media (hover: none) and (pointer: coarse) {
      :where(button,a,[role="button"],summary) { min-height: 44px; }
    }
  `;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
})();


/* Layout integrity pass: prevent sidebar footer collisions and card content overflow. */
(() => {
  const css = `
    /* Sidebar: legal links occupy their own footer row and never sit over navigation. */
    html body .sidebar {
      box-sizing: border-box;
      min-width: 0;
      min-height: 0;
      height: calc(100dvh - 30px);
      max-height: calc(100dvh - 30px);
      overflow-x: hidden;
      overflow-y: auto;
      overscroll-behavior: contain;
      scrollbar-gutter: stable;
      align-items: stretch;
    }
    html body .sidebar > .nav,
    html body .sidebar > .btn,
    html body .sidebar > #close-menu {
      flex: 0 0 auto;
      min-width: 0;
      max-width: 100%;
    }
    html body .sidebar > .btn.out { width: 100%; }
    html body .sidebar-legal {
      position: static !important;
      inset: auto !important;
      z-index: auto !important;
      display: grid !important;
      grid-template-columns: minmax(0,1fr) auto minmax(0,1fr);
      align-items: center;
      justify-items: center;
      gap: 6px;
      flex: 0 0 auto;
      width: 100%;
      min-width: 0;
      margin: auto 0 0 !important;
      padding: 13px 4px calc(12px + env(safe-area-inset-bottom,0px)) !important;
      border-top: 1px solid var(--line);
      border-left: 0 !important;
      background: var(--surface);
      text-align: center;
      white-space: normal;
    }
    html body .sidebar-legal a {
      display: block;
      min-width: 0;
      max-width: 100%;
      padding: 4px 2px;
      overflow-wrap: anywhere;
      line-height: 1.3;
    }
    html body .sidebar-legal span { opacity: .55; }
    /* Cards and their children must be allowed to shrink inside CSS grid/flex layouts. */
    html body :is(.content,.panel,.stat,.event-card,.settings-section,.eventhero,.calendaritem,.chat-shell,.chat-panel) {
      min-width: 0;
      max-width: 100%;
    }
    html body :is(.panel,.stat,.event-card,.settings-section,.calendaritem) {
      overflow-wrap: anywhere;
    }
    html body :is(.stats,.columns,.formgrid) {
      min-width: 0;
    }
    html body .stats { grid-template-columns: repeat(4,minmax(0,1fr)); }
    html body .columns { grid-template-columns: minmax(0,1.4fr) minmax(0,.8fr); }
    html body .formgrid { grid-template-columns: repeat(2,minmax(0,1fr)); }
    html body :is(.panelhead,.event-top,.event-bottom,.row,.line,.settings-title,.formactions,.actions) {
      min-width: 0;
      flex-wrap: wrap;
    }
    html body :is(.panelhead > *, .event-top > *, .event-bottom > *, .row > *, .line > *, .settings-title > *) {
      min-width: 0;
      max-width: 100%;
      overflow-wrap: anywhere;
    }
    html body .event-top { align-items: flex-start; }
    html body .event-top > :first-child { flex: 1 1 150px; }
    html body .event-top > :last-child { flex: 0 1 auto; }
    html body .event-bottom { align-items: center; }
    html body .line { justify-content: space-between; }
    html body .line > :first-child { flex: 1 1 130px; }
    html body .line > :last-child { flex: 0 1 auto; text-align: right; }
@media (max-width: 540px) { html body :is(.rh-member-row, .rh-leaderboard-row) > :first-child { flex: 0 0 auto; } }
    html body :is(.panelhead h3,.settings-title h3,.event-title,.meta,.sub,.muted,.chip,.pill) {
      overflow-wrap: anywhere;
      word-break: normal;
    }
    html body :is(.btn,a,[role="button"]) { max-width: 100%; }
    html body .formactions > * { min-width: 0; }
    html body .calendaritem {
      grid-template-columns: 55px minmax(0,1fr) auto;
    }
    html body .calendaritem > * { min-width: 0; }
    html body .table-wrap, html body .overflow-table { max-width: 100%; overflow-x: auto; }
    /* Sharper hierarchy and consistent card rhythm without changing product behaviour. */
    html body :is(.panel,.settings-section) {
      border-radius: 20px;
      border-color: color-mix(in srgb,var(--line),var(--purple2) 7%);
      box-shadow: 0 5px 20px color-mix(in srgb,var(--ink),transparent 94%);
    }
    html body .panelhead { padding-bottom: 10px; border-bottom: 1px solid var(--line); }
    html body .panelhead h3 { line-height: 1.3; }
    html body .stat { display: flex; flex-direction: column; align-items: flex-start; gap: 5px; }
    html body .stat strong { overflow-wrap: anywhere; }
    html body .event-card { border-color: var(--line); }
    html body :is(.field input,.field select,.field textarea) { min-width: 0; max-width: 100%; }
    @media(max-width:850px) {
      html body .sidebar {
        height: 100dvh;
        max-height: 100dvh;
        min-height: 0;
      }
      html body .stats { grid-template-columns: repeat(2,minmax(0,1fr)); }
      html body .columns { grid-template-columns: minmax(0,1fr); }
    }
    @media(max-width:760px) {
      html body .sidebar {
        position: fixed !important;
        inset: 0 auto 0 0 !important;
        width: min(300px,86vw) !important;
        height: 100dvh !important;
        max-height: 100dvh !important;
        min-height: 0 !important;
        padding: 12px 12px calc(8px + env(safe-area-inset-bottom,0px)) !important;
        overflow-x: hidden !important;
        overflow-y: auto !important;
        flex-direction: column !important;
        align-items: stretch !important;
      }
      html body .sidebar-legal {
        grid-template-columns: minmax(0,1fr) auto minmax(0,1fr);
        margin-top: auto !important;
        padding-bottom: calc(12px + env(safe-area-inset-bottom,0px)) !important;
      }
      html body .stats { grid-template-columns: repeat(2,minmax(0,1fr)); }
      html body .formgrid { grid-template-columns: minmax(0,1fr); }
      html body .calendaritem { grid-template-columns: 48px minmax(0,1fr); }
      html body .calendaritem > .pill { grid-column: 2; justify-self: start; }
      html body :is(.panelhead,.event-top,.event-bottom,.row,.line) { align-items: flex-start; }
      html body .line > :last-child { text-align: left; }
    }
    @media(max-width:360px) {
      html body .stats { grid-template-columns: minmax(0,1fr); }
      html body .sidebar-legal { gap: 3px; font-size: 12px; }
    }
    html[data-theme="dark"] body :is(.panel,.settings-section,.event-card,.stat) {
      box-shadow: 0 5px 20px #0003;
    }
    @media(prefers-reduced-motion:no-preference) {
      html body :is(.panel,.settings-section,.stat) { transition: border-color .16s ease, box-shadow .16s ease; }
      html body .panel:hover { border-color: color-mix(in srgb,var(--purple2),var(--line) 65%); }
    }
/* Chat media picker and upload-state affordances. */
.chat-attach-btn{
  width:42px;height:42px;flex:0 0 42px;display:grid;place-items:center;
  border:1px solid var(--line);border-radius:50%;background:var(--bg);
  color:var(--ink);font-size:25px;line-height:1;cursor:pointer;
}
.chat-attach-btn:hover:not(:disabled){border-color:var(--purple2);color:var(--purple2)}
.chat-attach-btn:disabled,.chat-attach-btn[aria-disabled=true]{opacity:.4;cursor:not-allowed}
.chat-selected-attachment:empty{display:none}
.chat-selected-attachment{
  display:flex;align-items:center;justify-content:space-between;gap:8px;
  padding:7px 10px;margin:0 0 7px;border:1px solid var(--line);
  border-radius:10px;background:var(--bg);color:var(--muted);font-size:12px;
}
.chat-selected-attachment span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.chat-remove-attachment{
  width:28px;height:28px;flex:0 0 28px;border:0;border-radius:50%;
  background:transparent;color:var(--muted);font-size:20px;cursor:pointer;
}
.chat-remove-attachment:hover{background:var(--line);color:var(--ink)}
.chat-upload-status{display:flex;align-items:center;gap:10px;padding:7px 10px;margin:0 0 7px;border:1px solid var(--line);border-radius:9px;background:var(--bg);color:var(--muted);font-size:12px}
.chat-upload-status[hidden]{display:none!important}
.chat-upload-status progress{width:92px;height:7px;flex:0 0 92px;accent-color:var(--purple2)}
.chat-upload-status.error{border-color:#c94b4b;color:#c94b4b}
.chat-send-btn:disabled{opacity:.45;cursor:wait}
.chat-attachment-link img[hidden]{display:none!important}
.chat-selected-attachment{display:block;padding:9px 10px 6px;border-radius:13px}
.chat-selection-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:9px;color:var(--ink);font-size:13px}
.chat-selection-head button{border:0;background:transparent;color:var(--purple2);font:inherit;font-weight:800;padding:7px;min-height:36px}
.chat-selection-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:7px}
.chat-selection-tile{position:relative;aspect-ratio:1;min-width:0;border-radius:9px;overflow:hidden;background:var(--line)}
.chat-selection-tile img{display:block;width:100%;height:100%;object-fit:cover}
.chat-selection-number{position:absolute;left:5px;top:5px;display:grid;place-items:center;width:23px;height:23px;border:2px solid #fff;border-radius:50%;background:#128c7e;color:#fff;font-size:12px;font-weight:800;box-shadow:0 1px 4px #0005}
.chat-selection-tile button{position:absolute;right:4px;top:4px;width:25px;height:25px;border:1px solid #ffffffaa;border-radius:50%;background:#171717b8;color:#fff;font-size:19px;line-height:1;display:grid;place-items:center}
.chat-selection-hint{margin:7px 0 0;color:var(--muted);font-size:11px}
@media(max-width:390px){.chat-selection-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
  `;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
})();


(() => {
  const css = `
/* WhatsApp-style group information, shared media and image viewer. */
.chat-header-open{display:flex;align-items:center;gap:11px;flex:1;min-width:0;padding:0;border:0;background:transparent;color:inherit;text-align:left;cursor:pointer}
.chat-header-open:focus-visible{outline:3px solid #25d366;outline-offset:4px;border-radius:12px}
.chat-header-open .chat-header-copy{display:grid;gap:2px;min-width:0}
.chat-header-open .chat-header-copy strong{font-size:15px}
.chat-header-open .chat-header-copy span{font-size:12px;color:var(--muted)}
.chat-header-tools{margin-left:auto}
.chat-media-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px;width:min(280px,100%);margin-top:7px;overflow:hidden;border-radius:9px}
.chat-media-grid .chat-attachment-link{position:relative;display:block;width:100%;min-width:0;aspect-ratio:1;margin:0;padding:0;border:0;border-radius:0;background:#111;overflow:hidden}
.chat-media-grid .chat-attachment-link img{display:block;width:100%;height:100%;max-width:none!important;max-height:none!important;object-fit:cover}
.chat-attachment-link.single{position:relative;display:block;width:fit-content;max-width:100%;margin-top:7px;padding:0;border:0;border-radius:9px;background:#111;overflow:hidden}
.chat-attachment-link.single img{display:block;width:auto;max-width:min(280px,100%)!important;max-height:240px!important;object-fit:cover}
.chat-media-more{position:absolute;inset:0;display:grid;place-items:center;background:#0008;color:#fff;font-size:25px;font-weight:800}
.chat-info-shell{max-width:760px;margin:0 auto;border:1px solid var(--line);border-radius:18px;background:var(--surface);box-shadow:var(--shadow);overflow:hidden}
.chat-info-header{display:flex;align-items:center;gap:13px;padding:15px 18px;border-bottom:1px solid var(--line)}
.chat-info-header h2{font-size:21px;margin:0}
.chat-info-back{width:42px;height:42px;flex:0 0 42px;border:0;border-radius:50%;background:transparent;color:var(--ink);font-size:30px;line-height:1}
.chat-info-back:hover{background:var(--bg)}
.chat-info-tabs{display:flex;gap:4px;padding:9px 12px;border-bottom:1px solid var(--line);overflow-x:auto}
.chat-info-tab{flex:1 0 auto;min-height:42px;padding:8px 13px;border:0;border-radius:9px;background:transparent;color:var(--muted);font-weight:800;white-space:nowrap}
.chat-info-tab span{margin-left:3px;font-size:11px;opacity:.75}
.chat-info-tab.active{background:#e9f7f1;color:#075e54}
.chat-info-overview{max-width:590px;margin:0 auto;padding:18px}
.chat-info-hero{text-align:center;padding:18px 10px 20px}
.chat-info-group-avatar{display:grid;place-items:center;width:92px;height:92px;margin:0 auto 12px;border-radius:50%;background:#dff4eb;font-size:43px}
.chat-info-hero h2{font-size:24px;margin:0 0 4px}
.chat-info-hero p{margin:0;color:var(--muted);font-size:13px}
.chat-info-shortcuts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin:4px 0 18px}
.chat-info-shortcuts button{display:grid;justify-items:center;gap:3px;min-width:0;padding:12px 5px;border:1px solid var(--line);border-radius:13px;background:var(--surface);color:var(--ink)}
.chat-info-shortcuts button span{font-size:19px}
.chat-info-shortcuts button strong{font-size:18px}
.chat-info-shortcuts button small{font-size:11px;color:var(--muted)}
.chat-info-section{padding:17px 18px;border-top:1px solid var(--line)}
.chat-info-section-heading{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}
.chat-info-section-heading h3{font-size:15px}
.chat-info-section-heading>span{font-size:12px;color:var(--muted)}
.chat-info-section-heading button{border:0;background:transparent;color:#087e68;font-weight:800;padding:7px}
.chat-info-member{display:flex;align-items:center;gap:11px;min-height:58px;padding:7px 0;border-bottom:1px solid var(--line)}
.chat-info-member:last-child{border-bottom:0}
.chat-info-member-avatar{display:grid;place-items:center;width:40px;height:40px;flex:0 0 40px;border-radius:50%;background:var(--bg);font-size:20px}
.chat-info-member-name{display:grid;gap:1px;flex:1;min-width:0}
.chat-info-member-name strong{font-size:14px;overflow-wrap:anywhere}
.chat-info-member-name small{font-size:11px;color:var(--muted)}
.chat-info-role{font-size:11px;color:var(--muted);white-space:nowrap}
.chat-info-media-preview{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
.chat-info-media-preview button,.chat-info-media-item{position:relative;display:block;min-width:0;aspect-ratio:1;padding:0;border:0;border-radius:8px;background:var(--bg);overflow:hidden}
.chat-info-media-preview img,.chat-info-media-item img{display:block;width:100%;height:100%;object-fit:cover}
.chat-info-media-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
.chat-info-media-item span{position:absolute;left:0;right:0;bottom:0;padding:18px 6px 5px;background:linear-gradient(transparent,#0009);color:#fff;text-align:left;font-size:10px}
.chat-info-empty{padding:30px 12px;text-align:center;color:var(--muted);font-size:13px}
.chat-info-settings>h3{margin-bottom:5px}
.chat-info-settings>.sub{margin-bottom:14px}
.chat-info-settings .chat-info-section{padding-left:0;padding-right:0}
.chat-image-viewer[hidden]{display:none!important}
.chat-image-viewer{position:fixed;inset:0;z-index:1000;display:grid;grid-template-columns:minmax(42px,1fr) minmax(0,min(1000px,84vw)) minmax(42px,1fr);align-items:center;gap:10px;padding:58px 16px 24px;background:#080d10f5;color:#fff}
.chat-image-viewer figure{display:grid;justify-items:center;gap:12px;min-width:0;max-width:100%;max-height:100%;margin:0}
.chat-image-viewer figure img{display:block;max-width:100%;max-height:calc(100dvh - 135px);object-fit:contain}
.chat-image-viewer figcaption{display:flex;flex-direction:column;align-items:center;gap:4px;color:#d8e0e4;font-size:12px;text-align:center}
.chat-viewer-close{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));right:14px;width:44px;height:44px;border:0;border-radius:50%;background:#ffffff1a;color:#fff;font-size:29px}
.chat-viewer-nav{width:44px;height:54px;justify-self:center;border:0;border-radius:12px;background:#ffffff18;color:#fff;font-size:36px;line-height:1}
.chat-viewer-nav:disabled{opacity:.2}
body.chat-viewer-open{overflow:hidden}
html[data-theme=dark] .chat-info-tab.active{background:#173b33;color:#b9f1dd}
html[data-theme=dark] .chat-info-group-avatar{background:#263e38}
@media(max-width:600px){
 .chat-info-shell{border-radius:14px}
 .chat-info-overview{padding:12px}
 .chat-info-section{padding:14px 13px}
 .chat-info-media-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
 .chat-image-viewer{grid-template-columns:34px minmax(0,1fr) 34px;gap:4px;padding:58px 6px 20px}
 .chat-viewer-nav{width:34px;height:46px;font-size:28px}
 .chat-image-viewer figure img{max-height:calc(100dvh - 125px)}
}
  `;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
})();



(() => {
  const css = `
/* Chat reliability and responsive layout guardrails. */
.chat-shell{width:100%;max-width:100%;min-width:0}
.chat-header-open{display:flex;align-items:center;flex:1 1 auto;gap:10px;min-width:0;min-height:44px;padding:0;border:0;background:transparent;color:inherit;text-align:left;cursor:pointer}
.chat-header-open:focus-visible{outline:3px solid var(--purple2);outline-offset:3px;border-radius:10px}
.chat-header-copy{min-width:0;flex:1 1 auto}
.chat-header-copy strong,.chat-header-copy span{display:block;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.chat-header-tools{flex:0 0 auto;min-width:0}
.chat-scroll{overflow-anchor:auto}
.chat-compose{position:relative;bottom:auto;flex:0 0 auto;min-width:0}
.chat-send-form{min-width:0}
.chat-send-form textarea{font-size:16px;resize:none;overflow-y:auto}
.chat-attach-btn,.chat-emoji-toggle{display:grid;place-items:center;width:44px;min-width:44px;height:44px;min-height:44px;flex:0 0 44px}
.chat-send-btn{width:44px;min-width:44px;height:44px;min-height:44px;flex:0 0 44px}
.chat-send-btn:disabled,.chat-attach-btn:disabled{opacity:.55;cursor:not-allowed;transform:none}
.chat-info-shell{width:100%;max-width:760px;min-width:0;margin-inline:auto}
.chat-info-tabs{overscroll-behavior-x:contain;scrollbar-width:thin}
.chat-info-overview,.chat-info-section,.chat-info-media-grid{min-width:0}
@media(max-width:760px){
  .chat-shell{height:min(760px,calc(100dvh - 210px));min-height:320px;max-height:760px}
  .chat-header{gap:8px;padding:10px 12px}
  .chat-info-overview{padding:12px}
  .chat-info-section{padding:14px 13px}
  .chat-info-tab{min-height:44px}
  .chat-send-form{gap:6px}
  .chat-attach-btn,.chat-emoji-toggle{width:42px;min-width:42px;height:42px;min-height:42px;flex-basis:42px}
  .chat-send-btn{width:44px;min-width:44px;height:44px;flex-basis:44px}
}
@media(max-height:620px) and (max-width:760px){
  .chat-shell{height:calc(100dvh - 155px);min-height:250px}
}
@media(prefers-reduced-motion:reduce){
  .chat-header-open,.chat-send-btn{transition:none}
}

  `;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
})();
