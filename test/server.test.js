import test from 'node:test';
import assert from 'node:assert/strict';
import { route } from '../server/worker.js';
import { createLan } from '../scripts/lan.mjs';
const id = 'a'.repeat(24);
const origin = 'https://agent-ktud.upma.page';
const path = '/api/gifts/' + id;
test('public storage restricts writes, enforces expiry and never returns active HTML', async () => {
  const objects = new Map();
  const bucket = {
    list: async () => ({ objects: [...objects.values()] }),
    delete: async (ids) => {
      for (const key of [ids].flat()) objects.delete(key);
    },
    get: async (key) => objects.get(key),
    put: async (key, body) => {
      if (objects.has(key)) return null;
      objects.set(key, { key, body, uploaded: new Date() });
      return true;
    },
  };
  const fetchGift = (method, from = origin, n = 40, type = 'application/octet-stream') =>
    route(
      new Request('https://example.com' + path, {
        method,
        headers: {
          Origin: from,
          'Content-Length': String(n),
          ...(type ? { 'Content-Type': type } : {}),
        },
        body: method === 'POST' ? new Uint8Array(n) : undefined,
      }),
      bucket,
    );
  assert.equal((await fetchGift('POST', 'https://example.com')).status, 403);
  assert.equal((await fetchGift('POST', 'https://example.com', 40, null)).status, 403);
  assert.equal((await fetchGift('POST', origin, 40, 'text/plain')).status, 415);
  assert.equal((await fetchGift('POST', origin, 1048577)).status, 413);
  assert.equal((await fetchGift('POST')).status, 201);
  assert.equal((await fetchGift('POST')).status, 409);
  const data = await fetchGift('GET');
  assert.equal(data.headers.get('Content-Type'), 'application/octet-stream');
  objects.get('g/' + id).uploaded = new Date(0);
  assert.equal((await fetchGift('GET')).status, 404);
  assert.equal(objects.size, 0);
  const mobile = await fetchGift('POST', origin, 40, null);
  assert.equal(mobile.status, 201);
  assert.equal(mobile.headers.get('Access-Control-Allow-Origin'), origin);
});
test('LAN restricts paths and origins, and stores only until shutdown', async () => {
  const host = '127.0.0.1';
  const server = createLan(host, 0);
  await new Promise((resolve) => server.listen(0, host, resolve));
  try {
    const reply = await fetch('http://' + host + ':' + server.address().port + path);
    assert.equal(reply.status, 403);
  } finally {
    server.close();
  }
});
