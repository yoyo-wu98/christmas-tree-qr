import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { directLink, publish, receive, QR_LIMIT } from '../src/packet.js';
import { sample } from '../src/sample.js';

const home = 'https://agent-ktud.upma.page/';
const github = 'https://yoyo-wu98.github.io/christmas-tree-qr/';
const html = (body) => ({ kind: 'html', body });

test('the example and edited HTML work when the storage service is unreachable', async (t) => {
  const network = t.mock.method(globalThis, 'fetch', () => {
    throw Error('unexpected storage request');
  });
  for (const body of [
    sample,
    sample.replace('圣诞快乐', '小乐，圣诞快乐！🎄'),
    '<style>h1{color:green}</style><h1>平安夜快乐</h1>',
    '雪'.repeat(5000),
  ]) {
    const card = html(body);
    const link = await publish(card, false, home + '?from=wechat#old');
    assert.ok(link.length <= QR_LIMIT);
    assert.equal(link.split('#')[0], home + 'g.html');
    if (body === sample) assert.equal(link, home + 'g.html#A1');
    const hash = new URL(link).hash.slice(1);
    assert.deepEqual(await receive(hash, false), card);
    await assert.rejects(receive(hash, true));
  }
  assert.equal(network.mock.callCount(), 0);
});

test('the direct viewer follows the public deployment and never links to a local file', () => {
  assert.equal(directLink(html(sample), github + 'index.html'), github + 'g.html#A1');
  assert.equal(directLink(html(sample), 'file:///tmp/Christmas.html'), home + 'g.html#A1');
});

test('oversized or incompressible HTML and photos keep the upload flow', () => {
  assert.equal(directLink(html('a'.repeat(16385)), home), '');
  assert.equal(directLink(html(randomBytes(2000).toString('base64')), home), '');
  assert.equal(directLink({ kind: 'image', body: 'data:image/jpeg;base64,QQ==' }, home), '');
});

test('the direct viewer rejects incomplete, oversized or malformed payloads', async () => {
  const link = directLink(html('<h1>hello</h1>'), home);
  const fragment = link.split('#')[1];
  for (const bad of [
    'A1x',
    'H1',
    'H1**',
    'H1__8A',
    'H1' + 'A'.repeat(800),
    fragment.slice(0, -5),
    'H1AAE' + fragment.slice(5),
  ]) {
    await assert.rejects(receive(bad, false));
  }
});
