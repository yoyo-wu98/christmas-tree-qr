import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { readLetter, makeLetter, giftType, webLink } from '../src/letter.js';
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
