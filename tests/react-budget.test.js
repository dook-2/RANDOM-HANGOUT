import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const component = readFileSync(new URL('../src/react/WelcomeDashboard.jsx', import.meta.url), 'utf8');
const entry = readFileSync(new URL('../src/react/main.jsx', import.meta.url), 'utf8');
const money = readFileSync(new URL('../money.js', import.meta.url), 'utf8');
const index = readFileSync(new URL('../index-v2.html', import.meta.url), 'utf8');

test('React Budget & Payments component is exported and mounted only through the event budget tab', () => {
  assert.match(component, /export function BudgetTab/);
  assert.match(entry, /mountBudgetTab/);
  assert.match(index, /mountReactBudget\(e\)/);
  assert.match(index, /rh-react-budget-root/);
});

test('budget plan retains unit price, quantity and planned total fields', () => {
  assert.match(component, /Unit price/);
  assert.match(component, /name="price"|input\('price'/);
  assert.match(component, /input\('qty'/);
  assert.match(component, /data-type="budget_save"/);
  assert.match(component, /data-edit="budget"/);
  assert.match(component, /data-type="budget_del"/);
});

test('expenses retain budgeted and actual values, categories, dates, notes and audit history', () => {
  for (const value of ['budgeted', 'amt', 'category', 'spentAt', 'notes', 'audit', 'spend_save', 'spend_del']) {
    assert.ok(component.includes(value), 'Missing expense contract: ' + value);
  }
  assert.match(component, /data-edit="spend"/);
});

test('payment submissions preserve receipt, transaction reference and supported methods', () => {
  assert.match(component, /id="payform"/);
  assert.match(component, /id="proof"/);
  assert.match(component, /Transaction reference/);
  for (const method of ['Mobile Money', 'Bank transfer', 'Card', 'Cash']) assert.ok(component.includes(method));
  assert.match(money, /f\.id !== 'payform'/);
  assert.match(money, /body\.img = c\.toDataURL/);
});

test('host payment review, correction, rejection and audit history remain available', () => {
  for (const value of ['pay_review', 'pay_edit', 'pay_del', 'Pending Confirmation', 'Confirmed', 'Rejected', 'reviewedBy', 'history']) {
    assert.ok(component.includes(value), 'Missing payment contract: ' + value);
  }
  assert.match(component, /isHost && payment\.status === 'Pending Confirmation'/);
  assert.match(component, /payment\.audit/);
});

test('financial summaries use authoritative event totals and export remains wired', () => {
  assert.match(component, /event\?\.totals/);
  assert.match(component, /totals\.budget/);
  assert.match(component, /totals\.spent/);
  assert.match(component, /totals\.confirmed/);
  assert.match(component, /data-export="finance"/);
  assert.match(money, /b\.dataset\.export === 'finance'/);
});

test('legacy budget renderer remains as a fallback and React roots are unmounted between tabs', () => {
  assert.match(money, /function legacyMoneyTab/);
  assert.match(money, /function moneyTab\(e\)/);
  assert.match(index, /legacyMoneyTab\(event\)/);
  assert.match(index, /rhUnmountBudget/);
});


test('mobile budget plan keeps quantity explicit and payment submissions use themed responsive rows', () => {
  assert.match(component, /data-label="Quantity"><strong className="budget-quantity-value">\{line\.qty\}/);
  assert.match(component, /className="line money-payment-row"/);
  const styles = readFileSync(new URL('../src/react/styles.css', import.meta.url), 'utf8');
  assert.match(styles, /\.budget-quantity-value/);
  assert.match(styles, /\.money-payment-row\s*\{[\s\S]*?grid-template-columns:\s*minmax\(0,\s*1fr\)\s+auto/);
  assert.match(styles, /\.money-payment-row \.money-payment-actions/);
  assert.match(styles, /@media \(max-width: 560px\)[\s\S]*?\.money-payment-row \{ grid-template-columns: minmax\(0, 1fr\)/);
});
