import { trees, skies, cities, defaults } from './settings.js';

export function setupLooks(options, onChange, motion) {
  const $ = (s) => document.querySelector(s);
  const box = $('#looks'),
    opener = $('#openLooks'),
    stars = $('#twinkle');
  const controls = [];
  function addChoice(parent, key, value, label, paint) {
    const button = document.createElement('button');
    button.type = 'button';
    if (paint) {
      const swatch = document.createElement('i');
      swatch.style.setProperty('--paint', paint);
      button.append(swatch);
    }
    button.dataset[key] = value;
    button.append(label);
    button.addEventListener('click', () => change({ [key]: value }));
    $(parent).append(button);
    controls.push({ key, value, button });
  }
  for (const [id, t] of Object.entries(trees)) {
    const [a, b, c] = t.swatch;
    addChoice(
      '#treeOptions',
      'tree',
      id,
      t.label,
      'radial-gradient(circle at 35% 25%,' + b + ' 0 5%,' + a + ' 19%,' + c + ' 84%)',
    );
  }
  for (const [id, s] of Object.entries(skies)) {
    addChoice(
      '#skyOptions',
      'sky',
      id,
      s.label,
      'linear-gradient(155deg,' +
        s.edge +
        ' 13%,' +
        s.light +
        ' 47%,' +
        s.accent +
        ' 72%,' +
        s.edge +
        ' 96%)',
    );
  }
  const city = $('#cityOptions');
  for (const [key, label] of Object.entries(cities)) city.add(new Option(label, key));
  city.onchange = () => change({ city: city.value });
  ['关闭', '小雪', '中雪', '大雪'].forEach((label, i) => addChoice('#snowOptions', 'snow', i, label));
  function change(patch) {
    const treeChanged = patch.tree !== undefined && patch.tree !== options.tree;
    Object.assign(options, patch);
    for (const { key, value, button } of controls)
      button.setAttribute('aria-pressed', String(options[key] === value));
    $('#skyMotion').setAttribute('aria-checked', String(options.motion));
    city.value = options.city;
    stars.setAttribute('aria-checked', String(options.stars));
    onChange(treeChanged);
  }
  function open(yes) {
    box.hidden = !yes;
    opener.setAttribute('aria-expanded', String(yes));
    $('main').classList.toggle('editing', yes);
    if (yes) $('#closeLooks').focus({ preventScroll: true });
    else opener.focus({ preventScroll: true });
  }
  opener.onclick = () => open(box.hidden);
  $('#closeLooks').onclick = $('#doneLooks').onclick = () => open(false);
  $('#resetLooks').onclick = () =>
    change(motion.matches ? { ...defaults, motion: false, stars: false, snow: 0 } : defaults);
  $('#skyMotion').onclick = () => change({ motion: !options.motion });
  stars.onclick = () => change({ stars: !options.stars });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !box.hidden) {
      e.stopPropagation();
      open(false);
    }
  });
  motion.addEventListener?.('change', (e) => {
    if (e.matches) change({ motion: false, snow: 0, stars: false });
  });
  change({});
}
