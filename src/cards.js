import { sample } from './sample.js';
import { directLink, publish } from './packet.js';
import { renderCard } from './render-card.js';

async function photo(file) {
  if (!/^image\/(png|jpeg|webp)$/i.test(file.type) || file.size > 20 * 1024 * 1024)
    throw Error('请选择 20 MB 以内的 JPG、PNG 或 WebP');
  const img = new Image(),
    url = URL.createObjectURL(file);
  try {
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas'),
      ctx = canvas.getContext('2d');
    for (const size of [1800, 1440, 1080, 800]) {
      const ratio = Math.min(1, size / Math.max(img.naturalWidth, img.naturalHeight));
      canvas.width = Math.max(1, Math.round(img.naturalWidth * ratio));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * ratio));
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const jpg = canvas.toDataURL('image/jpeg', 0.87);
      if (jpg.length < 1048400) return jpg;
    }
    throw Error('图片太大，请换一张');
  } finally {
    URL.revokeObjectURL(url);
  }
}

// The attachment URL is only for the QR inside the tree. The composer owns sharing.
export function setupCards(download, busy) {
  const $ = (s) => document.querySelector(s),
    html = $('#markup'),
    preview = $('#cardPreview'),
    status = $('#postStatus'),
    privacy = $('#privacy'),
    save = $('#saveGift'),
    file = $('#photo'),
    pick = $('#htmlFile');
  const local = document.documentElement.hasAttribute('data-local') && location.protocol === 'http:';
  let photoData = '',
    kind,
    delayed;
  const uploaded = new Map();
  html.value = sample;
  const current = () => ({ kind, body: kind === 'image' ? photoData : html.value.trim() });

  // A change to the envelope should not upload the same photo again.
  function existing(card) {
    const saved = uploaded.get(card.kind);
    if (saved?.body === card.body && saved.expires > Date.now()) return saved.url;
    return !local && directLink(card, location.href);
  }

  function refresh() {
    $('#issuePost').disabled = false;
    clearTimeout(delayed);
    status.textContent = '';
    save.hidden = true;
    const active = kind === 'image' || kind === 'html';
    $('#giftPanel').hidden = !active;
    $('#photoTools').hidden = kind !== 'image';
    $('#htmlTools').hidden = kind !== 'html';
    $('#postHint').hidden = active;
    const card = current();
    const hasLink = active && existing(card);
    $('#issuePost').textContent = active && !hasLink ? '上传并生成贺卡链接' : '生成圣诞树链接';
    $('#previewPost').hidden = active && !hasLink;
    preview.replaceChildren();
    preview.hidden = !active || !card.body;
    if (!active) return;
    if (local)
      privacy.textContent = '通过 HTTP 传到本机。同一 Wi-Fi 内可打开，关闭服务或 24 小时后失效。';
    else if (hasLink && hasLink.includes('/g.html#'))
      privacy.textContent = '贺卡随链接发送，无需上传。拿到链接的人都能打开。';
    else
      privacy.textContent = hasLink
        ? '已加密上传，原文件自上传起 7 天内可看。'
        : '点生成后加密上传，拿到链接的人 7 天内可看。对方先看到圣诞树。';
    if (card.body) renderCard(preview, card);
  }

  async function resolve(previewOnly) {
    clearTimeout(delayed);
    const card = current();
    if (!card.body) throw Error(kind === 'image' ? '请先选择一张照片。' : '请先输入 HTML。');
    const cached = existing(card);
    if (cached) return cached;
    if (previewOnly) {
      refresh();
      throw Error('请先上传礼物再预览。');
    }
    busy(true);
    status.textContent = local ? '正在传到本机…' : '正在加密上传…';
    save.hidden = true;
    try {
      const url = await publish(card, local);
      uploaded.set(kind, { body: card.body, url, expires: Date.now() + (local ? 1 : 7) * 86400000 });
      return url;
    } catch (err) {
      refresh();
      save.hidden = false;
      throw err.name === 'Error'
        ? err
        : Error(local ? '请检查 Wi-Fi 连接。' : '未能连接分享服务，草稿已保留，请重试。');
    } finally {
      busy(false);
    }
  }

  file.onchange = async () => {
    const f = file.files[0];
    if (!f) return;
    busy(true);
    status.textContent = '正在处理照片…';
    try {
      photoData = await photo(f);
      $('#photoName').textContent = f.name;
      $('#pickPhoto').textContent = '更换照片';
      refresh();
    } catch (e) {
      status.textContent = e.name === 'Error' ? e.message : '这张图片打不开，请换一张。';
    } finally {
      file.value = '';
      busy(false);
    }
  };
  pick.onchange = async () => {
    const f = pick.files[0];
    if (!f) return;
    pick.value = '';
    if (f.size > 900 * 1024) {
      status.textContent = '请选择 900 KB 以内的 HTML 文件。';
      return;
    }
    busy(true);
    try {
      html.value = await f.text();
      refresh();
    } catch {
      status.textContent = '无法读取这个 HTML 文件。';
    } finally {
      busy(false);
    }
  };
  html.oninput = () => {
    clearTimeout(delayed);
    save.hidden = true;
    $('#previewPost').hidden = true;
    $('#issuePost').disabled = true;
    delayed = setTimeout(refresh, 180);
  };
  $('#example').onclick = () => {
    html.value = sample;
    refresh();
  };
  save.onclick = () => {
    const page =
      '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<title>给你的圣诞礼物</title><style>body{margin:0;background:#081d26}img,iframe{display:block;width:100%;height:100vh;height:100dvh;object-fit:contain;border:0}</style>' +
      preview.firstElementChild.outerHTML;
    download(new Blob([page], { type: 'text/html;charset=utf-8' }), '圣诞礼物.html');
  };
  return {
    select(value) {
      kind = value;
      refresh();
    },
    resolve,
  };
}
