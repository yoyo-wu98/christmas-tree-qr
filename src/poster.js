import QR from 'qrcode/lib/core/qrcode.js';

// The invitation travels separately from the QR hidden in the physical tree.
function stamp(ctx, url) {
  const { size, data } = QR.create(url, { errorCorrectionLevel: 'M' }).modules;
  const step = Math.floor(442 / (size + 8));
  const x = Math.round(1130 - (size * step) / 2),
    y = Math.round(1856 - (size * step) / 2);
  ctx.fillStyle = '#fffdf7';
  ctx.fillRect(909, 1635, 442, 442);
  ctx.fillStyle = '#071e26';
  for (let i = 0; i < data.length; i++) {
    if (data[i]) ctx.fillRect(x + (i % size) * step, y + Math.floor(i / size) * step, step, step);
  }
}

function title(ctx, text) {
  if (text) {
    ctx.font = '600 104px "Songti SC", STSong, serif';
    ctx.fillText(text, 720, 252, 1210);
    return;
  }
  // Reuse the hand-lettering already in the page without fetching a font.
  const svg = document.querySelector('h1 svg');
  const box = svg.viewBox.baseVal;
  const scale = 1050 / box.width;
  ctx.save();
  ctx.translate(720, 214);
  ctx.scale(scale, scale);
  ctx.translate(-box.x - box.width / 2, -box.y - box.height / 2);
  for (const path of svg.querySelectorAll('path')) {
    ctx.save();
    for (const node of [path.parentElement, path]) {
      const transform = node.transform.baseVal;
      for (let i = 0; i < transform.numberOfItems; i++) {
        const { a, b, c, d, e, f } = transform.getItem(i).matrix;
        ctx.transform(a, b, c, d, e, f);
      }
    }
    ctx.fill(new Path2D(path.getAttribute('d')));
    ctx.restore();
  }
  ctx.restore();
}

export function makePoster(letter, url, drawTree) {
  const page = document.createElement('canvas');
  page.width = 1440;
  page.height = 2160;
  const ctx = page.getContext('2d');
  ctx.fillStyle = '#081e27';
  ctx.fillRect(0, 0, 1440, 2160);
  const layer = (name) => {
    const src = document.getElementById(name);
    const height = Math.max(1810, Math.min(2160, (1440 * src.height) / src.width));
    const width = Math.max(1440, (height * src.width) / src.height);
    ctx.drawImage(src, (1440 - width) / 2, 0, width, height);
  };
  for (const name of ['weather', 'living', 'skyline', 'particles']) layer(name);
  drawTree(ctx);
  layer('nearSnow');
  const fade = ctx.createLinearGradient(0, 1510, 0, 2160);
  fade.addColorStop(0, '#071a2500');
  fade.addColorStop(0.46, '#071a25fa');
  fade.addColorStop(1, '#071a25');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 1510, 1440, 650);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe6b0';
  title(ctx, letter.title);
  ctx.textAlign = 'left';
  ctx.font = '500 65px "Songti SC", STSong, serif';
  ctx.fillText('致  ' + letter.to, 98, 1750, 730);
  ctx.font = '48px "Songti SC", STSong, serif';
  ctx.fillStyle = '#fff5df';
  ctx.fillText(letter.line || '有一封冬日来信，等你拆开。', 98, 1852, 735);
  ctx.fillStyle = '#f8d9a2';
  ctx.font = '39px "Songti SC", STSong, serif';
  if (letter.from) ctx.fillText('—  ' + letter.from, 98, 1925, 730);
  ctx.fillRect(98, 1972, 110, 2);
  ctx.font = '40px "PingFang SC", sans-serif';
  ctx.fillText('长按识别，打开这棵圣诞树', 98, 2061);
  stamp(ctx, url);
  return page;
}
