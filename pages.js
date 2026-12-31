let boardGame = '', boardYear = '';
const AVATARS = ['🎲', '🎉', '🍕', '🦊', '🐼', '🦁', '🎧', '⚽', '🌴', '🃏'];
const avatar = n => data.profiles?.[n]?.avatar || '🙂';
const displayMemberName = value => String(value).toLowerCase().replace(/(^|[\s'-])([a-z])/g, (_, prefix, letter) => prefix + letter.toUpperCase());
const options = (list, now, all) => (all ? `<option value="">${all}</option>` : '') + list.map(x => `<option ${String(x) === now ? 'selected' : ''}>${esc(x)}</option>`).join('');
const heading = (title, sub) => `<div class="head"><div><h2>${title}</h2><p class="sub">${sub}</p></div></div>`;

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
    + rows.map((r, i) => line(`<strong>${r.wins ? ['🥇', '🥈', '🥉'][i] || i + 1 + '.' : ''} ${avatar(r.n)} ${esc(displayMemberName(r.n))}</strong>`, `<span><span class="pill">${r.wins} wins</span> <span class="pill">${r.attended} attended</span></span>`)).join('') + '</section>';
}

const foodNotesFor = n => {
  const p = data.profiles?.[n] || {};
  return [
    'Allergies: ' + (p.allergies || 'Not provided'),
    'Food preferences: ' + (p.foodPreferences || 'Not provided'),
    ...(p.diet ? ['Unsorted previous food note: ' + p.diet] : [])
  ].map(esc).join(' · ');
};

function legacyProfilePage() {
  const mine = data.profiles?.[data.me] || {}, s = statsFor(data.me, '');
  const legacy = mine.diet ? '<div class="legacy-food-note"><strong>Unsorted previous food note</strong><p>' + esc(mine.diet) + '</p><small>This older combined note has not been classified. Review it and move each detail into the correct field; nothing has been assumed to be an allergy.</small></div>' : '';
  return '<div class="head"><div><h2>My profile</h2><p class="sub">Your personal details shared with this group.</p></div><button type="button" class="btn primary small" data-profile-edit>✎ Edit profile</button></div>'
    + '<section class="panel"><strong>' + avatar(data.me) + ' ' + esc(data.me) + '</strong>' + line('Username', '<strong>' + esc(data.me) + '</strong>')
    + line('Allergies', '<strong>' + esc(mine.allergies || 'Not provided') + '</strong>')
    + line('Food preferences', '<strong>' + esc(mine.foodPreferences || 'Not provided') + '</strong>') + legacy
    + line('Events attended', s.attended) + line('Game wins', s.wins)
    + '<form data-type="profile_update" data-id="" id="profile-edit-form" hidden><div class="field"><label for="profile-username">Username</label><input id="profile-username" name="label" value="' + esc(data.me) + '" minlength="2" maxlength="24" required></div>'
    + '<div class="field"><label for="profile-allergies">Allergies</label><textarea id="profile-allergies" name="allergies" maxlength="200" placeholder="List food allergies, or leave blank">' + esc(mine.allergies || '') + '</textarea></div>'
    + '<div class="field"><label for="profile-food-preferences">Food preferences</label><textarea id="profile-food-preferences" name="foodPreferences" maxlength="200" placeholder="Dietary preferences, foods you avoid, or preferences">' + esc(mine.foodPreferences || '') + '</textarea></div>'
    + (mine.diet ? '<div class="field legacy-food-note"><label><input type="checkbox" name="legacyFoodNoteReviewed" value="yes"> I have reviewed and sorted the old combined note above. Clear the unsorted note after saving.</label></div>' : '')
    + '<div class="field"><label for="profile-avatar">Avatar</label><select id="profile-avatar" name="avatar">' + options(AVATARS, mine.avatar) + '</select></div>'
    + '<div class="formactions"><button class="btn primary" type="submit">Save profile</button><button class="btn light" type="button" data-profile-cancel>Cancel</button></div></form></section>';
}

function profilePage() {
  return '<div id="rh-react-profile-root"><p class="sub" role="status">Loading your profile…</p></div>';
}

let chatReplyTo = '';
let chatWasOpen = false;
let chatSelectedFiles = [];
const chatPreviewUrls = new Map();
let chatSelectedGroup = '';
function chatPreviewUrl(file) {
  if (!chatPreviewUrls.has(file)) chatPreviewUrls.set(file, URL.createObjectURL(file));
  return chatPreviewUrls.get(file);
}
function releaseChatPreviewUrl(file) {
  const url = chatPreviewUrls.get(file);
  if (url) URL.revokeObjectURL(url);
  chatPreviewUrls.delete(file);
}
function chatSelectionMarkup() {
  if (!chatSelectedFiles.length) return '';
  const tiles = chatSelectedFiles.map((file, index) =>
    '<div class="chat-selection-tile"><img src="' + esc(chatPreviewUrl(file)) + '" alt="' + esc(file.name) + '"><span class="chat-selection-number">' + (index + 1) + '</span><button type="button" data-chat-remove-selected="' + index + '" aria-label="Remove ' + esc(file.name) + '">×</button></div>'
  ).join('');
  return '<div class="chat-selection-head"><strong>' + chatSelectedFiles.length + ' ' + (chatSelectedFiles.length === 1 ? 'image' : 'images') + ' selected</strong><button type="button" data-chat-clear-selection>Clear all</button></div><div class="chat-selection-grid">' + tiles + '</div><p class="chat-selection-hint">Tap + to add more images</p>';
}
let chatUploadInProgress = false;
function setChatUploadControlsBusy(busy, root = document) {
  chatUploadInProgress = !!busy;
  const form = root.querySelector('form[data-type="chat_send"]');
  const sendButton = form?.querySelector('.chat-send-btn');
  const attachButton = form?.querySelector('.chat-attach-btn');
  if (sendButton) {
    sendButton.disabled = chatUploadInProgress;
    sendButton.setAttribute('aria-busy', String(chatUploadInProgress));
  }
  if (attachButton) {
    attachButton.disabled = chatUploadInProgress;
    attachButton.setAttribute('aria-disabled', String(chatUploadInProgress));
  }
}
let chatUploadStatus = { message: '', percent: null, error: false };
let chatUploadStatusTimer = null;
const chatTime = p => {
  const raw = p?.at;
  if (raw === null || raw === undefined || raw === '') return 0;
  const numeric = Number(raw);
  if (Number.isFinite(numeric) && numeric > 0) {
    // Accept both Unix seconds and JavaScript milliseconds.
    return numeric < 1e12 ? numeric * 1000 : numeric;
  }
  const parsed = Date.parse(raw);
  return Number.isFinite(parsed) ? parsed : 0;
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
function legacyChatPage() {
  const messages = data.chat || [];
  const members = data.members || [];
  const pinnedMessages = messages.filter(p => (data.chatPinned || []).includes(p.id));
  const chatImageGroups = new Map();
  for (let i = 0; i < messages.length;) {
    const first = messages[i];
    if (!first.attachment?.id || first.attachment?.unavailable || first.deleted) { i++; continue; }
    const group = [first]; let j = i + 1;
    while (j < messages.length) {
      const previous = group[group.length - 1], next = messages[j], gap = chatTime(next) - chatTime(previous);
      if (!next.attachment?.id || next.deleted || next.n !== first.n || chatDay(next) !== chatDay(first) || gap < 0 || gap > 120000) break;
      group.push(next); j++;
    }
    group.forEach(item => chatImageGroups.set(item.id, group));
    i = j;
  }
  const reactions = ['👍', '❤️', '😂', '😮', '🎉'];
  const quote = p => {
    const original = messages.find(x => x.id === p.replyTo);
    if (!original) return '';
    const preview = original.text || (original.attachment?.name ? '📷 ' + original.attachment.name : original.attachment?.id ? '📷 Image' : 'Message');
    return `<button type="button" class="reply-preview" data-chat-jump="${esc(original.id)}"><strong>${esc(original.n)}</strong><span>${esc(preview.slice(0, 110))}${preview.length > 110 ? '…' : ''}</span></button>`;
  };
  const replying = messages.find(p => p.id === chatReplyTo);
  const replyingPreview = replying ? (replying.text || (replying.attachment?.name ? '📷 ' + replying.attachment.name : replying.attachment?.id ? '📷 Image' : 'Message')) : '';
  const selectedAttachmentMarkup = chatSelectionMarkup();
  let previousDay = '', previousSender = '', previousTime = 0;
  const rows = messages.map((p, i) => {
    const imageGroup = chatImageGroups.get(p.id) || [p];
    const mine = p.n === data.me, time = chatTime(p), day = chatDay(p);
    const sameGroup = p.n === previousSender && day === previousDay && time && previousTime && time - previousTime < 300000;
    const next = messages[i + 1], nextTime = next ? chatTime(next) : 0;
    const continues = !!next && next.n === p.n && chatDay(next) === day && time && nextTime && nextTime - time < 300000;
    const until = time + 900000;
    const dateLabel = day !== previousDay ? `<div class="chat-day"><span>${esc(day)}</span></div>` : '';
    const face = sameGroup ? '<span class="chat-avatar-spacer" aria-hidden="true"></span>' : `<span class="chat-avatar" aria-label="${esc(p.n)}">${esc(avatar(p.n))}</span>`;
    const sender = !mine && !sameGroup ? `<div class="msg-sender">${esc(p.n)}</div>` : '';
    const stamp = time ? new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
    const pinned = (data.chatPinned || []).includes(p.id);
    const attachment = p.attachment?.id && imageGroup[0].id === p.id ? (imageGroup.length > 1
      ? `<div class="chat-media-grid count-${Math.min(4, imageGroup.length)}" aria-label="${imageGroup.length} shared images">${imageGroup.slice(0, 4).map((item, index) => `<button type="button" class="chat-attachment-link" data-chat-attachment="${esc(item.attachment.id)}" data-chat-gallery="${esc(JSON.stringify(imageGroup.map(image => image.attachment.id)))}" aria-label="Open image ${index + 1} of ${imageGroup.length}"><img data-chat-thumb="${esc(item.attachment.id)}" alt="Shared image ${index + 1}" loading="lazy"><span class="chat-thumb-fallback" hidden>Image unavailable. Tap to retry</span>${index === 3 && imageGroup.length > 4 ? `<span class="chat-media-more">+${imageGroup.length - 4}</span>` : ''}</button>`).join('')}</div>`
      : `<button type="button" class="chat-attachment-link single" data-chat-attachment="${esc(p.attachment.id)}" data-chat-gallery="${esc(JSON.stringify([p.attachment.id]))}" aria-label="Open image ${esc(p.attachment.name || 'attachment')}"><img data-chat-thumb="${esc(p.attachment.id)}" alt="${esc(p.attachment.name || 'Chat image')}" loading="lazy"><span class="chat-thumb-fallback" hidden>Image unavailable. Tap to retry</span></button>`) : '';
    const reactionBar = !p.deleted ? reactions.map(emoji => { const users = p.reactions?.[emoji] || []; return `<button type="button" class="chat-reaction ${users.includes(data.me) ? 'selected' : ''}" data-chat-react="${esc(p.id)}" data-emoji="${emoji}" aria-label="React ${emoji}">${emoji}${users.length ? ' ' + users.length : ''}</button>`; }).join('') : '';
    const attachmentStamp = p.attachment?.id && stamp ? `<div class="msg-attachment-meta"><small class="msg-timestamp" aria-label="Sent at ${esc(stamp)}">${stamp}</small></div>` : '';
    const pinButton = data.host && !p.deleted ? `<button type="button" class="chat-pin-action" data-chat-pin="${esc(p.id)}">${pinned ? '📌 Unpin' : '📌 Pin'}</button>` : '';
    const editButton = mine && !p.deleted && Date.now() < until ? `<button type="button" data-chat-edit="${esc(p.id)}">Edit</button>` : '';
    const replyButton = !p.deleted ? `<button type="button" data-chat-reply="${esc(p.id)}">Reply</button>` : '';
    const deleteButton = !p.deleted && (mine || data.host) ? `<button type="button" class="danger" data-chat-delete="${esc(p.id)}">Delete</button>` : '';
    const editForm = mine && !p.deleted && Date.now() < until ? `<details class="pen" data-until="${until}"><summary>Edit message</summary>${form('chat_save', '', `<input type="hidden" name="ref" value="${esc(p.id)}"><input name="text" aria-label="Edit message" value="${esc(p.text)}" required>`, 'Save')}</details>` : '';
    previousDay = day; previousSender = p.n; previousTime = time;
    return dateLabel + `<div class="chat-row ${mine ? 'outgoing' : 'incoming'} ${sameGroup ? 'grouped' : 'group-start'} ${continues ? 'group-continues' : 'group-end'}">
      ${mine ? '' : face}
      <article class="msg${mine ? ' mine' : ''}${sameGroup ? ' grouped' : ''}" id="chat-${esc(p.id)}" data-chat-message tabindex="0" aria-label="Message from ${esc(p.n)}">
        ${sender}
        ${quote(p)}
        <div class="msg-text">${p.deleted ? '<em class="deleted-message">This message was deleted</em>' : esc(p.text) + (p.edited ? ' <small class="edited-label">edited</small>' : '')}${!p.attachment?.id && stamp ? ` <small class="msg-timestamp" aria-label="Sent at ${esc(stamp)}">${stamp}</small>` : ''}</div>
        ${!p.deleted && !p.attachment?.unavailable ? attachment : ''}${p.attachment?.unavailable ? '<div class="chat-attachment-unavailable" role="status">Image no longer available in Google Drive</div>' : !p.deleted ? attachmentStamp : ''}
        ${reactionBar ? `<div class="chat-reaction-bar" aria-label="Add a reaction">${reactionBar}</div>` : ''}
        <div class="msg-actions"><span class="swipe-reply-label" aria-hidden="true">↪ Reply</span></div>
        ${editForm}
        <div class="chat-context-menu" role="group" aria-label="Message actions">${editButton}${replyButton}${deleteButton}${pinButton}</div>
      </article>
      ${mine ? '<span class="chat-avatar-spacer" aria-hidden="true"></span>' : ''}
    </div>`;
  }).join('');
  const attachmentControl = data.hasDrive
    ? `<button type="button" class="chat-attach-btn" data-chat-attach aria-label="Attach images" title="Attach images" ${chatUploadInProgress ? 'disabled aria-disabled="true"' : ''}>＋</button><input id="chat-attachment" type="file" accept="image/*,.heic,.heif" multiple hidden>`
    : '<button type="button" class="chat-attach-btn" data-chat-drive-needed aria-disabled="true" aria-label="Attachments unavailable" title="The group host must connect Google Drive before attachments can be uploaded">＋</button>';
  return `<section class="chat-shell">
    <header class="chat-header">
      <button type="button" class="chat-header-open" data-action="page" data-page="chat-info" aria-label="Open ${esc(groupName())} group information"><span class="chat-group-avatar" aria-hidden="true">👥</span><span class="chat-header-copy"><strong>${esc(groupName())}</strong><span>${members.length} ${members.length === 1 ? 'member' : 'members'} · Tap for group info</span></span></button>
      <div class="chat-header-tools"><details class="chat-settings"><summary aria-label="Search chat" title="Search chat">⌕</summary><div class="chat-settings-panel"><label for="chat-search">Search messages</label><input type="search" id="chat-search" placeholder="Search messages…" aria-label="Search messages"></div></details></div>
    </header>
    ${pinnedMessages.length ? `<div class="chat-pinned-banner">📌 <strong>Pinned:</strong> ${pinnedMessages.map(p => `<button type="button" data-chat-jump="${esc(p.id)}">${esc(p.n)}: ${esc((p.text || p.attachment?.name || "Image").slice(0, 70))}</button>`).join("")}</div>` : ''}
    <div id="chat-scroll" class="chat-scroll" aria-label="Group chat messages" aria-live="polite" aria-relevant="additions text">
      ${rows || emptyState('Start the conversation','Messages sent here are visible to everyone in this group. Write the first message to get things moving.','<button type="button" class="btn primary small" data-action="focus-chat-compose">Write a message</button>')}
    </div>
    <div id="chat-attachment-preview" class="chat-attachment-preview"></div>
    <div class="chat-compose">
      ${replying ? `<div class="replying-to"><div><strong>Replying to ${esc(replying.n)}</strong><span>${esc(replyingPreview.slice(0, 110))}${replyingPreview.length > 110 ? '…' : ''}</span></div><button type="button" class="chat-cancel-reply" data-chat-cancel aria-label="Cancel reply">×</button></div>` : ''}
      <form data-type="chat_send" data-id="" class="chat-send-form">
        <input type="hidden" name="replyTo" value="${esc(chatReplyTo)}">
        ${attachmentControl}
        <div class="chat-emoji-wrap">
          <button type="button" class="chat-emoji-toggle" data-chat-emoji-toggle aria-label="Open emoji picker" aria-expanded="false" title="Emoji">😊</button>
          <div class="chat-emoji-picker" data-chat-emoji-picker hidden aria-label="Emoji picker">
            <div class="chat-emoji-categories" role="tablist" aria-label="Emoji categories">${chatEmojiTabs}</div>
            <div class="chat-emoji-grid" data-chat-emoji-grid role="group" aria-label="Popular emojis">${chatInitialEmoji}</div>
          </div>
        </div>
        <textarea id="chat-compose-input" name="text" rows="1" maxlength="300" enterkeyhint="enter" placeholder="Message the group…" aria-label="Message the group"></textarea>
        <button class="chat-send-btn" type="submit" aria-label="Send message" title="Send message" ${chatUploadInProgress ? 'disabled aria-busy="true"' : ''}>➤</button>
      </form>
      <div id="chat-selected-attachment" class="chat-selected-attachment" aria-live="polite">${selectedAttachmentMarkup}</div>
      <div id="chat-upload-status" class="chat-upload-status${chatUploadStatus.error ? ' error' : ''}" role="status" aria-live="polite" ${chatUploadStatus.message ? '' : 'hidden'}><span data-chat-upload-message>${esc(chatUploadStatus.message)}</span><progress data-chat-upload-progress max="100" value="${chatUploadStatus.percent ?? 0}" ${chatUploadStatus.percent === null ? 'hidden' : ''}></progress></div>
      <div class="chat-compose-hint"><span class="chat-hint-desktop">Enter for a new line · Ctrl/⌘ + Enter to send</span><span class="chat-hint-mobile">Return for a new line · Tap send to send</span></div>
    </div>
  </section>`;
}

function chatMessageModels() {
  const messages = data.chat || [], pinnedIds = data.chatPinned || [], imageGroups = new Map();
  for (let i = 0; i < messages.length;) {
    const first = messages[i];
    if (!first.attachment?.id || first.attachment?.unavailable || first.deleted) { i++; continue; }
    const group = [first]; let j = i + 1;
    while (j < messages.length) {
      const previous = group[group.length - 1], next = messages[j], gap = chatTime(next) - chatTime(previous);
      if (!next.attachment?.id || next.deleted || next.n !== first.n || chatDay(next) !== chatDay(first) || gap < 0 || gap > 120000) break;
      group.push(next); j++;
    }
    group.forEach(item => imageGroups.set(item.id, group)); i = j;
  }
  let previousDay = '', previousSender = '', previousTime = 0;
  return messages.map((message, index) => {
    const group = imageGroups.get(message.id) || [message], time = chatTime(message), day = chatDay(message);
    const sameGroup = message.n === previousSender && day === previousDay && time && previousTime && time - previousTime < 300000;
    const next = messages[index + 1], nextTime = next ? chatTime(next) : 0;
    const continues = !!next && next.n === message.n && chatDay(next) === day && time && nextTime && nextTime - time < 300000;
    const original = messages.find(item => item.id === message.replyTo);
    const preview = original ? (original.text || (original.attachment?.name ? '📷 ' + original.attachment.name : original.attachment?.id ? '📷 Image' : 'Message')) : '';
    const attachments = message.attachment?.id && group[0].id === message.id ? group.slice(0,4).map(item => ({id:String(item.attachment.id)})) : [];
    const editUntil = time + 900000;
    const model = {
      id:String(message.id), sender:String(message.n || 'Group member'), avatar:avatar(message.n),
      mine:message.n === data.me, sameGroup:!!sameGroup, continues:!!continues,
      showSender:message.n !== data.me && !sameGroup, dayLabel:day !== previousDay ? day : '',
      timeLabel:time ? new Date(time).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}) : '',
      text:String(message.text || ''), edited:!!message.edited, deleted:!!message.deleted,
      pinned:pinnedIds.includes(message.id), attachmentId:message.attachment?.id ? String(message.attachment.id) : '',
      attachmentName:String(message.attachment?.name || ''), attachmentUnavailable:!!message.attachment?.unavailable,
      attachmentCount:group.length, attachments, galleryIds:JSON.stringify(group.map(item=>String(item.attachment.id))),
      reactions:!message.deleted ? ['👍','❤️','😂','😮','🎉'].map(emoji=>{const users=message.reactions?.[emoji]||[];return{emoji,count:users.length,selected:users.includes(data.me)}}) : [],
      replyPreview:original?{id:String(original.id),sender:String(original.n||'Group member'),text:String(preview.slice(0,110)+(preview.length>110?'…':''))}:null,
      editUntil, canEdit:message.n===data.me&&!message.deleted&&Date.now()<editUntil,
      canDelete:!message.deleted&&(message.n===data.me||!!data.host), canPin:!!data.host&&!message.deleted
    };
    previousDay=day;previousSender=message.n;previousTime=time;
    return model;
  });
}
function legacyChatMessagesMarkup() {
  const html=legacyChatPage();
  const open='<div id="chat-scroll" class="chat-scroll" aria-label="Group chat messages" aria-live="polite" aria-relevant="additions text">';
  const close='</div>'+String.fromCharCode(10)+'    <div id="chat-attachment-preview"';
  const start=html.indexOf(open),end=html.indexOf(close,start+open.length);
  return start<0||end<0?'':html.slice(start+open.length,end);
}
function legacyChatHeaderMarkup() {
  const html=legacyChatPage();
  const open='<header class="chat-header">';
  const close='<div id="chat-scroll" class="chat-scroll" aria-label="Group chat messages" aria-live="polite" aria-relevant="additions text">';
  const start=html.indexOf(open),end=html.indexOf(close,start+open.length);
  return start<0||end<0?'':html.slice(start,end);
}
function legacyChatComposerMarkup() {
  const html=legacyChatPage(),open='<div class="chat-compose">';
  const close='</div>'+String.fromCharCode(10)+'  </section>';
  const start=html.indexOf(open),end=html.indexOf(close,start+open.length);
  return start<0||end<0?'':html.slice(start+open.length,end);
}
function chatComposerModel() {
  const replying=(data.chat||[]).find(message=>message.id===chatReplyTo);
  const preview=replying?(replying.text||(replying.attachment?.name?'📷 '+replying.attachment.name:replying.attachment?.id?'📷 Image':'Message')):'';
  return {
    replyTo:chatReplyTo||'',
    replyingName:replying?String(replying.n||'Group member'):'',
    replyingPreview:preview.slice(0,110)+(preview.length>110?'…':''),
    hasDrive:!!data.hasDrive,
    uploadInProgress:!!chatUploadInProgress,
    uploadStatus:{...chatUploadStatus},
    emojiCategories:CHAT_EMOJI_CATEGORIES,
    draft:window.rhChatDraftRestore?.value||''
  };
}
function chatPage() {
  // Keep the proven legacy chat renderer authoritative until the React chat
  // surfaces pass authenticated end-to-end acceptance. This avoids leaving
  // usable chat content behind an asynchronous React loading placeholder.
  return legacyChatPage();
}

let mediaSyncPromise=null;
window.syncDriveMedia=async()=>{
 const active=!!data&&!!auth&&((activeEvent&&section==='media')||(!activeEvent&&['gallery','chat','chat-info'].includes(groupPage)));
 if(!active||mediaSyncPromise)return mediaSyncPromise;
 mediaSyncPromise=(async()=>{const result=await api({type:'media_sync'}),eventIds=result.removedEventIds||[],chatIds=result.removedChatIds||[];if(!eventIds.length&&!chatIds.length)return result;
 const es=new Set(eventIds),cs=new Set(chatIds);for(const event of data.events||[])event.photos=(event.photos||[]).filter(photo=>!es.has(photo.id));
 for(const message of data.chat||[])if(message.attachment?.id&&cs.has(message.attachment.id))message.attachment.unavailable=true;
 window.clearMediaImageCaches?.([...eventIds,...chatIds]);render();return result
})().catch(error=>{console.warn('Drive media availability check was not completed:',error);return{skipped:true,error:error.message}}).finally(()=>{mediaSyncPromise=null});return mediaSyncPromise
};
let chatInfoTab = 'overview';
function legacyChatInfoPage() {
  const members = data.members || [], messages = data.chat || [];
  const media = messages.filter(message => !message.deleted && message.attachment?.id && !message.attachment?.unavailable);
  const mediaIds = media.map(item => item.attachment.id);
  const tab = (key, label, count = '') => `<button type="button" class="chat-info-tab ${chatInfoTab === key ? 'active' : ''}" data-chat-info-tab="${key}" aria-pressed="${chatInfoTab === key}">${label}${count ? ` <span>${count}</span>` : ''}</button>`;
  const memberRows = members.map(name => {
    const role = data.roles?.[name] || (name === data.me && data.host ? 'host' : 'member');
    return `<div class="chat-info-member"><span class="chat-info-member-avatar">${esc(avatar(name))}</span><span class="chat-info-member-name"><strong>${esc(name)}</strong>${name === data.me ? '<small>You</small>' : ''}</span><span class="chat-info-role">${role === 'host' ? 'Group admin' : role === 'cohost' ? 'Admin' : 'Member'}</span></div>`;
  }).join('');
  const mediaGrid = media.length ? `<div class="chat-info-media-grid">${media.map((item, i) => `<button type="button" class="chat-info-media-item" data-chat-attachment="${esc(item.attachment.id)}" data-chat-gallery="${esc(JSON.stringify(mediaIds))}" aria-label="Open shared image ${i + 1}"><img data-chat-thumb="${esc(item.attachment.id)}" alt="Shared by ${esc(item.n)}" loading="lazy"><span class="chat-thumb-fallback" hidden>Image unavailable. Tap to retry</span><span>${esc(item.n)} · ${chatDay(item)}</span></button>`).join('')}</div>` : emptyState('No shared photos or videos yet','Photos and videos shared in group chat appear here.','<button type="button" class="btn light small" data-action="page" data-page="chat">Open group chat</button>');
  let content = '';
  if (chatInfoTab === 'members') content = `<section class="chat-info-section"><div class="chat-info-section-heading"><h3>Members</h3><span>${members.length}</span></div>${memberRows || emptyState('No members found','Group members and their roles appear in this section.','<button type="button" class="btn light small" data-action="page" data-page="settings">Open group settings</button>')}</section>`;
  else if (chatInfoTab === 'media') content = `<section class="chat-info-section"><div class="chat-info-section-heading"><h3>Media</h3><span>${media.length} photos</span></div>${mediaGrid}</section>`;
  else if (chatInfoTab === 'settings') content = `<section class="chat-info-section chat-info-settings"><h3>Group settings</h3><p class="sub">Manage invitations, shared storage and group membership.</p>${groupSettingsPage()}</section>`;
  else content = `<section class="chat-info-overview"><div class="chat-info-hero"><div class="chat-info-group-avatar">👥</div><h2>${esc(groupName())}</h2><p>${members.length} ${members.length === 1 ? 'member' : 'members'} · Random Hangout group</p></div><div class="chat-info-shortcuts"><button type="button" data-chat-info-tab="members"><span>👥</span><strong>${members.length}</strong><small>Members</small></button><button type="button" data-chat-info-tab="media"><span>▦</span><strong>${media.length}</strong><small>Media</small></button><button type="button" data-chat-info-tab="settings"><span>⚙</span><strong>›</strong><small>Settings</small></button></div><section class="chat-info-section"><div class="chat-info-section-heading"><h3>Members</h3><button type="button" data-chat-info-tab="members">See all</button></div>${members.slice(0, 6).map(name => `<div class="chat-info-member"><span class="chat-info-member-avatar">${esc(avatar(name))}</span><span class="chat-info-member-name"><strong>${esc(name)}</strong></span><span class="chat-info-role">${name === data.me && data.host ? 'Group admin' : data.roles?.[name] === 'cohost' ? 'Admin' : 'Member'}</span></div>`).join('')}</section><section class="chat-info-section"><div class="chat-info-section-heading"><h3>Media</h3><button type="button" data-chat-info-tab="media">See all</button></div>${media.length ? `<div class="chat-info-media-preview">${media.slice(-4).reverse().map((item,i) => `<button type="button" data-chat-attachment="${esc(item.attachment.id)}" data-chat-gallery="${esc(JSON.stringify(mediaIds))}" aria-label="Open shared image ${i + 1}"><img data-chat-thumb="${esc(item.attachment.id)}" alt="Shared image" loading="lazy"></button>`).join('')}</div>` : emptyState('No shared media yet','Media shared in group chat will be collected here.','<button type="button" class="btn light small" data-action="page" data-page="chat">Open group chat</button>')}</section></section>`;
  return `<section class="chat-info-shell"><header class="chat-info-header"><button type="button" class="chat-info-back" data-action="page" data-page="chat" aria-label="Back to group chat">‹</button><div><h2>Group info</h2><p class="sub">${esc(groupName())}</p></div></header><nav class="chat-info-tabs" aria-label="Group information sections">${tab('overview','Overview')}${tab('members','Members',members.length)}${tab('media','Media',media.length)}${tab('settings','Settings')}</nav>${content}</section>`;
}

function chatInfoPage() {
  // Group Info remains on the same stable renderer as chat until React parity
  // is verified against real member and Drive-media data.
  return legacyChatInfoPage();
}


const beginChatReply = id => {
  if (!id) return;
  chatReplyTo = id;
  render();
  $('#app input[name="text"]')?.focus();
};
let chatSwipe = null;
let chatPressTimer = null;
document.addEventListener('pointerdown', ev => {
  const message = ev.target.closest('.chat-scroll .msg');
  if (!message || !ev.isPrimary || ev.button !== 0 || ev.target.closest('[data-chat-attachment],button,input,textarea,select,summary,a,[contenteditable="true"]')) return;
  chatSwipe = { id: message.id.slice(5), x: ev.clientX, y: ev.clientY, pointerId: ev.pointerId, message, longPressed: false };
  chatPressTimer = setTimeout(() => {
    if (chatSwipe?.pointerId !== ev.pointerId) return;
    chatSwipe.longPressed = true;
    message.classList.add('context-open');
  }, 550);
});
document.addEventListener('pointermove', ev => {
  if (!chatSwipe || ev.pointerId !== chatSwipe.pointerId) return;
  const dx = ev.clientX - chatSwipe.x, dy = ev.clientY - chatSwipe.y;
  if (Math.abs(dx) > 10 || Math.abs(dy) > 10) { clearTimeout(chatPressTimer); chatPressTimer = null; }
  if (dx > 0 && Math.abs(dx) > Math.abs(dy) * 1.15) {
    chatSwipe.message.style.transform = `translateX(${Math.min(dx, 76)}px)`;
    chatSwipe.message.classList.add('swipe-active');
  }
});
const finishChatSwipe = ev => {
  if (!chatSwipe || ev.pointerId !== chatSwipe.pointerId) return;
  clearTimeout(chatPressTimer); chatPressTimer = null;
  const dx = ev.clientX - chatSwipe.x, dy = ev.clientY - chatSwipe.y;
  const id = chatSwipe.id, message = chatSwipe.message, longPressed = chatSwipe.longPressed;
  message.style.transform = '';
  message.classList.remove('swipe-active');
  chatSwipe = null;
  if (!longPressed && dx >= 64 && dx > Math.abs(dy) * 1.2) beginChatReply(id);
};
document.addEventListener('pointerup', finishChatSwipe);
document.addEventListener('pointercancel', () => {
  clearTimeout(chatPressTimer); chatPressTimer = null;
  if (!chatSwipe) return;
  chatSwipe.message.style.transform = '';
  chatSwipe.message.classList.remove('swipe-active');
  chatSwipe = null;
});
document.addEventListener('contextmenu', ev => {
  if (ev.target.closest('[data-chat-attachment]')) return;
  const message = ev.target.closest('.chat-scroll .msg');
  if (!message) return;
  ev.preventDefault();
  message.classList.add('context-open');
});
document.addEventListener('click', ev => {
  const infoTab = ev.target.closest('[data-chat-info-tab]');
  if (infoTab) { chatInfoTab = infoTab.dataset.chatInfoTab || 'overview'; render(); if(chatInfoTab==='media')window.syncDriveMedia?.(); return; }
  const edit = ev.target.closest('[data-chat-edit]');
  if (edit) { const message = edit.closest('.msg'), details = message?.querySelector('.pen'); if (details) { details.open = true; details.querySelector('input[name="text"]')?.focus(); } return; }
  const remove = ev.target.closest('[data-chat-delete]');
  if (remove) { if (confirm('Delete this message? It will be replaced with a deleted-message notice.')) request({ type: 'chat_delete', ref: remove.dataset.chatDelete }); return; }
  const reply = ev.target.closest('[data-chat-reply]');
  if (reply) { beginChatReply(reply.dataset.chatReply); return; }
  if (ev.target.closest('[data-chat-cancel]')) { chatReplyTo = ''; render(); return; }
  const jump = ev.target.closest('[data-chat-jump]');
  if (jump) { document.getElementById('chat-' + jump.dataset.chatJump)?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  if (!ev.target.closest('.chat-context-menu,.msg')) document.querySelectorAll('.msg.context-open').forEach(x => x.classList.remove('context-open'));
});
const CHAT_IMAGE_CACHE_MAX_ENTRIES = 6, CHAT_IMAGE_CACHE_MAX_BYTES = 18 * 1024 * 1024;
const chatImageCache = new Map(), chatImageLoads = new Map();
let chatImageCacheBytes = 0;
window.clearMediaImageCaches = ids => {
  const removed = new Set(ids || []);
  for (const id of removed) {
    const cached = chatImageCache.get(id);
    if (cached) { chatImageCache.delete(id); chatImageCacheBytes -= cached.bytes; }
    chatImageLoads.delete(id);
  }
  window.clearEventMediaCache?.([...removed]);
  window.clearGroupGalleryCache?.([...removed]);
  for (const item of chatViewerItems) if (removed.has(item.id) && item.source === 'event' && item.src?.startsWith('blob:')) { URL.revokeObjectURL(item.src); item.src = ''; }
  if (chatViewerItems.some(item => removed.has(item.id))) {
    const viewer = document.getElementById('chat-image-viewer');
    viewer?.querySelector('[data-chat-viewer-image]')?.removeAttribute('src');
    const caption = viewer?.querySelector('[data-chat-viewer-caption]');
    if (caption) caption.textContent = 'Image no longer available in Google Drive.';
    viewer?.querySelector('[data-chat-viewer-download]')?.removeAttribute('href');
  }
};
function cacheChatImage(id, src) {
  const bytes = Math.ceil(src.length * 0.75);
  if (bytes > CHAT_IMAGE_CACHE_MAX_BYTES) return src;
  const previous = chatImageCache.get(id);
  if (previous) { chatImageCacheBytes -= previous.bytes; chatImageCache.delete(id); }
  chatImageCache.set(id, { src, bytes }); chatImageCacheBytes += bytes;
  while (chatImageCache.size > CHAT_IMAGE_CACHE_MAX_ENTRIES || chatImageCacheBytes > CHAT_IMAGE_CACHE_MAX_BYTES) {
    const oldest = chatImageCache.keys().next().value, removed = chatImageCache.get(oldest);
    chatImageCache.delete(oldest); chatImageCacheBytes -= removed.bytes;
  }
  return src;
}
document.addEventListener('click', ev => {
  if (ev.target.closest('[data-chat-drive-needed]')) {
    $('#msg').textContent = 'The group host must connect Google Drive before attachments can be uploaded.';
    return;
  }
  if (ev.target.closest('[data-chat-attach]')) {
    document.getElementById('chat-attachment')?.click();
    return;
  }
  const removeSelected = ev.target.closest('[data-chat-remove-selected]');
  if (removeSelected) {
    if (chatUploadInProgress) return;
    const index = Number(removeSelected.dataset.chatRemoveSelected);
    if (Number.isInteger(index) && index >= 0 && index < chatSelectedFiles.length) {
      releaseChatPreviewUrl(chatSelectedFiles[index]);
      chatSelectedFiles.splice(index, 1);
      renderSelectedChatAttachments();
    }
    return;
  }
  if (ev.target.closest('[data-chat-clear-selection],[data-chat-remove-attachment]')) {
    if (chatUploadInProgress) return;
    chatSelectedFiles.forEach(releaseChatPreviewUrl);
    chatSelectedFiles = [];
    const input = document.getElementById('chat-attachment');
    if (input) input.value = '';
    renderSelectedChatAttachments();
    setChatUploadStatus('', null);
  }
});
document.addEventListener('change', ev => {
  const input = ev.target;
  if (input?.id !== 'chat-attachment') return;
  const files = Array.from(input.files || []);
  if (!files.length) return;
  const existing = new Set(chatSelectedFiles.map(file => file.name + '|' + file.size + '|' + file.lastModified));
  for (const file of files) {
    const key = file.name + '|' + file.size + '|' + file.lastModified;
    if (!existing.has(key)) { chatSelectedFiles.push(file); existing.add(key); }
  }
  chatSelectedGroup = auth?.gid || '';
  input.value = '';
  renderSelectedChatAttachments();
});

function renderSelectedChatAttachments() {
  const box = document.getElementById('chat-selected-attachment');
  if (!box) return;
  box.innerHTML = chatSelectionMarkup();
}
function setChatUploadStatus(message, percent = null, isError = false) {
  if (chatUploadStatusTimer) { clearTimeout(chatUploadStatusTimer); chatUploadStatusTimer = null; }
  chatUploadStatus = { message: message || '', percent, error: !!isError };
  const status = document.getElementById('chat-upload-status');
  if (!status) return;
  status.hidden = !message;
  status.classList.toggle('error', !!isError);
  const label = status.querySelector('[data-chat-upload-message]');
  const progress = status.querySelector('[data-chat-upload-progress]');
  if (label) label.textContent = message || '';
  if (progress) {
    progress.hidden = percent === null;
    if (percent !== null) progress.value = Math.max(0, Math.min(100, percent));
  }
}
async function uploadChatFile(uploadToken, file, mime, onProgress) {
  const chunkSize = 1024 * 1024;
  let uploadedFile = null;
  for (let offset = 0; offset < file.size; offset += chunkSize) {
    const end = Math.min(offset + chunkSize, file.size);
    const bytes = new Uint8Array(await file.slice(offset, end).arrayBuffer());
    let binary = '';
    for (let i = 0; i < bytes.length; i += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    }
    const result = await api({
      type: 'chat_media_upload_chunk', uploadToken, mime, offset, total: file.size,
      chunk: btoa(binary)
    });
    if (result?.error) throw new Error(result.error);
    if (end === file.size) {
      if (!result?.complete || !result.file?.id) throw new Error('Google Drive did not confirm the uploaded image.');
      uploadedFile = result.file;
    } else if (result?.complete || result?.nextOffset !== end) {
      throw new Error('Google Drive did not confirm the uploaded image chunk. Retry the upload.');
    }
    onProgress(Math.round(end / file.size * 100));
  }
  return uploadedFile;
}

async function loadChatImageData(id) {
  const item = data.chat?.find(message => message.attachment?.id === id)?.attachment;
  if (!item || item.unavailable) throw new Error('Image attachment is no longer available.');
  if (chatImageCache.has(id)) { const cached = chatImageCache.get(id); chatImageCache.delete(id); chatImageCache.set(id, cached); return cached.src; }
  if (chatImageLoads.has(id)) return chatImageLoads.get(id);
  const task = (async () => {
    const current = data.chat?.find(message => message.attachment?.id === id)?.attachment;
    if (!current || current.unavailable) throw new Error('Image attachment is no longer available.');
    let imageData = '';
    if (item.drive) {
      const chunks = [], size = Number(item.size), chunkSize = 3 * 1024 * 1024;
      if (!Number.isFinite(size) || size < 1) throw new Error('Image metadata is invalid.');
      for (let offset = 0; offset < size; offset += chunkSize) {
        const length = Math.min(chunkSize, size - offset);
        const result = await api({ type: 'chat_media_chunk', ref: id, offset, length });
        const expectedBase64Length = 4 * Math.ceil(length / 3);
        if (!result.chunk || result.size !== size || result.mimeType !== item.mimeType ||
            result.chunk.length !== expectedBase64Length ||
            !/^[A-Za-z0-9+/]*={0,2}$/.test(result.chunk)) {
          throw new Error(result.error || 'The image download was incomplete. Select the image to retry.');
        }
        chunks.push(result.chunk);
      }
      imageData = `data:${item.mimeType};base64,${chunks.join('')}`;
    } else {
      const result = await api({ type: 'img', ref: id });
      imageData = result.img || '';
      if (!imageData) throw new Error(result.error || 'Image unavailable.');
    }
    const latest = data.chat?.find(message => message.attachment?.id === id)?.attachment;
    if (!latest || latest.unavailable) throw new Error('Image attachment is no longer available.');
    return cacheChatImage(id, imageData);
  })();
  chatImageLoads.set(id, task);
  try { return await task; }
  finally { chatImageLoads.delete(id); }
}
function hydrateChatThumbnails() {
  document.querySelectorAll('.chat-shell img[data-chat-thumb],.chat-info-shell img[data-chat-thumb]').forEach(img => {
    const id = img.dataset.chatThumb;
    if (img.dataset.loaded === 'true' || img.dataset.loading === 'true' || img.dataset.failed === 'true') return;
    img.dataset.loading = 'true';
    loadChatImageData(id).then(src => {
      img.src = src;
      img.dataset.loaded = 'true';
    }).catch(() => {
      img.hidden = true;
      img.dataset.failed = 'true';
      const label = img.parentElement?.querySelector('.chat-thumb-fallback');
      if (label) { label.textContent = 'Image unavailable. Tap to retry'; label.hidden = false; }
    }).finally(() => { delete img.dataset.loading; });
  });
}
let chatViewerItems=[],chatViewerIndex=0,chatViewerSwipe=null;
async function updateChatImageViewer(){
 const viewer=document.getElementById('chat-image-viewer');if(!viewer||!chatViewerItems.length)return;
 const item=chatViewerItems[chatViewerIndex],image=viewer.querySelector('[data-chat-viewer-image]'),counter=viewer.querySelector('[data-chat-viewer-count]'),caption=viewer.querySelector('[data-chat-viewer-caption]'),download=viewer.querySelector('[data-chat-viewer-download]');
 if(counter)counter.textContent=(chatViewerIndex+1)+' / '+chatViewerItems.length;
 if(image){image.removeAttribute('src');image.alt='Loading shared image'}if(caption)caption.textContent='';
 if(download){download.removeAttribute('href');download.download=item.name||'shared-image'}
 try{const src=item.src||(item.source==='event'?await window.loadEventPhoto(item.id):await loadChatImageData(item.id));if(item.source==='event')item.src=src;if(!viewer.isConnected||chatViewerItems[chatViewerIndex]!==item)return;image.src=src;image.alt=item.name||'Shared image';if(download){download.href=src;download.download=item.name||(item.source==='event'?'event-photo.jpg':'chat-image')}}
 catch(error){if(caption)caption.textContent=error.message||'Image unavailable.'}
}
const legacyChatImageViewerMarkup=()=>'<div id="chat-image-viewer" class="chat-image-viewer" role="dialog" aria-modal="true" aria-label="Shared image viewer"><button type="button" class="chat-viewer-close" data-chat-viewer-close aria-label="Close image viewer">×</button><button type="button" class="chat-viewer-nav previous" data-chat-viewer-prev aria-label="Previous image">‹</button><figure><img data-chat-viewer-image alt="Shared image"><figcaption><span data-chat-viewer-count></span><span data-chat-viewer-caption role="status"></span></figcaption><a class="chat-viewer-download" data-chat-viewer-download download>Download</a></figure><button type="button" class="chat-viewer-nav next" data-chat-viewer-next aria-label="Next image">›</button></div>';
let chatViewerMountPromise=null;
async function ensureChatImageViewer() {
 if(document.getElementById('chat-image-viewer'))return true;
 if(!window.rhLoadReact)return false;
 if(!chatViewerMountPromise){
  chatViewerMountPromise=(async()=>{
   let host=document.getElementById('rh-react-chat-image-viewer-root');
   if(!host){host=document.createElement('div');host.id='rh-react-chat-image-viewer-root';document.body.appendChild(host);}
   const module=await window.rhLoadReact();
   if(!module?.mountChatImageViewer)return false;
   module.mountChatImageViewer(host);
   return !!document.getElementById('chat-image-viewer');
  })().catch(error=>{console.warn('React image viewer could not mount; using the legacy viewer.',error);return false;});
 }
 const ready=await chatViewerMountPromise;
 if(!ready)chatViewerMountPromise=null;
 return ready;
}
function openChatImageViewer(ids, index = 0) {
 chatViewerItems = ids.filter(Boolean).map(id => typeof id === 'object' ? id : ({ id, source: 'chat' }));
 chatViewerIndex = Math.max(0, Math.min(index, chatViewerItems.length - 1));
 if (!chatViewerItems.length) return;
 (async()=>{
  const mounted=await ensureChatImageViewer();
  if(!mounted&&!document.getElementById('chat-image-viewer'))document.body.insertAdjacentHTML('beforeend',legacyChatImageViewerMarkup());
  const viewer=document.getElementById('chat-image-viewer');
  if(!viewer)return;
  viewer.hidden=false;
  document.body.classList.add('chat-viewer-open');
  updateChatImageViewer();
  document.querySelector('[data-chat-viewer-close]')?.focus();
 })().catch(error=>{
  console.warn('Image viewer could not open.',error);
  if(!document.getElementById('chat-image-viewer'))document.body.insertAdjacentHTML('beforeend',legacyChatImageViewerMarkup());
  const viewer=document.getElementById('chat-image-viewer');
  if(viewer){viewer.hidden=false;document.body.classList.add('chat-viewer-open');updateChatImageViewer();}
 });
}
function closeChatImageViewer(){const viewer=document.getElementById('chat-image-viewer');if(viewer)viewer.hidden=true;for(const item of chatViewerItems)if(item.source==='event'&&item.src?.startsWith('blob:'))URL.revokeObjectURL(item.src);document.body.classList.remove('chat-viewer-open');chatViewerItems=[];chatViewerIndex=0;chatViewerSwipe=null}
document.addEventListener('keydown',ev=>{const viewer=document.getElementById('chat-image-viewer');if(!viewer||viewer.hidden)return;if(ev.key==='Escape')closeChatImageViewer();if(ev.key==='ArrowLeft'&&chatViewerIndex>0){chatViewerIndex--;updateChatImageViewer()}if(ev.key==='ArrowRight'&&chatViewerIndex<chatViewerItems.length-1){chatViewerIndex++;updateChatImageViewer()}});
document.addEventListener('pointerdown',ev=>{if(ev.target.closest('#chat-image-viewer [data-chat-viewer-image]'))chatViewerSwipe={x:ev.clientX,y:ev.clientY,pointerId:ev.pointerId}});
document.addEventListener('pointercancel',()=>{chatViewerSwipe=null});
document.addEventListener('pointerup',ev=>{if(!chatViewerSwipe||ev.pointerId!==chatViewerSwipe.pointerId)return;const dx=ev.clientX-chatViewerSwipe.x,dy=ev.clientY-chatViewerSwipe.y;chatViewerSwipe=null;if(Math.abs(dx)<48||Math.abs(dx)<Math.abs(dy)*1.2)return;if(dx<0&&chatViewerIndex<chatViewerItems.length-1)chatViewerIndex++;else if(dx>0&&chatViewerIndex>0)chatViewerIndex--;else return;updateChatImageViewer()});
document.addEventListener('click',ev=>{
 if (ev.target.closest('.chat-thumb-fallback')) return;
 if(ev.target.closest('[data-chat-viewer-close]')||ev.target.id==='chat-image-viewer'){closeChatImageViewer();return}
 if(ev.target.closest('[data-chat-viewer-prev]')){if(chatViewerIndex>0){chatViewerIndex--;updateChatImageViewer()}return}
 if(ev.target.closest('[data-chat-viewer-next]')){if(chatViewerIndex<chatViewerItems.length-1){chatViewerIndex++;updateChatImageViewer()}return}
 const eventPhoto=ev.target.closest('[data-event-photo]');
 if(eventPhoto){ev.preventDefault();let ids=[eventPhoto.dataset.eventPhoto];try{ids=JSON.parse(eventPhoto.dataset.eventGallery||'[]')}catch{}const selected=ids.indexOf(eventPhoto.dataset.eventPhoto);openChatImageViewer(ids.map(id => ({ id, source: 'event' })), Math.max(0, selected));return}
 const attachment=ev.target.closest('[data-chat-attachment]');if(!attachment)return;
 let ids=[attachment.dataset.chatAttachment];try{ids=JSON.parse(attachment.dataset.chatGallery||'[]')}catch{}const selected=ids.indexOf(attachment.dataset.chatAttachment);openChatImageViewer(ids.length?ids:[attachment.dataset.chatAttachment],Math.max(0,selected));
});
document.addEventListener('click', async ev => {
  const react = ev.target.closest('[data-chat-react]');
  if (react) { request({ type: 'chat_react', ref: react.dataset.chatReact, emoji: react.dataset.emoji }); return; }
  const pin = ev.target.closest('[data-chat-pin]');
  if (pin) { request({ type: 'chat_pin', ref: pin.dataset.chatPin }); return; }
  const retry = ev.target.closest('.chat-thumb-fallback');
  if (retry) {
    const attachment = retry.closest('[data-chat-attachment]');
    const thumbnail = attachment?.querySelector('img[data-chat-thumb]');
    if (!attachment || !thumbnail) return;
    delete thumbnail.dataset.failed; thumbnail.dataset.loading = 'true'; retry.hidden = true;
    try {
      const src = await loadChatImageData(attachment.dataset.chatAttachment);
      if (!thumbnail.isConnected) return;
      thumbnail.src = src; thumbnail.hidden = false; thumbnail.dataset.loaded = 'true';
    } catch (error) {
      thumbnail.hidden = true; thumbnail.dataset.failed = 'true';
      retry.textContent = error.message || 'Image unavailable. Tap to retry'; retry.hidden = false;
    } finally { delete thumbnail.dataset.loading; }
  }
});
document.addEventListener('input', ev => {
  if (ev.target.id !== 'chat-search') return;
  const query = ev.target.value.trim().toLowerCase();
  document.querySelectorAll('#chat-scroll .chat-row').forEach(row => { row.hidden = !!query && !row.textContent.toLowerCase().includes(query); });
}, true);
document.addEventListener('submit', async ev => {
  const formEl = ev.target.closest('form[data-type="chat_send"]');
  if (!formEl) return;
  const files = chatSelectedFiles.length
    ? [...chatSelectedFiles]
    : Array.from(formEl.querySelector('#chat-attachment')?.files || []);
  if (!files.length) {
    if (!formEl.elements.text?.value.trim()) {
      ev.preventDefault(); ev.stopImmediatePropagation();
      $('#msg').textContent = 'Type a message or attach an image.';
    }
    return;
  }
  ev.preventDefault(); ev.stopImmediatePropagation();
  if (chatUploadInProgress) return;
  const setBusy = busy => setChatUploadControlsBusy(busy);
  const showError = message => setChatUploadStatus(message, null, true);
  if (!data.hasDrive) { showError('The group host must connect Google Drive before attachments can be uploaded.'); return; }
  setBusy(true);
  const payload = Object.fromEntries(new FormData(formEl));
  delete payload['chat-attachment'];
  let sentCount = 0;
  try {
    for (let index = 0; index < files.length; index++) {
      const file = files[index];
      if (file.size > 10 * 1024 * 1024) throw new Error(file.name + ' is larger than 10 MB.');
      const extension = file.name.split('.').pop().toLowerCase();
      const mimeByExtension = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', avif: 'image/avif', bmp: 'image/bmp', tif: 'image/tiff', tiff: 'image/tiff', heic: 'image/heic', heif: 'image/heif' };
      const mime = file.type || mimeByExtension[extension];
      if (!mime || !/^image\/(jpeg|png|gif|webp|avif|bmp|tiff|heic|heif)$/i.test(mime)) {
        throw new Error(file.name + ': supported formats are JPEG, PNG, GIF, WebP, AVIF, BMP, TIFF, HEIC and HEIF.');
      }

      setChatUploadStatus('Preparing image ' + (index + 1) + ' of ' + files.length + '…', 0);
      let uploadFile = file, uploadName = file.name, uploadMime = mime;
      if (/\.(heic|heif)$/i.test(file.name) || /image\/hei[cf]/i.test(mime)) {
        if (typeof window.toUploadJpeg !== 'function') throw new Error('HEIC conversion is unavailable. Refresh the page and try again.');
        const jpegData = await window.toUploadJpeg(file, 1200, 13000000);
        const match = /^data:image\/jpeg;base64,([A-Za-z0-9+/]+={0,2})$/.exec(jpegData || '');
        if (!match) throw new Error('HEIC conversion returned invalid JPEG data.');
        const binary = atob(match[1]);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        uploadFile = new Blob([bytes], { type: 'image/jpeg' });
        if (uploadFile.size > 10 * 1024 * 1024) throw new Error(file.name + ' converts to an image larger than 10 MB.');
        uploadName = file.name.replace(/\.(heic|heif)$/i, '') + '.jpg';
        uploadMime = 'image/jpeg';
      }

      const session = await api({ type: 'chat_media_start', name: uploadName, mime: uploadMime, size: uploadFile.size });
      if (!session.uploadToken) throw new Error(session.error || 'Could not start the Google Drive upload for ' + file.name + '.');
      const result = await uploadChatFile(session.uploadToken, uploadFile, uploadMime, percent =>
        setChatUploadStatus('Uploading image ' + (index + 1) + ' of ' + files.length + '… ' + percent + '%', percent)
      );
      const messagePayload = index === 0 ? payload : { ...payload, text: '', replyTo: '' };
      const sent = await api({ ...messagePayload, type: 'chat_media_finish', fileId: result.id, name: uploadName, mime: uploadMime, size: uploadFile.size });
      if (sent.error) throw new Error(sent.error);

      sentCount++;
      releaseChatPreviewUrl(file);
      chatSelectedFiles = files.slice(index + 1);
      renderSelectedChatAttachments();
      if (sentCount === 1) {
        chatReplyTo = '';
        if (formEl.elements.replyTo) formEl.elements.replyTo.value = '';
        if (formEl.elements.text) formEl.elements.text.value = '';
        payload.text = '';
        payload.replyTo = '';
      }
    }

    chatSelectedFiles.forEach(releaseChatPreviewUrl);
    chatSelectedFiles = [];
    formEl.reset();
    renderSelectedChatAttachments();
    try { await request({ type: 'load' }); } catch { /* Uploads are already saved; a refresh can be retried separately. */ }
    setChatUploadStatus(files.length === 1 ? 'Image sent.' : files.length + ' images sent.', 100);
    chatUploadStatusTimer = setTimeout(() => {
      chatUploadStatus = { message: '', percent: null, error: false };
      const status = document.getElementById('chat-upload-status');
      if (status) status.hidden = true;
      chatUploadStatusTimer = null;
    }, 3000);
  } catch (error) {
    chatSelectedFiles = files.slice(sentCount);
    renderSelectedChatAttachments();
    const detail = error.message || 'That image could not be uploaded. Try again.';
    showError(sentCount
      ? sentCount + ' of ' + files.length + ' images sent. Remaining images were kept selected. ' + detail
      : detail);
  } finally {
    setBusy(false);
  }
}, true);
document.addEventListener('submit', ev => {
  if (ev.target.matches('form[data-type="chat_send"]')) chatReplyTo = '';
}, true);
const migratedChatGroups = new Set();
const renderBeforeChat = render;
render = () => {
  const box = $('#chat-scroll');
  const nearBottom = !box || box.scrollHeight - box.scrollTop - box.clientHeight < 90;
  const previousScrollTop = box?.scrollTop || 0;
  const wasChat = chatWasOpen;
  const composer = $('#chat-compose-input');
  const pendingDraft = window.rhChatDraftRestore;
  const draft = composer ? composer.value : (pendingDraft?.value || '');
  const focused = composer ? document.activeElement === composer : !!pendingDraft?.focused;
  const selectionStart = composer?.selectionStart ?? pendingDraft?.selectionStart ?? draft.length;
  const selectionEnd = composer?.selectionEnd ?? pendingDraft?.selectionEnd ?? draft.length;
  const currentGroup = auth?.gid || '';
  if (chatSelectedGroup && currentGroup !== chatSelectedGroup) {
    chatSelectedFiles.forEach(releaseChatPreviewUrl);
    chatSelectedFiles = [];
    window.rhChatDraftRestore = null;
    if (chatUploadStatusTimer) { clearTimeout(chatUploadStatusTimer); chatUploadStatusTimer = null; }
    chatUploadStatus = { message: '', percent: null, error: false };
  } else if (wasChat || groupPage === 'chat') {
    // Preserve a draft and caret across every chat redraw, not just polling.
    window.rhChatDraftRestore = { value: draft, focused, selectionStart, selectionEnd };
  }
  chatSelectedGroup = currentGroup;
  renderBeforeChat();
  if ((groupPage === 'chat' || groupPage === 'chat-info') && !activeEvent) hydrateChatThumbnails();
  if (groupPage === 'chat' && !activeEvent) {
    requestAnimationFrame(() => {
      const next = $('#chat-scroll');
      if (next) next.scrollTop = (!wasChat || nearBottom) ? next.scrollHeight : previousScrollTop;
      const restored = $('#chat-compose-input');
      const saved = window.rhChatDraftRestore;
      if (restored && saved) {
        restored.value = saved.value || '';
        restored.style.height = 'auto';
        restored.style.height = Math.min(restored.scrollHeight, 120) + 'px';
        if (saved.focused) {
          restored.focus();
          try { restored.setSelectionRange(saved.selectionStart, saved.selectionEnd); } catch {}
        }
        window.rhChatDraftRestore = null;
      }
    });
    chatWasOpen = true;
  } else chatWasOpen = false;
  if (groupPage === 'chat' && !activeEvent && data?.host && data.hasDrive && auth?.gid && !migratedChatGroups.has(auth.gid)) {
    migratedChatGroups.add(auth.gid);
    api({ type: 'chat_media_migrate' }).then(result => { if (result?.error) migratedChatGroups.delete(auth.gid); else if (result?.migrated) request({ type: 'load' }); }).catch(() => migratedChatGroups.delete(auth.gid));
  }
};

// Keep the open group conversation fresh with a compact, revision-based response.
setInterval(async () => {
  if (!auth?.gid || !data || groupPage !== 'chat' || activeEvent || document.hidden) return;
  try {
    const response = await fetch('/api/app-v2', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'chat_poll', since: data.chatRevision || 0, ...auth }) });
    if (!response.ok) return;
    const next = await response.json();
    const alerts = next.alerts || [], oldAlerts = data.alerts || [];
    const fresh = alerts.slice(oldAlerts.length);
    if (fresh.length && window.Notification?.permission === 'granted') {
      const sw = await navigator.serviceWorker.ready;
      fresh.forEach(body => sw.showNotification('The Random Hangout', { body }));
    }
    const messagesChanged = !next.unchanged;
    const alertsChanged = JSON.stringify(alerts) !== JSON.stringify(oldAlerts);
    if (!messagesChanged && !alertsChanged && next.chatUnread === data.chatUnread) return;
    const field = $('#chat-compose-input');
    const draft = field?.value || '';
    const focused = document.activeElement === field;
    window.rhChatDraftRestore = { value: draft, focused };
    if (messagesChanged) data.chat = next.chat || [];
    data.chatRevision = next.chatRevision || 0;
    data.chatUnread = next.chatUnread || 0;
    data.chatPinned = next.chatPinned || [];
    data.alerts = alerts;
    if (data.chatUnread) { await api({ type: 'chat_seen' }); data.chatUnread = 0; }
    render();
    const restored = $('#chat-compose-input');
    if (restored) { restored.value = draft; if (focused) restored.focus(); }
  } catch {}
}, 12000);

document.addEventListener('input', ev => {
  const input = ev.target;
  if (input?.id !== 'chat-compose-input') return;
  input.style.height = 'auto';
  input.style.height = Math.min(input.scrollHeight, 120) + 'px';
});
document.addEventListener('keydown', ev => {
  if (ev.target?.id !== 'chat-compose-input' || ev.key !== 'Enter' || ev.isComposing) return;
  // Enter always inserts a newline. Ctrl/Command + Enter is the optional desktop send shortcut.
  if (!ev.ctrlKey && !ev.metaKey) return;
  ev.preventDefault();
  ev.target.form?.requestSubmit();
});

const CHAT_EMOJI_CATEGORIES = {"Popular":["😂","❤️","🥰","😍","😭","🤣","😊","😘","💕","🔥","👍","🙏","👏","🎉","🥳","😎","🥹","🤔","🙌","✨"],"Smileys":["😀","😃","😄","😁","😆","😅","😂","🤣","🥲","🥹","😊","😇","🙂","🙃","😉","😍","🥰","😘","😋","😎","🤩","🥳","😭","😴"],"People":["👋","🤚","✋","🖐️","👌","🤌","🤏","✌️","🤞","🤟","🤘","🤙","👈","👉","👆","👇","☝️","👍","👎","👏","🙌","👐","🤝","🙏","💪","🫶"],"Hearts":["❤️","🧡","💛","💚","💙","💜","🖤","🤍","🤎","🩷","🩵","🩶","💔","❣️","💕","💞","💓","💗","💖","💘","💝","💟","❤️‍🔥"],"Food":["🍕","🍔","🍟","🌭","🍿","🧀","🥪","🌮","🌯","🍗","🍖","🍰","🎂","🍩","🍪","🍫","🍓","🍉","🍇","🥑","🍹","☕","🥤"],"Activities":["⚽","🏀","🏈","⚾","🎾","🏐","🎮","🎲","🃏","🎯","🎳","🎤","🎧","🎸","🎹","🏆","🥇","🎉","🎊","🎈","🏕️","🌴","✈️"],"Symbols":["🔥","💯","⭐","🌟","✨","💫","💥","💦","💤","❤️‍🔥","✅","❌","❗","❓","💬","💭","🔔","📌","🎵","💸","🫡","♻️"]};
const chatEmojiTabs = Object.keys(CHAT_EMOJI_CATEGORIES).map((name, index) =>
  `<button type="button" class="chat-emoji-category ${index === 0 ? 'active' : ''}" data-chat-emoji-category="${name}" aria-pressed="${index === 0}">${name}</button>`
).join('');
const chatInitialEmoji = CHAT_EMOJI_CATEGORIES.Popular.map(emoji =>
  `<button type="button" class="chat-emoji-option" data-chat-insert-emoji="${emoji}" aria-label="Insert ${emoji}">${emoji}</button>`
).join('');

document.addEventListener('click', ev => {
  const toggle = ev.target.closest('[data-chat-emoji-toggle]');
  if (toggle) {
    const picker = toggle.parentElement.querySelector('[data-chat-emoji-picker]');
    if (!picker) return;
    picker.hidden = !picker.hidden;
    toggle.setAttribute('aria-expanded', String(!picker.hidden));
    if (!picker.hidden) picker.querySelector('.chat-emoji-option')?.focus();
    return;
  }
  const category = ev.target.closest('[data-chat-emoji-category]');
  if (category) {
    const picker = category.closest('[data-chat-emoji-picker]');
    const name = category.dataset.chatEmojiCategory;
    if (!picker || !CHAT_EMOJI_CATEGORIES[name]) return;
    picker.querySelectorAll('[data-chat-emoji-category]').forEach(button => {
      const active = button === category;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    const grid = picker.querySelector('[data-chat-emoji-grid]');
    grid.setAttribute('aria-label', name + ' emojis');
    grid.innerHTML = CHAT_EMOJI_CATEGORIES[name].map(emoji => `<button type="button" class="chat-emoji-option" data-chat-insert-emoji="${emoji}" aria-label="Insert ${emoji}">${emoji}</button>`).join('');
    return;
  }
  const option = ev.target.closest('[data-chat-insert-emoji]');
  if (option) {
    const form = option.closest('.chat-send-form');
    const input = form?.querySelector('#chat-compose-input');
    if (!input) return;
    const emoji = option.dataset.chatInsertEmoji;
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? start;
    input.setRangeText(emoji, start, end, 'end');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus({ preventScroll: true });
    return;
  }
  if (!ev.target.closest('.chat-emoji-wrap')) {
    document.querySelectorAll('[data-chat-emoji-picker]:not([hidden])').forEach(picker => {
      picker.hidden = true;
      picker.closest('.chat-emoji-wrap')?.querySelector('[data-chat-emoji-toggle]')?.setAttribute('aria-expanded', 'false');
    });
  }
});

document.addEventListener('change', ev => {
  if (ev.target.id === 'board-game') boardGame = ev.target.value;
  else if (ev.target.id === 'board-year') boardYear = ev.target.value;
  else return;
  render();
});
