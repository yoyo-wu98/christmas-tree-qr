import { publish } from './packet.js';
import { renderCard } from './render-card.js';

const sample = `<style>
*{box-sizing:border-box}
body{margin:0}
article{min-height:100vh;overflow:hidden;display:grid;place-content:center;text-align:center;background:radial-gradient(ellipse at top,#246160,#071f30 74%);color:#ffe6b6;font:17px/1.7 serif}
b{font:54px Georgia;animation:shine 2.8s ease-in-out infinite}
h1{font-size:clamp(26px,7vw,54px);margin:22px 0 8px;letter-spacing:.16em}
small{font:italic 22px Georgia}
p{color:#fffbef;margin:28px 0}
@keyframes shine{50%{text-shadow:0 0 18px #fff,0 0 60px gold;transform:scale(1.2) rotate(12deg)}}
</style>
<article>
  <b>✦</b>
  <h1>圣诞快乐</h1>
  <small>Merry Christmas</small>
  <p>愿你路过的每一扇窗，<br>都有一盏为你亮起的灯。</p>
  <div>·　✧　·</div>
</article>`;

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
export function setupCards(onReady) {
  const $ = (s) => document.querySelector(s),
    panel = $('#cardDialog'),
    html = $('#markup'),
    preview = $('#cardPreview'),
    msg = $('#cardError'),
    apply = $('#makeCard'),
    file = $('#photo'),
    pick = $('#htmlFile');
  const local = document.documentElement.hasAttribute('data-local') && location.protocol === 'http:';
  let kind = 'image',
    photoData = '',
    pending = false;
  html.value = sample;
  $('#privacy').textContent = local
    ? '直连模式 · 仅同一局域网可看。内容通过 HTTP 传到这台电脑，关闭服务或 24 小时后失效。'
    : '点生成后加密上传至备用站，7 天内可查看。持有二维码或链接的人都能打开，请勿分享敏感内容。';
  const refresh = () => {
    msg.textContent = '';
    preview.replaceChildren();
    const body = kind === 'image' ? photoData : html.value.trim();
    apply.disabled = !body || pending;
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
  panel.onclose = () => preview.replaceChildren();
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
  let delayed;
  html.oninput = () => {
    clearTimeout(delayed);
    delayed = setTimeout(refresh, 180);
  };
  $('#example').onclick = () => {
    html.value = sample;
    refresh();
  };
  apply.onclick = async () => {
    clearTimeout(delayed);
    const body = kind === 'image' ? photoData : html.value.trim();
    if (!body) return;
    busy(true);
    msg.textContent = local ? '正在生成…' : '正在加密分享…';
    try {
      const link = await publish({ kind, body }, local);
      panel.close();
      onReady(link);
    } catch (e) {
      msg.textContent = e.name === 'Error' ? e.message : '连接分享服务失败，请重试或用 Wi-Fi 直连版';
    } finally {
      busy(false);
    }
  };
}
