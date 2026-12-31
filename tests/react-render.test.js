import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

test('every exported screen renders for a host', async () => {
  globalThis.window ??= { localStorage: { getItem: () => null }, matchMedia: () => ({ matches: false }) };
  const server = await createServer({ configFile: 'vite.react.config.js', server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  try {
    const screens = await server.ssrLoadModule('/src/react/WelcomeDashboard.jsx');
    const event = { id: 'e', title: 'T', rsvp: [], tasks: [], polls: [], items: [], lines: [], menu: [], expenses: [], pays: [], scores: [], mine: { due: 0, paid: 0 } };
    const failures = [];
    for (const [name, Screen] of Object.entries(screens)) {
      if (typeof Screen !== 'function') continue;
      try { renderToString(createElement(Screen, { event, isHost: true })); }
      catch (error) { failures.push(`${name}: ${error.message}`); }
    }
    assert.deepEqual(failures, []);
  } finally { await server.close(); }
});
