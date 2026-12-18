// The weather lives behind the transparent WebGL canvas. Its clock is independent
// from the 3D scene, and it never appears in a QR export.
import { skies } from './settings.js';

function randomFrom(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function fill(ctx, color, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
}
function glow(ctx, x, y, r, c, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, c);
  g.addColorStop(1, c + '00');
  ctx.fillStyle = g;
  ctx.globalAlpha = alpha;
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  ctx.globalAlpha = 1;
}
function circle(ctx, x, y, r, c) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.fillStyle = c;
  ctx.fill();
}
function landscape(ctx, w, h, key, random) {
  const sky = skies[key],
    d = Math.min(w, h);
  const wash = ctx.createRadialGradient(
    w * 0.5,
    h * 0.38,
    0,
    w * 0.5,
    h * 0.4,
    Math.max(h * 0.73, w * 0.61),
  );
  wash.addColorStop(0, sky.light);
  wash.addColorStop(0.55, sky.horizon);
  wash.addColorStop(1, sky.edge);
  if (key === 'forest') wash.addColorStop(0.84, '#081d26');
  fill(ctx, wash, w, h);
  if (key !== 'forest') {
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, sky.edge);
    gradient.addColorStop(0.35, sky.light + '58');
    gradient.addColorStop(0.7, sky.horizon);
    gradient.addColorStop(1, sky.edge);
    fill(ctx, gradient, w, h);
  }
  if (key === 'aurora') {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let layer = 0; layer < 3; layer++) {
      for (let x = 0; x < w; x += 2) {
        const a = x / w,
          curve =
            0.33 +
            layer * 0.092 +
            0.09 * Math.cos(a * 6.1 + layer * 0.6) +
            0.055 * Math.sin(a * 11.4 + layer);
        const y = h * curve,
          top = y - h * (0.28 + 0.04 * Math.cos(x * 0.04));
        const band = ctx.createLinearGradient(x, top, x, y);
        const col = ['#71fcaf', '#62eeec', '#bd87ff'][layer];
        band.addColorStop(0, col + '00');
        band.addColorStop(0.6, col + '32');
        band.addColorStop(0.89, col + 'ad');
        band.addColorStop(1, col + '00');
        ctx.fillStyle = band;
        ctx.globalAlpha = 0.28 + random() * 0.23 + 0.12 * Math.sin(a * 47);
        ctx.fillRect(x, top, 2.1, y - top);
      }
    }
    ctx.restore();
  }
  if (key === 'moon' || key === 'sunset') {
    const moon = key === 'moon',
      x = w * (moon ? 0.225 : 0.8),
      y = h * (moon ? 0.204 : 0.49),
      r = d * (moon ? 0.041 : 0.057);
    glow(ctx, x, y, r * 4.8, moon ? '#c5ddff' : '#ffb455', 0.54);
    for (let i = 3; i > 0; i--) glow(ctx, x, y, r * (1 + i * 0.18), moon ? '#ceddff' : '#ffbc84', 0.15);
    circle(ctx, x, y, r, moon ? '#fff9df' : '#ffe1ab');
  }
  if (key !== 'forest') {
    for (let j = 0; j < 4; j++) {
      const path = new Path2D();
      path.moveTo(0, h);
      let y = 0;
      for (let x = 0; x < w + 4; x += 3) {
        y = y * 0.93 + random() - 0.5;
        const a = x / w;
        path.lineTo(
          x,
          h *
            (0.575 +
              0.055 * Math.sin(6 * a + j * 2.8) +
              0.032 * Math.cos(16 * a + j) +
              0.055 * j +
              0.009 * y),
        );
      }
      path.lineTo(w, h);
      ctx.fillStyle = sky.edge + ['51', '72', '9b', 'd4'][j];
      ctx.fill(path);
    }
  }
  const land = document.createElement('canvas');
  land.width = w;
  land.height = h;
  const l = land.getContext('2d');
  function tree(x, y, height, width, shade) {
    l.fillStyle = shade;
    l.beginPath();
    l.moveTo(x, y - height);
    const edges = [];
    for (let i = 0; i < 32; i++) {
      const u = (i + 1) / 32,
        length = width * Math.pow(u, 0.84) * (0.59 + random() * 0.54);
      l.lineTo(x + length, y - height * (1 - u));
      l.lineTo(x + length * 0.53, y - height * (1 - u) - height * 0.028);
      edges.unshift(
        [x - length * (0.89 + 0.2 * random()), y - height * (1 - u)],
        [x - length * 0.5, y - height * (1 - u) - height * 0.038],
      );
    }
    for (const [a, b] of edges) l.lineTo(a, b);
    l.fill();
  }
  for (let i = 0; i < 75; i++) {
    const x = random() * w,
      depth = Math.abs(x / w - 0.5) * 2,
      height = (0.05 + random() * 0.28) * h * (0.6 + 0.6 * depth);
    tree(x, h * 0.825, height, height * 0.19, sky.edge + '55');
  }
  for (const side of [1, -1])
    for (let i = 0; i < 15; i++) {
      const x = w * (0.5 + side * (0.3 + 0.235 * random())),
        height = (0.26 + 0.52 * random()) * h * Math.pow(Math.abs(x / w - 0.5) * 2, 2);
      tree(x, h * 0.84, height, height * 0.15, sky.edge + 'be');
    }
  ctx.save();
  ctx.filter = 'blur(' + Math.max(2, d * (key === 'forest' ? 0.008 : 0.003)) + 'px)';
  ctx.drawImage(land, 0, 0);
  ctx.restore();
  const base = ctx.createLinearGradient(0, h * 0.55, 0, h * 0.89);
  base.addColorStop(0, sky.edge + '00');
  base.addColorStop(0.85, sky.edge + 'fa');
  base.addColorStop(1, sky.edge);
  fill(ctx, base, w, h);
  for (let i = 0; i < (key === 'forest' ? 36 : 17); i++) {
    const x = w * (random() < 0.5 ? 1 : 0) + (random() - 0.5) * w * 0.55;
    const y = h * (0.21 + 0.53 * random()),
      r = d * (0.002 + 0.011 * random());
    if (Math.abs(x / w - 0.5) < 0.28) continue;
    glow(ctx, x, y, 5.6 * r, sky.accent, 0.06 + 0.18 * random());
    circle(ctx, x, y, r, sky.accent + '2e');
  }
}
export function weather(paper, canvas, options) {
  const ctx = canvas.getContext('2d');
  let w,
    h,
    stars = [],
    flakes = [],
    time = 0,
    drift = 0,
    last = -1,
    currentSky,
    dirty = true;
  function resize() {
    if (innerWidth === w && innerHeight === h && currentSky === options.sky) return;
    w = innerWidth;
    h = innerHeight;
    currentSky = options.sky;
    const dpi = Math.min(devicePixelRatio || 1, 1.6, 2250 / Math.max(w, h));
    for (const el of [paper, canvas]) {
      el.width = Math.round(w * dpi);
      el.height = Math.round(h * dpi);
      el.getContext('2d').setTransform(dpi, 0, 0, dpi, 0, 0);
    }
    const random = randomFrom(134025);
    landscape(paper.getContext('2d'), w, h, currentSky, random);
    const area = Math.min(2300000, w * h);
    stars = Array.from({ length: Math.max(95, Math.floor(area / 2340)) }, () => ({
      x: random() * w,
      y: random() * h * 0.84,
      r: 0.29 + random() ** 3 * 1.46,
      pulse: random() * 6.28,
      speed: 0.58 + random() * 1.15,
      gold: random() > 0.55,
    }));
    flakes = Array.from({ length: Math.max(170, Math.round(area / 1650)) }, () => ({
      u: random(),
      v: random(),
      q: random() ** 1.65,
      phase: random() * 6.28,
      speed: 0.65 + random() * 0.62,
    }));
    dirty = true;
  }
  function paint(now) {
    if (!dirty && ((!options.stars && !options.snow) || now - last < 32)) return;
    const dt = last < 0 ? 0 : Math.min(0.12, (now - last) * 0.001);
    last = now;
    dirty = false;
    if (options.stars) time += dt;
    if (options.snow) drift += dt;
    ctx.clearRect(0, 0, w, h);
    const accent = skies[currentSky].accent;
    for (const s of stars) {
      const a = s.pulse + time * s.speed;
      const pulse = 0.5 + 0.5 * Math.sin(a * 1.63);
      const x = s.x + Math.sin(a * 0.68) * 8,
        y = s.y + Math.cos(a * 0.47) * 3.8;
      const r = s.r * (0.72 + 0.45 * pulse);
      const c = s.gold ? accent : '#e3f6ff',
        alpha = 0.33 + 0.57 * pulse;
      if (r > 1.38) glow(ctx, x, y, r * 6.8, c, 0.33 * alpha);
      ctx.globalAlpha = alpha;
      circle(ctx, x, y, r, c);
      if (s.r > 1.54) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(a) * 0.25);
        ctx.scale(3 * r, 4.7 * r);
        ctx.beginPath();
        ctx.moveTo(-1, 0);
        ctx.quadraticCurveTo(0, 0, 0, -1);
        ctx.quadraticCurveTo(0, 0, 1, 0);
        ctx.quadraticCurveTo(0, 0, 0, 1);
        ctx.quadraticCurveTo(0, 0, -1, 0);
        ctx.fill();
        ctx.restore();
      }
    }
    const count = Math.floor(flakes.length * [0, 0.27, 0.57, 1][options.snow]);
    for (let i = 0; i < count; i++) {
      const f = flakes[i],
        r = 0.5 + f.q * 2.25;
      const x =
        ((f.u * (w + 96) +
          Math.sin(drift * f.speed + f.phase) * (9 + f.q * 17) +
          drift * (7 + 4 * f.q) +
          w +
          96) %
          (w + 96)) -
        48;
      const y = ((f.v * (h + 16) + drift * f.speed * (22 + 48 * f.q)) % (h + 16)) - 8;
      const alpha = (0.25 + 0.57 * f.q) * Math.min(1, (h - y) / (0.18 * h));
      if (f.q > 0.88) glow(ctx, x, y, 2.7 * r, '#e8f6ff', alpha * 0.3);
      ctx.globalAlpha = alpha;
      circle(ctx, x, y, r, '#f5fbff');
    }
    ctx.globalAlpha = 1;
  }
  return {
    resize,
    paint,
    refresh() {
      resize();
      dirty = true;
    },
  };
}
