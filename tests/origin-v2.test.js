import test from 'node:test';
import assert from 'node:assert/strict';
import { isAllowedAppOrigin } from '../api/_origin-v2.js';

const production = 'https://random-hangout.vercel.app';
const preview = 'random-hangout-8ndfj6opn-dan-i.vercel.app';

test('production accepts only the configured canonical app origin', () => {
  assert.equal(isAllowedAppOrigin(production, production, preview, 'production'), true);
  assert.equal(isAllowedAppOrigin('https://evil.example', production, preview, 'production'), false);
  assert.equal(isAllowedAppOrigin('https://random-hangout.vercel.app.evil.example', production, preview, 'production'), false);
});

test('preview accepts its exact Vercel deployment origin without widening production', () => {
  assert.equal(isAllowedAppOrigin('https://' + preview, production, preview, 'preview'), true);
  assert.equal(isAllowedAppOrigin('https://other-preview.vercel.app', production, preview, 'preview'), false);
  assert.equal(isAllowedAppOrigin('https://' + preview, production, preview, 'production'), false);
});

test('origin validation rejects missing, malformed and non-canonical origin values', () => {
  assert.equal(isAllowedAppOrigin('', production, preview, 'preview'), false);
  assert.equal(isAllowedAppOrigin('not a url', production, preview, 'preview'), false);
  assert.equal(isAllowedAppOrigin('https://' + preview + '/', production, preview, 'preview'), false);
  assert.equal(isAllowedAppOrigin('https://' + preview, production, '', 'preview'), false);
});

test('app API delegates origin checks to the strict environment-aware helper', async () => {
  const { readFileSync } = await import('node:fs');
  const api = readFileSync(new URL('../api/app-v2.js', import.meta.url), 'utf8');
  assert.match(api, /import \{ isAllowedAppOrigin \} from '\.\/\_origin-v2\.js'/);
  assert.match(api, /isAllowedAppOrigin\(req\.headers\.origin, process\.env\.APP_URL, process\.env\.VERCEL_URL, process\.env\.VERCEL_ENV\)/);
});
