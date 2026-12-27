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
  assert.match(v2, /data-manage="whatsapp"/);
});
