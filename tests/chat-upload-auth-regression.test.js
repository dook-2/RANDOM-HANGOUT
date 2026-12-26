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

test('upload busy helper queries fresh controls so a redraw cannot strand Send or Attach disabled', () => {
  const helperMatch = pages.match(/function setChatUploadControlsBusy\\(busy, root = document\\) \\{[\\s\\S]*?\\n\\}/);
  assert.ok(helperMatch, 'live-DOM helper exists');
  const makeControl = () => ({ disabled: false, attrs: {}, setAttribute(name, value) { this.attrs[name] = value; } });
  const makeForm = () => ({ send: makeControl(), attach: makeControl(), querySelector(selector) { return selector === '.chat-send-btn' ? this.send : selector === '[data-chat-attach]' ? this.attach : null; } });
  let currentForm = makeForm();
  const document = { querySelector(selector) { return selector === 'form[data-type="chat_send"]' ? currentForm : null; } };
  const context = { document, chatUploadInProgress: false };
  vm.runInNewContext(helperMatch[0], context);
  context.setChatUploadControlsBusy(true);
  assert.equal(currentForm.send.disabled, true);
  assert.equal(currentForm.attach.disabled, true);
  const staleForm = currentForm;
  currentForm = makeForm(); // render() replaces the composer during the upload
  context.setChatUploadControlsBusy(false); // successful completion/finally path
  assert.equal(currentForm.send.disabled, false);
  assert.equal(currentForm.attach.disabled, false);
  assert.equal(currentForm.send.attrs['aria-busy'], 'false');
  assert.equal(currentForm.attach.attrs['aria-disabled'], 'false');
  assert.equal(staleForm.send.disabled, true); // only the current DOM is targeted
  assert.match(pages, /finally \\{\\s*setBusy\\(false\\);\\s*\\}/);
});

test('event lookup diagnostics log only an allowlisted request type and id presence', () => {
  assert.ok(api.includes('Event lookup failed:'));
  assert.ok(api.includes('requestType, idSent:'));
  assert.match(api, /const requestType = typeof rawType === 'string' && \/\\^\\[a-z0-9_\\]\\{1,64\\}\\$\\/i\\.test\\(rawType\\) \? rawType : 'unknown'/);
  assert.doesNotMatch(api, /console\\.(?:warn|error)\\([^\\n]*req\\.body/);
});
