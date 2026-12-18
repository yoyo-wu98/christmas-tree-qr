// The public service only receives sealed bytes. The key stays in the URL fragment.
const TTL = 7 * 86400000;
const MAX = 1024 * 1024;
const PUBLIC_HOST = 'https://xmas-tree-yoyo.whr83456800.chatgpt.site';
const allowed = new Set([
  PUBLIC_HOST,
  'https://yoyo-wu98.github.io',
  'https://agent-ktud.upma.page',
  'null',
]);
function accepted(origin) {
  return allowed.has(origin);
}
function reply(body, status = 200, headers = {}) {
  return new Response(body, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex',
      ...headers,
    },
  });
}
export async function route(request, bucket, home, viewer) {
  const path = new URL(request.url).pathname;
  const method = request.method,
    reading = method === 'GET' || method === 'HEAD';
  if (reading && ['/', '/index.html', '/g', '/g.html'].includes(path)) {
    return reply(method === 'HEAD' ? null : path.startsWith('/g') ? viewer : home, 200, {
      'Content-Type': 'text/html;charset=UTF-8',
    });
  }
  const origin = request.headers.get('Origin');
  if (origin && !accepted(origin)) return reply(null, 403);
  const cors = origin
    ? {
        'Access-Control-Allow-Origin': origin,
        Vary: 'Origin',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      }
    : {};
  if (method === 'OPTIONS') return reply(null, 204, cors);
  if (!/^\/api\/gifts\/[A-Za-z0-9_-]{24}$/.test(path)) return reply(null, 404, cors);
  const key = 'g/' + path.split('/').pop();
  if (!bucket) return reply(null, 503, cors);
  const cutoff = Date.now() - TTL;
  if (method === 'GET') {
    const result = await bucket.get(key);
    if (!result || result.uploaded.getTime() <= cutoff) {
      if (result) await bucket.delete(key);
      return reply(null, 404, cors);
    }
    return reply(result.body, 200, {
      ...cors,
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': 'attachment',
    });
  }
  if (method !== 'POST' || !origin) return reply(null, 405, cors);
  const len = Number(request.headers.get('Content-Length'));
  if (!Number.isSafeInteger(len) || len < 30 || len > MAX) return reply(null, 413, cors);
  // New clients post a Uint8Array without a type. Keep older binary uploads working.
  const type = request.headers.get('Content-Type');
  if (type !== null && type !== 'application/octet-stream') return reply(null, 415, cors);
  const bytes = await request.arrayBuffer();
  if (bytes.byteLength !== len) return reply(null, 400, cors);
  // Cap storage, sweep expired gifts on writes and never replace an existing link.
  const page = await bucket.list({ prefix: 'g/', limit: 1000 });
  const expired = page.objects.filter((o) => o.uploaded.getTime() <= cutoff).map((o) => o.key);
  if (expired.length) await bucket.delete(expired);
  if (page.truncated || page.objects.length - expired.length >= 500) return reply(null, 429, cors);
  const saved = await bucket.put(key, bytes, { onlyIf: { etagDoesNotMatch: '*' } });
  return reply(null, saved ? 201 : 409, cors);
}
