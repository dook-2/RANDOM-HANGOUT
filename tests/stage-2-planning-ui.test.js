import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('poll UI exposes every server-supported poll setting and host lifecycle action', () => {
  const html = read('index-v2.html');
  for (const value of ['single', 'multiple', 'yesno', 'date', 'allowChange', 'anonymous', 'after_close', 'poll_close', 'poll_reopen', 'poll_finalize', 'poll_delete']) {
    assert.ok(html.includes(value), value);
  }
  assert.match(html, /name="opts"/);
  assert.match(html, /name="opt"/);
  assert.match(html, /data-poll-delete/);
  assert.match(html, /Results are hidden until the poll closes/);
});

test('event creation and editing expose Mobile Money destination fields', () => {
  const html = read('index-v2.html');
  const money = read('money.js');
  for (const field of ['payToNumber', 'payToName']) assert.ok(html.includes(field), field);
  assert.match(money, /e\.payToNumber/);
  assert.match(money, /e\.payToName/);
  assert.match(money, /Pay to · Mobile Money/);
});

test('WhatsApp invite and event links preserve the one-tap RSVP intent through Google sign-in', () => {
  const v2 = read('v2.js');
  const html = read('index-v2.html');
  assert.match(v2, /new URLSearchParams\(location\.hash/);
  assert.match(v2, /rh2-rsvp/);
  assert.match(v2, /invite_check/);
  assert.match(v2, /resolved\.member/);
  assert.match(v2, /window\.rhPendingRSVP = pending/);
  assert.match(html, /data-action="share-event"/);
  assert.match(html, /data-action="confirm-rsvp"/);
  assert.match(html, /data-action="dismiss-rsvp"/);
  assert.match(v2, /data-manage="share"/);
  assert.match(v2, /navigator\.share\(\{ title, text, url: link \}\)/);
});


test('event saves use returned data without a second full-group reload', () => { const html=read('index-v2.html'); assert.match(html,/if\(d\.events&&d\.members\)data=d/); assert.doesNotMatch(html,/type:'load',\.\.\.auth/); });
test('event details expose clearable date, venue, deadline, description and map fields', () => { const html=read('index-v2.html'),extra=read('api/_extra.js'); assert.match(html,/dateTimeField\('when'/); assert.match(html,/dateTimeField\('deadline'/); for(const name of ['venue','notes','map']) assert.match(html,new RegExp('name="'+name+'"')); assert.match(html,/data-picker-clear/); assert.match(extra,/hasOwnProperty\.call\(b, k\)/); assert.match(extra,/if \(b\.map != null\) e\.map = str\(b\.map, 300\)/); });
test('game result controls use IDs and legacy results are migrated', () => { const ui=read('people.js'),api=read('api/_people.js'),app=read('api/app-v2.js'); assert.match(ui,/del\('win_del', e\.id, s\.id\)/); assert.match(api,/const s = find\(e\.scores\)/); assert.match(api,/export function ensureScoreIds/); assert.match(app,/ensureScoreIds\(d\)/); });
test('chat image cache has entry and byte limits with least-recently-used eviction', () => { const pages=read('pages.js'); assert.match(pages,/CHAT_IMAGE_CACHE_MAX_ENTRIES = 6/); assert.match(pages,/CHAT_IMAGE_CACHE_MAX_BYTES = 18 \* 1024 \* 1024/); assert.match(pages,/while \(chatImageCache\.size > CHAT_IMAGE_CACHE_MAX_ENTRIES \|\| chatImageCacheBytes > CHAT_IMAGE_CACHE_MAX_BYTES\)/); assert.match(pages,/chatImageCache\.delete\(oldest\)/); });
