import {
  begin,
  preset,
  snow,
  selectView,
  setTour,
  setTime,
  toggleClock,
  align,
  setZoom,
  setEV,
} from './state.mjs';
import { instruments } from './console.mjs';
import { runtime } from './renderer.mjs';

const id = (name) => document.getElementById(name);
const focus = (name) => id(name).focus({ preventScroll: true });
const all = (s) => document.querySelectorAll(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const s = begin(location.search, reduced.matches);
const ui = instruments(s);
const render = runtime(s, ui);
const framed = parent !== window;
let lastHeight = 0,
  fromPanel = '';
document.body.classList.toggle('embed', framed);
function notifyHost() {
  if (!framed || document.fullscreenElement) return;
  const w = document.documentElement.clientWidth;
  const h = Math.round(
    w < 545 ? Math.min(726, Math.max(529, w * 1.72)) : Math.min(864, Math.max(554, w * 0.616))
  );
  if (h === lastHeight) return;
  lastHeight = h;
  document.documentElement.style.setProperty('--embed-height', h + 'px');
  parent.postMessage({ kind: 'lab-height', value: h }, location.origin);
}
function refresh(resize = false) {
  ui.changed();
  if (resize) render.measure();
  else render.reset();
}
function pause() {
  if (s.still) return;
  s.paused = !s.paused;
  refresh();
}
function panel(value) {
  if (!s.panel) fromPanel = value;
  s.panel = s.panel === value ? '' : value;
  s.hidden = false;
  refresh(true);
  if (s.panel) {
    id('scroll').scrollTop = 0;
    focus('panelTitle');
  } else focus(fromPanel || 'lens');
}
function wallpaper(show = !s.hidden) {
  const next = show;
  s.panel = '';
  s.hidden = next;
  refresh(true);
  if (next) id('updates').textContent = ui.t('restored');
  if (next) document.activeElement?.blur();
  else focus('hide');
}
function guide() {
  if (s.hidden) wallpaper(false);
  id('guide').showModal();
  render.reset();
}
async function fullscreen() {
  if (!document.fullscreenEnabled) return;
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    ui.note('fullFail');
  }
}
function changeView(value) {
  selectView(s, value);
  refresh();
}
function turn(key, step = 1) {
  const x = key === 'left' ? -1 : key === 'right' ? 1 : 0;
  const y = key === 'up' ? 1 : key === 'down' ? -1 : 0;
  align(s, s.yaw + x * 2 * step, s.pitch + y * step);
  refresh();
}
function zoom(value) {
  setZoom(s, value);
  ui.levels();
  if (s.still) render.measure();
  else render.request();
}
function restore() {
  selectView(s, s.view);
  refresh();
}
function time(value) {
  setTime(s, value);
  ui.tick();
  if (!s.drift && id('timePlay').getAttribute('aria-pressed') === 'true') ui.changed();
  render.request();
}
function bind(name, run) {
  id(name).addEventListener('click', run);
}
function input(name, run) {
  id(name).addEventListener('input', (e) => run(e.target.valueAsNumber));
}
bind('language', () => {
  s.en = !s.en;
  ui.lang();
  render.measure();
});
bind('hide', () => wallpaper());
bind('screen', fullscreen);
bind('help', guide);
bind('panelHelp', guide);
bind('pause', pause);
bind('panelPause', pause);
bind('dismiss', () => id('guide').close());
bind('prev', () => changeView(s.view - 1));
bind('next', () => changeView(s.view + 1));
bind('tour', () => {
  setTour(s);
  refresh();
});
bind('timePlay', () => {
  toggleClock(s);
  refresh();
});
bind('controls', () => panel('controls'));
bind('photo', () => panel('photo'));
bind('swap', () => panel(s.panel === 'photo' ? 'controls' : 'photo'));
bind('close', () => panel(''));
bind('save', render.save);
bind('recenter', restore);
bind('reset', () => {
  s.ev = 0;
  s.crop = 'live';
  s.grid = false;
  s.yaw = s.pitch = 0;
  if (s.resume) s.resume.yaw = s.resume.pitch = 0;
  s.zoom = 1;
  refresh(true);
});
for (const name of ['room', 'lanterns', 'thirds'])
  bind(name, () => {
    const key = name === 'thirds' ? 'grid' : name;
    s[key] = !s[key];
    refresh();
  });
for (const button of all('[data-time]'))
  button.addEventListener('click', () => time(preset[button.dataset.time]));
for (const button of all('[data-quality]'))
  button.addEventListener('click', () => {
    s.quality = button.dataset.quality;
    render.start();
  });
for (const button of all('[data-aim]'))
  button.addEventListener('click', () => turn(button.dataset.aim, 1.5));
for (const button of all('[data-snow]'))
  button.addEventListener('click', () => {
    s.snow = snow[button.dataset.snow];
    refresh();
  });
for (const button of all('[data-crop]'))
  button.addEventListener('click', () => {
    s.crop = button.dataset.crop;
    refresh(true);
  });
input('hour', (value) => time(s.still ? preset[value] : value / 124));
input('wind', (value) => {
  s.wind = value / 100;
  ui.levels();
  render.request();
});
input('zoom', (value) => zoom(value / 100));
input('ev', (value) => {
  setEV(s, value / 10);
  ui.levels();
  render.request();
});

const lens = id('lens'),
  pointers = new Map();
let pinch = 0,
  startZoom = 1;
function distance() {
  const [a, b] = pointers.values();
  return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
}
lens.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || pointers.size >= 2) return;
  focus('lens');
  lens.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, moved: false });
  if (pointers.size === 2) {
    pinch = distance();
    startZoom = s.zoom;
    for (const entry of pointers.values()) entry.moved = true;
  }
});
lens.addEventListener('pointermove', (e) => {
  const current = pointers.get(e.pointerId);
  if (!current) return;
  const dx = e.clientX - current.x,
    dy = e.clientY - current.y;
  if (!current.moved && Math.hypot(dx, dy) < 3) return;
  current.x = e.clientX;
  current.y = e.clientY;
  current.moved = true;
  if (pointers.size === 2) {
    zoom((startZoom * distance()) / pinch);
    return;
  }
  if (!s.still) {
    const before = s.touring;
    align(
      s,
      s.yaw - dx / Math.max(8, lens.clientWidth / 41),
      s.pitch + dy / Math.max(11, lens.clientHeight / 21)
    );
    if (before) ui.changed();
    render.request();
  }
});
lens.addEventListener('pointerup', (e) => {
  const current = pointers.get(e.pointerId);
  pointers.delete(e.pointerId);
  if (current && !current.moved && s.hidden) wallpaper(false);
});
for (const end of ['pointercancel', 'lostpointercapture'])
  lens.addEventListener(end, (e) => pointers.delete(e.pointerId));
lens.addEventListener('click', (e) => {
  if (s.hidden && e.detail === 0) wallpaper(false);
});
lens.addEventListener('dblclick', (e) => {
  if (!s.hidden && !s.still && e.pointerType !== 'touch') restore();
});
window.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.isComposing || id('guide').open)
    return;
  if (!id('loading').hidden) return;
  const key = e.key.toLowerCase(),
    native = e.target.closest('button,input');
  if (key === 'escape') {
    if (s.hidden) wallpaper(false);
    else if (s.panel) panel('');
    return;
  }
  if (key === 'tab' && s.hidden) {
    wallpaper(false);
    return;
  }
  if (key === 'enter' && s.hidden) {
    e.preventDefault();
    wallpaper(false);
    return;
  }
  if (e.target.matches('input') && key !== '?') return;
  if (native && [' ', 'enter'].includes(key)) return;
  const actions = {
    ' ': pause,
    h: () => wallpaper(),
    s: () => panel('controls'),
    p: () => panel('photo'),
    f: fullscreen,
    '?': guide,
    t: () => {
      setTour(s);
      refresh();
    },
    l: () => {
      toggleClock(s);
      refresh();
    },
    r: restore,
    '+': () => zoom(s.zoom + 0.05),
    '=': () => zoom(s.zoom + 0.05),
    '-': () => zoom(s.zoom - 0.05),
    arrowup: () => turn('up'),
    arrowdown: () => turn('down'),
    arrowleft: () => turn('left'),
    arrowright: () => turn('right'),
  };
  let run = actions[key];
  if (!Object.hasOwn(actions, key)) run = null;
  const digit = /^[1-4]$/.test(key) ? key : e.code.match(/^Digit([1-4])$/)?.[1];
  if (digit) run = () => changeView(Number(digit) - 1);
  if (!run) return;
  e.preventDefault();
  if (e.repeat && !key.startsWith('arrow') && !['+', '=', '-'].includes(key)) return;
  run();
});
id('guide').addEventListener('close', render.reset);
document.addEventListener('fullscreenchange', () => {
  ui.changed();
  notifyHost();
  render.measure();
});
window.addEventListener('resize', () => {
  notifyHost();
  render.measure();
});
notifyHost();
ui.lang();
render.start();
