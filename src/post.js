import jsQR from 'jsqr';
import { QR_LIMIT } from './packet.js';
import { makeLetter, giftType, webLink } from './letter.js';
import { cities, trees, skies } from './settings.js';

const $ = (s) => document.querySelector(s);
const hint = {
  direct: '这张贺卡无需上传，链接不会自动过期。',
  cloud: '礼物自上传起 7 天内可看。转发或另存链接不会延长有效期。',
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
    field.focus();
    field.select();
    field.setSelectionRange(0, field.value.length);
    status.textContent = '已选中，请长按复制。';
  }
}

export function setupPost(options, preview) {
  const dialog = $('#post'),
    text = $('#letterText'),
    status = $('#postStatus'),
    url = $('#postUrl');
  let kind = 'note',
    contact = '',
    gift = '',
    last = null,
    issued,
    attaching = false;
  const choose = (value) => {
    kind = value;
    for (const tab of dialog.querySelectorAll('[data-secret]'))
      tab.setAttribute('aria-pressed', String(tab.dataset.secret === kind));
    text.hidden = kind !== 'note';
    $('#contactPanel').hidden = kind !== 'contact';
    $('#giftPanel').hidden = kind !== 'gift';
    $('#attachGift').textContent = gift ? '更换图片或 HTML 贺卡' : '选择照片或制作 HTML 贺卡';
    $('#attached').textContent = gift
      ? '已添加。' + hint[giftType(gift, location.href)]
      : '先生成礼物，再把它放进这封信。';
    status.textContent = '';
  };
  function ready(yes) {
    $('#compose').hidden = yes;
    $('#ready').hidden = !yes;
    $('#issuePost').hidden = yes;
    $('#editPost').hidden = !yes;
    $('#postTitle').textContent = yes ? '贺卡已写好' : '写一封贺卡';
    status.textContent = '';
    dialog.scrollTop = 0;
  }
  for (const tab of dialog.querySelectorAll('[data-secret]'))
    tab.onclick = () => choose(tab.dataset.secret);
  $('#writeLetter').onclick = () => {
    const input = $('#data').value.trim();
    if (input !== last) {
      last = input;
      if (giftType(input, location.href)) {
        gift = input;
        choose('gift');
      } else {
        text.value = input;
        choose('note');
      }
    } else choose(kind);
    $('#sceneInfo').textContent =
      [
        trees[options.tree].label,
        skies[options.sky].label,
        options.city === 'none' ? '' : cities[options.city],
        ['无雪', '小雪', '中雪', '大雪'][options.snow],
      ]
        .filter(Boolean)
        .join('  ·  ') + '　可在「装扮」里更换';
    ready(false);
    dialog.showModal();
  };
  $('#closePost').onclick = () => dialog.close();
  dialog.addEventListener('keydown', (e) => e.stopPropagation());
  $('#editPost').onclick = () => ready(false);
  $('#attachGift').onclick = () => {
    attaching = true;
    $('#openCards').click();
  };
  $('#cardDialog').addEventListener('close', () => {
    attaching = false;
  });
  $('#contactFile').onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';
    contact = '';
    const state = $('#contactState');
    state.textContent = '正在本机识别…';
    $('#issuePost').disabled = $('#previewPost').disabled = true;
    try {
      contact = await readCode(file);
      state.textContent = '已识别名片码。请先预览、试扫，确认是你想分享的名片。';
    } catch (err) {
      state.textContent = err.name === 'Error' ? err.message : '图片无法打开，请换一张截图。';
    } finally {
      $('#issuePost').disabled = $('#previewPost').disabled = false;
    }
  };
  function draft() {
    const value = kind === 'note' ? text.value.trim() : kind === 'gift' ? gift : contact;
    if (kind === 'contact' && !contact) throw Error('请先导入名片二维码。');
    if (kind === 'gift' && !gift) throw Error('请先添加图片或 HTML 贺卡。');
    return {
      to: $('#toName').value.trim(),
      from: $('#fromName').value.trim(),
      title: $('#letterTitle').value.trim(),
      line: $('#letterLine').value.trim(),
      kind,
      text: value,
      options: { ...options },
    };
  }
  function submit(showPreview) {
    try {
      const letter = $('#ready').hidden ? draft() : issued;
      const link = makeLetter(letter, location.href);
      if (showPreview) {
        dialog.close();
        preview(letter, () => dialog.showModal());
        return;
      }
      issued = letter;
      url.value = link;
      $('#readyTo').textContent = '致 ' + letter.to;
      $('#readyHint').textContent =
        hint[giftType(letter.text, location.href)] ||
        (document.documentElement.hasAttribute('data-local')
          ? '仅同一 Wi-Fi 内可打开。'
          : '把链接发给对方即可。持有完整链接的人都能打开。');
      $('#sharePost').hidden = typeof navigator.share !== 'function';
      ready(true);
    } catch (e) {
      status.textContent = e.message;
    }
  }
  $('#previewPost').onclick = () => submit(true);
  $('#issuePost').onclick = () => submit(false);
  $('#copyPost').onclick = () => copy(url, status, '专属链接已复制，粘贴到聊天里就能发送。');
  url.onclick = () => url.select();
  $('#sharePost').onclick = async () => {
    try {
      await navigator.share({ title: '一封冬日来信', url: url.value });
    } catch (err) {
      if (err.name !== 'AbortError') status.textContent = '请复制链接，粘贴到聊天里发送。';
    }
  };
  return (link) => {
    if (!attaching) return false;
    gift = link;
    choose('gift');
    return true;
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
  $('#revealGift').onclick = () => {
    if ($('#stage').dataset.mode !== 'code') return;
    if (gift && !contact) {
      if ($('#leavePreview').hidden) location.assign(letter.text);
      else window.open(letter.text, '_blank', 'noopener,noreferrer');
      return;
    }
    const body = $('#messageBody'),
      link = $('#visit'),
      copyButton = $('#copyMessage');
    $('#insideTitle').textContent = contact ? '送给你的名片' : '给 ' + letter.to;
    body.replaceChildren();
    link.hidden = true;
    link.removeAttribute('href');
    copyButton.hidden = true;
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
  inside.onclose = () => $('#messageBody').replaceChildren();
}
