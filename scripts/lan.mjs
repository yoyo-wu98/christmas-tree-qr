// A same-network alternative. Serve only two bundled pages and in-memory gifts.
import { networkInterfaces } from 'node:os';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export function lanAddress() {
  const choices = Object.entries(networkInterfaces()).flatMap(([name, addrs]) =>
    addrs
      .filter(
        (a) =>
          a.family === 'IPv4' &&
          !a.internal &&
          /^(?:192\.168\.|10\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(a.address),
      )
      .map((a) => ({ name, address: a.address })),
  );
  const preferred =
    choices.find((i) => i.name === 'en0') ||
    choices.find((i) => !/^utun|^docker|^vpn/i.test(i.name)) ||
    choices[0];
  return preferred?.address;
}
export function createLan(host, port) {
  const pages = ['index', 'g'].map((name) =>
    readFileSync(new URL('../docs/' + name + '.html', import.meta.url), 'utf8').replace(
      '<html lang="zh-CN">',
      '<html lang="zh-CN" data-local>',
    ),
  );
  const origin = 'http://' + host + ':' + port;
  const cards = new Map();
  const ttl = 86400000;
  const clean = () => {
    for (const [id, gift] of cards) if (Date.now() >= gift.expiration) cards.delete(id);
  };
  const timer = setInterval(clean, 60000);
  timer.unref();
  const server = createServer({ requestTimeout: 25000 }, async (req, res) => {
    function end(status, body = '', type = 'text/plain;charset=utf-8') {
      res.writeHead(status, {
        'Content-Type': type,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-store',
        'Referrer-Policy': 'no-referrer',
        'Cross-Origin-Resource-Policy': 'same-origin',
        'X-Frame-Options': 'DENY',
      });
      res.end(body);
    }
    if (req.headers.host !== host + ':' + port) return end(403);
    const path = req.url.split('?')[0];
    if (req.method === 'GET' && ['/', '/index.html', '/g', '/g.html'].includes(path)) {
      return end(200, pages[path.startsWith('/g') ? 1 : 0], 'text/html;charset=utf-8');
    }
    if (!/^\/api\/gifts\/[\w-]{24}$/.test(path)) return end(404);
    clean();
    if (req.method === 'GET') {
      const card = cards.get(path);
      return card ? end(200, card.data, 'application/octet-stream') : end(404);
    }
    if (
      req.method !== 'POST' ||
      req.headers.origin !== origin ||
      req.headers['content-type'] !== 'application/octet-stream'
    )
      return end(403);
    const len = Number(req.headers['content-length']);
    if (!Number.isSafeInteger(len) || len < 1 || len > 1048576) return end(413);
    if (cards.has(path)) return end(409);
    const parts = [];
    try {
      for await (const chunk of req) parts.push(chunk);
    } catch {
      return end(400);
    }
    if (cards.size >= 64) return end(429);
    if (cards.has(path)) return end(409);
    cards.set(path, { expiration: Date.now() + ttl, data: Buffer.concat(parts) });
    return end(201);
  });
  server.on('close', () => {
    clearInterval(timer);
    cards.clear();
  });
  return server;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const host = lanAddress(),
    port = 8765;
  if (!host) {
    console.error('请先连接可信的 Wi-Fi 网络，再重新打开。');
    process.exit(1);
  }
  const origin = 'http://' + host + ':' + port + '/';
  const app = createLan(host, port);
  app.on('error', (e) => {
    console.error(e.code === 'EADDRINUSE' ? '服务已在运行或端口被占用，请检查 ' + origin : e.message);
    process.exitCode = 1;
  });
  app.listen(port, host, async () => {
    console.log(
      '同一 Wi-Fi 直连  ' + origin + '\n仅在可信网络使用。按 Ctrl+C 即停止，分享内容随之清空。',
    );
    if (process.argv.includes('--open') && process.platform === 'darwin') {
      const { spawn } = await import('node:child_process');
      spawn('open', [origin], { stdio: 'ignore' });
    }
  });
}
