import jsQR from 'jsqr';
import { makePoster } from './poster.js';
import { setupCards } from './cards.js';
import { renderCard } from './render-card.js';
import { QR_LIMIT, receive, CLOUD } from './packet.js';
import { makeLetter, giftType, webLink } from './letter.js';
import { cities, trees, skies } from './settings.js';

const $ = (s) => document.querySelector(s);
const hint = {
  direct: '这张贺卡无需上传，链接不会自动过期。',
  cloud: '礼物自上传起 7 天内可看。',
  local: '仅同一 Wi-Fi 内可打开，电脑需保持运行，礼物最多保留 24 小时。',
};

async function readCode(file) {
  if (!/^image\/(png|jpeg|webp)$/i.test(file.type) || file.size > 20 * 1024 * 1024)
    throw Error('请选择 20 MB 以内的 JPG、PNG 或 WebP。');
  const img = new Image(),
    url = URL.createObjectURL(file);
  try {
    img.src = url;
    await img.decode();
    const scale = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * scale));
    c.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    const scan = () => jsQR(ctx.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
    let code = scan();
    // Phone screenshots can contain shadows and a logo. Downsampling helps
    // suppress texture without sending the contact image to a service.
    if (!code && Math.max(c.width, c.height) > 480) {
      c.width = Math.round(c.width / 2);
      c.height = Math.round(c.height / 2);
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      code = scan();
    }
    if (!code?.data?.trim()) throw Error('没有认出二维码。请裁去多余背景，保留完整码和四周白边。');
    if (new TextEncoder().encode(code.data).length > QR_LIMIT)
      throw Error('名片内容过长，请换用短链接二维码。');
    return code.data;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function copy(field, status, done) {
  try {
    await navigator.clipboard.writeText(field.value);
    status.textContent = done;
  } catch {
    field.hidden = false;
    field.focus();
    field.select();
    field.setSelectionRange(0, field.value.length);
    status.textContent = '已选中，请长按复制。';
  }
}

export function setupPost({ options, preview, download, drawTree, getContent, setContent }) {
  const dialog = $('#post'),
    text = $('#letterText'),
    status = $('#postStatus'),
    url = $('#postUrl'),
    editor = location.href;
  let kind = 'note',
    contact = '',
    savedGift = '',
    last,
    issued,
    pending = false;
  function busy(value) {
    pending = value;
    for (const el of dialog.querySelectorAll('button, input, textarea')) el.disabled = value;
  }
  const cards = setupCards(download, busy);
  function choose(value) {
    kind = value;
    for (const tab of dialog.querySelectorAll('[data-secret]'))
      tab.setAttribute('aria-pressed', String(tab.dataset.secret === kind));
    text.hidden = kind !== 'note';
    $('#contactPanel').hidden = kind !== 'contact';
    $('#savedGift').hidden = kind !== 'saved';
    cards.select(kind);
  }
  // Keep browser and system sharing on the same cover as the copy button.
  function address(value) {
    if (location.protocol === 'file:' || location.href === value) return;
    try {
      history.replaceState(history.state, '', value);
    } catch {
      // Some embedded browsers restrict history; copy and system sharing still work.
    }
  }
  function ready(yes) {
    $('#compose').hidden = yes;
    $('#ready').hidden = !yes;
    $('#issuePost').hidden = yes;
    $('#editPost').hidden = !yes;
    $('#postTitle').textContent = yes ? '圣诞树贺卡已生成' : '写一封贺卡';
    status.textContent = '';
    url.hidden = true;
    if (yes) {
      $('#previewPost').hidden = false;
      $('#saveGift').hidden = true;
      address(url.value);
    } else {
      address(editor);
      choose(kind);
    }
    dialog.scrollTop = 0;
  }
  for (const tab of dialog.querySelectorAll('[data-secret]'))
    tab.onclick = () => choose(tab.dataset.secret);
  function open(photo) {
    const input = getContent();
    if (input !== last) {
      last = input;
      const saved = giftType(input, editor);
      kind = saved ? (input.endsWith('#A1') ? 'html' : 'saved') : 'note';
      if (saved) savedGift = input;
      else text.value = input;
      $('[data-secret="saved"]').hidden = kind !== 'saved';
    }
    if (photo) kind = 'image';
    $('#sceneInfo').textContent = [
      trees[options.tree].label,
      skies[options.sky].label,
      options.city === 'none' ? '' : cities[options.city],
      ['无雪', '小雪', '中雪', '大雪'][options.snow],
    ]
      .filter(Boolean)
      .join(' · ');
    ready(false);
    dialog.showModal();
  }
  $('#writeLetter').onclick = () => open(false);
  $('#openCards').onclick = () => open(true);
  $('#closePost').onclick = () => dialog.close();
  dialog.oncancel = (e) => {
    if (pending) e.preventDefault();
  };
  dialog.onclose = () => {
    if ($('#leavePreview').hidden) address(editor);
  };
  dialog.addEventListener('keydown', (e) => e.stopPropagation());
  $('#editPost').onclick = () => ready(false);
  $('#contactFile').onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';
    contact = '';
    const state = $('#contactState');
    state.textContent = '正在本机识别…';
    busy(true);
    try {
      contact = await readCode(file);
      state.textContent = '已识别名片码。请先预览、试扫，确认是你想分享的名片。';
    } catch (err) {
      state.textContent = err.name === 'Error' ? err.message : '图片无法打开，请换一张截图。';
    } finally {
      busy(false);
    }
  };
  async function draft(previewOnly) {
    if (kind === 'contact' && !contact) throw Error('请先导入名片二维码。');
    const body =
      kind === 'note'
        ? text.value.trim()
        : kind === 'contact'
          ? contact
          : kind === 'saved'
            ? savedGift
            : await cards.resolve(previewOnly);
    return {
      to: $('#toName').value.trim() || '你',
      from: $('#fromName').value.trim(),
      title: $('#letterTitle').value.trim(),
      line: $('#letterLine').value.trim(),
      kind: kind === 'note' || kind === 'contact' ? kind : 'gift',
      text: body,
      options: { ...options },
    };
  }
  async function submit(showPreview) {
    try {
      const letter = $('#ready').hidden ? await draft(showPreview) : issued;
      const link = $('#ready').hidden ? makeLetter(letter, editor) : url.value;
      if (showPreview) {
        dialog.close();
        preview(letter, () => dialog.showModal());
        return;
      }
      issued = letter;
      url.value = link;
      last = letter.text;
      setContent(letter);
      $('#readyTo').textContent = '致 ' + letter.to;
      $('#readyHint').textContent =
        hint[giftType(letter.text, editor)] ||
        (document.documentElement.hasAttribute('data-local')
          ? '仅同一 Wi-Fi 内可打开。'
          : '拿到完整链接的人都能打开。');
      $('#sharePost').hidden = typeof navigator.share !== 'function';
      ready(true);
    } catch (e) {
      status.textContent = e.message;
      status.scrollIntoView({ block: 'nearest' });
    }
  }
  $('#previewPost').onclick = () => submit(true);
  $('#issuePost').onclick = () => submit(false);
  $('#copyPost').onclick = () => copy(url, status, '圣诞树链接已复制，粘贴到聊天里就能发送。');
  url.onclick = () => url.select();
  const poster = $('#posterDialog');
  $('#showPoster').hidden = !drawTree;
  $('#showPoster').onclick = () => {
    try {
      const page = makePoster(issued, url.value, drawTree);
      $('#posterImage').src = page.toDataURL('image/png');
      $('#downloadPoster').onclick = () => page.toBlob((blob) => download(blob, '圣诞树邀请.png'));
      poster.showModal();
    } catch {
      status.textContent = '暂时无法制作分享图，请复制圣诞树链接。';
    }
  };
  $('#closePoster').onclick = () => poster.close();
  poster.onkeydown = (e) => e.stopPropagation();
  poster.onclose = () => {
    $('#posterImage').removeAttribute('src');
    $('#downloadPoster').onclick = null;
  };
  $('#sharePost').onclick = async () => {
    try {
      await navigator.share({ title: '一封冬日来信', url: url.value });
    } catch (err) {
      if (err.name !== 'AbortError') status.textContent = '请复制链接，粘贴到聊天里发送。';
    }
  };
}

export function showCover(letter, qrImage) {
  const inside = $('#inside');
  document.documentElement.classList.add('receiving');
  $('#addressee').textContent = '致 ' + letter.to;
  $('h1').hidden = !!letter.title;
  $('#customTitle').textContent = letter.title;
  $('#frontLine').textContent = letter.line;
  $('#signature').textContent = letter.from ? '—  ' + letter.from : '';
  const gift = giftType(letter.text, location.href);
  const contact = letter.kind === 'contact';
  $('#revealGift').textContent = contact ? '查看名片码' : gift ? '直接打开礼物' : '在本机查看';
  let current;
  $('#revealGift').onclick = async () => {
    if ($('#stage').dataset.mode !== 'code') return;
    const body = $('#messageBody'),
      link = $('#visit'),
      copyButton = $('#copyMessage');
    $('#insideTitle').textContent = contact ? '送给你的名片' : '给 ' + letter.to;
    body.replaceChildren();
    link.hidden = true;
    link.removeAttribute('href');
    copyButton.hidden = true;
    body.classList.toggle('gift', !!gift && !contact);
    if (gift && !contact) {
      // Only resolve the known reader formats and only after the reveal gesture.
      body.textContent = '正在打开礼物…';
      inside.showModal();
      const request = (current = new AbortController());
      const timer = setTimeout(() => request.abort(), 25000);
      try {
        const hash = new URL(letter.text).hash.slice(1);
        const card = await receive(hash, gift === 'local', { cloud: CLOUD, signal: request.signal });
        if (current === request && inside.open) renderCard(body, card);
      } catch (err) {
        if (current !== request || !inside.open) return;
        body.textContent = err.name === 'Error' ? err.message : '暂时打不开礼物，请检查网络后重试。';
        link.href = letter.text;
        link.textContent = '在新页面重试';
        link.hidden = false;
      } finally {
        clearTimeout(timer);
      }
      return;
    }
    if (contact) {
      const img = new Image();
      img.src = qrImage();
      img.alt = '名片二维码';
      body.append(img, '长按图片识别，或保存后用扫一扫打开。');
    } else {
      body.textContent = letter.text;
      const target = webLink(letter.text);
      if (target) {
        link.href = target.href;
        link.textContent = '前往 ' + target.hostname;
        link.hidden = false;
      }
      if (navigator.clipboard) {
        copyButton.hidden = false;
        copyButton.textContent = '复制内容';
        copyButton.onclick = async () => {
          try {
            await navigator.clipboard.writeText(letter.text);
            copyButton.textContent = '已复制';
          } catch {
            copyButton.textContent = '请长按正文复制';
          }
        };
      }
    }
    inside.showModal();
  };
  $('#closeInside').onclick = () => inside.close();
  inside.onkeydown = (e) => e.stopPropagation();
  inside.onclose = () => {
    current?.abort();
    current = null;
    $('#messageBody').replaceChildren();
  };
}
