import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const component = readFileSync(new URL('../src/react/WelcomeDashboard.jsx', import.meta.url), 'utf8');
const entry = readFileSync(new URL('../src/react/main.jsx', import.meta.url), 'utf8');
const people = readFileSync(new URL('../people.js', import.meta.url), 'utf8');
const index = readFileSync(new URL('../index-v2.html', import.meta.url), 'utf8');
const polish = readFileSync(new URL('../polish.css', import.meta.url), 'utf8');

test('React Food & Items screen is mounted only for the event food tab and has a legacy fallback', () => {
  assert.match(component, /export function FoodTab/);
  assert.match(entry, /mountFoodTab/);
  assert.match(index, /mountReactFood\(e\)/);
  assert.match(index, /rh-react-food-root/);
  assert.match(index, /legacyFoodTab\(event\)/);
  assert.match(people, /function legacyFoodTab/);
});

test('bring-list items preserve member claims, quantity updates and claim removal', () => {
  for (const contract of ['claim_save', 'claim_del', 'Your quantity', 'quantity not set', 'data-ref={item.id}']) {
    assert.ok(component.includes(contract), 'Missing bring-list contract: ' + contract);
  }
  assert.match(component, /item\.claims/);
  assert.match(component, /item\.by/);
});

test('item creation, owner editing and host deletion remain permission-aware', () => {
  assert.match(component, /data-type="item_save"/);
  assert.match(component, /isHost \|\| item\.owner === me/);
  assert.match(component, /data-type="item_del"/);
});

test('menu ordering and cancellation remain available to members', () => {
  assert.match(component, /data-type="order"/);
  assert.match(component, /ordered \? 'Cancel order' : 'Order'/);
  assert.match(component, /orders\.includes\(me\)/);
});

test('menu editing, order removal and dish deletion remain host-only', () => {
  assert.match(component, /isHost \? \(/);
  assert.match(component, /data-type="dish_save"/);
  assert.match(component, /data-type="order_del"/);
  assert.match(component, /data-type="dish_del"/);
  assert.match(component, /data-type="dish"/);
});

test('Food & Items reuses existing delegated form and click handlers without changing API contracts', () => {
  for (const type of ['claim_save', 'claim_del', 'item_save', 'item_del', 'dish_save', 'dish_del', 'order', 'order_del']) {
    assert.ok(people.includes(type) || component.includes(type), 'Missing existing action: ' + type);
  }
  assert.match(index, /form\[data-type\]/);
  assert.match(index, /if\(t\)\{const p=\{\.\.\.b\.dataset\}/);
});

test('Food entry forms are collapsed and edit actions remain separated', () => {
  assert.match(component, /rh-entry-form/);
  assert.match(component, /food-edit-actions/);
  assert.match(component, /food-needed-quantity/);
});


test('bring quantity action has no standalone divider and remains within each food item card', () => {
  assert.match(component, /<article className="food-item"[\s\S]*?<details className="rh-entry-form food-claim-entry"/);
  assert.match(polish, /\.food-item>\.food-claim-entry\{margin-top:8px;padding-top:0;border-top:0\}/);
});

test('separate food items have a visible boundary while contribution controls remain borderless',()=>{
 assert.match(polish,/\.food-item \+ \.food-item\{[^}]*border-top:1px solid color-mix\(in srgb,var\(--ink\) 20%,var\(--line\)\)/);
 assert.match(polish,/\.food-item>\.food-claim-entry\{margin-top:8px;padding-top:0;border-top:0\}/);
});
