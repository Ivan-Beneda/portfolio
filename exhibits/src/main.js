import './style.css';
import { settings } from './catalog.js';
import { makeStudio } from './studio.js';
import { mount, icon, fallback } from './ui.js';
import { input } from './input.js';

const config = settings(location.search);
const { id, item, lang } = config;
const t = (sk, en) => lang === 'sk' ? sk : en;
const format = new Intl.NumberFormat(t('sk-SK', 'en-GB'), { useGrouping: 'always' });
const $ = id => document.getElementById(id);
const viewer = $('viewer');
mount(viewer, config, t);
const canvas = $('model');
const state = {
  view: 0, orbitX: 0, orbitY: 0, zoom: 1, panX: 0, panY: 0,
  time: 0, playing: false, value: item.initial,
  wire: false, info: false, material: item.material, solo: false,
};
let running = true, frame, resize, observer;
function unavailable(reason) {
  if (!running) return;
  running = false;
  cancelAnimationFrame(frame);
  resize?.disconnect();
  observer?.disconnect();
  fallback(viewer, config, t, reason);
  viewer.inert = false;
  document.body.dataset.mode = 'fallback';
  document.body.dataset.ready = 'true';
}

async function start() {
  viewer.inert = true;
  canvas.addEventListener('webglcontextlost', () => unavailable('webgl'));
  const studio = await makeStudio(canvas, id, item);
  if (!running) return;
  const { stats } = studio;
  for (const key of ['triangles', 'vertices', 'meshes']) $(key).textContent = format.format(stats[key]);
  $('materials').textContent = format.format(stats.materials.length);
  for (const m of stats.materials) $('paint').add(new Option(m.name, m.name));
  const select = name => {
    const m = stats.materials.find(entry => entry.name === name);
    if (state.solo && state.material !== m.name) centerFinish();
    state.material = m.name;
    $('paint').value = m.name;
    $('hex').textContent = m.hex;
    $('swatch').style.background = m.hex;
    $('metal').textContent = Math.round(m.metal * 100) + ' %';
    $('rough').textContent = Math.round(m.rough * 100) + ' %';
  };
  select(item.material);

  function readout() {
    const value = Math.round(state.value);
    const label = value + (item.min === 0 ? ' %' : '°');
    const ratio = (value - item.min) / (item.max - item.min);
    $('pose').value = value;
    $('pose').setAttribute('aria-valuetext', label);
    $('pose').style.setProperty('--level', (100 * ratio) + '%');
    $('value').textContent = label;
  }

  let phase = 0, previousTime = null, inView = true;
  const cycle = Math.PI * 2;
  const schedule = () => {
    if (running && !frame) frame = requestAnimationFrame(update);
  };
  function update(now) {
    frame = null;
    if (!running) return;
    if (state.playing && inView && !document.hidden) {
      schedule();
      if (previousTime !== null && now - previousTime < 30) return;
      const dt = previousTime === null ? 0 : Math.min(.12, (now - previousTime) / 1000);
      previousTime = now;
      phase = (phase + dt * cycle / item.seconds) % cycle;
      state.time += dt;
      state.value = item.min + (item.max - item.min) * (.5 - .5 * Math.cos(phase));
      readout();
    }
    studio.draw(state);
  }
  function playback(on) {
    state.playing = on;
    previousTime = null;
    if (on) {
      const current = (state.value - item.min) / (item.max - item.min);
      const angle = Math.acos(1 - current * 2);
      phase = phase > Math.PI ? cycle - angle : angle;
    }
    const label = on ? t('Pozastaviť', 'Pause') : t('Prehrať pohyb', 'Play motion');
    $('play').title = label;
    $('play').setAttribute('aria-label', label);
    $('play').innerHTML = icon(on ? 'pause' : 'play');
    schedule();
  }
  function zoomReadout() {
    $('zoom').textContent = Math.round(state.zoom * 100) + ' %';
    $('minus').disabled = state.zoom <= .5;
    $('plus').disabled = state.zoom >= 5;
    schedule();
  }
  const views = [...document.querySelectorAll('[data-view]')];
  let heldZoom;
  function centerFinish() {
    Object.assign(state, { zoom: 1, panX: 0, panY: 0 });
    zoomReadout();
  }
  function isolate(on) {
    if (on === state.solo) return;
    state.solo = $('solo').checked = on;
    if (on) {
      const { zoom, panX, panY } = state;
      heldZoom = { zoom, panX, panY };
      centerFinish();
    } else if (heldZoom) {
      Object.assign(state, heldZoom);
      heldZoom = null;
      zoomReadout();
    }
    schedule();
  }
  function view(index) {
    heldZoom = null;
    Object.assign(state, { view: index, orbitX: 0, orbitY: 0, zoom: 1, panX: 0, panY: 0 });
    views.forEach((button, i) => button.setAttribute('aria-pressed', i === index));
    zoomReadout();
  }
  function wire() {
    state.wire = !state.wire;
    $('wire').setAttribute('aria-pressed', state.wire);
    schedule();
  }
  const compact = matchMedia('(max-width: 779px)');
  function info(open, focus = false) {
    state.info = open;
    $('panel').hidden = !open;
    $('info').setAttribute('aria-expanded', open);
    viewer.classList.toggle('inspecting', open);
    if (!open) {
      isolate(false);
    } else if (compact.matches && state.playing) playback(false);
    if (focus) (open ? $('paint') : $('info')).focus({ preventScroll: true });
    schedule();
  }
  const zoom = input(canvas, item, state, {
    draw: schedule, zoom: zoomReadout, reset: () => view(0), wire,
    info: () => info(!state.info, true),
    play: () => {
      if (state.info && compact.matches) info(false);
      playback(!state.playing);
    },
    inspect(x, y) {
      const name = studio.pick(x, y);
      if (name) {
        select(name);
        info(true);
      }
    },
  });
  views.forEach((button, n) => button.onclick = () => view(n));
  $('wire').setAttribute('aria-pressed', 'false');
  $('wire').onclick = wire;
  $('info').setAttribute('aria-controls', 'panel');
  $('info').setAttribute('aria-expanded', 'false');
  $('info').onclick = () => info(!state.info, true);
  $('close').onclick = () => info(false, true);
  $('paint').onchange = e => { select(e.target.value); schedule(); };
  $('solo').onchange = e => isolate(e.target.checked);
  $('help').onclick = () => {
    if (state.playing) playback(false);
    $('manual').showModal();
  };
  $('dismiss').onclick = () => $('manual').close();
  $('manual').onclose = () => $('help').focus({ preventScroll: true });
  viewer.addEventListener('keydown', e => {
    if (state.info && !$('manual').open && e.key === 'Escape') info(false, true);
  });
  $('play').onclick = () => playback(!state.playing);
  $('pose').oninput = e => {
    if (state.playing) playback(false);
    state.value = Number(e.target.value);
    readout();
    schedule();
  };
  $('plus').onclick = () => zoom(1.2);
  $('minus').onclick = () => zoom(1 / 1.2);
  $('reset').onclick = () => view(0);
  compact.addEventListener('change', () => {
    if (running && compact.matches && state.info && state.playing) playback(false);
  });
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', e => {
    if (running && state.playing && e.matches) playback(false);
  });
  resize = new ResizeObserver(schedule);
  resize.observe(canvas);
  observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    previousTime = null;
    if (inView) schedule();
  });
  observer.observe(canvas);
  document.addEventListener('visibilitychange', () => { previousTime = null; schedule(); });
  window.addEventListener('resize', schedule);
  readout();
  studio.draw(state);
  if (!running) return;
  $('loading').hidden = true;
  viewer.inert = false;
  document.body.dataset.mode = 'webgl';
  document.body.dataset.ready = 'true';
}

start().catch(e => unavailable(e.message));
