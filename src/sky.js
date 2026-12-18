// Reuse vertical light profiles, so the cost of the aurora is bounded on wide screens.
const strip = (color) => {
  const band = document.createElement('canvas');
  band.width = 1;
  band.height = 256;
  const c = band.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, 256);
  for (const [t, alpha] of [
    [0, '00'],
    [0.34, '22'],
    [0.68, '73'],
    [0.87, 'df'],
    [0.92, '8f'],
    [1, '00'],
  ])
    g.addColorStop(t, color + alpha);
  c.fillStyle = g;
  c.fillRect(0, 0, 1, 256);
  return band;
};
export function skyPainter(canvas) {
  const ctx = canvas.getContext('2d');
  const strips = ['#50ffac', '#49e9ff', '#b588ff'].map(strip);
  return function (w, h, key, t) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    if (key === 'aurora') {
      const n = Math.min(660, Math.ceil(w)),
        step = w / n;
      for (let j = 0; j < 3; j++) {
        const phase = t * (0.54 - j * 0.067) + j * 0.86;
        for (let i = 0; i < n; i++) {
          const x = i / n,
            wave = x * 7 + phase;
          const y =
            h *
            (0.345 +
              0.092 * j +
              0.09 * Math.cos(wave) +
              0.058 * Math.sin(11 * x - 0.73 * phase + j * 0.9) +
              0.014 * Math.sin(23 * x + phase));
          const height =
            h * (0.34 + 0.038 * Math.sin(x * 17 + phase * 1.3) + 0.018 * Math.cos(x * 130 - phase * 2));
          ctx.globalAlpha =
            0.34 +
            0.08 * Math.cos(wave * 1.7) +
            0.1 * Math.sin(x * 70 + phase * 0.9) +
            0.065 * Math.sin(x * 320 + phase * 3);
          ctx.drawImage(strips[j], i * step, y - height, step + 0.4, height);
        }
      }
    } else {
      // Mist, high clouds, and thin moonlit wisps drift at different speeds.
      for (let i = 0; i < 12; i++) {
        const x = (((i * 0.381966 + t * (0.011 + (i % 3) * 0.004)) % 1) * 1.88 - 0.44) * w;
        const y =
          (key === 'forest' ? 0.32 : 0.15) * h +
          h * (0.048 * (i % 7) + 0.021 * Math.sin(t * 0.35 + i * 4));
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(
          w * (0.25 + (i % 3) * 0.061),
          h * (key === 'forest' ? 0.12 : 0.028 + (i % 4) * 0.012),
        );
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1),
          color = key === 'sunset' ? '#ffbd88' : key === 'moon' ? '#a1c9ff' : '#81d6c2';
        g.addColorStop(0, color + (key === 'sunset' ? '3a' : '20'));
        g.addColorStop(1, color + '00');
        ctx.fillStyle = g;
        ctx.fillRect(-1, -1, 2, 2);
        ctx.restore();
      }
    }
    ctx.restore();
  };
}
export function ripples(ctx, w, h, sky, city, t) {
  if (sky !== 'moon' && city === 'none') return;
  const base = h * (city !== 'none' && w / h < 0.94 ? 0.599 : 0.667);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 170; i++) {
    const a = (i * 0.618034) % 1;
    const cx = city === 'none' ? 0.225 : i % 3 === 0 ? 0.15 : i % 3 === 1 ? 0.84 : (i * 0.414) % 1;
    const x = w * (cx + Math.sin(i * 37) * (0.03 + 0.078 * a)) + 5 * Math.sin(t * 1.5 + i);
    const y = base + h * a * 0.139 + 1.4 * Math.sin(t * 1.6 + i);
    ctx.fillStyle = i % 4 === 0 ? '#ffd68d' : '#a1d7ff';
    ctx.globalAlpha = (0.139 + 0.12 * Math.sin(i * 1.48 + t * 1.9)) * (1 - a);
    ctx.fillRect(x, y, (2 + 6 * a) * (1 + 0.5 * Math.sin(i + t)), 1.16);
  }
  ctx.restore();
}
