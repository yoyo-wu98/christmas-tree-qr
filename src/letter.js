import { deflateSync, inflateSync } from 'fflate';
import { defaults, getOptions } from './settings.js';
import { CLOUD, QR_LIMIT } from './packet.js';

const encoder = new TextEncoder();
const limit = 4096;
const prefix = '#letter1.';
const domestic = 'https://agent-ktud.upma.page/';
const fields = { to: 20, from: 20, title: 28, line: 48 };
const base64 = (bytes) =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '');
const unpack = (value) =>
  Uint8Array.from(atob(value.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));
const invalid = '这封信的链接不完整，请让对方重新发送。';

// Start from a clean URL. Only the visual settings travel to the next author.
export function newCardLink(page, options) {
  const editor = new URL('./?write=new', page.startsWith('file:') ? domestic : page);
  editor.hash = new URLSearchParams(getOptions(options)).toString();
  return editor.href;
}

export function readNewCardScene(page) {
  const url = new URL(page);
  if (url.searchParams.get('write') !== 'new') return null;
  const values = new URLSearchParams(url.hash.slice(1));
  return getOptions({
    tree: values.get('tree'),
    sky: values.get('sky'),
    city: values.get('city'),
    snow: values.has('snow') ? Number(values.get('snow')) : defaults.snow,
    motion: values.get('motion') !== 'false',
    stars: values.get('stars') !== 'false',
  });
}

// A public example and its editable starting point share the same stationery.
export function exampleLetter(page) {
  const reader = new URL('g.html#A1', page.startsWith('https:') ? page : domestic);
  return {
    to: '小满',
    from: '星野',
    title: '',
    line: '把上海的第一场雪，寄给你。',
    text: reader.href,
    kind: 'gift',
    options: { ...defaults, sky: 'sunset', city: 'shanghai', snow: 2 },
  };
}

function clean(letter) {
  const { text, kind, options } = letter;
  if (typeof text !== 'string' || !text.trim()) throw Error('请先写下扫码内容，或选择一份礼物。');
  if (encoder.encode(text).length > QR_LIMIT) throw Error('扫码内容过长，请缩短到 800 字节以内。');
  if (!options || !['note', 'contact', 'gift'].includes(kind)) throw Error(invalid);
  const result = { kind, text, options: getOptions(options) };
  for (const [key, max] of Object.entries(fields)) {
    if (typeof letter[key] !== 'string' || letter[key].length > max) throw Error(invalid);
    result[key] = letter[key].trim();
  }
  if (!result.to) throw Error('请填写收件人的称呼。');
  return result;
}

// The URL is a bearer link. The random id makes each issue distinct, not password-protected.
// No recipient name, QR destination or message in the HTTP request or link preview.
export function makeLetter(letter, page, nonce = crypto.getRandomValues(new Uint8Array(12))) {
  const data = encoder.encode(JSON.stringify(clean(letter)));
  if (data.length > limit) throw Error('内容过长，请缩短后再试。');
  const base = new URL('./', page.startsWith('file:') ? domestic : page);
  base.search = 'letter=1';
  const body = deflateSync(data, { level: 9 });
  base.hash = prefix + base64(nonce) + '.' + base64(body);
  if (base.href.length > 2000) throw Error('链接过长，请缩短后再试。');
  return base.href;
}
export function readLetter(url) {
  const { hash, searchParams } = new URL(url);
  if (!hash && searchParams.get('letter') === 'example') return exampleLetter(url);
  if (!searchParams.has('letter') && !hash.startsWith(prefix)) return null;
  try {
    if (hash.length > 2000 || !/^#letter1\.[\w-]{16}\.[\w-]+$/.test(hash)) throw Error(invalid);
    const body = inflateSync(unpack(hash.split('.')[2]), { out: new Uint8Array(limit + 1) });
    if (body.length > limit) throw Error(invalid);
    return clean(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(body)));
  } catch {
    throw Error(invalid);
  }
}

export function webLink(text) {
  if (!/^https?:\/\/[^\s]+$/i.test(text)) return null;
  try {
    const link = new URL(text);
    if (link.username || link.password) return null;
    return link;
  } catch {
    return null;
  }
}
export function giftType(text, page) {
  const link = webLink(text);
  if (!link) return '';
  const reader = new URL('g.html', page.startsWith('file:') ? domestic : page);
  if (link.origin + link.pathname === reader.href && /^(#A1|#H1[\w-]+)$/.test(link.hash))
    return 'direct';
  if (link.origin === CLOUD && link.pathname === '/g' && /^#S[\w-]{22}$/.test(link.hash)) return 'cloud';
  if (link.origin === new URL(page).origin && link.pathname === '/g' && /^#L[\w-]{24}$/.test(link.hash))
    return 'local';
  return '';
}
