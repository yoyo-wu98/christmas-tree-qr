// Templates are inert until serialized into the opaque, scriptless frame.
// Drop navigations, embeds, external resources and form controls before rendering.
export function renderCard(container, card) {
  if (typeof card?.body !== 'string') throw Error('内容损坏');
  if (card.kind === 'image' && /^data:image\/(?:jpeg|webp|png);base64,[\w+/=]+$/.test(card.body)) {
    const image = new Image();
    image.alt = '圣诞照片';
    image.src = card.body;
    container.replaceChildren(image);
  } else if (card.kind === 'html') {
    const source = document.createElement('template');
    source.innerHTML = card.body;
    for (const el of source.content.querySelectorAll('*')) {
      if (
        !/^(?:article|aside|section|main|header|footer|div|span|p|img|picture|br|hr|style|h[1-6]|b|i|u|s|strong|small|em|sup|sub|dl|dd|dt|code|pre|blockquote|ul|ol|li|figure|figcaption|details|summary|table|thead|tr|td|tbody|th|label|address|time|center|bdi|ruby|rt|mark|a)$/i.test(
          el.localName,
        ) ||
        el.namespaceURI !== 'http://www.w3.org/1999/xhtml'
      ) {
        el.remove();
        continue;
      }
      for (const attr of [...el.attributes]) {
        if (
          !/^(?:class|id|style|dir|lang|open|width|height|alt|title|colspan|rowspan)$/.test(
            attr.name,
          ) &&
          !(
            attr.name === 'src' &&
            el.localName === 'img' &&
            /^data:image\/(png|jpeg|gif|webp);base64,/i.test(attr.value)
          )
        )
          el.removeAttribute(attr.name);
      }
    }
    const frame = document.createElement('iframe');
    frame.title = 'HTML 贺卡';
    frame.setAttribute('sandbox', '');
    frame.referrerPolicy = 'no-referrer';
    frame.srcdoc =
      `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;overflow-wrap:anywhere;background:#fff}img{max-width:100%}</style>` +
      source.innerHTML;
    container.replaceChildren(frame);
  } else throw Error('不支持的贺卡格式');
}
