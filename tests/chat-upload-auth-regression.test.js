import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { seal, unseal, InvalidSealedValueError } from '../api/_seal-v2.js';

const pages = readFileSync(new URL('../pages.js', import.meta.url), 'utf8');
const api = readFileSync(new URL('../api/app-v2.js', import.meta.url), 'utf8');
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


test('chat upload verification survives one forced optimistic-concurrency conflict', () => {
  const declaration = 'let verifiedChatUpload = false;';
  const retryLoop = 'for (let attempt = 0; attempt < 5; attempt++) {';
  const declarationAt = api.indexOf(declaration);
  const retryAt = api.indexOf(retryLoop);
  assert.ok(declarationAt >= 0 && declarationAt < retryAt, 'verification state is request-scoped, outside the retry loop');
  assert.equal(api.indexOf(declaration, retryAt), -1, 'verification state is not recreated on retry');

  const guardAt = api.indexOf("if (b.type === 'chat_send' && b.attachment?.id && !verifiedChatUpload)");
  assert.ok(guardAt > retryAt, 'the chat-send guard uses the retained verification state');
  const guardEnd = api.indexOf('\\n', guardAt);
  const guard = api.slice(guardAt, guardEnd);
  const context = { no: () => false };
  const retrySource = `function retryAfterConflict() {
    ${declaration}
    verifiedChatUpload = true; // chat_media_finish verified the Drive file
    let attempts = 0;
    for (let attempt = 0; attempt < 5; attempt++) {
      if (attempts++ === 0) continue; // force the first optimistic update to conflict
      const b = { type: 'chat_send', attachment: { id: 'verified-drive-file' } };
      ${guard}
      return true;
    }
    return false;
  }
  retryAfterConflict();`;
  assert.equal(vm.runInNewContext(retrySource, context), true, 'the retry accepts the already verified attachment instead of returning 403');
});
