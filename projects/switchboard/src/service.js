import {
  begin,
  step,
  PARTS,
  SETTINGS,
  job,
  inRange,
  busy,
  bios,
  powered,
  leds,
  saveForLater,
  score,
} from './logic.mjs';
import { localize } from './ui.js';
import { schematic, leaders } from './diagram.js';
import { makeView } from './board.js';
import { BenchSounds } from './sounds.js';
import { readProgress, writeProgress } from './progress.mjs';

const $ = (id) => document.getElementById(id);
const query = new URLSearchParams(location.search);
const career = readProgress(!matchMedia('(prefers-reduced-motion: reduce)').matches);
const options = career.options;
const forcedJob = Number(query.get('job'));
let language = query.get('lang') === 'en' ? 'en' : 'sk';
let ui = localize(language);
let s = inRange(forcedJob) ? begin(forcedJob) : begin(career.current, career.saved[career.current]);
let flatForced = query.get('gpu') === '0';
const sound = new BenchSounds();
sound.toggle(options.sound);
const mode = { focus: '', explode: false, wiring: false, flat: false };
const app = $('app'),
  modal = $('modal'),
  canvas = $('model');
let timer = 0,
  dialog = '',
  view,
  opening = false,
  everStarted = false,
  anchors,
  returnTo;
let prevHeight = 0,
  inPage = true;
function fanSound() {
  sound.cooling(inPage && !dialog && !document.hidden && powered(s), s.phase === 'load', s.hw.profile);
}
new IntersectionObserver(([entry]) => {
  inPage = entry.isIntersecting;
  fanSound();
}).observe(app);
function sendHeight() {
  if (window === window.parent) return;
  const value = Math.ceil(app.getBoundingClientRect().height);
  if (value > 0 && prevHeight !== value) {
    window.parent.postMessage({ kind: 'lab-height', value }, location.origin);
    prevHeight = value;
  }
}
new ResizeObserver(sendHeight).observe(app);
const writes = new WeakMap();
function write(id, html = '') {
  const e = $(id);
  if (writes.get(e) === html) return;
  e.innerHTML = html;
  writes.set(e, html);
}
function text(id, message) {
  const el = $(id);
  if (el.textContent !== message) el.textContent = message;
}
const announce = (message) => text('spoken', message);
const target = (id) => (id ? app.querySelector('[data-do="' + id + '"]') : null);
function focus(targetId, otherwise = 'picture') {
  const el = target(targetId);
  if (el && !el.disabled) el.focus({ preventScroll: true });
  else $(otherwise)?.focus({ preventScroll: true });
}
function remember() {
  const element = document.activeElement;
  if (element && app.contains(element)) return element.dataset.do;
  return '';
}
function save(saveSetup = false) {
  if (saveSetup) {
    career.current = s.id;
    career.saved[s.id] = s.phase === 'closed' ? null : saveForLater(s);
    if (s.phase === 'closed') career.best[s.id - 1] = Math.max(career.best[s.id - 1], score(s));
  }
  writeProgress(career);
}
function heartbeat() {
  clearTimeout(timer);
  if (!busy(s) || dialog || document.hidden) return;
  timer = setTimeout(() => act('tick'), options.motion ? (s.phase === 'post' ? 288 : 248) : 55);
}
function probes() {
  if (!mode.flat && mode.wiring && anchors) {
    write('leaders', leaders(...anchors, mode.focus, s));
  } else write('leaders');
}
function fallback() {
  flatForced = true;
  opening = false;
  view?.destroy();
  view = null;
  paint();
  announce(
    ui.L(
      'Aktívna schéma. Všetky zákazky ostali dostupné.',
      'Schematic active. All orders remain playable.',
    ),
  );
}
async function initialize() {
  if (opening || view || flatForced || options.quality === 'flat') return;
  opening = true;
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  try {
    const engine = await makeView(canvas, {
      pick,
      failed: fallback,
      quality: options.quality,
      overlay: (positions, w, h, network) => {
        anchors = [positions, w, h, network];
        probes();
      },
    });
    if (flatForced) {
      engine.destroy();
      return;
    }
    view = engine;
    opening = false;
    paint();
  } catch {
    fallback();
  }
}
function draw() {
  const flat = mode.flat,
    loading = !flat && !view;
  $('diagram').hidden = !flat && !loading;
  canvas.hidden = flat;
  $('loading').hidden = !loading;
  text('loading', ui.L('Pripravujem 3D diely…', 'Mounting 3D parts…'));
  if (flat || loading) write('diagram', schematic(s, { ...mode, motion: options.motion }));
  if (!flat) {
    if (!view) initialize();
    else
      view.apply({
        ticket: s.id,
        setup: s.hw,
        drive: job(s).drive,
        quality: options.quality,
        motion: options.motion && !dialog,
        live: powered(s),
        load: s.phase === 'load',
        leds: leds(s),
        explode: mode.explode,
        focus: mode.focus,
      });
  }
  probes();
  document.body.dataset.ready = loading ? 'false' : 'true';
  document.body.dataset.graphics = loading ? 'loading' : flat ? 'schematic' : 'webgl';
}
function paint() {
  const oldFocus = remember();
  const { L } = ui;
  mode.flat = flatForced || options.quality === 'flat';
  document.documentElement.lang = language;
  document.title = 'SWITCHBOARD 07 · ' + L('Opravy PC', 'PC service');
  app.dataset.phase = s.phase;
  app.dataset.job = String(s.id);
  app.dataset.reduced = String(!options.motion);
  app.dataset.contrast = String(options.contrast);
  app.dataset.part = mode.focus;
  app.dataset.filter = mode.wiring ? 'on' : 'off';
  $('worktop').ariaLabel = L('Stôl s dielmi', 'Component bench');
  $('cabinet').ariaLabel = L('Lístok a diagnostika', 'Ticket and diagnostics');
  $('caps').ariaLabel = L('Diely 1 až 7', 'Parts 1 to 7');
  $('meter').ariaLabel = L('Diagnostické meradlo', 'Diagnostic meter');
  $('picture').ariaLabel = mode.flat
    ? L(
        'Schéma počítača. Diely možno vybrať tlačidlami.',
        'Computer schematic. The buttons select parts.',
      )
    : L(
        'Otočný 3D počítač. Použi šípky alebo tlačidlá kamery a dielov.',
        'Rotating 3D computer. Use the arrows or camera and part buttons.',
      );
  write('head', ui.header(s, options));
  write('controls', ui.controls(mode));
  write('caps', ui.keyboard(s, mode.focus));
  write('tray', ui.panel(s, mode.focus));
  write('ticket', ui.ticket(s));
  write('meter', ui.meter(s));
  write(
    'footer',
    `<span>${L('Samostatná simulácia s pomocou AI', 'Independent AI-assisted simulation')}</span><span>${L('Fiktívny hardvér', 'Fictional hardware')} · ${career.stored ? L('Lokálne uloženie', 'Local save') : L('Len v pamäti', 'Session only')}</span>`,
  );
  draw();
  fanSound();
  if (!dialog && oldFocus && !app.contains(document.activeElement)) {
    const after = target(oldFocus);
    if (after && !after.disabled) focus(oldFocus);
    else if (s.phase === 'passed') focus('closeJob');
    else if (s.phase === 'closed') focus('results');
    else if (oldFocus === 'load' || oldFocus === 'power') focus('power');
  }
  heartbeat();
}
function act(type, patch) {
  const before = s;
  s = step(s, { type, patch });
  if (s === before) return false;
  if (type !== 'tick' || s.phase !== before.phase) save(true);
  if (!busy(s) && s.phase !== before.phase) {
    if (s.phase === 'failed' || s.phase === 'halt') sound.cue('reject');
    if (s.phase === 'ready' || s.phase === 'passed') sound.cue('ok');
    announce(ui.describe(s).join(' · '));
  }
  if (type === 'power' || type === 'load') mode.focus = '';
  if (type === 'fit') {
    const [field, value] = Object.entries(patch)[0];
    announce(ui.partLabel(mode.focus, s) + ' · ' + ui.choice(field, value));
  }
  paint();
  return true;
}
function pick(part) {
  if (!PARTS.includes(part) || dialog) return;
  mode.focus = mode.focus === part ? '' : part;
  if (mode.focus === 'm2' && !mode.flat) mode.explode = true;
  sound.cue('click');
  paint();
  if (!mode.focus) return;
  announce(ui.partLabel(mode.focus, s));
  if (matchMedia('(max-width: 760px)').matches && $('tray').getBoundingClientRect().bottom > innerHeight)
    $('caps').scrollIntoView({ block: 'center', behavior: options.motion ? 'smooth' : 'instant' });
}

function open(kind) {
  if (kind === 'bios' && !bios(s)) return;
  if (kind === 'results' && s.phase !== 'closed') return;
  if (!dialog) returnTo = remember();
  dialog = kind;
  modal.dataset.kind = kind;
  write('modal', ui.dialog(kind, s, options, career, flatForced));
  if (!modal.open) modal.showModal();
  modal.querySelector('[data-do=cancel]')?.focus({ preventScroll: true });
  modal.scrollTop = 0;
  modal.querySelector('.modalBody').scrollTop = 0;
  paint();
}
function close(refocus = true) {
  if (!dialog) return;
  dialog = '';
  modal.close();
  write('modal');
  paint();
  if (refocus) focus(returnTo);
  returnTo = '';
}
function start(id, restart = false) {
  if (!inRange(id)) return;
  close(false);
  if (id === s.id && !restart) {
    focus(s.phase === 'passed' ? 'closeJob' : s.phase === 'closed' ? 'results' : 'power');
    return;
  }
  if (everStarted && s.phase !== 'closed') save(true);
  s = begin(id, restart ? null : career.saved[id]);
  everStarted = true;
  mode.focus = '';
  mode.explode = false;
  mode.wiring = false;
  view?.move('home');
  save(true);
  paint();
  focus('power');
  announce($('ticket').querySelector('h2').textContent + ' · ' + ui.describe(s)[1]);
}
function navigate(id) {
  if (!id) return;
  const [key, field, value] = id.split(':');
  if (key === 'part') {
    pick(field);
    return;
  }
  if (key === 'cancel') {
    close();
    return;
  }
  if (['settings', 'jobs', 'help', 'bios', 'results', 'reset'].includes(key)) {
    sound.cue(key === 'bios' ? 'click' : 'paper');
    open(key);
    return;
  }
  if (key === 'hint') {
    if (busy(s)) return;
    act('hint');
    sound.cue('paper');
    open(key);
    return;
  }
  if (key === 'inspect') {
    close(false);
    mode.focus = '';
    pick(field);
    focus('part:' + field);
    return;
  }
  if (key === 'job') {
    sound.cue('paper');
    start(Number(field), s.phase === 'closed' && Number(field) === s.id);
    return;
  }
  if (key === 'restart') {
    sound.cue('paper');
    start(s.id, true);
    return;
  }
  if (key === 'apply' && dialog === 'settings') {
    const data = new FormData($('config'));
    if (!flatForced) options.quality = data.get('quality');
    for (const flag of ['motion', 'sound', 'hotkeys', 'contrast']) options[flag] = data.has(flag);
    sound.toggle(options.sound);
    sound.cue('click');
    save();
    close();
    return;
  }
  if (key === 'saveBios' && dialog === 'bios') {
    const data = new FormData($('firmware')),
      patch = Object.fromEntries(data);
    close(false);
    if (act('firmware', patch)) {
      sound.cue('firmware');
      focus('power');
    }
    return;
  }
  if (dialog) return;
  if (key === 'sound') {
    options.sound = !options.sound;
    sound.toggle(options.sound);
    sound.arm();
    sound.cue('click');
    save();
    paint();
    return;
  }
  if (key === 'language') {
    language = language === 'en' ? 'sk' : 'en';
    ui = localize(language);
    paint();
    try {
      const u = new URL(location.href);
      u.searchParams.set('lang', language);
      history.replaceState(null, '', u);
    } catch {}
    return;
  }
  if (key === 'move' && !mode.flat) {
    view?.move(field);
    return;
  }
  if (['explode', 'wiring'].includes(key) && !mode.flat) {
    mode[key] = !mode[key];
    sound.cue('click');
    paint();
    return;
  }
  if (key === 'dismiss') {
    const old = mode.focus;
    mode.focus = '';
    paint();
    focus('part:' + old);
    return;
  }
  if (key === 'fit') {
    const choice = SETTINGS[field]?.find((v) => String(v) === value);
    if (choice !== undefined && act('fit', { [field]: choice })) sound.cue('fit');
    return;
  }
  if (key === 'isolate') {
    if (powered(s)) {
      const selected = mode.focus;
      if (act('power')) sound.cue('power');
      mode.focus = selected;
      paint();
      $('tray').querySelector('button[aria-pressed=true]')?.focus({ preventScroll: true });
    }
    return;
  }
  if (key === 'closeJob') {
    returnTo = 'results';
    if (act('close')) {
      sound.cue('stamp');
      open('results');
      returnTo = 'results';
    }
    return;
  }
  if (key === 'power' || key === 'load') {
    const next = act(key);
    if (next) sound.cue(key === 'load' ? 'run' : 'power');
  }
}

app.addEventListener('pointerdown', () => sound.arm(), { passive: true });
app.addEventListener('click', (e) => {
  const action = e.target.closest('[data-do]');
  const anchor = e.target.closest('[data-pick]');
  if (!modal.open && anchor) {
    pick(anchor.dataset.pick);
    return;
  }
  if (action && !action.disabled) {
    sound.arm();
    navigate(action.dataset.do);
  }
});
modal.addEventListener('cancel', (e) => {
  e.preventDefault();
  close();
});
modal.addEventListener('click', (e) => {
  if (e.target !== modal) return;
  const b = modal.getBoundingClientRect();
  if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) close();
});
modal.addEventListener('submit', (e) => {
  e.preventDefault();
});
modal.addEventListener('change', () => {
  if (dialog !== 'bios') return;
  const patch = Object.fromEntries(new FormData($('firmware')));
  target('saveBios').disabled = !Object.keys(patch).some((k) => patch[k] !== s.hw[k]);
});
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.defaultPrevented || e.isComposing) return;
  sound.arm();
  if (dialog) return;
  if (e.key === 'Escape' && mode.focus) {
    navigate('dismiss');
    e.preventDefault();
    return;
  }
  const arrows = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
  if (arrows[e.key] && !mode.flat && (e.target === $('picture') || e.target.closest?.('#controls'))) {
    view?.move(arrows[e.key]);
    e.preventDefault();
    return;
  }
  if (!options.hotkeys || e.repeat) return;
  const code = e.key.toLowerCase();
  const shortcut = {
    p: 'power',
    b: 'bios',
    t: 'load',
    x: 'explode',
    v: 'wiring',
    '+': 'move:closer',
    '=': 'move:closer',
    '-': 'move:farther',
    0: 'move:home',
  }[code];
  const action = /^[1-7]$/.test(code) ? 'part:' + PARTS[Number(code) - 1] : shortcut;
  if (action) {
    e.preventDefault();
    navigate(action);
  }
});
document.addEventListener('visibilitychange', () => {
  heartbeat();
  fanSound();
});
window.addEventListener('pageshow', () => {
  prevHeight = 0;
  sendHeight();
});
paint();
sendHeight();
