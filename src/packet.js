// LAN links carry a random identifier. HTTPS links carry the AES key after #,
// and the encrypted object is addressed by a separate digest of that key.
export const CLOUD = 'https://xmas-tree-yoyo.whr83456800.chatgpt.site';
const encode = (bytes) =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '');
const decode = (str) =>
  Uint8Array.from(atob(str.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));
async function address(key) {
  const hash = await crypto.subtle.digest('SHA-256', key);
  return '/api/gifts/' + encode(new Uint8Array(hash, 0, 18));
}
async function secret(key) {
  return crypto.subtle.importKey('raw', key, 'AES-GCM', false, ['encrypt', 'decrypt']);
}
export async function publish(card, local) {
  const bytes = new TextEncoder().encode(JSON.stringify(card));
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
      headers: { 'Content-Type': 'application/octet-stream' },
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
export async function receive(fragment, local) {
  if (!(local ? /^L[\w-]{24}$/ : /^S[\w-]{22}$/).test(fragment)) throw Error('这个分享地址不完整');
  const s = fragment.slice(1);
  const key = decode(s);
  const path = local ? '/api/gifts/' + s : await address(key);
  const response = await fetch(path, { credentials: 'omit', cache: 'no-store' });
  if (response.status !== 200) throw Error('贺卡不存在或已到期');
  let bytes = await response.arrayBuffer();
  if (!local) {
    const iv = new Uint8Array(bytes, 0, 12);
    bytes = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await secret(key), bytes.slice(12));
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}
