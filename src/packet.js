import { deflateSync, inflateSync } from 'fflate';
import { sample } from './sample.js';

// L: LAN identifier. S: key for an encrypted gift. A1/H1: self-contained HTML.
export const CLOUD = 'https://xmas-tree-yoyo.whr83456800.chatgpt.site';
export const QR_LIMIT = 800;
const MAX_HTML = 16384;
const encoder = new TextEncoder();
const dictionary = encoder.encode(sample);
const encode = (bytes) =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '');
const decode = (str) =>
  Uint8Array.from(atob(str.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));

// The reader ships next to index.html. A saved file needs a public reader too.
export function directLink({ kind, body }, page) {
  if (kind !== 'html' || !body || body.length > MAX_HTML) return '';
  const reader = new URL('g.html', page.startsWith('https:') ? page : 'https://agent-ktud.upma.page/');
  if (body === sample) return reader.href + '#A1';
  const bytes = encoder.encode(body);
  if (bytes.length > MAX_HTML) return '';
  const compressed = deflateSync(bytes, { dictionary, level: 9 });
  if (compressed.length > QR_LIMIT) return '';
  const packed = new Uint8Array(2 + compressed.length);
  new DataView(packed.buffer).setUint16(0, bytes.length);
  packed.set(compressed, 2);
  const link = reader.href + '#H1' + encode(packed);
  return link.length <= QR_LIMIT ? link : '';
}

function unpack(fragment) {
  if (fragment === 'A1') return sample;
  if (fragment.length > QR_LIMIT || !/^H1[\w-]+$/.test(fragment)) throw Error('贺卡链接不完整');
  const packed = decode(fragment.slice(2));
  const size = new DataView(packed.buffer).getUint16(0);
  if (!size || size > MAX_HTML) throw Error('贺卡大小无效');
  // One extra byte detects oversized output without allocating from untrusted input.
  const bytes = inflateSync(packed.subarray(2), { dictionary, out: new Uint8Array(size + 1) });
  if (bytes.length !== size) throw Error('贺卡链接不完整');
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

async function address(key) {
  const hash = await crypto.subtle.digest('SHA-256', key);
  return '/api/gifts/' + encode(new Uint8Array(hash, 0, 18));
}
async function secret(key) {
  return crypto.subtle.importKey('raw', key, 'AES-GCM', false, ['encrypt', 'decrypt']);
}
export async function publish(card, local, page = location.href) {
  const direct = !local && directLink(card, page);
  if (direct) return direct;
  const bytes = encoder.encode(JSON.stringify(card));
  if (bytes.length > 1048500) throw Error('内容太大，请选小一点的文件');
  const key = crypto.getRandomValues(new Uint8Array(18));
  let url, body, link;
  if (local) {
    const id = encode(key);
    url = '/api/gifts/' + id;
    body = bytes;
    link = location.origin + '/g#L' + id;
  } else {
    if (!crypto.subtle) throw Error('请在 HTTPS 或同一 Wi-Fi 直连版中打开');
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const aes = key.subarray(0, 16);
    const sealed = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await secret(aes), bytes);
    body = new Uint8Array(12 + sealed.byteLength);
    body.set(iv);
    body.set(new Uint8Array(sealed), 12);
    url = CLOUD + (await address(aes));
    link = CLOUD + '/g#S' + encode(aes);
  }
  const stop = new AbortController(),
    timer = setTimeout(() => stop.abort(), 25000);
  try {
    const res = await fetch(url, {
      method: 'POST',
      body,
      // A typed array needs no explicit MIME type. Avoid a separate cross-origin
      // OPTIONS request on mobile networks. The LAN endpoint requires this header.
      headers: local ? { 'Content-Type': 'application/octet-stream' } : {},
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: stop.signal,
    });
    if (res.status === 429) throw Error('分享空间已满，请稍后再试');
    if (res.status !== 201) throw Error('分享失败，请检查网络或改用同一 Wi-Fi 直连');
    return link;
  } finally {
    clearTimeout(timer);
  }
}
export async function receive(fragment, local, { cloud = '', signal } = {}) {
  if (!local && /^(A1|H1)/.test(fragment)) return { kind: 'html', body: unpack(fragment) };
  if (!(local ? /^L[\w-]{24}$/ : /^S[\w-]{22}$/).test(fragment)) throw Error('这个分享地址不完整');
  const s = fragment.slice(1);
  const key = decode(s);
  const path = local ? '/api/gifts/' + s : await address(key);
  const response = await fetch(local ? path : cloud + path, {
    credentials: 'omit',
    cache: 'no-store',
    referrerPolicy: 'no-referrer',
    signal,
  });
  if (response.status !== 200) throw Error('贺卡不存在或已到期');
  let bytes = await response.arrayBuffer();
  if (!local) {
    const iv = new Uint8Array(bytes, 0, 12);
    bytes = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await secret(key), bytes.slice(12));
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}
