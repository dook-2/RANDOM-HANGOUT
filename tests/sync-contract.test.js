import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const api = readFileSync(new URL('../api/app-v2.js', import.meta.url), 'utf8');

test('group writes use bounded optimistic concurrency retries', () => {
  assert.match(api, /for \(let attempt = 0; attempt < 5; attempt\+\+\)/);
  assert.ok(api.includes('where id = ${gid} and v = ${g.v} returning v'));
  assert.match(api, /if \(!saved\.length\) continue/);
  assert.match(api, /The group changed while you were saving\. Refresh and retry\./);
});

test('group revision checks return compact metadata without loading the group JSON', () => {
  assert.match(api, /b\.type === 'change_check'/);
  assert.match(api, /data->'alerts' as alerts/);
  assert.match(api, /unchanged: Number\(b\.since\) === Number\(revision\.v\)/);
});

test('chat polling does not persist a write for unchanged revision requests', () => {
  const start = api.indexOf("if (b.type === 'chat_poll')");
  const end = api.indexOf("return res.json({ me:", start);
  const poll = api.slice(start, end);
  assert.match(poll, /const unchanged = Number\(b\.since\) === chatRevision/);
  assert.match(api, /b\.type !== 'load' && b\.type !== 'chat_poll'/);
});
