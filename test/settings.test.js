import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { defaults, trees, skies, getOptions, encodePayload } from '../src/settings.js';

test('an offline gift round-trips text, style, background, stars and snow', () => {
  const text = '🎄 平安喜乐！</script><script>alert(1)</script>';
  for (const tree of Object.keys(trees))
    for (const sky of Object.keys(skies)) {
      for (const snow of [0, 1, 2, 3]) {
        const options = { city: 'shanghai', motion: snow < 2, tree, sky, snow, stars: snow % 2 === 0 };
        const payload = encodePayload(text, options);
        assert.ok(!payload.includes('<'));
        assert.deepEqual(JSON.parse(payload), { text, options });
      }
    }
});
test('invalid settings fall back and reduced motion disables animation', () => {
  assert.deepEqual(getOptions({ tree: '__proto__', sky: 'toString', stars: 'on', snow: 7 }), defaults);
  assert.deepEqual(getOptions({ sky: 'moon', tree: 'ice', snow: 3, stars: true }, true), {
    tree: 'ice',
    sky: 'moon',
    city: 'none',
    motion: false,
    stars: false,
    snow: 0,
  });
});
test('built page has the default greeting, no external scripts or template tokens', () => {
  const output = readFileSync(new URL('../docs/index.html', import.meta.url), 'utf8');
  const greeting = readFileSync(new URL('../src/greeting.txt', import.meta.url), 'utf8').trim();
  assert.doesNotMatch(output, /%%(STYLE|TITLE|DATA|APP)%%|<script\b[^>]*\bsrc\s*=/i);
  const [, payload] = output.match(
    /<script id="payload" type="application\/json">([\s\S]*?)<\/script>/,
  );
  assert.deepEqual(JSON.parse(payload), { text: greeting, options: defaults });
});
