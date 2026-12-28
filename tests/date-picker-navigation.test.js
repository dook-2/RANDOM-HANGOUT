import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('date picker parses the stored year-month pair before rendering', async () => {
  const html = await readFile(new URL('../index-v2.html', import.meta.url), 'utf8');
  assert.match(html, /const \[viewYear,viewMonth\]=w\.dataset\.viewMonth\.split\('-'\)\.map\(Number\);return new Date\(viewYear,viewMonth,1\)/);
  assert.doesNotMatch(html, /new Date\(Number\(w\.dataset\.viewMonth\)/);
});

test('December-to-January navigation preserves the year and zero-based month', () => {
  const current = new Date(2026, 11, 1);
  const next = new Date(current.getFullYear(), current.getMonth() + 1, 1);
  const stored = next.getFullYear() + '-' + String(next.getMonth()).padStart(2, '0');
  const [year, month] = stored.split('-').map(Number);
  const rendered = new Date(year, month, 1);
  assert.equal(rendered.getFullYear(), 2027);
  assert.equal(rendered.getMonth(), 0);
  assert.equal(rendered.getDate(), 1);
});
