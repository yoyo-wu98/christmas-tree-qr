import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import {
  readLetter,
  makeLetter,
  newCardLink,
  readNewCardScene,
  giftType,
  webLink,
} from '../src/letter.js';
import { defaults } from '../src/settings.js';

const base = 'https://agent-ktud.upma.page/';
const letter = {
  to: '小满',
  from: '星野',
  title: '生日快乐',
  line: '把上海的第一场雪，寄给你。',
  kind: 'note',
  text: '见字如面 🎄',
  options: { ...defaults, sky: 'sunset', city: 'shanghai', snow: 2 },
};

test('each issued letter has a distinct URL and keeps the cover separate from its contents', () => {
  const first = makeLetter(letter, base + '?from=groupmessage', randomBytes(12));
  const second = makeLetter({ ...letter, text: '另一份礼物' }, base, randomBytes(12));
  assert.notEqual(first, makeLetter(letter, base, randomBytes(12)));
  assert.deepEqual(readLetter(first), letter);
  assert.equal(readLetter(second).text, '另一份礼物');
  assert.equal(first.split('#')[0], base + '?letter=1');
  assert.ok(!decodeURIComponent(first).includes(letter.text));
});
test('letters round-trip gift links, name cards, and cover fields on static and offline sites', () => {
  const url = 'https://yoyo-wu98.github.io/christmas-tree-qr/';
  for (const [kind, text] of [
    ['contact', 'https://example.org/contact#sample'],
    ['gift', base + 'g.html#A1'],
    ['note', '<img src=x>'],
  ]) {
    const draft = { ...letter, kind, text };
    for (const page of [url + 'index.html', 'file:///tmp/mytree.html']) {
      const link = makeLetter(draft, page, randomBytes(12));
      assert.ok(link.startsWith(page.startsWith('file:') ? base : url));
      assert.deepEqual(readLetter(link), draft);
    }
  }
});
test('a missing or malformed envelope never opens as an ordinary editor', () => {
  assert.equal(readLetter(base), null);
  for (const bad of ['?letter=1', '#letter1.bad', '?letter=1#other', '#letter1.' + 'X'.repeat(2048)])
    assert.throws(() => readLetter(base + bad));
  for (const patch of [
    { text: '字'.repeat(300) },
    { to: '  ' },
    { kind: 'x' },
    { title: 'x'.repeat(30) },
  ])
    assert.throws(() => makeLetter({ ...letter, ...patch }, base, randomBytes(12)));
});
test('only the intended readers can be opened directly; other links require a separate tap', () => {
  assert.equal(giftType(base + 'g.html#A1', base), 'direct');
  assert.equal(giftType('https://example.org/g.html#A1', base), '');
  assert.equal(giftType('https://agent-ktud.upma.page.example.org/g.html#A1', base), '');
  assert.equal(
    giftType('https://xmas-tree-yoyo.whr83456800.chatgpt.site/g#S' + 'a'.repeat(22), base),
    'cloud',
  );
  assert.equal(webLink('javascript:alert(1)'), null);
  assert.equal(webLink('https://example.org@other.example.com/'), null);
  assert.equal(webLink('https://example.org/').hostname, 'example.org');
});
test('the public sample has a matching editable gift on both public hosts', () => {
  for (const root of [base, 'https://yoyo-wu98.github.io/christmas-tree-qr/']) {
    const sample = readLetter(root + '?letter=example');
    assert.equal(sample.to, '小满');
    assert.equal(sample.text, root + 'g.html#A1');
    assert.equal(sample.options.city, 'shanghai');
    assert.deepEqual(readLetter(makeLetter(sample, root + '?write=1', randomBytes(12))), sample);
  }
});

test('a shared photo opens its tree first and fetches the wrapped photo only on reveal', async (t) => {
  const { publish, receive, CLOUD } = await import('../src/packet.js');
  const card = { kind: 'image', body: 'data:image/jpeg;base64,QQ==' };
  let uploaded, path;
  const calls = t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (init.method === 'POST') {
      path = url;
      uploaded = init.body;
      return new Response(null, { status: 201 });
    }
    assert.equal(url, path);
    assert.equal(init.referrerPolicy, 'no-referrer');
    return new Response(uploaded);
  });
  const inner = await publish(card, false, base);
  const share = makeLetter({ ...letter, kind: 'gift', text: inner }, base + '?write=1');
  assert.equal(share.split('#')[0], base + '?letter=1');
  assert.notEqual(share, inner);
  const opened = readLetter(share);
  assert.equal(giftType(opened.text, share), 'cloud');
  assert.equal(calls.mock.callCount(), 1);
  const hash = new URL(opened.text).hash.slice(1);
  assert.deepEqual(await receive(hash, false, { cloud: CLOUD }), card);
  assert.equal(calls.mock.callCount(), 2);
});

test('recipient starts a new letter with only the received scene and an independent destination', () => {
  const options = { tree: 'rose', sky: 'moon', city: 'paris', stars: false, motion: false, snow: 0 };
  for (const home of [
    base,
    'https://yoyo-wu98.github.io/christmas-tree-qr/',
    'http://192.168.1.2:8765/',
  ]) {
    const original = makeLetter({ ...letter, options }, home);
    const incoming = readLetter(original);
    const editor = newCardLink(original, { ...incoming.options, ...incoming });
    assert.equal(editor.split('#')[0], home + '?write=new');
    assert.equal(readLetter(editor), null);
    assert.deepEqual(readNewCardScene(editor), options);
    assert.deepEqual(
      [...new URLSearchParams(new URL(editor).hash.slice(1)).keys()].sort(),
      Object.keys(options).sort(),
    );
    const next = makeLetter(
      { ...letter, to: '另一人', text: '第二封信', options: readNewCardScene(editor) },
      editor,
    );
    assert.equal(next.split('#')[0], home + '?letter=1');
    assert.equal(readLetter(next).text, '第二封信');
    assert.equal(readLetter(original).text, letter.text);
  }
});

test('a scanned gift starts from safe defaults, independently of the demo editor', () => {
  assert.deepEqual(readNewCardScene(base + '?write=new'), defaults);
  assert.equal(readNewCardScene(base + '?write=1'), null);
  assert.deepEqual(
    readNewCardScene(base + '?write=new#tree=foo&snow=25&to=private&text=hidden'),
    defaults,
  );
});
