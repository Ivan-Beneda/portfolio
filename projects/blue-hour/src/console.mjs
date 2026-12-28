import { word, shortcuts } from './words.mjs';
import { icon } from './icons.mjs';
import { views, times, preset, closest, snow } from './state.mjs';
import { hourAt } from './camera.mjs';
const id = (name) => document.getElementById(name);
const all = (s) => document.querySelectorAll(s);
const toggle = (e, v) => {
  e.setAttribute('aria-pressed', String(v));
};
function label(button, text) {
  button.setAttribute('aria-label', text);
  button.title = text;
}
function action(button, glyph, title, text = '') {
  const version = [glyph, title, text].join('/');
  if (button.dataset.glyphVersion === version) return;
  button.dataset.glyphVersion = version;
  button.innerHTML = glyph ? icon(glyph) : '';
  label(button, title);
  if (text) {
    const el = document.createElement('span');
    el.textContent = text;
    button.append(el);
  }
}
export function instruments(s) {
  const t = (key) => word(s.en, key);
  let toast = 0,
    stamp = '',
    lastSize = [1, 1];
  function note(key) {
    const text = t(key);
    clearTimeout(toast);
    id('toast').hidden = s.hidden;
    id('toast').textContent = text;
    if (s.hidden) id('updates').textContent = text;
    toast = setTimeout(() => {
      id('toast').hidden = true;
    }, 3450);
  }
  function lang() {
    document.documentElement.lang = s.en ? 'en' : 'sk';
    document.title = t('title');
    for (const el of all('[data-glyph]')) el.innerHTML = icon(el.dataset.glyph);
    for (const el of all('[data-text]')) el.textContent = t(el.dataset.text);
    for (const el of all('[data-label]')) el.setAttribute('aria-label', t(el.dataset.label));
    for (const button of all('[data-action]')) {
      const data = button.dataset;
      action(button, data.icon, t(data.action), data.caption ? t(data.caption) : '');
    }
    const code = s.en ? 'SK' : 'EN';
    action(id('language'), '', code + ' · ' + t('language'), code);
    id('language').lang = s.en ? 'sk' : 'en';
    stamp = '';
    id('toast').hidden = true;
    changed();
  }
  function tick() {
    const digits = hourAt(s.hour),
      point = closest(s.hour);
    const tour = s.tour >= 0;
    const n = tour ? String(Math.floor(s.tour)) : s.view;
    const version = [digits, tour, n, s.touring, s.paused, s.still, s.en].join('.');
    if (stamp === version) return;
    stamp = version;
    const clock = id('hour');
    clock.max = s.still ? '2' : '124';
    clock.value = String(s.still ? point : Math.round(s.hour * 124));
    clock.setAttribute('aria-valuetext', digits + ' · ' + t(times[point]));
    id('digits').textContent = digits;
    for (const button of all('[data-time]'))
      toggle(button, Math.abs(s.hour - preset[button.dataset.time]) < 0.004);
    const title = t(tour ? (s.touring && !s.paused ? 'roam' : 'stopped') : views[s.view]);
    if (id('view').textContent !== title) id('view').textContent = title;
    const seconds = Math.floor(Math.max(0, s.tour));
    const offset = (m) => String(m).padStart(2, '0');
    id('counter').textContent = tour
      ? offset(Math.floor(seconds / 60)) + ':' + offset(seconds % 60) + ' / 01:44'
      : '0' + (s.view + 1) + ' / 04';
    id('lens').setAttribute(
      'aria-label',
      s.hidden ? t('show') : t('scene') + '. ' + title + '. ' + digits
    );
  }
  function quality() {
    const tier = s.engine || 'balanced';
    id('current').textContent = t(tier);
    id('qualityHelp').textContent = s.still
      ? t(s.quality === 'still' ? 'manualStill' : 'replaced')
      : (s.quality === 'auto' ? t('autoHelp') + ' ' : '') + t(tier + 'Help');
    for (const e of all('[data-quality]'))
      toggle(e, (s.still ? 'still' : s.quality) === e.dataset.quality);
    for (const e of all('[data-snow]')) toggle(e, s.snow === snow[e.dataset.snow]);
    for (const e of all('[data-crop]')) toggle(e, s.crop === e.dataset.crop);
    for (const name of ['room', 'lanterns', 'thirds'])
      id(name).setAttribute('aria-checked', String(name === 'thirds' ? s.grid : s[name]));
    for (const name of [
      'pause',
      'panelPause',
      'tour',
      'timePlay',
      'lights',
      'weather',
      'orientation',
    ])
      id(name).hidden = s.still;
    id('stillFlag').hidden = id('stillTip').hidden = !s.still;
    id('summary').textContent = t(s.still ? 'manualStill' : 'summary');
    id('commands').replaceChildren();
    for (const [keys, desc] of shortcuts(s.en, s.still, document.fullscreenEnabled)) {
      const term = document.createElement('dt'),
        meaning = document.createElement('dd');
      term.textContent = keys;
      meaning.textContent = desc;
      id('commands').append(term, meaning);
    }
  }
  function levels() {
    const decimal = (n, d = 1) => (s.en ? n.toFixed(d) : n.toFixed(d).replace('.', ','));
    for (const [key, out, value, text] of [
      ['wind', 'windLevel', Math.round(s.wind * 100), Math.round(s.wind * 100) + ' %'],
      ['zoom', 'power', Math.round(s.zoom * 100), decimal(s.zoom, 2) + '×'],
      ['ev', 'stops', Math.round(s.ev * 10), (s.ev > 0 ? '+' : '') + decimal(s.ev) + ' EV'],
    ]) {
      id(key).value = String(value);
      id(key).setAttribute('aria-valuetext', text);
      id(out).textContent = text;
    }
  }
  function size(value) {
    lastSize = value;
    const px = value[0] + ' × ' + value[1];
    const button = id('save');
    button.disabled = s.busy;
    const text = t(s.busy ? 'saving' : 'save');
    action(button, 'save', text + ' ' + px + ' px', text);
    let detail = button.querySelector('small');
    if (!detail) {
      detail = document.createElement('small');
      button.querySelector('span').append(detail);
    }
    detail.textContent = px + ' px';
    // Let the visible caption and dimensions form the accessible name together.
    button.removeAttribute('aria-label');
  }
  function changed() {
    const photo = s.panel === 'photo',
      panel = !!s.panel;
    id('inspector').hidden = !panel;
    id('darkroom').hidden = !photo;
    id('atmosphere').hidden = photo;
    id('grid').hidden = !photo || !s.grid;
    id('save').hidden = !photo;
    id('top').hidden = id('dock').hidden = panel || s.hidden;
    if (s.hidden) id('toast').hidden = true;
    document.body.classList.toggle('clean', s.hidden);
    id('lens').setAttribute('role', s.hidden ? 'button' : 'img');
    if (s.hidden || s.still) id('lens').removeAttribute('aria-describedby');
    else id('lens').setAttribute('aria-describedby', 'gesture');
    id('panelTitle').textContent = t(photo ? 'darkroom' : 'atmosphere');
    id('controls').setAttribute('aria-expanded', String(s.panel === 'controls'));
    id('photo').setAttribute('aria-expanded', String(photo));
    action(
      id('swap'),
      photo ? 'settings' : 'camera',
      t(photo ? 'controls' : 'photo'),
      t(photo ? 'controls' : 'photo')
    );
    for (const key of ['pause', 'panelPause'])
      action(id(key), s.paused ? 'play' : 'pause', t(s.paused ? 'play' : 'pause'));
    id('screen').hidden = !document.fullscreenEnabled;
    const full = !!document.fullscreenElement;
    action(id('screen'), full ? 'shrink' : 'expand', t(full ? 'fullOff' : 'fullOn'));
    const caption = t(s.touring ? 'tourEnd' : 'tour');
    action(
      id('tour'),
      s.touring ? 'stop' : 'tour',
      caption + ' · ' + t(s.touring ? 'tourStop' : 'tourStart'),
      caption
    );
    toggle(id('tour'), s.touring);
    action(id('timePlay'), s.drift ? 'stop' : 'clock', t(s.drift ? 'clockStop' : 'clockStart'));
    toggle(id('timePlay'), s.drift);
    quality();
    levels();
    size(lastSize);
    stamp = '';
    tick();
  }
  return { changed, levels, size, tick, note, t, lang };
}
