import { receive } from './packet.js';
import { renderCard } from './render-card.js';
const root = document.querySelector('#gift');
if (location.hostname === 'agent-ktud.upma.page') document.body.classList.add('hosted');
async function show() {
  try {
    const card = await receive(
      location.hash.slice(1),
      document.documentElement.hasAttribute('data-local'),
    );
    renderCard(root, card);
  } catch (e) {
    root.textContent = '未能打开这份礼物。请检查网络、链接有效期或重新扫码。';
  }
}
show();
addEventListener('hashchange', show);
