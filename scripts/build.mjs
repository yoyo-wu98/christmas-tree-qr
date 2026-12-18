import { build } from 'esbuild';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { encodePayload } from '../src/settings.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (path) => readFile(new URL('../' + path, import.meta.url), 'utf8');
const bundle = await build({
  absWorkingDir: root,
  entryPoints: ['src/main.js'],
  minify: true,
  bundle: true,
  write: false,
  platform: 'browser',
  legalComments: 'none',
  target: ['safari15', 'chrome94'],
});
const licenses = await Promise.all(
  ['three/LICENSE', 'qrcode/license', 'dijkstrajs/LICENSE.md', 'jsqr/LICENSE', 'fflate/LICENSE'].map(
    (name) => read('node_modules/' + name),
  ),
);
const script = '/*!\n' + licenses.join('\n') + '*/\n' + bundle.outputFiles[0].text;
const parts = {
  TITLE: await read('src/title.svg'),
  STYLE: (await read('src/styles.css')) + '\n' + (await read('src/post.css')),
  DATA: encodePayload((await read('src/greeting.txt')).trim()),
  APP: script.replace(/<\/script/gi, '<\\/script'),
};
const html = (await read('src/template.html')).replace(
  /%%(TITLE|STYLE|DATA|APP)%%/g,
  (_, key) => parts[key],
);
const docs = new URL('../docs/', import.meta.url);
await mkdir(docs, { recursive: true });
await writeFile(new URL('index.html', docs), html);
console.log('Built docs/index.html');
const viewer = await build({
  absWorkingDir: root,
  entryPoints: ['src/viewer.js'],
  minify: true,
  bundle: true,
  write: false,
  platform: 'browser',
  target: ['safari15', 'chrome94'],
});
await writeFile(
  new URL('g.html', docs),
  (await read('src/viewer.html')).replace(
    '%%VIEWER%%',
    () => '/*!\n' + licenses.at(-1) + '*/\n' + viewer.outputFiles[0].text,
  ),
);
