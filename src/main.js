import { QR_LIMIT } from './packet.js';
import { cameraAngles, overheadHeading } from './camera.js';
import { exampleLetter, giftType, readLetter } from './letter.js';
import { setupPost, showCover } from './post.js';
import { trees, getOptions, encodePayload } from './settings.js';
import { setupLooks } from './controls.js';
import { weather } from './weather.js';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import QR from 'qrcode/lib/core/qrcode.js';

const $ = (s) => document.querySelector(s),
  stage = $('#stage'),
  canvas = $('#scene'),
  data = $('#data'),
  hint = $('#hint'),
  go = $('#go'),
  status = $('#status');
let letter;
try {
  letter = readLetter(location.href);
} catch (error) {
  const notice = document.createElement('p');
  notice.id = 'letterError';
  notice.textContent = error.message;
  document.body.replaceChildren(notice);
  throw error;
}
if (!letter) document.title = '雪夜圣诞树 · Merry Christmas';
const starter =
  !letter && location.protocol === 'https:' && new URLSearchParams(location.search).get('write') === '1';
const initial =
  letter || (starter ? exampleLetter(location.href) : JSON.parse($('#payload').textContent));
addEventListener('hashchange', () => {
  if (letter || location.hash.startsWith('#letter1.')) location.reload();
});
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const options = getOptions(initial.options, motion.matches);
let theme = trees[options.tree];
const atmosphere = weather($('#weather'), $('#particles'), options);
const { cos, sin, sqrt, abs, PI, round, min, max, pow, exp, hypot } = Math,
  TAU = 2 * PI;
const vector = (...a) => new T.Vector3(...a);
function seed(s) {
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
let R = seed(251225);
const pick = (a) => a[Math.floor(R() * a.length)],
  between = (l, h) => l + R() * (h - l),
  mix = (a, b, t) => a + (b - a) * t;
const clamp = (x) => max(0, min(1, x));
function smooth(a, b, x) {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
const color = (c) => new T.Color(c);
const scene = new T.Scene(),
  cam = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 70);
const backdrop = new T.Group(),
  forest = new T.Group();
scene.add(backdrop, forest);
let renderer, flat;
const settings = {
  alpha: true,
  antialias: true,
  premultipliedAlpha: true,
  powerPreference: 'high-performance',
};
const gl = canvas.getContext('webgl2', settings);
if (gl) {
  renderer = new T.WebGLRenderer({ ...settings, canvas, context: gl });
  renderer.setClearColor(0, 0);
} else {
  flat = canvas.getContext('2d');
  $('#fallback').style.display = 'block';
  hint.style.display = 'none';
}
const SIZE = 7.36,
  SPAN = 4.54;
const dummy = new T.Object3D();
function place(g, geo, mat, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  g.add(m);
  return m;
}
const simple = (c, opt = {}) => new T.MeshBasicMaterial({ color: c, ...opt });
const satin = (c, opt = {}) =>
  new T.MeshStandardMaterial({ color: c, roughness: 0.54, metalness: 0.08, ...opt });
function block(g, x, y, z, w, h, d, m, r = 0.028) {
  return place(g, new RoundedBoxGeometry(w, h, d, 2, r), m, x, y, z);
}
function texture(d, stops) {
  const c = document.createElement('canvas');
  c.width = c.height = d;
  const ctx = c.getContext('2d'),
    r = d / 2,
    gr = ctx.createRadialGradient(r, r, 0, r, r, r);
  for (const [offset, col] of stops) gr.addColorStop(offset, col);
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, d, d);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
const shadowTex = texture(128, [
  [0, '#100904ec'],
  [0.34, '#120901ab'],
  [0.73, '#18140432'],
  [1, '#221a0c00'],
]);
function shade(g, x, y, z, w, d, a) {
  const mat = simple(0x59402e, { transparent: true, depthWrite: false, map: shadowTex, opacity: a });
  const plane = place(g, new T.PlaneGeometry(w, d), mat, x, y, z);
  plane.rotation.x = -PI / 2;
  plane.renderOrder = -3;
  return plane;
}
function setup() {
  scene.add(new T.HemisphereLight(0xf4f6ff, 0xa98672, 1.52));
  const sun = new T.DirectionalLight(0xffe0ae, 2.18);
  sun.position.set(-4.4, 6, 4);
  scene.add(sun);
  const rim = new T.DirectionalLight(0xafe2ff, 2.55);
  rim.position.set(3, 5, -5);
  scene.add(rim);
  const fill = new T.DirectionalLight(0xffbd75, 0.84);
  fill.position.set(-2, 1, -4);
  scene.add(fill);
  const R0 = 3.68;
  // A turned pine-green plinth, with a rounded snow cushion and machined brass rings.
  function lathe(path, mat) {
    const g = new T.LatheGeometry(
      path.map((pair) => new T.Vector2(...pair)),
      160,
    );
    return place(backdrop, g, mat);
  }
  const enamel = satin(0x073735, { metalness: 0.32, roughness: 0.3 });
  const brass = satin(0xe8b967, { metalness: 0.28, roughness: 0.23 });
  lathe(
    [
      [0, -0.36],
      [3.39, -0.36],
      [3.46, -0.33],
      [3.51, -0.285],
      [3.51, -0.25],
      [3.59, -0.193],
      [3.61, -0.08],
      [3.55, -0.01],
      [0, -0.01],
    ],
    enamel,
  );
  lathe(
    [
      [3.42, -0.341],
      [3.51, -0.319],
      [3.53, -0.302],
      [3.53, -0.274],
      [3.5, -0.26],
    ],
    brass,
  );
  lathe(
    [
      [3.59, -0.168],
      [3.625, -0.147],
      [3.626, -0.115],
      [3.6, -0.09],
    ],
    brass,
  );
  lathe(
    [
      [3.56, -0.074],
      [3.623, -0.067],
      [3.624, -0.045],
      [3.6, -0.033],
    ],
    brass,
  );
  const coords = [],
    tones = [],
    segments = 160;
  const ring = [
    [3.57, -0.068],
    [3.65, -0.046],
    [R0, -0.002],
    [3.65, 0.042],
    [3.53, 0.086],
    [3.38, 0.087],
    [3.19, 0.071],
    [2.95, 0.056],
    [2.73, 0.041],
    [2.42, 0.026],
    [2.23, 0.021],
    [1.88, 0.02],
    [1.62, 0.019],
    [1.31, 0.018],
    [1, 0.018],
    [0.74, 0.018],
    [0.51, 0.018],
    [0.26, 0.018],
    [0, 0.018],
  ];
  for (let k = 0; k < ring.length; k++) {
    const [r, y] = ring[k];
    for (let i = 0; i <= segments; i++) {
      const a = (TAU * i) / segments,
        x = r * cos(a),
        z = r * sin(a),
        q = smooth(2.3, 3.55, r);
      const wav = q * (0.025 * sin(7 * a) + 0.013 * cos(22 * a) + 0.007 * sin(39 * a));
      coords.push(x, y + wav, z);
      const l = [
        0.56, 0.71, 0.85, 0.99, 1.02, 1, 0.965, 0.947, 0.99, 0.98, 0.96, 0.96, 0.93, 0.89, 0.85, 0.85,
        0.86, 0.81, 0.8,
      ][k];
      const b = l * (0.98 + 0.025 * sin(3 * a + 2 * r) + R() * 0.025);
      tones.push(b * 0.93, b * 0.968, min(1, b * 1.014));
    }
  }
  const snowcap = geoColors(coords, tones),
    ind = [];
  for (let k = 1; k < ring.length; k++)
    for (let j = 1; j <= segments; j++) {
      const i = k * (segments + 1) + j;
      ind.push(i - segments - 2, i - 1, i, i - segments - 2, i, i - segments - 1);
    }
  snowcap.setIndex(ind);
  place(backdrop, snowcap, simple(0xffffff, { vertexColors: true, side: T.DoubleSide }));
  shade(backdrop, 0, -0.395, 0, 9.7, 9.7, 0.8);
  shade(backdrop, 0.04, 0.09, -0.04, 5.3, 5.3, 0.265);
  shade(backdrop, 0.03, 0.097, 0.02, 1.98, 1.98, 0.41);
  const flecks = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), simple(0xf6fcff), 310);
  for (let i = 0; i < 310; i++) {
    const a = R() * TAU,
      rad = between(2.48, 3.59);
    dummy.position.set(rad * cos(a), 0.056 + 0.031 * smooth(2.5, 3.4, rad), rad * sin(a));
    dummy.scale.setScalar(0.009 + pow(R(), 4) * 0.085);
    dummy.scale.y *= 0.48;
    dummy.updateMatrix();
    flecks.setMatrixAt(i, dummy.matrix);
  }
  backdrop.add(flecks);
  // Embossed brass beading around the pedestal, inset above the foot.
  const studs = new T.InstancedMesh(new T.SphereGeometry(0.024, 6, 4), simple(0xfcd37b), 152);
  for (let i = 0; i < 152; i++) {
    const a = (i * TAU) / 152;
    dummy.position.set(3.55 * cos(a), -0.234, 3.55 * sin(a));
    dummy.scale.set(1, i % 4 ? 0.69 : 1.45, 1);
    dummy.updateMatrix();
    studs.setMatrixAt(i, dummy.matrix);
  }
  backdrop.add(studs);
}
function geoColors(pos, colors) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  return g;
}
const goldMat = satin(0xe9aa3c, { metalness: 0.34, roughness: 0.27 });
const lampMap = texture(96, [
  [0, '#fffef1ff'],
  [0.058, '#fff8cdff'],
  [0.13, '#ffdf8cc5'],
  [0.27, '#ffb34966'],
  [0.58, '#ff94091e'],
  [1, '#ffb63c00'],
]);
function batch(geo, mat, items) {
  if (!items.length) return;
  const group = new T.InstancedMesh(geo, mat, items.length);
  items.forEach(([x, y, z, size, c, angle = 0, sy = size, sz = size], i) => {
    dummy.position.set(x, y, z);
    dummy.scale.set(size, sy, sz);
    dummy.rotation.set(0, angle, 0);
    dummy.updateMatrix();
    group.setMatrixAt(i, dummy.matrix);
    if (c != null) group.setColorAt(i, color(c));
  });
  dummy.rotation.set(0, 0, 0);
  forest.add(group);
  return group;
}
function lights(list) {
  const lenses = [],
    haloes = [];
  for (const [x, y, z, size, a] of list) {
    lenses.push([x, y, z, 0.013, null, 0, 0.035, 0.013]);
    for (let k = 0; k < 3; k++) haloes.push([x, y, z, size, null, a + (PI / 3) * k]);
  }
  batch(new T.SphereGeometry(1, 7, 5), simple(theme.light), lenses);
  const glow = batch(
    new T.PlaneGeometry(1, 1),
    simple(theme.light, {
      map: lampMap,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
      blending: T.AdditiveBlending,
    }),
    haloes,
  );
  if (glow) glow.renderOrder = 4;
}
function stars() {
  // Facets on either side of two thin interlocking brass stars.
  const colors = theme.top,
    count = theme.tips * 2;
  const pts = [],
    tints = [];
  for (const [rotation, r] of [
    [0, 0.493],
    [PI / 2, 0.285],
  ]) {
    const ring = [];
    for (let i = 0; i < count; i++) {
      const size = i % 2 ? r * theme.inside : r;
      ring.push(
        vector(sin((i * PI) / theme.tips) * size, cos((i * PI) / theme.tips) * size, 0).applyAxisAngle(
          vector(0, 1, 0),
          rotation,
        ),
      );
    }
    for (const face of [-1, 1])
      for (let i = 0; i < count; i++) {
        pts.push(
          ...vector(0, 0, 0.012 * face)
            .applyAxisAngle(vector(0, 1, 0), rotation)
            .toArray(),
          ...ring[i].toArray(),
          ...ring[(i + 1) % count].toArray(),
        );
        const c = color(colors[i % colors.length]);
        for (let s of [1.63, 1, 0.84]) tints.push(c.r * s, c.g * s, c.b * s);
      }
  }
  const z = 0.5 * cell,
    dx = 0.5 * cell;
  place(
    forest,
    geoColors(pts, tints),
    simple(0xffffff, { vertexColors: true, side: T.DoubleSide }),
    dx,
    7.16,
    z,
  );
  place(forest, new T.CylinderGeometry(0.018, 0.036, 0.52, 9), goldMat, dx, 6.76, z);
  const b = simple(theme.light, {
    map: lampMap,
    opacity: 0.42,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    blending: T.AdditiveBlending,
    forceSinglePass: true,
  });
  for (let k = 0; k < 3; k++) {
    const gl = place(forest, new T.PlaneGeometry(1.67, 1.67), b, dx, 7.16, z);
    gl.rotation.y = 0.17 + (k * PI) / 3;
    gl.renderOrder = 5;
  }
}
// Raking light and snow are baked in tree coordinates. Nothing here reads the camera.
function growPine(symbol) {
  const vertices = [],
    tints = [],
    lamps = [],
    berries = [],
    caps = [];
  const greens = theme.green.map(color);
  const bark = color(0x492919);
  const vup = vector(0, 1, 0),
    Y = (y) => vector(0, y, 0);
  const half = (N - 1) / 2;
  const isBox = (i, j) => (i < 7 && (j < 7 || j >= N - 7)) || (j < 7 && i >= N - 7);
  const boxEdge = SPAN / 2 - 7 * cell;
  const inGift = (x, z, epsilon = 0) =>
    (x < -boxEdge + epsilon && abs(z) > boxEdge - epsilon) ||
    (x > boxEdge - epsilon && z < -boxEdge + epsilon);
  // Keep the actual parcels clear, including their white trim.
  function limit(x, z) {
    if (x >= 0 && z >= 0) return 1;
    const nearest = min(abs(x), abs(z));
    const m = boxEdge - 0.018;
    if (nearest < m - 0.26) return 1;
    const damp = 0.26 * exp(-(nearest - m + 0.26) / 0.26);
    return (m - damp * (0.91 + 0.09 * cos(13 * x - 7 * z))) / nearest;
  }
  function tri(p, q, r, c, b1, b2, b3) {
    for (const [v, l] of [
      [p, b1],
      [q, b2],
      [r, b3],
    ]) {
      const f = limit(v.x, v.z);
      vertices.push(v.x * f, v.y, v.z * f);
      tints.push(c.r * l, c.g * l, c.b * l);
    }
  }
  function fan(start, end, width, roll, lum, detail) {
    const axis = end.clone().sub(start),
      d = axis.clone().normalize();
    const side = vector(-d.z, 0, d.x).normalize().applyAxisAngle(d, roll),
      up = side.clone().cross(d);
    const g = pick(greens),
      mid = start.clone().addScaledVector(axis, 0.47);
    const a = mid.clone().addScaledVector(side, width * 0.49),
      b = mid.clone().addScaledVector(side, -width * 0.49);
    tri(start, a, end, g, 0.17 * lum, 0.52 * lum, 0.9 * lum);
    tri(start, b, end, g, 0.14 * lum, 0.47 * lum, 0.84 * lum);
    for (let i = 0; i < detail; i++) {
      const t = ((i + R()) / detail) * 0.94;
      const ang = i * 2.4 + roll + between(-0.27, 0.27);
      const s = cos(ang),
        u = sin(ang);
      const spread = width * between(0.71, 1.17) * (0.63 + 0.49 * sin(t * PI) - 0.22 * t);
      const core = start.clone().addScaledVector(axis, t);
      const needle = core
        .clone()
        .addScaledVector(axis, between(0.19, 0.49) * (1 - 0.57 * t))
        .addScaledVector(side, s * spread)
        .addScaledVector(up, (u * 0.73 + 0.24) * spread);
      const shoulder = core
        .clone()
        .lerp(needle, 0.22)
        .addScaledVector(side, -u * width * 0.18)
        .addScaledVector(up, s * width * 0.18)
        .addScaledVector(axis, 0.061);
      const tint = R() < 0.78 ? g : pick(greens),
        l = lum * between(0.68, 1.34);
      tri(core, shoulder, needle, tint, 0.44 * l, 0.69 * l, 1.38 * l);
    }
  }
  function stem(a, b, r) {
    const axis = a.clone().sub(b).normalize(),
      l = vector(-axis.z, 0, axis.x).normalize();
    const mid = a.clone().lerp(b, 0.48);
    for (let i = 0; i < 2; i++) {
      const side = l.clone().applyAxisAngle(axis, (i * PI) / 2);
      tri(
        a.clone().addScaledVector(side, -r),
        a.clone().addScaledVector(side, r),
        b,
        bark,
        0.7,
        0.91,
        0.59,
      );
      tri(
        mid.clone().addScaledVector(side, -r * 0.56),
        mid.clone().addScaledVector(side, r * 0.56),
        b,
        bark,
        0.7,
        0.83,
        0.55,
      );
    }
  }
  // Unequal rings, drooping boughs with upturned ends and fresh needles.
  const tiers = [
    2.38, 2.07, 2.21, 1.78, 1.99, 1.49, 1.69, 1.29, 1.38, 0.96, 1.08, 0.76, 0.71, 0.5, 0.38, 0.17,
  ];
  for (let k = 0; k < tiers.length; k++) {
    const base = tiers[k],
      t = k / (tiers.length - 1),
      h = 1.31 + 5.15 * t;
    const count = round(5.4 + base * 6.25),
      phase = k * 2.399;
    for (let i = 0; i < count; i++) {
      const a = phase + (TAU * (i + R() * 0.54)) / count,
        ca = cos(a),
        sa = sin(a);
      const side = vector(-sa, 0, ca),
        direction = vector(ca, 0, sa);
      const len = base * between(0.882, 1.083),
        rootY = h + between(-0.074, 0.074);
      const sag = between(0.12, 0.23) * len,
        lift = between(0.052, 0.148),
        bend = between(-0.14, 0.14) * len;
      const point = (p) =>
        vector(
          ca * len * p,
          rootY - sag * (p + 0.44 * p * p) + lift * pow(p, 5) + 0.14 * t * p,
          sa * len * p,
        ).addScaledVector(side, bend * p * p);
      const brightness = (0.87 + 0.2 * sin(a - 0.87)) * between(0.8, 1.16);
      stem(point(0), point(0.47), 0.018 + 0.013 * len);
      stem(point(0.47), point(0.83), 0.011 + 0.01 * len);
      const shootCount = round(3.2 + len * 3.42);
      for (let j = 0; j < shootCount; j++) {
        const u = 0.08 + (0.9 * j) / shootCount,
          root = point(u);
        const depth = 1.12 - 0.46 * u,
          branchWidth = min(0.48, len * 0.65) * depth;
        for (const k2 of [-1, 1, 0]) {
          if (!k2 && j % 2 && u < 0.52) continue;
          const dest = point(min(1.028, u + between(0.33, 0.59) / (len + 0.4))).addScaledVector(
            side,
            k2 * branchWidth * between(0.66, 1.01),
          );
          dest.y += (k2 ? between(-0.038, 0.11) : between(0.138, 0.27)) + 0.06 * t;
          const w = theme.spread * (0.075 + min(1, len) * 0.09);
          fan(root, dest, w, between(-0.57, 0.57), brightness * (0.23 + 0.85 * u), u < 0.32 ? 9 : 18);
          if (k2 && u > 0.38) {
            const end = dest
              .clone()
              .addScaledVector(direction, between(0.068, 0.197))
              .addScaledVector(side, k2 * 0.054)
              .addScaledVector(vup, between(0.006, 0.159));
            fan(
              root.clone().lerp(dest, 0.66),
              end,
              w * 0.63,
              between(-0.64, 0.64),
              brightness * (0.39 + 0.84 * u),
              11,
            );
          }
        }
      }
      const tip = point(1.035).addScaledVector(vup, 0.105);
      fan(point(0.77), tip, 0.121, 0.32, brightness * 1.12, 24);
    }
  }
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4;
    fan(Y(6.11 + i * 0.046), vector(0.14 * cos(a), 6.57 + 0.022 * i, 0.14 * sin(a)), 0.09, a, 0.82, 18);
  }
  // Sample the highest needle in each small patch once, like a vertical shadow map.
  // A white cell receives snow only at the surface. Deep leaves retain their own color.
  const sidePx = 640,
    texels = new Uint8Array(sidePx * sidePx * 4);
  const area = 6.8,
    scale = sidePx / area,
    off = sidePx * 0.5 - 0.5;
  const heights = new Float32Array(sidePx * sidePx);
  for (let i = 0; i < vertices.length; i += 9) {
    const x0 = off + vertices[i] * scale,
      y0 = vertices[i + 1],
      z0 = off + vertices[i + 2] * scale,
      x1 = off + vertices[i + 3] * scale,
      y1 = vertices[i + 4],
      z1 = off + vertices[i + 5] * scale,
      x2 = off + vertices[i + 6] * scale,
      y2 = vertices[i + 7],
      z2 = off + vertices[i + 8] * scale;
    const u = x1 - x0,
      v = z1 - z0,
      U = x2 - x0,
      V = z2 - z0;
    const det = u * V - v * U;
    if (abs(det) < 0.001) continue;
    const xa = max(0, Math.ceil(min(x0, x1, x2))),
      xb = min(sidePx - 1, Math.floor(max(x0, x1, x2)));
    const za = max(0, Math.ceil(min(z0, z1, z2))),
      zb = min(sidePx - 1, Math.floor(max(z0, z1, z2)));
    for (let z = za; z <= zb; z++)
      for (let x = xa; x <= xb; x++) {
        const A = ((x - x0) * V - (z - z0) * U) / det,
          B = ((z - z0) * u - (x - x0) * v) / det;
        if (A < 0 || B < 0 || A + B > 1) continue;
        const idx = z * sidePx + x;
        heights[idx] = max(heights[idx], y0 + A * (y1 - y0) + B * (y2 - y0));
      }
  }
  for (let j = 0; j < sidePx; j++)
    for (let i = 0; i < sidePx; i++) {
      const x = (i - off) / scale,
        z = (j - off) / scale,
        p = j * sidePx + i;
      const col = round(x / cell + half),
        row = round(z / cell + half);
      const snow = col < 0 || col >= N || row < 0 || row >= N || !symbol.get(row, col);
      texels[4 * p] = round(heights[p] * 32);
      texels[4 * p + 1] = snow ? 255 : 0;
      texels[4 * p + 2] = round(255 * R());
      texels[4 * p + 3] = 255;
    }
  const cover = new T.DataTexture(texels, sidePx, sidePx, T.RGBAFormat);
  cover.needsUpdate = true;
  const needles = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexColors: true,
    uniforms: {
      coat: { value: cover },
      frost: { value: color(theme.snow) },
      firLimit: {
        value: options.tree === 'classic' ? vector(0.094, 0.155, 0.135) : vector(0.21, 0.145, 0.27),
      },
    },
    vertexShader: `
   varying vec3 bark; varying vec3 pt;
   void main(){bark=color;pt=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}
  `,
    fragmentShader: `
   varying vec3 bark; varying vec3 pt;uniform sampler2D coat; uniform vec3 frost; uniform vec3 firLimit;
   void main(){
    vec3 surface=texture2D(coat,pt.xz/6.8+0.5).rgb;
    vec2 uv=pt.xz/6.8+0.5;
    vec2 dx=vec2(1./640.,0.);
    float roof=min(surface.r,min(min(texture2D(coat,uv+dx).r,texture2D(coat,uv-dx).r),min(texture2D(coat,uv+dx.yx).r,texture2D(coat,uv-dx.yx).r)));
    float depth=max(0.,mix(roof,surface.x,.18)*(255./32.)-pt.y);
    float fold=sin(pt.x*21.2+pt.y*3.)*cos(pt.z*19.4-pt.y*.9);
    float snow=surface.g*(1.-smoothstep(.079,.29+.08*fold,depth));
    float brightness=clamp((bark.g-.045)*2.5,-.08,.22);
    vec3 leaf=min(bark,firLimit)*(.98-.34*smoothstep(.28,.94,depth));
    vec3 ice=mix(vec3(.50,.65,.73),vec3(.98,.985,.956),clamp(.35+brightness+.14*fold+.21*surface.b-.53*depth,0.,1.));
    vec3 c=mix(leaf,ice*mix(vec3(1.0),frost,.46),snow);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }
  `,
  });
  needles.addEventListener('dispose', () => cover.dispose());
  place(forest, geoColors(vertices, tints), needles);
  // Pearls, red lacquer and brass balls hang in open sections of the tree.
  const jewelry = theme.gems;
  const coords = qrPoints.filter((p) => p.finder > 3);
  const crown = (r, a) => 6.78 - 2.01 * r - 0.126 * r * r + 0.159 * sin(8.8 * r + 2 * a);
  const outside = [],
    wire = [];
  const dark = (i, j) => i >= 0 && j >= 0 && i < N && j < N && !!symbol.get(j, i);
  for (let col = 0; col < N; col++)
    for (let row = 0; row < N; row++) {
      if (isBox(col, row)) continue;
      const x = (col - half) * cell,
        z = (row - half) * cell,
        r = hypot(x, z);
      if (r > 2.42 || r < 0.14) continue;
      const a = Math.atan2(z, x),
        snow = !dark(col, row);
      const y = clamp((crown(r, a) + between(-0.24, 0.38) - 0.94) / 5.65) * 5.65 + 0.94;
      const nearEqual = [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1],
      ].every(([vx, vz]) => dark(col + vx, row + vz) !== snow);
      if (R() > (snow ? 0.16 : 0.52) * min(1, cell / 0.145)) continue;
      const diameter = min(0.27, cell * between(0.74, nearEqual ? 1.5 : 1.015));
      const tone = snow ? pick([0xfbf1db, 0xe5eef3, theme.snow]) : pick(jewelry);
      if (
        berries.some(
          (b) =>
            (b[0] - x) ** 2 + (b[1] - y) ** 2 + (b[2] - z) ** 2 <
            (0.087 + 0.58 * (diameter + b[3])) ** 2,
        )
      )
        continue;
      berries.push([x, y, z, diameter, tone]);
      // Bent bronze ornament hooks emerge from the nearest spray. All are fixed.
      const r0 = 0.86;
      wire.push(
        x,
        y + diameter * 0.48,
        z,
        x,
        y + diameter * 0.81,
        z,
        x,
        y + diameter * 0.81,
        z,
        x * r0,
        y + diameter * 0.94,
        z * r0,
      );
      caps.push([x, y + diameter * 0.51, z, diameter, snow ? 0xfbeacb : theme.lids[2]]);
    }
  const hooks = new T.BufferGeometry();
  hooks.setAttribute('position', new T.Float32BufferAttribute(wire, 3));
  forest.add(
    new T.LineSegments(
      hooks,
      new T.LineBasicMaterial({ color: 0xa18856, transparent: true, opacity: 0.5 }),
    ),
  );
  // Fine light strands, with permanently mounted warm-white bulbs.
  for (let i = 0; i <= 195; i++) {
    const f = i / 195,
      a = f * TAU * theme.curves + 0.21;
    const y = 1.03 + f * 5.48 + 0.143 * sin(a * 3 + 0.83) - 0.054 * cos(a * 2 + 0.5);
    const r = (0.164 + 2.21 * pow(1 - f, 0.955)) * (0.99 + 0.025 * cos(4 * a));
    const x = r * cos(a),
      z = r * sin(a);
    if (inGift(x, z, 0.021)) continue;
    lamps.push([x, y, z, between(0.24, 0.535), PI * 0.5 - a]);
  }
  lights(lamps);
  parcels();
  const leafV = [],
    leafC = [];
  // Broad folded bracts under the needles fill tiny gaps in the dark cells.
  for (const { x, z, col, row } of coords) {
    const r = hypot(x, z),
      a = Math.atan2(z, x),
      u = cell;
    const p = round(z * scale + off) * sidePx + round(x * scale + off),
      measured = heights[p];
    const y = r > 2.32 && measured < 0.66 ? 0.1 : max(0.84, min(6.61, crown(r, a) - 0.48));
    if (y < 0.14) {
      outside.push([x, 0.084, z, u, pick([theme.green[0], theme.green[1], theme.lids[0]])]);
      if (R() < 0.76)
        berries.push([
          x,
          0.095 + u * 0.37,
          z,
          u * 0.85,
          pick([theme.gems[0], theme.gems[1], theme.lids[0]]),
        ]);
      continue;
    }
    const top = vector(x, y, z),
      edge = u * 0.502;
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([vx, vz]) => vector(x + edge * vx, y - u * between(0.21, 0.52), z + edge * vz));
    for (let j = 0; j < 4; j++) {
      const c = pick(greens);
      for (let q of [corners[j], corners[(j + 1) % 4], top]) {
        leafV.push(q.x, q.y, q.z);
        leafC.push(c.r * 0.77, c.g * 0.76, c.b * 0.84);
      }
    }
  }
  place(forest, geoColors(leafV, leafC), simple(0xf8fffe, { vertexColors: true, side: T.DoubleSide }));
  batch(new T.BoxGeometry(1, 0.24, 1), simple(0xffffff), outside);
  const gem =
    options.tree === 'ice'
      ? new T.OctahedronGeometry(0.51, 0)
      : options.tree === 'violet'
        ? new T.IcosahedronGeometry(0.52, 0)
        : new T.SphereGeometry(0.5, 18, 12);
  batch(gem, jewelMaterial(), berries);
  batch(new T.CylinderGeometry(0.118, 0.158, 0.16, 8), simple(0xffffff), caps);
}
function jewelMaterial() {
  // Two broad window reflections, a warm point light and a cool rim on the glass.
  return new T.ShaderMaterial({
    vertexShader: `
  varying vec3 hue;varying vec3 vn;
  void main(){hue=instanceColor;vn=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}
 `,
    fragmentShader: `
  varying vec3 hue;varying vec3 vn;
  void main(){
   vec3 n=normalize(vn);vec3 ref=reflect(vec3(0.,0.,-1.),n);
   float rim=pow(1.-max(n.z,0.),3.);
   float highlight=max(dot(n,normalize(vec3(-.32,.48,.81))),0.);
   float sparkle=max(dot(n,normalize(vec3(.58,.41,.72))),0.);
   float light=max(dot(n,normalize(vec3(-.59,.68,.61))),0.);
   float warm=max(dot(n,normalize(vec3(.29,-.76,.54))),0.);
   float white=smoothstep(.47,.8,hue.g);
   vec3 glass=hue*(.14+.44*light+.43*smoothstep(.08,.93,ref.y)+.41*warm+.34*white);
   glass+=vec3(.82,.9,1.)*rim*.28+vec3(1.,.83,.5)*(.33*pow(warm,17.)+.33*pow(sparkle,99.));
   glass+=vec3(1.,.95,.79)*(.22*pow(highlight,22.)+1.75*pow(highlight,147.));
   gl_FragColor=vec4(glass,1.);
   #include <colorspace_fragment>
  }`,
  });
}
function bowOn(g, y, w, mat) {
  // Looping satin strips with a curved cross-section and paired tails.
  const strands = [],
    faces = [];
  for (let k = 0; k < 4; k++) {
    const a = k * PI * 0.5 + 0.25,
      radius = k % 2 ? 0.36 : 0.425;
    const origin = strands.length / 3;
    for (let j = 0; j <= 20; j++) {
      const t = (j / 20) * TAU;
      for (let u = -1; u <= 1; u++) {
        const len = w * (0.03 + radius * (1 - cos(t)) * 0.5),
          d = 0.078 * w * u;
        const h = y + w * (0.094 + 0.125 * sin(t) + 0.134 * (1 - cos(t)) * 0.51 + 0.008 * (1 - u * u));
        strands.push(cos(a) * len - sin(a) * d, h, sin(a) * len + cos(a) * d);
        if (u >= 0 && j) {
          const i = origin + 3 * j + u + 1;
          faces.push(i - 4, i - 3, i, i - 4, i, i - 1);
        }
      }
    }
  }
  const geom = new T.BufferGeometry();
  geom.setAttribute('position', new T.Float32BufferAttribute(strands, 3));
  geom.setIndex(faces);
  geom.computeVertexNormals();
  place(g, geom, mat);
  place(g, new T.SphereGeometry(0.122 * w, 8, 7), mat, 0, y + 0.09 * w, 0);
}
function present(g, w, h, wrap, lid, band) {
  const body = satin(wrap, { metalness: 0.13, roughness: 0.36 });
  block(g, 0, h * 0.459, 0, w * 0.976, h * 0.918, w * 0.976, body, 0.014);
  block(g, 0, h * 0.829, 0, w * 0.986, h * 0.039, w * 0.986, satin(0x402025), 0.003);
  block(g, 0, h * 0.918, 0, w, h * 0.163, w, body, 0.006);
  block(g, 0, h + 0.001, 0, w, 0.007, w, simple(lid), 0.003);
  for (let i = 0; i < 4; i++) {
    const f = new T.Group();
    f.rotation.y = PI * i * 0.5;
    g.add(f);
    block(f, 0, h * 0.405, 0.488 * w, 0.153 * w, h * 0.81, 0.009, band, 0.002);
    block(f, 0, h * 0.913, 0.498 * w, 0.153 * w, h * 0.154, 0.006, band, 0.001);
    for (const sign of [-1, 1]) {
      block(f, sign * 0.09 * w, h * 0.407, 0.489 * w, 0.009 * w, h * 0.814, 0.005, band, 0.001);
    }
  }
}
function gift(x, z, pitch) {
  const d = 7 * pitch,
    baseH = min(0.93, 0.27 + 0.4 * d),
    corner = (x < 0 ? 0 : 1) + (z < 0 ? 1 : 0);
  const hs = [
    [0.48, 0.32, 0.5],
    [0.67, 0.28, 0.53],
    [0.51, 0.26, 0.42],
  ][corner];
  shade(forest, x, 0.097, z, d * 2.04, d * 2.04, 0.25);
  const foil = satin(theme.foil, { metalness: 0.23, roughness: 0.24 });
  const silk = satin(theme.gifts[2], { metalness: 0.22, roughness: 0.32 });
  let y = 0.034;
  for (let i = 0; i < 3; i++) {
    const g = new T.Group();
    forest.add(g);
    g.position.set(x, y, z);
    const w = (7 - i * 2) * pitch,
      h = baseH * hs[i];
    present(g, w, h, theme.gifts[i], theme.lids[i], i === 1 ? silk : foil);
    if (i === 2)
      bowOn(
        g,
        h,
        w,
        new T.MeshPhongMaterial({
          color: color(theme.lids[2]).multiplyScalar(0.71),
          side: T.DoubleSide,
          specular: 0x1c0a0c,
          shininess: 28,
        }),
      );
    y += h + 0.004;
  }
}
function parcels() {
  const foil = satin(0xfac368, { metalness: 0.24, roughness: 0.28 });
  for (const [x, z, w, h, angle, c] of [
    [0.63, 2.71, 0.59, 0.465, -0.17, 0xa90924],
    [1.12, 2.66, 0.355, 0.31, 0.13, 0x075d4c],
    [-0.59, -2.76, 0.53, 0.53, 0.25, 0xbc1928],
    [-2.7, -0.53, 0.42, 0.39, -0.17, 0x135841],
    [2.78, 0.21, 0.44, 0.43, 0.25, 0xb11b23],
  ]) {
    const g = new T.Group();
    forest.add(g);
    g.position.set(x, 0.049, z);
    g.rotation.y = angle;
    shade(forest, x, 0.087, z, w * 2.25, w * 2.25, 0.26);
    present(g, w, h, c === 0x075d4c || c === 0x135841 ? theme.gifts[0] : theme.gifts[2], 0xfff4e1, foil);
    bowOn(g, h, w, satin(0xffdda0, { metalness: 0.07, roughness: 0.5, side: T.DoubleSide }));
  }
}
function clearModel() {
  const geos = new Set(),
    mats = new Set();
  forest.traverse((o) => {
    if (o.geometry) geos.add(o.geometry);
    if (o.material) mats.add(o.material);
    if (o.isInstancedMesh) o.dispose();
  });
  forest.clear();
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => {
    if (m !== goldMat) m.dispose();
  });
}
let qrPoints = [],
  N = 0,
  cell = 0,
  value = '';

function lockModel() {
  // Camera matrices are the only animated transforms. Freeze the complete scene graph.
  scene.updateMatrixWorld(true);
  scene.traverse((o) => {
    o.matrixAutoUpdate = false;
    o.matrixWorldAutoUpdate = false;
  });
}
function buildCode(text) {
  let symbol = QR.create(text, { errorCorrectionLevel: 'M' }).modules;
  if (symbol.size < 25) symbol = QR.create(text, { version: 2, errorCorrectionLevel: 'M' }).modules;
  N = symbol.size;
  cell = SPAN / N;
  value = text;
  qrPoints = [];
  const c = (N - 1) * 0.5;
  for (let row = 0; row < N; row++)
    for (let col = 0; col < N; col++) {
      if (!symbol.get(row, col)) continue;
      const x = (col - c) * cell,
        z = (row - c) * cell;
      const finder = min(
        max(abs(col - 3), abs(row - 3)),
        max(abs(col - 3), abs(row - N + 4)),
        max(abs(col - N + 4), abs(row - 3)),
      );
      qrPoints.push({
        x,
        z,
        col,
        row,
        finder,
        ink: '#' + (finder <= 1 ? theme.lids[2] : theme.lids[0]).toString(16).padStart(6, '0'),
      });
    }
  if (!renderer) return;
  R = seed(29256 + N);
  clearModel();
  const offset = cell * (c - 3);
  gift(-offset, -offset, cell);
  gift(-offset, offset, cell);
  gift(offset, -offset, cell);

  stars();
  growPine(symbol);
  place(forest, new T.CylinderGeometry(0.039, 0.158, 6.67, 17), satin(0x55321c), 0, 3.37, 0);
  lockModel();
}
let w = 0,
  h = 0,
  scale = 1,
  anim = 0,
  dest = 0,
  yaw = -0.415,
  orbitRate = 0,
  heading = overheadHeading(yaw, orbitRate),
  last = 0,
  lastDrag = -5000,
  drag = null,
  resizePending = false,
  changed = true;
function resize() {
  resizePending = false;
  w = max(1, stage.clientWidth);
  h = max(1, stage.clientHeight);
  scale = min(max(1.35, window.devicePixelRatio || 1), 2, 1940 / max(w, h));
  if (renderer) {
    renderer.setPixelRatio(scale);
    renderer.setSize(w, h, false);
  } else {
    canvas.width = round(w * scale);
    canvas.height = round(h * scale);
  }
  atmosphere.resize();
  changed = true;
}
function render() {
  if (!renderer) {
    flat.clearRect(0, 0, canvas.width, canvas.height);
    if (!letter || anim === 1) drawCode(flat);
    return;
  }
  const t = anim;
  const { theta, turn } = cameraAngles(yaw, heading, t);
  const c = cos(theta),
    s = sin(theta);
  const yLow = -3.58 * s - 0.36 * c,
    yPeak = 7.81 * c + 0.12 * s;
  const baseTop = 3.71 * s;
  const high = (yPeak + baseTop + hypot(yPeak - baseTop, 0.67)) / 2;
  const center = (high + yLow) * 0.5 * (1 - smooth(0.69, 1, t));
  const minH = high - yLow + 0.39;
  const aspect = canvas.width / canvas.height;
  const raw = max(minH, 7.92 / aspect);
  // Snap the final camera's projected grid to the display without snapping an object.
  const step = max(1, Math.floor((min(canvas.height, canvas.width) * cell) / 7.65));
  const snapped = (canvas.height * cell) / step;
  const target = snapped / raw < 1.11 ? snapped : raw;
  const fH = mix(raw, target, smooth(0.73, 1, t)),
    fW = fH * aspect;
  cam.left = -fW / 2;
  cam.right = fW / 2;
  cam.top = fH / 2;
  cam.bottom = -fH / 2;
  cam.quaternion.setFromEuler(new T.Euler(-theta, turn, 0, 'YXZ'));
  cam.position.set(0, center, 22).applyQuaternion(cam.quaternion);
  if (target === snapped) {
    const amount = ((smooth(0.86, 1, t) * cell) / step) * 0.5;
    cam.translateX(((canvas.width - N * step) % 2) * amount);
    cam.translateY(-((canvas.height - N * step) % 2) * amount);
  }
  cam.updateProjectionMatrix();
  renderer.render(scene, cam);
}
let dragSpeed = 0,
  flight = null,
  autoSpin = !motion.matches;
const orbit = $('#orbit'),
  spin = $('#spin'),
  manual = $('#tilt');
const wrap = (x) => Math.atan2(sin(x), cos(x));
function orbitBy(delta, rate = 0) {
  yaw += delta;
  if (anim === 0) {
    yaw = wrap(yaw);
    orbitRate = rate;
    heading = overheadHeading(yaw, delta);
  }
  changed = true;
}
function setSpin(yes) {
  autoSpin = yes;
  spin.setAttribute('aria-pressed', String(autoSpin));
  spin.title = autoSpin ? '暂停环绕' : '自动环绕';
  spin.setAttribute('aria-label', spin.title);
  if (!yes) dragSpeed = orbitRate = 0;
}
spin.onclick = () => {
  setSpin(!autoSpin);
  lastDrag = -5000;
};
setSpin(autoSpin);
if (!renderer) {
  orbit.hidden = true;
  spin.hidden = true;
}
function update(t) {
  // Changing the drawing buffer clears it. Always redraw it in the same frame.
  if (resizePending) resize();
  const dt = min(0.14, max(0, (t - last) / 1000));
  last = t;
  if (flight && !drag) {
    const f = flight;
    f.time += dt;
    const u = motion.matches ? 1 : clamp(f.time / f.duration);
    // Mix a long ease with a short response and preserve the last swipe velocity.
    const pos = mix(u * u * (3 - 2 * u), u * u * u * (10 + u * (6 * u - 15)), 0.25);
    anim = clamp(mix(f.from, dest, pos) + f.v * u * (1 - u) ** 3 * (1 + 3 * u));
    if (u >= 1) {
      anim = dest;
      flight = null;
      lastDrag = t - 550;
    }
    changed = true;
  }
  if (!flight && !drag && anim === 0 && renderer) {
    const speed = autoSpin ? 0.114 * smooth(1450, 2900, t - lastDrag) : 0;
    if (abs(dragSpeed) > 0.001 || speed > 0) {
      const delta = (dragSpeed * (1 - exp(-4.8 * dt))) / 4.8 + speed * dt;
      dragSpeed *= exp(-4.8 * dt);
      orbitBy(delta, speed + dragSpeed);
    }
  }
  if (changed) {
    render();
    changed = false;
    if (Number(manual.value) !== round(anim * 1000)) manual.value = String(round(anim * 1000));
    const degrees = Math.round((cameraAngles(yaw, heading, anim).theta * 180) / PI);
    manual.setAttribute('aria-valuetext', degrees + ' 度');
    $('#angle').textContent = degrees + '°';
    const mode = anim === 1 ? 'code' : anim === 0 ? 'tree' : 'moving';
    if (stage.dataset.mode !== mode) {
      stage.dataset.mode = mode;
      if (letter) {
        $('#face').hidden = mode === 'code';
        $('#revealed').hidden = mode !== 'code';
      }
    }
    spin.disabled = anim !== 0;
  }
  atmosphere.paint(t, renderer || letter ? anim : 1);
  requestAnimationFrame(update);
}
function labels() {
  stage.classList.toggle('showing', !!dest);
  hint.querySelector('span').textContent = dest ? '轻点返回树前' : '拖动环绕 · 轻点俯瞰';
  stage.setAttribute('aria-label', dest ? '点击返回树前' : '拖动环绕圣诞树，轻点俯视扫码');
  if (letter && !dest) stage.setAttribute('aria-label', '上划或轻点，拆开这封信');
  go.textContent = !renderer ? '生成二维码' : dest ? '回到树前' : '俯视扫码';
}
function show(next, velocity = 0) {
  dest = (renderer || letter) && !next ? 0 : 1;
  dragSpeed = 0;
  const d = dest - anim;
  if (renderer && abs(d) > 0.00001) {
    if (anim === 0) {
      // Carry idle motion into the shared progress curve, never into a separate spin.
      velocity = max(velocity, min(0.2, orbitRate / (heading - yaw)));
    }
    const duration = (0.36 + 1.79 * sqrt(abs(d))) * (abs(velocity) > 0.22 ? 0.67 : 1);
    const v = Math.sign(d) * min(1.55 * abs(d), max(0, velocity * duration * Math.sign(d)));
    flight = { from: anim, time: 0, duration, v };
  } else {
    flight = null;
    anim = dest;
  }
  orbitRate = 0;
  labels();
  changed = true;
}
// Keep scan targets out of the editor's copyable text when a gift is attached.
let attachment = '';
function getContent() {
  return attachment || data.value.trim();
}
function setScanTarget({ text, kind }) {
  attachment = kind === 'contact' || giftType(text, location.href) ? text : '';
  data.value = attachment ? '' : text;
  data.placeholder = attachment ? '已藏好礼物 · 输入文字可替换' : '输入网址或祝福语';
}
function sync() {
  if (letter) return true;
  const txt = getContent();
  if (!txt) {
    status.textContent = '请先输入网址或祝福语';
    return false;
  }
  if (new TextEncoder().encode(txt).length > QR_LIMIT) {
    status.textContent = '内容较长，请缩短到 ' + QR_LIMIT + ' 字节以内';
    return false;
  }
  status.textContent = '';
  if (txt !== value) {
    buildCode(txt);
    changed = true;
  }
  return true;
}
function toggle() {
  if (letter) return show(!dest);
  const dirty = getContent() !== value;
  if (!sync()) {
    data.focus();
    return;
  }
  data.blur();
  show(dirty || !dest);
}
let dragged = false;
const syncAngle = (t) => {
  flight = null;
  dragSpeed = 0;
  anim = clamp(t);
  dest = anim > 0.965 ? 1 : 0;
  if (anim > 0.992) anim = 1;
  if (anim < 0.008) anim = 0;
  if (anim === 1) dest = 1;
  lastDrag = performance.now();
  labels();
  changed = true;
};
manual.addEventListener('input', () => syncAngle(Number(manual.value) / 1000));
$('#toTree').onclick = () => show(0);
$('#toCode').onclick = () => {
  if (sync()) show(1);
};
function beginDrag(e) {
  if (!e.isPrimary || e.button !== 0 || (!renderer && !letter)) return;
  dragged = false;
  dragSpeed = 0;
  drag = {
    origin: anim,
    x: e.clientX,
    y: e.clientY,
    t: e.timeStamp,
    ox: e.clientX,
    oy: e.clientY,
    dy: 0,
  };
  e.currentTarget.setPointerCapture(e.pointerId);
}
function moveDrag(e) {
  if (!drag || !e.isPrimary) return;
  const x = e.clientX,
    y = e.clientY,
    dx = x - drag.ox,
    dy = y - drag.oy;
  if (!dragged && hypot(dx, dy) < 5) return;
  if (!dragged) {
    drag.tilt = abs(dy) > abs(dx) || anim > 0.93;
    flight = null;
  }
  dragged = true;
  const elapsed = max(10, e.timeStamp - drag.t) * 0.001;
  if (drag.tilt) {
    const factor = (letter ? -0.48 : 0.56) * min(h, w);
    anim = clamp(drag.origin + dy / factor);
    drag.dy = mix(drag.dy, (y - drag.y) / factor / elapsed, 0.47);
  } else {
    const v = ((x - drag.x) * 4.05) / min(h, w);
    dragSpeed = mix(dragSpeed, max(-3, min(3, -v / elapsed)), 0.46);
    orbitBy(-v, dragSpeed);
  }
  drag.x = x;
  drag.y = y;
  drag.t = e.timeStamp;
  changed = true;
}
function endDrag(e) {
  if (!drag) return;
  const lag = e.timeStamp - drag.t;
  if (drag.tilt) {
    const v = lag > 120 ? 0 : drag.dy;
    if (letter) {
      const open = drag.origin < 0.5 ? anim > 0.17 || v > 0.5 : anim > 0.83 && v > -0.5;
      show(open, v);
    } else if (anim > 0.875 || anim < 0.13 || abs(v) > 0.63) show(anim + v * 0.105 > 0.5, v);
    else syncAngle(anim);
  } else if (lag > 140 || motion.matches) dragSpeed = 0;
  drag = null;
  lastDrag = performance.now();
}
for (const target of [stage, $('#face')]) {
  target.addEventListener('pointerdown', beginDrag);
  target.addEventListener('pointermove', moveDrag);
  target.addEventListener('pointerup', endDrag);
  target.addEventListener('pointercancel', (e) => {
    endDrag(e);
    dragged = true;
  });
}
$('#face').onclick = (e) => {
  if (!e.detail || !dragged) show(1);
};
$('#fold').onclick = () => show(0);
stage.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    e.preventDefault();
    if (letter) return show(e.key === 'ArrowUp');
    syncAngle(anim + (e.key === 'ArrowUp' ? 0.05 : -0.05));
  }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    orbitBy(e.key === 'ArrowLeft' ? 0.1 : -0.1);
    lastDrag = performance.now();
  }
});

let wheelFinish;
stage.addEventListener(
  'wheel',
  (e) => {
    if (!renderer || e.ctrlKey || e.metaKey || drag) return;
    e.preventDefault();
    const mult = e.deltaMode === 1 ? 12 : e.deltaMode === 2 ? 240 : 1;
    if (abs(e.deltaX) > abs(e.deltaY) && anim < 0.96) {
      orbitBy(-e.deltaX * 0.0042 * mult);
      lastDrag = performance.now();
      return;
    }
    if (letter) {
      if (!flight && abs(e.deltaY * mult) > 2) show(e.deltaY > 0);
      return;
    }
    const next = clamp(anim - (e.deltaY * mult) / 620);
    syncAngle(next);
    clearTimeout(wheelFinish);
    wheelFinish = setTimeout(() => {
      if (!flight && !drag && anim > 0.88) show(1);
      else if (!flight && !drag && anim < 0.105) show(0);
    }, 145);
  },
  { passive: false },
);
stage.addEventListener('click', (e) => {
  if (e.detail && dragged) return;
  toggle();
});
hint.addEventListener('click', toggle);
$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  toggle();
});
data.oninput = () => {
  attachment = '';
  data.placeholder = '输入网址或祝福语';
  status.textContent = '';
  go.textContent = !renderer ? '生成二维码' : dest && getContent() === value ? '回到树前' : '俯视扫码';
};
data.addEventListener('focus', () => data.select());
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    data.blur();
    show(0);
  }
});
function drawPosterTree(ctx) {
  // Render the same scene from the front, independent of the phone aspect ratio.
  try {
    renderer.setPixelRatio(1);
    renderer.setSize(1170, 1310, false);
    render();
    ctx.drawImage(canvas, 135, 300);
  } finally {
    resize();
    render();
  }
}
function saveOverhead(q) {
  // Project the same scene into the PNG, with four or more modules of quiet space.
  const ctx = q.getContext('2d');
  if (!renderer) {
    drawCode(ctx);
    return;
  }
  const margin = Math.max(4, round(N * 0.225)),
    step = Math.ceil(940 / (N + 2 * margin));
  q.width = q.height = (N + 2 * margin) * step;
  const dim = (N + 2 * margin) * cell * 0.5;
  const camera = new T.OrthographicCamera(-dim, dim, dim, -dim, 0.1, 60);
  camera.position.set(0, 20, 0);
  camera.rotation.set(-PI * 0.5, heading, 0, 'YXZ');
  renderer.setPixelRatio(1);
  renderer.setSize(q.width * 2, q.height * 2, false);
  renderer.render(scene, camera);
  ctx.fillStyle = '#fffdf7';
  ctx.fillRect(0, 0, q.width, q.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(canvas, 0, 0, q.width, q.height);
  resize();
  render();
}
function drawCode(ctx) {
  const { width: w, height: h } = ctx.canvas;
  const u = Math.floor(min(w, h) / (N + 10)),
    x = round((w - N * u) / 2),
    y = round((h - N * u) / 2);
  ctx.fillStyle = '#fffdf7';
  ctx.fillRect(x - u * 5, y - u * 5, (N + 10) * u, (N + 10) * u);
  for (const p of qrPoints) {
    ctx.fillStyle = p.ink;
    ctx.fillRect(x + p.col * u, y + p.row * u, u, u);
  }
}
function download(blob, name) {
  const a = document.createElement('a');
  const url = URL.createObjectURL(blob);
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 40000);
}
$('#saveQR').onclick = () => {
  if (!sync()) return;
  const q = document.createElement('canvas');
  q.width = q.height = (N + 10) * Math.ceil(1800 / (N + 10));
  saveOverhead(q);
  q.toBlob((b) => download(b, '圣诞二维码.png'), 'image/png');
  if (!dest) show(1);
};
const source = letter
  ? ''
  : '<!doctype html>\n' + document.documentElement.outerHTML.replace(' data-local=""', '');
$('#saveTree').onclick = () => {
  if (!sync()) return;
  const start = '<script id="payload" type="application/json">';
  const a = source.indexOf(start) + start.length,
    b = source.indexOf('</script>', a);
  const html = source.slice(0, a) + encodePayload(value, options) + source.slice(b);
  download(new Blob([html], { type: 'text/html;charset=utf-8' }), '我的圣诞树.html');
};
if (location.hostname === 'agent-ktud.upma.page') document.querySelector('main').classList.add('hosted');
function qrImage() {
  const q = document.createElement('canvas');
  q.width = q.height = (N + 10) * Math.ceil(1050 / (N + 10));
  drawCode(q.getContext('2d'));
  return q.toDataURL('image/png');
}
function resetView(text) {
  flight = drag = null;
  anim = dest = dragSpeed = 0;
  stage.removeAttribute('data-mode');
  if (value !== text) buildCode(text);
  resize();
  show(0);
}
function preview(draft, back) {
  const previous = value;
  letter = draft;
  showCover(letter, qrImage);
  $('#leavePreview').hidden = false;
  resetView(letter.text);
  $('#leavePreview').onclick = () => {
    letter = null;
    document.documentElement.classList.remove('receiving');
    $('h1').hidden = false;
    $('#leavePreview').hidden = true;
    resetView(previous);
    back();
  };
}
if (letter) {
  if (!location.hash && new URLSearchParams(location.search).get('letter') === 'example') {
    for (const action of document.querySelectorAll('.makeYourOwn')) action.hidden = false;
  }
  showCover(letter, qrImage);
} else {
  setScanTarget(initial);
  setupPost({
    options,
    preview,
    download,
    drawTree: renderer && drawPosterTree,
    getContent,
    setContent(letter) {
      setScanTarget(letter);
      resetView(letter.text);
    },
  });
}
if (!renderer) document.documentElement.classList.add('flat');
if (renderer) setup();
buildCode(initial.text);
resize();
show(0);
setupLooks(
  options,
  (treeChanged) => {
    document.querySelector('main').classList.toggle('inCity', options.city !== 'none');
    if (treeChanged) {
      theme = trees[options.tree];
      buildCode(value);
      changed = true;
    }
    atmosphere.refresh();
  },
  motion,
);
const queueResize = () => {
  resizePending = true;
};
new ResizeObserver(queueResize).observe(stage);
addEventListener('resize', queueResize);
requestAnimationFrame(update);
if (starter) {
  $('#toName').value = initial.to;
  $('#fromName').value = initial.from;
  $('#letterLine').value = initial.line;
  $('#writeLetter').click();
}
