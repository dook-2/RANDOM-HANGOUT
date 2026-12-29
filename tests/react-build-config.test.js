import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('React library build replaces process.env.NODE_ENV for browsers', async () => {
  const config = await readFile(new URL('../vite.react.config.js', import.meta.url), 'utf8');
  assert.match(config, /'process\.env\.NODE_ENV': JSON\.stringify\('production'\)/);
});
