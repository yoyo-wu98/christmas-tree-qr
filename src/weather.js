// Weather and skyline layers never enter the 3D scene or PNG export.
import { drawCity } from './city.js';
import { skyPainter, ripples } from './sky.js';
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
function landscape(ctx, w, h, key, random, city) {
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
  if (key === 'moon' || key === 'sunset') {
    const moon = key === 'moon',
      x = w * (moon ? 0.225 : city !== 'none' ? (w / h < 0.94 ? 0.83 : 0.729) : 0.8),
      y = h * (moon ? 0.204 : city !== 'none' ? 0.362 : 0.49),
      r = d * (moon ? 0.041 : city !== 'none' ? 0.036 : 0.057);
    glow(ctx, x, y, r * 4.8, moon ? '#c5ddff' : '#ffb455', 0.54);
    for (let i = 3; i > 0; i--) glow(ctx, x, y, r * (1 + i * 0.18), moon ? '#ceddff' : '#ffbc84', 0.15);
    circle(ctx, x, y, r, moon ? '#fff9df' : '#ffe1ab');
  }
  if (city !== 'none') return;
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
  const front = document.querySelector('#nearSnow'),
    near = front.getContext('2d');
  const live = document.querySelector('#living'),
    city = document.querySelector('#skyline');
  const drawSky = skyPainter(live),
    stage = document.querySelector('#stage');
  let currentCity,
    skyTime = 0,
    frameTime = -1,
    maskAmount = -1,
    previousMotion;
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
    if (
      innerWidth === w &&
      innerHeight === h &&
      currentSky === options.sky &&
      currentCity === options.city
    )
      return;
    w = innerWidth;
    h = innerHeight;
    currentSky = options.sky;
    currentCity = options.city;
    const dpi = Math.min(devicePixelRatio || 1, 1.6, 2250 / Math.max(w, h));
    for (const el of [paper, canvas, front, live, city]) {
      const scale = el === live ? Math.min(1, 680 / w) : dpi;
      el.width = Math.round(w * scale);
      el.height = Math.round(h * scale);
      el.getContext('2d').setTransform(scale, 0, 0, scale, 0, 0);
    }
    const random = randomFrom(134025);
    landscape(paper.getContext('2d'), w, h, currentSky, random, currentCity);
    drawCity(city.getContext('2d'), w, h, currentCity, currentSky, randomFrom(143));
    frameTime = -1;
    const area = Math.min(2300000, w * h);
    stars = Array.from({ length: Math.max(95, Math.floor(area / 2340)) }, () => ({
      x: random() * w,
      y: random() * h * (currentCity === 'none' ? 0.84 : 0.53),
      r: 0.29 + random() ** 3 * 1.46,
      pulse: random() * 6.28,
      speed: 0.58 + random() * 1.15,
      gold: random() > 0.55,
    }));
    flakes = Array.from({ length: Math.max(220, Math.round(area / 1360)) }, () => ({
      u: random(),
      v: random(),
      q: random() ** 1.65,
      phase: random() * 6.28,
      speed: 0.65 + random() * 0.62,
    }));
    dirty = true;
  }
  function paint(now, tilt) {
    const mask = Math.min(1, Math.max(0, (tilt - 0.65) / 0.29));
    // The snow cutout changes during the approach. Keep its 30 Hz budget,
    // but always clear the last flakes before the QR becomes interactive.
    const settled = (mask === 0 || mask === 1) && mask !== maskAmount;
    if (!dirty && !settled && now - last < 32) return;
    if (!dirty && mask === maskAmount && !options.stars && !options.snow && !options.motion) return;
    maskAmount = mask;
    const dt = last < 0 ? 0 : Math.min(0.12, (now - last) * 0.001);
    last = now;
    dirty = false;
    if (options.motion) skyTime += dt;
    if (
      frameTime < 0 ||
      previousMotion !== options.motion ||
      (options.motion && now - frameTime >= 46)
    ) {
      drawSky(w, h, currentSky, skyTime);
      frameTime = now;
      previousMotion = options.motion;
    }
    if (options.stars) time += dt;
    if (options.snow) drift += dt;
    ctx.clearRect(0, 0, w, h);
    near.clearRect(0, 0, w, h);
    ripples(ctx, w, h, currentSky, currentCity, skyTime);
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
    const count = Math.floor(flakes.length * [0, 0.29, 0.6, 1][options.snow]);
    const wind = 13 * Math.sin(drift * 0.65) + 6 * Math.sin(drift * 1.12);
    for (let i = 0; i < count; i++) {
      const f = flakes[i],
        q = f.q;
      const phase = drift * f.speed + f.phase;
      const x =
        ((f.u * (w + 152) +
          Math.sin(phase * 0.72) * (9 + q * 27) +
          drift * (6 + 7 * q) +
          wind * (0.55 + q) +
          w +
          152) %
          (w + 152)) -
        76;
      const y =
        ((f.v * (h + 48) + drift * f.speed * (18 + 104 * q) + 6 * Math.sin(phase) + h + 48) % (h + 48)) -
        24;
      const r = 0.5 + q * 2.3 + Math.max(0, q - 0.83) * 19;
      const alpha = (0.38 + 0.37 * q) * Math.max(0, Math.min(1, (h - y) / (0.18 * h), y / (0.09 * h)));
      // Each falling flake drifts through a depth plane as it crosses the branches.
      const frontMix = Math.max(0, Math.min(1, (q + 0.19 * Math.sin(phase * 0.5) - 0.42) * 6));
      if (frontMix < 1) {
        ctx.globalAlpha = alpha * (1 - frontMix);
        circle(ctx, x, y, r, '#f6fcff');
      }
      if (frontMix > 0) {
        if (q > 0.84) glow(near, x, y, 2.12 * r, '#f6fdff', alpha * frontMix * 0.82);
        near.globalAlpha = alpha * frontMix * (q > 0.84 ? 0.19 : 0.96);
        circle(near, x, y, r * 0.87, '#fcfdff');
      }
    }
    ctx.globalAlpha = near.globalAlpha = 1;
    if (mask && count) {
      const b = stage.getBoundingClientRect(),
        cx = b.left + b.width / 2,
        cy = b.top + b.height / 2;
      const r = Math.min(b.width, b.height) * 0.51;
      near.save();
      near.globalCompositeOperation = 'destination-out';
      near.globalAlpha = mask * mask * (3 - 2 * mask);
      const hole = near.createRadialGradient(cx, cy, 0.86 * r, cx, cy, 1.06 * r);
      hole.addColorStop(0, '#000');
      hole.addColorStop(1, '#0000');
      fill(near, hole, w, h);
      near.restore();
    }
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
