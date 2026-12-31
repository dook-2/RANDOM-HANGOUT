import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const pages = readFileSync(new URL('../pages.js', import.meta.url), 'utf8');
const theme = readFileSync(new URL('../theme.js', import.meta.url), 'utf8');
const ui = readFileSync(new URL('../ui.js', import.meta.url), 'utf8');
const v2 = readFileSync(new URL('../v2.js', import.meta.url), 'utf8');
const index = readFileSync(new URL('../index-v2.html', import.meta.url), 'utf8');
const chatMedia = readFileSync(new URL('../api/chat-media-v2.js', import.meta.url), 'utf8');

test('group chat renders a messenger-style conversation header and member count', () => {
  assert.match(pages, /chat-header/);
  assert.match(pages, /groupName\(\)/);
  assert.match(pages, /members\.length/);
  assert.match(pages, /class="chat-header-open" data-action="page" data-page="chat-info"/);
});

test('group chat renders day separators, sender identity, and grouped message bubbles', () => {
  assert.match(pages, /chat-day/);
  assert.match(pages, /chat-avatar/);
  assert.match(pages, /sameGroup \? ' grouped'/);
  assert.match(pages, /msg-sender/);
  assert.match(pages, /toLocaleTimeString/);
});

test('group chat retains reply previews, swipe reply, and time-limited editing', () => {
  assert.match(pages, /reply-preview/);
  assert.match(pages, /beginChatReply\(id\)/);
  assert.match(pages, /dx >= 64/);
  assert.match(pages, /chat_save/);
});

test('chat composer supports multiline input and explicit send shortcuts', () => {
  assert.match(pages, /maxlength="300" enterkeyhint="enter"/);
  assert.match(pages, /Enter always inserts a newline/);
  assert.match(pages, /if \(!ev\.ctrlKey && !ev\.metaKey\) return/);
  assert.match(pages, /ev\.target\.form\?\.requestSubmit\(\)/);
  assert.match(pages, /Return for a new line · Tap send to send/);
  assert.match(theme, /white-space:pre-wrap/);
});

test('open group chat refreshes messages while preserving an unsent draft', () => {
  assert.match(pages, /\/api\/app-v2/);
  assert.match(pages, /type: 'chat_poll'/);
  assert.match(pages, /data\.chatRevision/);
  assert.match(pages, /const draft = field\?\.value/);
  assert.match(pages, /12000\)/);
});

test('messenger styling supports mobile layouts and dark mode', () => {
  assert.match(theme, /\.chat-shell/);
  assert.match(theme, /@media\(max-width:760px\)/);
  assert.match(theme, /html\[data-theme=dark\] \.chat-scroll/);
  assert.match(theme, /\.chat-send-btn/);
  assert.match(theme, /Refined conversation bubbles/);
  assert.match(theme, /\.msg\.mine:not\(\.grouped\)::after/);
  assert.match(theme, /linear-gradient\(145deg,#f0eaff/);
  assert.match(theme, /prefers-reduced-motion:reduce/);
  assert.match(theme, /\.msg:focus-visible|\.reply-preview:focus-visible/);
});

test('chat API omits internal sender and group identifiers from client responses', () => {
  const api = readFileSync(new URL('../api/app-v2.js', import.meta.url), 'utf8');
  assert.ok(api.includes('chat: messages.map(({ senderId, groupId, ...message }) => message)'));
});

test('chat bubbles use WhatsApp-style asymmetric corners, curved tails, and distinct palettes', () => {
  assert.match(theme, /--bubble-bg:#fff/);
  assert.match(theme, /--bubble-bg:#d9fdd3/);
  assert.match(theme, /border-radius:18px 18px 18px 5px/);
  assert.match(theme, /border-radius:18px 18px 5px 18px/);
  assert.match(theme, /radial-gradient\(12px at top left/);
  assert.match(theme, /radial-gradient\(12px at top right/);
  assert.match(theme, /--bubble-bg:#202c33/);
  assert.match(theme, /--bubble-bg:#005c4b/);
});

test('chat reply, edit and delete are exposed through the contextual menu while swipe reply remains', () => {
  assert.match(pages, /class="chat-context-menu"/);
  assert.match(pages, /data-chat-reply=/);
  assert.match(pages, /data-chat-edit=/);
  assert.match(pages, /data-chat-delete=/);
  assert.match(pages, /beginChatReply\(reply\.dataset\.chatReply\)/);
  assert.match(pages, /dx >= 64/);
  assert.match(ui, /\.chat-context-menu/);
});


test('group chat exposes reactions, host pin controls, search and a Drive-aware image picker', () => {
  assert.match(pages, /data-chat-react=/);
  assert.match(pages, /data-chat-pin=/);
  assert.match(pages, /chat-pinned-banner/);
  assert.match(pages, /id="chat-search"/);
  assert.match(pages, /data-chat-attach/);
  assert.match(pages, /id="chat-attachment" type="file" accept="image\/\*,\.heic,\.heif"/);
  assert.match(pages, /data-chat-attachment=/);
  assert.match(pages, /hydrateChatThumbnails\(\)/);
  assert.match(pages, /data-chat-remove-attachment/);
});

test('chat upload handler sends verified Drive attachments and supports attachment-only messages', () => {
  assert.match(pages, /file\.size > 10 \* 1024 \* 1024/);
  assert.match(pages, /chat_media_start/);
  assert.match(pages, /chat_media_finish/);
  assert.match(pages, /file\.slice\(offset, end\)\.arrayBuffer\(\)/);
  assert.match(pages, /type: 'chat_media_upload_chunk'/);
  assert.doesNotMatch(pages, /xhr\.open\('PUT', uploadUrl\)/);
  assert.match(pages, /chat_media_chunk/);
  assert.match(pages, /window\.toUploadJpeg\(file, 1200, 13000000\)/);
  assert.match(pages, /sent\.error/);
  assert.match(pages, /Type a message or attach an image/);
  assert.doesNotMatch(pages, /toDataURL\('image\/jpeg'/);
});


test('group chat does not render a media-upload notice or recreate it on rerender', () => {
  assert.doesNotMatch(pages, /chat-upload-notice|driveNotice|Media uploads are temporarily unavailable/);
  assert.doesNotMatch(pages, /noticeId|setTimeout\(.*5000/);
});
test('group chat mobile layout includes safe-area-aware composer and compact narrow-screen rules', () => {
  assert.match(theme, /height:min\(760px,calc\(100dvh - 220px\)\)/);
  assert.match(theme, /env\(safe-area-inset-bottom,0px\)/);
  assert.match(theme, /@media\(max-width:390px\)/);
  assert.match(theme, /font-size:16px/);
  assert.match(pages, /Math\.min\(input\.scrollHeight, 120\)/);
});

test('chat API persists attachment metadata and calculates unread messages', () => {
  const api = readFileSync(new URL('../api/app-v2.js', import.meta.url), 'utf8');
  assert.match(chatMedia, /b\.type === 'chat_media_finish'/);
  assert.match(chatMedia, /verifyChatUpload\(fileId\)/);
  assert.match(api, /chatUnread/);
  assert.match(api, /chatPinned: d\.chatPinned/);
  assert.match(chatMedia, /chatOf\(d\)\.find\(message => message\.attachment\?\.id === b\.ref\)/);
});


test('chat unread badges are rendered in desktop and mobile navigation', () => {
  assert.match(pages, /chatUnread/);
  assert.match(ui, /chat-unread-badge/);
  assert.match(ui, /data-page="chat"/);
});

test('chat search and attachment retrieval are wired to group-scoped API actions', () => {
  assert.match(pages, /type: 'chat_media_chunk'/);
  assert.match(pages, /expectedBase64Length/);
  assert.match(pages, /result\.size !== size/);
  assert.match(pages, /type: 'img', ref: id/);
  const drive = readFileSync(new URL('../api/_google-v2.js', import.meta.url), 'utf8');
  assert.match(drive, /contentRange: response\.headers\.get\('Content-Range'\)/);
  assert.match(drive, /status: response\.status/);
  const api = readFileSync(new URL('../api/app-v2.js', import.meta.url), 'utf8');
  assert.match(chatMedia, /range\.status !== 206/);
  assert.match(chatMedia, /range\.bytes\.length !== length/);
  assert.match(pages, /loadChatImageData\(id\)/);
  assert.match(pages, /api\(\{ type: 'chat_seen' \}\)/);
  assert.match(pages, /request\(\{ type: 'chat_react'/);
  assert.match(pages, /request\(\{ type: 'chat_pin'/);
});


test('chat refresh uses conditional revision polling and pauses duplicate full-data polling', () => {
  assert.match(pages, /type: 'chat_poll', since: data\.chatRevision/);
  assert.match(pages, /\}, 12000\)/);
  const uiSource = readFileSync(new URL('../ui.js', import.meta.url), 'utf8');
  assert.match(uiSource, /type: 'change_check'/);
  assert.match(uiSource, /document\.hidden/);
  assert.doesNotMatch(uiSource, /api\(\{ type: 'load' \}\)/);
});

test('chat poll API returns a compact unchanged response when the revision matches', () => {
  const api = readFileSync(new URL('../api/app-v2.js', import.meta.url), 'utf8');
  assert.match(api, /b\.type === 'chat_poll'/);
  assert.match(api, /const unchanged = Number\(b\.since\) === chatRevision/);
  assert.match(api, /unchanged \? \{\} : \{ chat:/);
});


test('chat reactions are hidden until hover or long press and actions use a contextual menu', () => {
  assert.match(pages, /chatPressTimer = setTimeout/);
  assert.match(pages, /message\.classList\.add\('context-open'\)/);
  assert.match(pages, /data-chat-edit=/);
  assert.match(pages, /data-chat-reply=/);
  assert.match(pages, /data-chat-delete=/);
  assert.match(pages, /type: 'chat_delete'/);
  assert.match(ui, /\.chat-scroll \.msg\.context-open \.chat-reaction-bar/);
  assert.match(ui, /@media\(hover:hover\)/);
});

test('chat search is inside expandable chat settings rather than the header', () => {
  assert.match(pages, /class="chat-settings"/);
  assert.match(pages, /<summary aria-label="Search chat"/);
  assert.match(pages, /chat-settings-panel[^]*id="chat-search"/);
  assert.doesNotMatch(pages, /chat-header-tools"><input type="search" id="chat-search"/);
});

test('Drive attachments are group-scoped, capped at 10 MB and migrated only after verification', () => {
  const api = chatMedia;
  const auth = readFileSync(new URL('../api/auth-v2.js', import.meta.url), 'utf8');
  assert.match(api, /size > 10 \* 1024 \* 1024/);
  assert.match(api, /meta\.parents\?\.includes\(config\.folders\?\.chatMedia\)/);
  assert.match(api, /if \(!member\) return no\(403/);
  assert.match(api, /verifyChatUpload/);
  assert.match(api, /verified\.mimeType !== match\[1\]/);
  assert.ok(api.includes('delete from hg2_img where gid = ${gid} and id = ${oldId}'));
  assert.match(auth, /drive\.file/);
});

test('group settings contain invitations and Drive while membership controls stay on settings', () => {
  const memberPage = v2.slice(v2.indexOf('const legacyMembersPageWithManagement'), v2.indexOf('const oldGroupSettings'));
  const groupSettings = v2.slice(v2.indexOf('groupSettingsPage ='));
  const membersComponent = readFileSync(new URL('../src/react/WelcomeDashboard.jsx', import.meta.url), 'utf8');
  assert.match(memberPage, /Host-only member management/);
  assert.match(membersComponent, /Host-only member management/);
  assert.match(membersComponent, /data-manage="cohost_add"/);
  assert.match(membersComponent, /data-manage="cohost_remove"/);
  assert.match(membersComponent, /data-manage="remove"/);
  assert.match(membersComponent, /data-manage="transfer"/);
  assert.doesNotMatch(memberPage, /invite-management|data-manage="drive"|data-manage="switch"/);
  assert.match(groupSettings, /invite-management/);
  assert.match(groupSettings, /data-manage="drive"/);
  const index = readFileSync(new URL('../index-v2.html', import.meta.url), 'utf8');
  assert.match(index, /Group membership/);
  assert.ok(index.indexOf('data-switch-groups') >= 0 && index.indexOf('data-leave-group') > index.indexOf('data-switch-groups'));
});

test('invite links use /signin and spending is rendered only in Budget', () => {
  const index = readFileSync(new URL('../index-v2.html', import.meta.url), 'utf8');
  const uiSource = readFileSync(new URL('../ui.js', import.meta.url), 'utf8');
  assert.ok(v2.includes("'/signin#join='"));
  assert.ok(index.includes("'/signin#join='"));
  assert.doesNotMatch(index, /money\(s\.spent\)|money\(spent\)|Recorded expenses/);
  assert.doesNotMatch(uiSource, /querySelectorAll\('#app \.stat'\).*remove/);
  assert.doesNotMatch(index, /data-action="refresh"/);
  assert.doesNotMatch(index, /A future home for random activity ideas/);
  const games = readFileSync(new URL('../people.js', import.meta.url), 'utf8');
  assert.match(games, /displayMemberName\(s\.winner\)/);
  assert.match(games, /displayMemberName\(n\)/);
  assert.doesNotMatch(games, /Tap Refresh/);
});

test('dashboard planning pulse no longer shows the source-record tag', () => {
  const index = readFileSync(new URL('../index-v2.html', import.meta.url), 'utf8');
  assert.doesNotMatch(index, /Source-record summary/);
});


test('profile editor consolidates username, allergies and avatar behind Edit profile', () => {
  assert.match(pages, /data-profile-edit/);
  assert.match(pages, /profile-edit-form/);
  assert.match(pages, /data-type="profile_update"/);
  assert.match(pages, /line\('Allergies'/);
  assert.match(pages, /line\('Food preferences'/);
  assert.match(pages, /Unsorted previous food note/);
  assert.match(pages, /legacyFoodNoteReviewed/);
});

test('group members and group settings are separate navigation destinations', () => {
  const index = readFileSync(new URL('../index-v2.html', import.meta.url), 'utf8');
  assert.match(index, /data-page="profile"/);
  assert.match(index, /data-page="members"/);
  assert.match(index, /data-page="settings"/);
  assert.match(index, /data-switch-groups/);
  assert.match(index, /data-leave-group/);
  assert.doesNotMatch(index, /Members &amp; settings/);
});


test('content pages do not show group workspace or group tools eyebrow headings', () => {
  const index = readFileSync(new URL('../index-v2.html', import.meta.url), 'utf8');
  assert.doesNotMatch(index, /class="eyebrow">GROUP WORKSPACE/);
  assert.doesNotMatch(index, /class="eyebrow">GROUP TOOLS/);
  assert.doesNotMatch(index, /class="navlabel">GROUP WORKSPACE/);
  assert.doesNotMatch(index, /class="navlabel">GROUP TOOLS/);
});


test('members appear once, with host-only role controls in a separate section', () => {
  const index = readFileSync(new URL('../index-v2.html', import.meta.url), 'utf8');
  assert.match(index, /foodNotesFor\(n\)/);
  assert.match(index, /foodNotesFor\(r\.n\)/);
  assert.match(index, /Event-specific food note/);
  assert.match(v2, /Host-only member management/);
  assert.match(v2, /cohost_add/);
  assert.match(v2, /cohost_remove/);
  assert.match(v2, /Transfer ownership/);
  assert.doesNotMatch(v2, /data\.members\.map\(n => line/);
});

test('group quote and tagline are removed from the interface', () => {
  const index = readFileSync(new URL('../index-v2.html', import.meta.url), 'utf8');
  assert.doesNotMatch(index, /groupQuoteFooter|Your people\. Your plans\. Your memories\./);
  assert.doesNotMatch(v2, /group_quote|Homepage quote/);
  assert.doesNotMatch(ui, /data\?\.quote|groupQuoteFooter/);
  const api = readFileSync(new URL('../api/app-v2.js', import.meta.url), 'utf8');
  assert.match(api, /hasOwnProperty\.call\(d, 'quote'\)/);
  assert.match(api, /delete d\.quote/);
});


test('chat bubbles size to their content, keep compact metadata and wrap long messages naturally', () => {
  assert.match(theme, /\.chat-shell \.chat-row \.msg\{[^}]*inline-size:fit-content/s);
  assert.match(theme, /flex:0 1 auto/);
  assert.match(theme, /max-inline-size:min\(76%,520px\)/);
  assert.match(theme, /overflow-wrap:break-word/);
  assert.match(theme, /word-break:normal/);
  assert.match(theme, /text-wrap:pretty/);
  assert.match(theme, /inline-size:max-content/);
  assert.match(theme, /\.chat-reaction-bar:empty\{display:none!important\}/);
  assert.match(theme, /max-inline-size:min\(84%,520px\)/);
});


test('WhatsApp-style chat timestamps sit inline with message text without adding a separate metadata row', () => {
  assert.match(pages, /msg-text[^\n]*msg-timestamp/);
  assert.match(pages, /!p\.attachment\?\.id && stamp/);
  assert.match(pages, /p\.attachment\?\.id && stamp/);
  assert.match(theme, /msg-text \.msg-timestamp\{[^}]*float:right/s);
  assert.match(theme, /\.msg-actions\{[^}]*height:0/s);
  assert.match(theme, /border-radius:18px 18px 18px 5px/);
  assert.match(theme, /--bubble-bg:#d9fdd3/);
});


test('final WhatsApp bubble layer overrides previous theme rules with compact tails and inline timestamps', () => {
  assert.match(theme, /Final WhatsApp bubble layer/);
  assert.match(theme, /\.chat-shell \.chat-row \.msg[\s\S]*?width:max-content/);
  assert.match(theme, /border-radius:18px 18px 18px 4px/);
  assert.match(theme, /border-radius:18px 18px 4px 18px/);
  assert.match(theme, /clip-path:polygon\(100% 0,100% 100%,0 100%\)/);
  assert.match(theme, /clip-path:polygon\(0 0,100% 100%,0 100%\)/);
  assert.match(theme, /--bubble-bg:#d9fdd3|background:#d9fdd3/);
  assert.match(theme, /msg-text \.msg-timestamp\{[\s\S]*?float:right/);
});



test('message bubble layout has no empty reaction or action rows and uses intrinsic children', () => {
  assert.match(pages, /reactionBar \? `<div class="chat-reaction-bar"/);
  assert.doesNotMatch(pages, /<div class="chat-reaction-bar">\$\{reactionBar\}<\/div>/);
  assert.match(pages, /msg-attachment-meta/);
  assert.match(theme, /Final intrinsic sizing overrides[\s\S]*?\.chat-shell \.chat-reaction-bar\{[\s\S]*?position:absolute/);
  assert.match(theme, /Final intrinsic sizing overrides[\s\S]*?\.chat-shell \.msg-actions\{[\s\S]*?position:absolute/);
  assert.match(theme, /Final intrinsic sizing overrides[\s\S]*?\.chat-shell \.reply-preview\{[\s\S]*?inline-size:fit-content/);
  assert.match(theme, /Final intrinsic sizing overrides[\s\S]*?\.chat-shell \.msg-text\{display:flow-root\}/);
  assert.match(theme, /Final intrinsic sizing overrides[\s\S]*?\.chat-shell \.msg-sender\{[\s\S]*?display:inline-block/);
});

test('chat timestamps remain compact and attachment timestamps do not use an empty actions row', () => {
  assert.match(pages, /!p\.attachment\?\.id && stamp/);
  assert.match(pages, /attachmentStamp/);
  assert.doesNotMatch(pages, /msg-actions">\$\{p\.attachment\?\.id/);
  assert.match(theme, /Final intrinsic sizing overrides[\s\S]*?\.msg-attachment-meta\{[\s\S]*?display:flex/);
});


test('chat emoji picker renders its category tabs and initial popular emoji grid', () => {
  assert.match(pages, /const chatEmojiTabs = Object\.keys\(CHAT_EMOJI_CATEGORIES\)/);
  assert.match(pages, /const chatInitialEmoji = CHAT_EMOJI_CATEGORIES\.Popular\.map/);
  assert.match(pages, /\$\{chatEmojiTabs\}/);
  assert.match(pages, /\$\{chatInitialEmoji\}/);
  assert.doesNotMatch(pages, /\$\{tabs\}|\$\{initialEmoji\}/);
  assert.match(pages, /data-chat-emoji-category=/);
  assert.match(pages, /data-chat-insert-emoji=/);
});

test('chat composer includes a categorized native emoji picker with cursor-aware insertion', () => {
  assert.match(pages, /data-chat-emoji-toggle/);
  assert.match(pages, /data-chat-emoji-picker/);
  assert.match(pages, /CHAT_EMOJI_CATEGORIES/);
  assert.match(pages, /data-chat-emoji-category/);
  assert.match(pages, /data-chat-insert-emoji/);
  assert.match(pages, /setRangeText\(emoji, start, end, 'end'\)/);
  assert.match(theme, /Apple Color Emoji/);
  assert.match(theme, /Noto Color Emoji/);
  assert.match(theme, /\.chat-emoji-picker\[hidden\]\{display:none!important\}/);
});

test('chat media upload start bypasses event-scoped mutations', () => {
  const api = readFileSync(new URL('../api/app-v2.js', import.meta.url), 'utf8');
  assert.match(api, /startsWith\('chat_media_'\)/);
  assert.match(chatMedia, /if \(b\.type === 'chat_media_start'\)/);
  assert.match(chatMedia, /if \(b\.type === 'chat_media_finish'\)/);
});

test('HEIC conversion decodes the JPEG data URL locally without a fetch round-trip', () => {
  assert.match(pages, /const binary = atob\(match\[1\]\)/);
  assert.match(pages, /new Uint8Array\(binary\.length\)/);
  assert.match(pages, /new Blob\(\[bytes\], \{ type: 'image\/jpeg' \}\)/);
  assert.doesNotMatch(pages, /fetch\(jpegData\)/);
});

test('Drive resumable session creation forwards only the already validated app Origin', () => {
  const api = chatMedia;
  const drive = readFileSync(new URL('../api/_google-v2.js', import.meta.url), 'utf8');
  assert.match(api, /isAllowedAppOrigin\(req\.headers\.origin,[\s\S]*?\)\) \{/);
  assert.match(api, /startChatUpload\(group\.name, fileName, mime, size, new URL\(req\.headers\.origin\)\.origin\)/);
  assert.match(drive, /async startChatUpload\(groupName, fileName, mime, size, appOrigin\)/);
  assert.match(drive, /Origin: appOrigin/);
});

test('multiple selected chat images survive redraws and clear only on removal, completion or group switch', () => {
  assert.match(pages, /let chatSelectedFiles = \[\]/);
  assert.match(pages, /type="file" accept="image\/\*,\.heic,\.heif" multiple hidden/);
  assert.match(pages, /Array\.from\(input\.files \|\| \[\]\)/);
  assert.match(pages, /chatSelectedFiles\.push\(file\)/);
  assert.match(pages, /const existing = new Set\(chatSelectedFiles\.map/);
  assert.match(pages, /function chatSelectionMarkup\(\)/);
  assert.match(pages, /chat-selection-grid/);
  assert.match(pages, /chat-selection-number/);
  assert.match(pages, /data-chat-remove-selected=/);
  assert.match(pages, /Tap \+ to add more images/);
  assert.match(pages, /if \(chatSelectedGroup && currentGroup !== chatSelectedGroup\) \{[\s\S]*?chatSelectedFiles = \[\]/);
  assert.match(pages, /chatSelectedFiles\.forEach\(releaseChatPreviewUrl\)/);
  assert.match(pages, /chatSelectedFiles = \[\]/);
});

test('chat upload progress and Send disabled state survive periodic rerenders', () => {
  assert.match(pages, /let chatUploadStatus = \{ message: '', percent: null, error: false \}/);
  assert.match(pages, /chatUploadStatus\.message \? '' : 'hidden'/);
  assert.match(pages, /chatUploadInProgress \? 'disabled aria-busy="true"'/);
});

test('invalid image formats show inline errors and release the Send lock', () => {
  assert.match(pages, /supported formats are JPEG, PNG, GIF, WebP, AVIF, BMP, TIFF, HEIC and HEIF/);
  assert.match(pages, /finally \{\s*setBusy\(false\);\s*\}/);
});

test('chat media upload reports progress, disables Send, blocks duplicate submissions and retains failed drafts', () => {
  assert.match(pages, /id="chat-upload-status"/);
  assert.match(pages, /data-chat-upload-progress/);
  assert.match(pages, /onProgress\(Math\.round\(end \/ file\.size \* 100\)\)/);
  assert.match(pages, /sendButton\.disabled = chatUploadInProgress/);
  assert.match(pages, /if \(chatUploadInProgress\) return/);
  assert.match(pages, /const detail = error\.message/);
  assert.match(pages, /showError\(sentCount[\s\S]*?detail\)/);
  assert.doesNotMatch(pages, /catch \(error\) \{[^}]*formEl\.reset\(\)/s);
});

test('chat image uploads use bounded same-origin chunks instead of browser-to-Drive CORS requests', () => {
  assert.match(pages, /file\.slice\(offset, end\)\.arrayBuffer\(\)/);
  assert.match(pages, /type: 'chat_media_upload_chunk'/);
  assert.doesNotMatch(pages, /xhr\.open\('PUT', uploadUrl\)/);
  const drive = readFileSync(new URL('../api/_google-v2.js', import.meta.url), 'utf8');
  assert.match(drive, /export async function uploadChatChunk/);
  assert.match(drive, /target\.hostname !== 'www\.googleapis\.com'/);
  assert.match(drive, /Content-Range/);
  assert.match(drive, /response\.status === 308/);
  const api = chatMedia;
  assert.match(api, /b\.type === 'chat_media_upload_chunk'/);
  assert.match(api, /uploadChatChunk\(uploadSession\.uploadUrl/);
});

test('chat upload session tokens are sealed and bound to the authenticated member and group', () => {
  const api = chatMedia;
  assert.match(api, /seal\(\{[\s\S]*uploadUrl: upload\.uploadUrl,[\s\S]*driveConnectionId: config\.driveConnectionId,[\s\S]*exp:/);
  assert.match(api, /unseal\(str\(b\.uploadToken, 4096\)\)/);
  assert.match(api, /uploadSession\.gid !== gid \|\| uploadSession\.sub !== me\.sub/);
  assert.match(api, /uploadSession\.exp <= Date\.now\(\)/);
  assert.match(pages, /type: 'chat_media_upload_chunk', uploadToken/);
});


test('chat images hide the visible filename while retaining attachment metadata for accessibility and storage', () => {
  assert.match(pages, /data-chat-attachment=.*aria-label="Open image \$\{esc\(p\.attachment\.name \|\| 'attachment'\)\}"/);
  assert.match(pages, /alt="\$\{esc\(p\.attachment\.name \|\| 'Chat image'\)\}"/);
  assert.doesNotMatch(pages, /<span>\$\{esc\(p\.attachment\.name/);
  const api = chatMedia;
  assert.match(api, /name: str\(b\.name/);
});


test('chat composer accepts multiple images and sends each as a separate verified Drive message', () => {
  assert.match(pages, /type="file" accept="image\/\*,\.heic,\.heif" multiple hidden/);
  assert.match(pages, /const files = chatSelectedFiles\.length[\s\S]*?\[\.\.\.chatSelectedFiles\]/);
  assert.match(pages, /for \(let index = 0; index < files\.length; index\+\+\)/);
  assert.match(pages, /type: 'chat_media_start'/);
  assert.match(pages, /type: 'chat_media_finish'/);
  assert.match(pages, /const messagePayload = index === 0 \? payload : \{ \.\.\.payload, text: '', replyTo: '' \}/);
  assert.match(pages, /sentCount\+\+/);
  assert.match(pages, /Remaining images were kept selected/);
});

test('successful chat image upload confirmation disappears after three seconds', () => {
  assert.match(pages, /setChatUploadStatus\(files\.length === 1 \? 'Image sent\.' : files\.length \+ ' images sent\.', 100\)/);
  assert.match(pages, /chatUploadStatusTimer = setTimeout\(\(\) => \{/);
  assert.match(pages, /\}, 3000\)/);
  assert.match(pages, /status\.hidden = true/);
});



test('chat upload completion re-enables controls from the current DOM after a redraw', () => {
  assert.ok(pages.includes('function setChatUploadControlsBusy(busy, root = document)'));
  assert.ok(pages.includes("root.querySelector('form[data-type="));
  assert.ok(pages.includes('finally {'));
  assert.ok(pages.includes('setBusy(false);'));
  assert.ok(pages.includes('const setBusy = busy => setChatUploadControlsBusy(busy)'));
});
test('failed chat thumbnails show an in-button retry label and a tap retries hydration', () => {
  assert.ok(pages.includes('chat-thumb-fallback'));
  assert.ok(pages.includes('Image unavailable. Tap to retry'));
  assert.ok(pages.includes("img.dataset.failed = 'true'"));
  assert.ok(pages.includes('delete thumbnail.dataset.failed'));
  assert.ok(pages.includes('retry.hidden = true'));
});

test('chat media migration is persisted without entering event-scoped apply dispatch', () => {
  const api = readFileSync(new URL('../api/app-v2.js', import.meta.url), 'utf8');
  assert.ok(api.includes("startsWith('chat_media_')"));
  assert.ok(chatMedia.includes("if (b.type === 'chat_media_migrate')"));
  assert.ok(chatMedia.includes('saveNormalizedRecords(sql, gid, group.v, d)'));
  assert.ok(chatMedia.includes('delete from hg2_img where gid = ${gid} and id = ${oldId}'));
  assert.ok(api.includes('Event lookup failed:'));
  assert.ok(api.includes('requestType, idSent:'));
});


test('WhatsApp-style Group Info screen exposes Overview, Members, Media and Settings', () => {
  assert.ok(pages.includes('function chatInfoPage()'));
  assert.ok(pages.includes('data-chat-info-tab="members"'));
  assert.ok(pages.includes('data-chat-info-tab="media"'));
  assert.ok(pages.includes('data-chat-info-tab="settings"'));
  assert.ok(index.includes("groupPage==='chat-info'?chatInfoPage()"));
});

test('chat image taps open a full-screen viewer and are excluded from swipe reply', () => {
  assert.ok(pages.includes('function openChatImageViewer(ids, index = 0)'));
  assert.ok(pages.includes('data-chat-viewer-image'));
  assert.ok(pages.includes('data-chat-viewer-next'));
  assert.ok(pages.includes("ev.target.closest('[data-chat-attachment],button"));
  assert.ok(pages.includes('data-chat-gallery='));
});

test('consecutive images from one sender render in a WhatsApp-style grid', () => {
  assert.ok(pages.includes('const chatImageGroups = new Map()'));
  assert.ok(pages.includes('gap > 120000'));
  assert.ok(pages.includes('chat-media-grid count-'));
  assert.ok(pages.includes('chat-media-more'));
  assert.ok(theme.includes('.chat-media-grid'));
});

test('Group Info media thumbnails use the authenticated chat media loader', () => {
  assert.ok(pages.includes('.chat-info-shell img[data-chat-thumb]'));
  assert.ok(pages.includes("chatInfoTab === 'media'"));
});


test('retrying an unavailable chat thumbnail does not open the image viewer', () => {
  assert.ok(pages.includes("if (ev.target.closest('.chat-thumb-fallback')) return;"));
  assert.ok(pages.includes('chat-info-media-item'));
  assert.ok(pages.includes('class="chat-thumb-fallback" hidden'));
});


test('every image in a grouped run retains its own caption, message actions and pin-jump target', () => {
  assert.equal(pages.includes("if (imageGroup[0].id !== p.id) return '';"), false);
  assert.ok(pages.includes('const rows = messages.map((p, i) => {'));
  assert.ok(pages.includes('id="chat-${esc(p.id)}" data-chat-message'));
  assert.ok(pages.includes('const attachment = p.attachment?.id && imageGroup[0].id === p.id ?'));
  assert.ok(pages.includes('esc(p.text)'));
  assert.ok(pages.includes('data-chat-react="${esc(p.id)}"'));
  assert.ok(pages.includes('data-chat-pin="${esc(p.id)}"'));
  assert.ok(pages.includes('data-chat-edit="${esc(p.id)}"'));
  assert.ok(pages.includes('data-chat-delete="${esc(p.id)}"'));
  assert.ok(pages.includes('data-chat-jump="${esc(p.id)}"'));
  assert.equal(pages.includes('id="chat-${esc(item.id)}"'), false);
});


test('chat and Group Info render useful content immediately without waiting for React', () => {
  assert.match(pages, /function chatPage\(\)\s*\{[\s\S]*?return legacyChatPage\(\)/);
  assert.match(pages, /function chatInfoPage\(\)\s*\{[\s\S]*?return legacyChatInfoPage\(\)/);
  assert.doesNotMatch(pages.slice(pages.indexOf('function chatPage()'), pages.indexOf('let mediaSyncPromise')), /Loading chat header|Loading messages|Loading composer/);
  assert.doesNotMatch(pages.slice(pages.indexOf('function chatInfoPage()'), pages.indexOf('const beginChatReply')), /Loading group information/);
});

test('chat redraws preserve the reading position, draft, focus and caret', () => {
  assert.match(pages, /const previousScrollTop = box\?\.scrollTop \|\| 0/);
  assert.match(pages, /next\.scrollTop = \(!wasChat \|\| nearBottom\) \? next\.scrollHeight : previousScrollTop/);
  assert.match(pages, /window\.rhChatDraftRestore = \{ value: draft, focused, selectionStart, selectionEnd \}/);
  assert.match(pages, /restored\.setSelectionRange\(saved\.selectionStart, saved\.selectionEnd\)/);
  assert.match(pages, /restored\.value = saved\.value/);
});

test('chat composer and Group Info retain mobile-safe tap targets and responsive bounds', () => {
  assert.match(theme, /\.chat-header-open\{[^}]*min-height:44px/);
  assert.match(theme, /\.chat-attach-btn,\.chat-emoji-toggle\{[^}]*min-height:44px/);
  assert.match(theme, /\.chat-send-btn\{[^}]*min-height:44px/);
  assert.match(theme, /\.chat-info-shell\{width:100%;max-width:760px;min-width:0/);
  assert.match(theme, /@media\(max-height:620px\) and \(max-width:760px\)/);
});
