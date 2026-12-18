// Original, normalized vector profiles. Both banks share a horizon, with the
// high points composed on either side of the tree on narrow displays.
const profiles = {
  shanghai: ['pearl', 'lujiazui'],
  beijing: ['heaven', 'guomao'],
  guangzhou: ['canton', 'zhujiang'],
  shenzhen: ['pingan', 'bamboo'],
  hongkong: ['ifc', 'central'],
  hangzhou: ['leifeng', 'baochu'],
  chongqing: ['bridge', 'raffles'],
  wuhan: ['crane', 'bridge'],
  xian: ['goose', 'gate'],
  chengdu: ['westpearl', 'twins'],
  paris: ['eiffel', 'sacre'],
  london: ['ben', 'eye'],
  tokyo: ['fuji', 'tokyotower'],
  nyc: ['empire', 'wtc'],
  sydney: ['harbour', 'opera'],
  singapore: ['grove', 'marina'],
};
const palette = {
  forest: ['#9bd8ce', '#58868b', '#245260', '#103341', '#081f2b', '#071924'],
  aurora: ['#82e9e9', '#676c98', '#354678', '#202d58', '#0d1c3d', '#081229'],
  sunset: ['#ffcf95', '#ce8480', '#a15669', '#663956', '#331f3c', '#19172d'],
  moon: ['#b3caff', '#8194c5', '#495f9c', '#303d79', '#182757', '#0e1838'],
};
// Coordinates are in elevation units, with the ground at zero.
function landmark(c, name, x, y, size, ink) {
  c.save();
  c.translate(x, y);
  c.scale(size, -size);
  c.fillStyle = c.strokeStyle = ink;
  const rect = (x, y, w, h) => c.fillRect(x, y, w, h);
  const bar = (x, y, w, h) => rect(x - w / 2, y, w, h);
  const path = (d) => c.fill(new Path2D(d), 'evenodd');
  const line = (d, width = 0.6) => {
    c.lineWidth = width;
    c.stroke(new Path2D(d));
  };
  const dot = (x, y, r) => {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  };
  const spire = (x, y, len, w = 0.6) => {
    bar(x, y, w, len);
    bar(x, y, w * 1.85, len * 0.51);
  };
  const mirror = (fn) => {
    fn();
    c.save();
    c.scale(-1, 1);
    fn();
    c.restore();
  };
  function roof(x, y, width, h) {
    c.save();
    c.translate(x, y);
    c.scale(width / 40, h / 10);
    path('M-21 4 Q-16 1 -11 4 Q-1 9 0 11 Q1 9 11 4 Q16 1 21 4 L17 1 Q7 -1 0 0 Q-7 -1 -17 1Z');
    c.restore();
  }
  function pagoda(x, y, width, h, n) {
    const dy = h / n;
    for (let j = 0; j < n; j++) {
      const a = y + j * dy,
        r = width * (1 - j / (n * 1.75));
      bar(x, a, r * 0.56, dy * 0.89);
      bar(x, a + 0.12 * dy, r * 0.74, 0.85);
      for (const side of [-1, 1]) bar(x + side * r * 0.34, a, r * 0.045, dy * 0.68);
      roof(x, a + 0.54 * dy, r, dy * (j === n - 1 ? 0.94 : 0.56));
    }
    spire(x, y + h + dy * 0.14, 9, 0.51);
    dot(x, y + h + dy * 0.44, 0.92);
  }
  switch (name) {
    case 'pearl':
      mirror(() => {
        bar(2.18, 0, 1.3, 67);
        line('M11 0L2 31', 1.25);
        bar(1, 0, 0.48, 70);
      });
      bar(0, 0, 1.5, 74);
      bar(0, 63, 2.7, 19);
      for (const [cy, r] of [
        [27, 8.25],
        [64, 5.94],
        [78, 2.22],
      ]) {
        dot(0, cy, r);
        bar(0, cy, r * 2 + 0.72, 0.75);
      }
      for (let i = 0; i < 5; i++) bar(0, 37 + i * 4, 6.15, 0.96);
      bar(0, 72, 3.6, 1);
      spire(0, 79, 20, 0.51);
      break;
    case 'lujiazui':
      path('M-19 0L-17 79L-4 76L-2 0Z M-15.7 76.6L-5.4 74.3L-7.3 68L-14 69Z');
      path('M1 0 Q5 48 3 97 Q8 102 15 101 Q14 95 16 86 Q22 56 20 0Z');
      for (let i = 0; i < 9; i++) bar(-1, 0, 13 - i * 1.18, 28 + i * 4.9);
      spire(-1, 64, 10);
      break;
    case 'heaven':
      bar(0, 0, 49, 11);
      bar(0, 10, 41, 4);
      bar(0, 13, 35, 4);
      for (let i = 0; i < 3; i++) {
        const z = 16 + i * 13;
        bar(0, z, 29 - i * 6, 10);
        roof(0, z + 8, 47 - i * 9, i === 2 ? 16 : 9);
      }
      dot(0, 67, 1.5);
      spire(0, 67, 5);
      break;
    case 'guomao':
      path('M-18 0 Q-12 54 -17 97 Q-10 95 -3 97 Q-8 51 -2 0Z');
      path('M2 0L9 47L16 59L28 56L22 33L12 36L7 0Z M12 45L18 54L23 52L20 43Z');
      bar(-1, 0, 7, 40);
      break;
    case 'canton':
      path('M-8 0 Q-1 51 -6.5 74L6 76Q2 51 9 0Z');
      bar(0, 74, 14, 1.2);
      bar(0, 75, 3.6, 8);
      bar(0, 83, 2, 8);
      spire(0, 88, 16);
      break;
    case 'zhujiang':
      path('M-19 0 Q-20 49 -17 78Q-13 80 -8 78Q-4 38 -5 0Z');
      path('M4 0V56H6V78H8V93H18V71H20V0Z');
      break;
    case 'pingan':
      path('M-10 0 L-6 80L0 103L6 80L10 0Z');
      mirror(() => {
        bar(6, 0, 0.9, 81);
        bar(3, 60, 0.83, 32);
      });
      break;
    case 'bamboo':
      path('M-11 0Q-15 55 0 88Q13 54 10 0Z');
      spire(0, 84, 8);
      break;
    case 'ifc':
      path('M-8 0L-7 74L-5 85L-3 89H3L5 85L7 74L8 0Z');
      for (let i = -4; i <= 4; i += 2) bar(i, 74, 0.6, 17 - Math.abs(i));
      break;
    case 'central':
      path('M-18 0V77L-10 70V61L-4 55V0Z');
      spire(-17, 75, 17);
      spire(-14, 74, 15);
      path('M3 0V62H6L10 71L14 62H17V0Z');
      spire(10, 68, 16);
      break;
    case 'leifeng':
      pagoda(0, 22, 31, 40, 5);
      break;
    case 'baochu':
      pagoda(-1, 30, 10, 38, 7);
      break;
    case 'bridge':
      for (const x of [-12, 12]) {
        bar(x, 0, 2.6, 58);
        for (let i = -34; i <= 34; i += 3) line('M' + x + ' 56 L' + (x + i) + ' 14', 0.28);
      }
      rect(-60, 11, 120, 3);
      break;
    case 'raffles':
      for (let i = 0; i < 6; i++) {
        const a = -22 + i * 8,
          h = [45, 62, 88, 88, 62, 45][i];
        path('M' + a + ' 0l' + (i < 3 ? 1 : -1) + ' ' + h + 'l6 2L' + (a + 6) + ' 0Z');
      }
      bar(0, 57, 39, 5);
      break;
    case 'crane':
      pagoda(0, 12, 37, 52, 5);
      bar(0, 0, 42, 14);
      break;
    case 'goose':
      for (let i = 0; i < 7; i++) {
        const z = 8 + i * 8;
        bar(0, z, 26 - i * 2.6, 8);
        bar(0, z + 7, 28 - i * 2.6, 1.4);
      }
      roof(0, 64, 13, 5);
      spire(0, 68, 4);
      break;
    case 'gate':
      bar(0, 0, 72, 14);
      for (let i = -34; i < 36; i += 4) bar(i, 14, 2.5, 2);
      bar(0, 16, 29, 12);
      roof(0, 27, 41, 8);
      bar(0, 32, 20, 8);
      roof(0, 39, 32, 9);
      bar(0, 45, 10, 3);
      break;
    case 'westpearl':
      path('M-6 0 L-1.8 65H1.8L6 0Z');
      dot(0, 67, 7.3);
      bar(0, 66, 17, 3);
      bar(0, 71, 10, 5);
      bar(0, 75, 4, 7);
      spire(0, 79, 20);
      break;
    case 'twins':
      mirror(() => path('M3 0Q8 36 3 72L16 75Q20 35 15 0Z'));
      break;
    case 'eiffel':
      path('M-20 0 Q-3 29 -1.5 86H1.5Q3 29 20 0H13A13 13 0 0 1 -13 0Z M-5.7 23H5.7L0 54Z');
      for (const [y, b] of [
        [18, 24],
        [36, 13.5],
        [85, 4.8],
      ])
        bar(0, y, b, 1.55);
      bar(0, 86, 2, 4);
      spire(0, 88, 9, 0.47);
      mirror(() => {
        for (let i = 0; i < 5; i++)
          line('M' + (4.7 - i * 0.8) + ' ' + (23 + i * 5) + 'l' + (3.6 - i * 0.53) + ' 4', 0.38);
      });
      break;
    case 'sacre':
      for (const [x, r, h] of [
        [0, 8, 48],
        [-12, 4.7, 37],
        [12, 4.7, 37],
        [19, 3.4, 50],
      ]) {
        bar(x, 0, r * 1.95, h);
        bar(x, h - 1, r * 2.24, 1.1);
        dot(x, h, r);
        bar(x, h + r - 1, r * 0.46, r * 0.64);
        spire(x, h + r * 1.4, 4, 0.38);
      }
      break;
    case 'ben':
      bar(0, 0, 10, 58);
      bar(0, 53, 12, 15);
      bar(0, 54, 13, 1.3);
      bar(0, 66, 13, 1.4);
      path('M-6 67L-3 75H3L6 67Z M-3 78L0 92L3 78Z');
      bar(0, 74, 5, 5);
      bar(0, 78, 7, 1);
      spire(0, 90, 6);
      for (const x of [-5, 5]) spire(x, 67, 6);
      for (let i = -5; i < 6; i++) {
        bar(i * 6, 0, 6, 20);
        bar(i * 6, 19, 2.6, 7);
        spire(i * 6, 25, 4);
      }
      break;
    case 'eye':
      line('M-9 0L0 43L8 0', 1.55);
      dot(0, 43, 1.9);
      for (let i = 0; i < 32; i++) {
        const a = (i * Math.PI) / 16,
          x = 22 * Math.cos(a),
          y = 43 + 22 * Math.sin(a);
        dot(x, y, 0.96);
        line('M0 43L' + x + ' ' + y, 0.23);
      }
      c.beginPath();
      c.arc(0, 43, 22, 0, Math.PI * 2);
      c.lineWidth = 1.02;
      c.stroke();
      break;
    case 'fuji':
      path('M-70 0Q-24 34 -10 56L-5 56L-2 57L3 56L9 56Q23 34 77 0Z');
      break;
    case 'tokyotower':
      mirror(() => {
        line('M14 0Q3 25 1 73', 1.8);
        line('M10 0L0 46', 1);
        for (let i = 0; i < 14; i++) {
          const r = 2.4 + 8 * Math.pow(1 - i / 14, 2),
            y = i * 4.4;
          line('M' + -r + ' ' + y + 'l' + 2 * r + ' 4.4', 0.48);
        }
      });
      bar(0, 40, 13, 4);
      bar(0, 68, 6, 3);
      bar(0, 72, 2.3, 12);
      spire(0, 82, 17);
      break;
    case 'empire':
      for (const [b, h] of [
        [24, 21],
        [19, 34],
        [15, 52],
        [12, 70],
        [9, 77],
        [6, 81],
        [3, 87],
      ])
        bar(0, 0, b, h);
      spire(0, 86, 15);
      break;
    case 'wtc':
      path('M-10 0 L-6 81H6L10 0Z');
      bar(0, 81, 8, 2);
      spire(0, 82, 19);
      break;
    case 'harbour':
      mirror(() => {
        bar(21, 0, 6, 28);
        bar(21, 25, 7, 1);
        for (let i = 0; i < 10; i++) {
          const x = i * 2;
          bar(x, 12, 0.48, 24 - x * x * 0.05);
        }
      });
      line('M-25 8Q0 63 25 8', 3);
      line('M-25 5Q0 53 25 5', 1.2);
      bar(0, 9, 66, 3);
      break;
    case 'opera':
      path(
        'M-23 8Q-21 20 -26 25Q-10 25 -5 8Z M-11 9Q-10 23 -20 37Q0 36 6 9Z M-1 10Q5 30 22 30Q11 20 13 10Z M9 9Q18 23 28 20L21 9Z',
      );
      bar(0, 0, 51, 10);
      bar(0, 5, 58, 2);
      break;
    case 'grove':
      for (const [x, y, w] of [
        [-13, 36, 8],
        [0, 51, 12],
        [14, 31, 7],
      ]) {
        c.save();
        c.translate(x, 0);
        c.scale(w / 10, y / 45);
        path('M-1.5 0Q-1 41 -12 45 Q0 42 12 45Q1 41 1.5 0Z');
        line('M-11 45Q0 49 11 45', 1);
        c.restore();
      }
      break;
    case 'marina':
      for (let x = -15; x <= 15; x += 15) {
        c.save();
        c.translate(x, 0);
        path('M-6 0Q-1 35 -4 50H4L6 0Z');
        c.restore();
      }
      path('M-28 53Q0 51 28 55Q27 50 22 49L-25 48Z');
      break;
  }
  c.restore();
}

// Blur only the cached skyline. Each pass softens the layers already painted,
// so the hills and distant buildings fall farther out of focus than the landmarks.
function depthPass(ctx, scale) {
  const source = ctx.canvas;
  const { width, height } = source;
  const pixels = scale * ctx.getTransform().a;
  const pad = Math.ceil(pixels * 10);
  const buffer = document.createElement('canvas');
  if ('filter' in ctx) {
    buffer.width = width + pad * 2;
    buffer.height = height + pad;
  }
  const b = buffer.getContext('2d');
  return (radius) => {
    const sigma = radius * pixels;
    ctx.save();
    ctx.resetTransform();
    ctx.globalCompositeOperation = 'copy';
    if ('filter' in ctx) {
      // Extend the edge pixels so the riverbank stays opaque at the viewport edges.
      b.clearRect(0, 0, buffer.width, buffer.height);
      b.drawImage(source, pad, 0);
      b.drawImage(source, 0, 0, 1, height, 0, 0, pad, height);
      b.drawImage(source, width - 1, 0, 1, height, pad + width, 0, pad, height);
      b.drawImage(buffer, 0, height - 1, buffer.width, 1, 0, height, buffer.width, pad);
      ctx.filter = 'blur(' + sigma + 'px)';
      ctx.drawImage(buffer, -pad, 0);
    } else {
      // Some mobile canvases lack filters. Average at lower resolution instead.
      const w = Math.max(1, Math.round(width / (2 * sigma)));
      const h = Math.max(1, Math.round(height / (2 * sigma)));
      buffer.width = w;
      buffer.height = h;
      b.imageSmoothingQuality = 'high';
      b.drawImage(source, 0, 0, w, h);
      ctx.drawImage(buffer, 0, 0, width, height);
    }
    ctx.restore();
  };
}

export function drawCity(c, w, h, city, sky, rand) {
  if (city === 'none') return;
  const tones = palette[sky],
    [a, b] = profiles[city];
  const slim = w / h < 0.94,
    scale = Math.min(w * 0.00395, h * 0.00272),
    base = Math.floor(h * (slim ? 0.599 : 0.661));
  const soften = depthPass(c, Math.max(1.05, scale));
  const natural = city === 'hangzhou',
    low = natural || ['sydney', 'singapore', 'xian', 'paris', 'wuhan', 'london'].includes(city);
  const left = w * (slim ? 0.112 : 0.18),
    right = w * (slim ? 0.88 : 0.824);
  const block = (x, y, width, height) => c.fillRect(x, base - y - height, width, height);
  const sea = sky === 'sunset' ? '#190f23' : sky === 'moon' ? '#0a132f' : '#061722';
  const glow = c.createLinearGradient(0, base - 130 * scale, 0, base);
  glow.addColorStop(0, tones[0] + '00');
  glow.addColorStop(0.48, tones[0] + '43');
  glow.addColorStop(0.78, tones[0] + 'ad');
  glow.addColorStop(1, tones[0] + 'd2');
  c.fillStyle = glow;
  c.fillRect(0, 0, w, base);
  function ridge(phase, level, height, ink) {
    c.beginPath();
    c.moveTo(0, base);
    let noise = 0;
    for (let i = 0; i <= w + 2; i += 1.2) {
      const t = i / w;
      noise = noise * 0.8 + (rand() - 0.5) * 0.84;
      const z =
        Math.cos(8.4 * t + phase) * 0.35 +
        0.27 * Math.sin(15.2 * t + phase * 3) +
        0.14 * Math.sin(38 * t) +
        0.045 * Math.cos(113 * t);
      c.lineTo(i, base - scale * (level + height * z + noise));
    }
    c.lineTo(w, base);
    c.fillStyle = ink;
    c.fill();
  }
  if (city === 'hongkong' || natural || city === 'chongqing' || city === 'tokyo') {
    ridge(5, 48, 32, tones[1] + '87');
    ridge(2, 35, 24, tones[1]);
  }
  if (a === 'fuji') landmark(c, a, left, base, scale * 1.33, tones[2]);
  function row(layer, ink) {
    c.fillStyle = ink;
    let x = -5;
    const mult = (low ? 0.52 : 1) * [0.93, 0.82, 0.64, 0.4][layer];
    while (x < w) {
      const u = x / w;
      const width = scale * (1.7 + rand() * 6.33) * (1 + layer * 0.29);
      const distance =
        Math.min(Math.abs(left - x - width / 2), Math.abs(right - x - width / 2)) / scale;
      const close = distance < 17;
      const density = 1 + 0.27 * Math.sin(u * 19 + layer * 2) + 0.21 * Math.sin(u * 38 + layer);
      const units = Math.min((5 + rand() ** 1.88 * 43) * density, close ? (layer < 2 ? 36 : 28) : 55);
      const high = Math.max(2, units) * scale * mult;
      block(x, 0, width, high);
      block(x + width * 0.12, high, width * 0.72, scale * rand() * 1.3);
      if (rand() < 0.66) block(x + width * 0.3, high, width * 0.27, scale * (0.8 + rand() * 2.2));
      if (rand() < 0.23) block(x + width * 0.52, high, 0.6, scale * (2.2 + rand() * 5.7));
      if ((low || city === 'paris') && rand() < 0.58) {
        c.beginPath();
        c.moveTo(x, base - high);
        c.lineTo(x + width * 0.38, base - high - width * 0.45);
        c.lineTo(x + width, base - high);
        c.fill();
      }
      x += width + rand() * scale * 0.4;
    }
  }
  if (natural) {
    ridge(6, 23, 14, tones[2]);
    soften(2.55);
    ridge(3, 14, 15, tones[3]);
  } else {
    row(0, tones[1] + 'bc');
    row(1, tones[2]);
    soften(2.55);
    row(2, tones[3]);
  }
  soften(1.82);
  if (natural) {
    for (const [cx, peak] of [
      [left, 21],
      [right, 31],
    ]) {
      c.beginPath();
      c.moveTo(0, base);
      for (let xx = 0; xx <= w + 2; xx += 1.5) {
        const u = (xx - cx) / scale;
        const shoulder =
          (peak + 3) * Math.exp(-Math.pow(u / 40, 2)) +
          1.2 * rand() +
          0.55 * Math.cos(u * 1.33) +
          0.83 * Math.sin(u * 0.42);
        c.lineTo(xx, base - scale * shoulder);
      }
      c.lineTo(w, base);
      c.fillStyle = tones[4];
      c.fill();
    }
  }
  if (a !== 'fuji')
    landmark(
      c,
      a,
      left,
      base,
      scale * (natural ? 1 : ['pearl', 'empire', 'eiffel', 'guomao'].includes(a) ? 0.86 : 1),
      tones[4],
    );
  landmark(c, b, right, base, scale * (b === 'guomao' ? 0.85 : b === 'sacre' ? 0.8 : 1), tones[4]);
  if (!natural) row(3, tones[4]);
  // Veils of atmospheric perspective soften the foot of the distant silhouette.
  const mist = c.createLinearGradient(0, base - scale * 45, 0, base);
  mist.addColorStop(0, tones[1] + '00');
  mist.addColorStop(0.86, tones[1] + '46');
  mist.addColorStop(1, tones[1] + '08');
  c.fillStyle = mist;
  c.fillRect(0, base - scale * 45, w, scale * 45);
  ridge(1, natural ? 12 : 3, natural ? 6 : 2, tones[5]);
  if (natural) ridge(1, 18, 7, tones[4]);
  // Reflections are broken at the waterline and fall away into the night.
  const wav = c.createLinearGradient(0, base, 0, base + h * 0.19);
  wav.addColorStop(0, tones[2]);
  wav.addColorStop(0.3, tones[4]);
  wav.addColorStop(1, sea);
  c.fillStyle = wav;
  c.fillRect(0, base, w, h - base);
  const pixel = c.getTransform().a;
  c.save();
  for (let y = 0; y < h * 0.175; y += 1.5) {
    const shift = Math.sin(y * 0.76) * 1.45 + (0.5 - rand()) * (2 + y * 0.14);
    c.globalAlpha = 0.6 * (1 - y / (h * 0.175));
    c.drawImage(
      c.canvas,
      0,
      Math.max(1, (base - y * 1.75 - 2) * pixel),
      c.canvas.width,
      2 * pixel,
      shift,
      base + y,
      w,
      1.8,
    );
  }
  c.restore();
  // The river and its reflection share the soft focus of the nearest bank.
  soften(1.42);
}
