import { runTick, flyTick, runner, lander } from '../lib/arcade.ts';
import { practiceStart, runSection, rewindIndex } from '../lib/training.ts';
import { drawRunner, drawLander } from './draw.js';
import { tone } from './ui.jsx';

const bindings = { Space: 1, ArrowUp: 1, KeyW: 1, ArrowLeft: 2, KeyA: 2, ArrowRight: 4, KeyD: 4 };
const frameTime = 1000 / 60;
function snapshot(s) {
  return s.taken ? { ...s, taken: new Set(s.taken) } : { ...s };
}
export function attach({ canvas, fly, stage, part, training, settings, show, record, status }) {
  const c = canvas.getContext('2d');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const touches = new Map(),
    held = new Map();
  let mode = 'ready',
    s,
    mask = 0,
    jump = false,
    keys = '',
    last = 0,
    lag = 0,
    raf = 0,
    frames = [],
    frame = 0;
  function set(value) {
    mode = value;
    status(value);
  }
  function refresh() {
    mask = 0;
    for (const bit of [...held.values(), ...touches.values()]) mask |= bit;
  }
  function releaseAll() {
    held.clear();
    touches.clear();
    mask = 0;
    jump = false;
  }
  function paint() {
    const cfg = settings.current;
    const opts = {
      frames,
      frame,
      guide: training && cfg.guide,
      model: cfg.model,
      reduced: motion.matches,
    };
    const action = mode === 'movie' || mode === 'review' ? frames[frame].key : mask;
    if (fly) drawLander(c, s, action, opts);
    else drawRunner(c, s, opts);
  }
  function update() {
    show({ s: frames[frame].s, key: frames[frame].key, frame, total: frames.length - 1 });
  }
  function reset() {
    cancelAnimationFrame(raf);
    s = fly ? lander(stage) : training ? practiceStart(part) : runner();
    frame = 0;
    frames = [{ s: snapshot(s), key: 0 }];
    keys = '';
    lag = 0;
    last = 0;
    releaseAll();
    set('ready');
    record(null);
    update();
    paint();
  }
  function resume(value) {
    cancelAnimationFrame(raf);
    last = performance.now();
    lag = 0;
    set(value);
    raf = requestAnimationFrame(loop);
  }
  function start(focus = true) {
    if (mode === 'playing') return;
    if (mode === 'over' || mode === 'movie' || mode === 'review') reset();
    resume('playing');
    if (focus) canvas.focus({ preventScroll: true });
    const bounds = canvas.getBoundingClientRect();
    if (!document.fullscreenElement && (bounds.top < 0 || bounds.bottom + 76 > innerHeight)) {
      const top = Math.max(0, Math.floor((innerHeight - bounds.height - 100) / 2));
      window.scrollBy({ top: bounds.top - top, behavior: 'instant' });
    }
  }
  function pause() {
    if (mode !== 'playing' && mode !== 'movie') return;
    cancelAnimationFrame(raf);
    // A queued jump may arrive between two simulation ticks. Keep this discrete
    // input through a pause but release continuous thrusters immediately.
    const queued = jump;
    releaseAll();
    jump = queued;
    set(mode === 'movie' ? 'review' : 'pause');
    update();
    paint();
  }
  function seek(n) {
    if (mode === 'playing' || mode === 'ready' || mode === 'pause') return;
    cancelAnimationFrame(raf);
    releaseAll();
    set('review');
    frame = Math.max(0, Math.min(frames.length - 1, n));
    s = frames[frame].s;
    update();
    paint();
  }
  function watch() {
    if (mode === 'movie') return pause();
    if (mode !== 'review' && mode !== 'over') return;
    if (frame === frames.length - 1) seek(0);
    resume('movie');
  }
  function rewind() {
    if (!training || frame === 0 || mode === 'movie' || mode === 'review') return;
    cancelAnimationFrame(raf);
    releaseAll();
    frame = rewindIndex(frame);
    frames.length = frame + 1;
    s = snapshot(frames[frame].s);
    keys = keys.slice(0, frame);
    set('pause');
    update();
    paint();
  }
  function tick() {
    if (mode === 'movie') {
      frame++;
      s = frames[frame].s;
      if (frame === frames.length - 1) set('review');
    } else {
      const sound = settings.current.sound;
      const key = fly ? mask : +jump;
      const old = s.taken?.size;
      keys += key;
      if (fly) flyTick(s, key);
      else {
        if (jump && s.jumps < 2 && sound) tone(385, 0.11, 785);
        if (training) runSection(s, jump, part);
        else runTick(s, jump);
        jump = false;
        if (s.taken.size > old && sound) tone(980, 0.12, 1320);
      }
      frame++;
      frames.push({ s: snapshot(s), key });
      if (s.done) {
        set('over');
        releaseAll();
        if (!training && (!fly || s.win)) record({ score: s.score, inputs: keys });
        if (sound) tone(s.win ? 480 : 240, 0.34, s.win ? 1160 : 60);
      }
    }
    if (s.done || frame % 4 === 0) update();
  }
  function loop(now) {
    lag += Math.max(0, Math.min(140, now - last)) * (training && settings.current.slow ? 0.6 : 1);
    last = now;
    while (lag >= frameTime && (mode === 'playing' || mode === 'movie')) {
      tick();
      lag -= frameTime;
    }
    paint();
    if (mode === 'playing' || mode === 'movie') raf = requestAnimationFrame(loop);
  }
  function down(e) {
    if (e.defaultPrevented) return;
    if (
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.target.closest?.('input,textarea,select,[contenteditable=true]')
    )
      return;
    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (!e.repeat) {
        if (mode === 'pause') start();
        else if (mode === 'review') watch();
        else pause();
      }
      return;
    }
    if (e.code === 'KeyR') {
      if (!e.repeat) reset();
      return;
    }
    if (e.code === 'KeyZ' && training) {
      if (!e.repeat) rewind();
      return;
    }
    const bit = bindings[e.code];
    if (!bit || (!fly && bit !== 1) || mode === 'movie' || mode === 'review') return;
    if (e.code === 'Space' && e.target.closest?.('button,a,summary') && mode !== 'playing') return;
    e.preventDefault();
    if (e.repeat) return;
    if (mode !== 'playing') {
      start();
      if (!fly) return;
    }
    held.set(e.code, bit);
    refresh();
    if (!fly) jump = true;
  }
  function up(e) {
    held.delete(e.code);
    refresh();
  }
  function virtual(bit, down) {
    const code = 'button' + bit;
    if (!down) {
      held.delete(code);
      refresh();
      return;
    }
    if (mode === 'movie' || mode === 'review') return;
    if (mode !== 'playing') start(false);
    held.set(code, bit);
    refresh();
    if (!fly) jump = true;
  }
  function endReview() {
    seek(frames.length - 1);
    set('over');
    paint();
  }
  function press(e, bit) {
    e.preventDefault();
    if (mode === 'movie' || mode === 'review') return;
    if (mode !== 'playing') start();
    if (!fly) {
      jump = true;
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    touches.set(e.pointerId, bit);
    refresh();
  }
  function release(e) {
    touches.delete(e.pointerId);
    refresh();
  }
  reset();
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  window.addEventListener('blur', pause);
  document.addEventListener('visibilitychange', pause);
  return {
    start,
    pause,
    reset,
    seek,
    watch,
    rewind,
    paint,
    press,
    release,
    virtual,
    endReview,
    detach() {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', pause);
      document.removeEventListener('visibilitychange', pause);
    },
  };
}
