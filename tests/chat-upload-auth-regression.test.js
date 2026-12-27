import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { seal, unseal, InvalidSealedValueError } from '../api/_seal-v2.js';

const pages = readFileSync(new URL('../pages.js', import.meta.url), 'utf8');
const api = readFileSync(new URL('../api/app-v2.js', import.meta.url), 'utf8');
const chatMedia = readFileSync(new URL('../api/chat-media-v2.js', import.meta.url), 'utf8');
const auth = readFileSync(new URL('../api/auth-v2.js', import.meta.url), 'utf8');

test('sealed values round-trip and reject missing, malformed, tampered and non-object payloads', () => {
  process.env.SESSION_KEY = 'test-session-key-for-sealed-value-regression';
  const value = { nonce: 'test-nonce' };
  assert.deepEqual(unseal(seal(value)), value);
  for (const input of [undefined, null, '', 'not-base64url!', 'a', 'A'.repeat(40)]) {
    assert.throws(() => unseal(input), InvalidSealedValueError);
  }
  const sealed = seal(value);
  const tampered = (sealed[0] === 'A' ? 'B' : 'A') + sealed.slice(1);
  assert.throws(() => unseal(tampered), InvalidSealedValueError);
  assert.throws(() => unseal(seal(null)), InvalidSealedValueError);
  assert.ok(auth.includes('Your sign-in session expired. Start again.'));
  assert.ok(auth.includes('Your sign-in session is invalid. Start again.'));
});

test('upload busy helper re-queries live controls after a composer redraw', () => {
  const helperStart = pages.indexOf('function setChatUploadControlsBusy(');
  const helperEnd = pages.indexOf(String.fromCharCode(10) + '}', helperStart) + 2;
  assert.ok(helperStart >= 0 && helperEnd > helperStart, 'live-DOM helper exists');
  const helper = pages.slice(helperStart, helperEnd);
  const makeControl = () => ({ disabled: false, attrs: {}, setAttribute(name, value) { this.attrs[name] = value; } });
  const makeForm = () => ({ send: makeControl(), attach: makeControl(), querySelector(selector) { return selector === '.chat-send-btn' ? this.send : selector === '.chat-attach-btn' ? this.attach : null; } });
  let currentForm = makeForm();
  const document = { querySelector(selector) { return selector === 'form[data-type="chat_send"]' ? currentForm : null; } };
  const context = { document, chatUploadInProgress: false };
  vm.runInNewContext(helper, context);
  context.setChatUploadControlsBusy(true);
  assert.equal(currentForm.send.disabled, true);
  assert.equal(currentForm.attach.disabled, true);
  const staleForm = currentForm;
  currentForm = makeForm(); // Simulate render() replacing the composer mid-upload.
  context.setChatUploadControlsBusy(false); // Successful upload completion.
  assert.equal(currentForm.send.disabled, false);
  assert.equal(currentForm.attach.disabled, false);
  assert.equal(currentForm.send.attrs['aria-busy'], 'false');
  assert.equal(currentForm.attach.attrs['aria-disabled'], 'false');
  assert.equal(staleForm.send.disabled, true);
  assert.ok(pages.includes('finally {'));
  assert.ok(pages.includes('setBusy(false);'));
  assert.ok(pages.includes('showError(sentCount'));
});

test('event lookup diagnostics expose only an allowlisted request type and id presence', () => {
  assert.ok(api.includes('Event lookup failed:'));
  assert.ok(api.includes('requestType, idSent:'));
  assert.ok(api.includes("/^[a-z0-9_]{1,64}$/i.test(rawType) ? rawType : 'unknown'"));
  assert.ok(!api.includes("console.warn('Event lookup failed:', req.body"));
});


test('chat upload verification and message persistence are isolated in the dedicated endpoint', () => {
  assert.match(chatMedia, /b\.type === 'chat_media_finish'/);
  assert.match(chatMedia, /verifyChatUpload\(fileId\)/);
  assert.match(chatMedia, /apply\(d, message, name, host, me\.sub, gid, member\.member_id\)/);
  assert.match(chatMedia, /saveNormalizedRecords\(sql, gid, group\.v, d\)/);
  assert.match(chatMedia, /if \(!saved\.length\) return no\(409/);
  assert.match(api, /b\.type === 'chat_send' && b\.attachment\?\.id/);
  assert.doesNotMatch(api, /verifiedChatUpload/);
});
