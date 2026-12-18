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
export function setupCards(onReady, download) {
  const $ = (s) => document.querySelector(s),
    panel = $('#cardDialog'),
    html = $('#markup'),
    preview = $('#cardPreview'),
    msg = $('#cardError'),
    privacy = $('#privacy'),
    save = $('#saveGift'),
    apply = $('#makeCard'),
    file = $('#photo'),
    pick = $('#htmlFile');
  const local = document.documentElement.hasAttribute('data-local') && location.protocol === 'http:';
  let kind = 'image',
    photoData = '',
    pending = false;
  html.value = sample;
  let delayed, direct;
  const refresh = () => {
    clearTimeout(delayed);
    msg.textContent = '';
    save.hidden = true;
    preview.replaceChildren();
    const body = kind === 'image' ? photoData : html.value.trim();
    apply.disabled = !body || pending;
    direct = !local && directLink({ kind, body }, location.href);
    privacy.hidden = !body;
    if (local) {
      privacy.textContent = '仅同一局域网可看。通过 HTTP 传到这台电脑，关闭服务或 24 小时后失效。';
    } else if (direct) {
      privacy.textContent = '贺卡直接写入二维码，无需上传。持有完整链接的人都能查看，链接不会自动过期。';
      if (direct.length > 220) privacy.textContent += '码点较密，建议保存原图扫码。';
    } else {
      privacy.textContent =
        (kind === 'html' ? '贺卡较大，' : '') +
        '点生成后加密上传至备用站。持有链接的人 7 天内可查看，请勿分享敏感内容。';
    }
    apply.textContent = !local && body && !direct ? '加密上传并生成二维码' : '生成圣诞树二维码';
    if (!body) {
      preview.textContent = kind === 'image' ? '先选一张照片' : '输入 HTML 预览效果';
      return;
    }
    renderCard(preview, { kind, body });
  };
  function select(k) {
    kind = k;
    for (const tab of panel.querySelectorAll('[data-kind]'))
      tab.setAttribute('aria-pressed', String(tab.dataset.kind === kind));
    $('#photoTools').hidden = kind !== 'image';
    $('#htmlTools').hidden = kind !== 'html';
    refresh();
  }
  for (const tab of panel.querySelectorAll('[data-kind]')) tab.onclick = () => select(tab.dataset.kind);
  $('#openCards').onclick = () => {
    panel.showModal();
    select(kind);
  };
  $('#cancelCard').onclick = () => panel.close();
  panel.oncancel = (e) => {
    if (pending) e.preventDefault();
  };
  panel.addEventListener('keydown', (e) => e.stopPropagation());
  panel.onclose = () => {
    clearTimeout(delayed);
    preview.replaceChildren();
  };
  const busy = (b) => {
    pending = b;
    for (const button of panel.querySelectorAll('button,input,textarea')) button.disabled = b;
  };
  file.onchange = async () => {
    const f = file.files[0];
    if (!f) return;
    busy(true);
    photoData = '';
    msg.textContent = '正在缩小图片…';
    try {
      photoData = await photo(f);
      $('#photoName').textContent = f.name;
      busy(false);
      refresh();
    } catch (e) {
      busy(false);
      refresh();
      $('#photoName').textContent = '';
      msg.textContent = e.name === 'Error' ? e.message : '这张图片打不开，请换一张';
    } finally {
      file.value = '';
    }
  };
  pick.onchange = async () => {
    const f = pick.files[0];
    if (!f) return;
    pick.value = '';
    if (f.size > 900 * 1024) {
      msg.textContent = '请选择 900 KB 以内的 HTML 文件';
      return;
    }
    html.value = await f.text();
    refresh();
  };
  html.oninput = () => {
    clearTimeout(delayed);
    apply.disabled = true;
    save.hidden = true;
    delayed = setTimeout(refresh, 180);
  };
  $('#example').onclick = () => {
    html.value = sample;
    refresh();
  };
  save.onclick = () => {
    // Export only the rendered, sandboxed preview. Never put the editor text into a live document.
    const page =
      '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<title>给你的圣诞礼物</title><style>body{margin:0;background:#081d26}img,iframe{display:block;width:100%;height:100vh;height:100dvh;object-fit:contain;border:0}</style>' +
      preview.firstElementChild.outerHTML;
    download(new Blob([page], { type: 'text/html;charset=utf-8' }), '圣诞礼物.html');
  };
  apply.onclick = async () => {
    const body = kind === 'image' ? photoData : html.value.trim();
    if (!body) return;
    busy(true);
    msg.textContent = local || direct ? '正在生成…' : '正在加密分享…';
    try {
      const link = await publish({ kind, body }, local);
      panel.close();
      onReady(link);
    } catch (e) {
      msg.textContent =
        e.name === 'Error'
          ? e.message
          : local
            ? '请检查电脑和手机的 Wi-Fi 连接。'
            : kind === 'html'
              ? '无法连接备用站。试试缩短贺卡或移除内嵌图片，直到显示「无需上传」。'
              : '无法连接备用站。可以重试，或保存礼物网页发给朋友。';
      save.hidden = false;
      save.scrollIntoView({ block: 'nearest' });
    } finally {
      busy(false);
    }
  };
}
