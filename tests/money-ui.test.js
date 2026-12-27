import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const money = readFileSync(new URL('../money.js', import.meta.url), 'utf8');
const theme = readFileSync(new URL('../theme.js', import.meta.url), 'utf8');

test('budget tables use semantic headers and responsive labelled cells', () => {
  assert.match(money, /<thead><tr>\$\{head\.map\(h => `<th scope="col">/);
  assert.match(money, /data-label=/);
  assert.match(theme, /\.money-table tbody tr\{display:grid/);
});

test('budget summary metrics do not add explanatory subtext below every figure', () => {
  assert.match(money, /<article class="money-metric"><small>Planned budget<\/small><strong>\$\{money\(planned\)\}<\/strong><\/article>/);
  assert.doesNotMatch(money, /Estimated from budget items|Planned budget minus actual spend/);
});

test('payment references, review notes and audit history remain available in collapsed details', () => {
  assert.match(money, /<summary>Payment details<\/summary>/);
  assert.match(money, /<summary>Audit \(\$\{p\.audit\.length\}\)<\/summary>/);
  assert.match(money, /<summary>History<\/summary>/);
});
