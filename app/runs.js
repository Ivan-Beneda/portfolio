import { runTick, flyTick, runner, lander } from '../lib/arcade.ts';
import { practiceStart, runSection, rewindIndex } from '../lib/training.ts';
import { drawRunner, drawLander } from './draw.js';
import { postStart, postTick, samplingStart, sampleTick, governor } from '../lib/campaigns.ts';
import { loadFlightArt } from './landing.js';
import { soundField } from './effects.js';

const bindings = { Space: 1, ArrowUp: 1, KeyW: 1, ArrowLeft: 2, KeyA: 2, ArrowRight: 4, KeyD: 4 };
const frameTime = 1000 / 60;
function snapshot(s) {
  return s.taken ? { ...s, taken: new Set(s.taken) } : { ...s };
}
export function attach({
  canvas,
  fly,
  stage,
  part,
  training,
  campaign,
  chapter,
  settings,
  show,
  record,
  status,
  finishLocal,
  loading,
}) {
  const c = canvas.getContext('2d');
  const fx = soundField(fly);
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = window.matchMedia('(max-width: 590px) and (orientation: portrait)');
  const touches = new Map(),
    held = new Map();
  let mode = 'ready',
    s,
    mask = 0,
    jump = false,
    pending = 0,
    art = null,
    disposed = false,
    keys = '',
    last = 0,
    lag = 0,
    raf = 0,
    frames = [],
    frame = 0;
  function set(value) {
    if (value !== 'playing' && value !== 'movie') fx.silence();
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
    pending = 0;
  }
  function paint() {
    const cfg = settings.current;
    const opts = {
      frames,
      frame,
      guide: training && cfg.guide,
      model: cfg.model,
      reduced: motion.matches || cfg.still,
      art,
      detail: cfg.detail,
      mode,
      english: cfg.en,
      aimHold: !!cfg.hold && campaign,
    };
    const action =
      mode === 'movie' || mode === 'review' || mode === 'playing' ? frames[frame].key : 0;
    // The handheld view is a lens on the same 960-unit simulation. A fixed
    // field of view is available on flights that opt out of camera motion.
    const close = narrow.matches && (!fly || !opts.reduced);
    const width = close ? 672 : 960;
    const scale = fly && cfg.detail ? 2 : 1;
    if (canvas.width !== width * scale || canvas.height !== 480 * scale) {
      canvas.width = width * scale;
      canvas.height = 480 * scale;
    }
    if (canvas.hasAttribute('data-close') !== close) canvas.toggleAttribute('data-close', close);
    const offset =
      close && fly ? Math.round(Math.max(0, Math.min(288, (s.x - 480) * 0.66 + 144))) : 0;
    c.setTransform(scale, 0, 0, scale, -offset * scale, 0);
    opts.viewport = { width, offset };
    if (fly) drawLander(c, s, action, opts);
    else drawRunner(c, s, opts);
  }
  function update() {
    show({ s: frames[frame].s, key: frames[frame].key, frame, total: frames.length - 1 });
  }
  function reset() {
    cancelAnimationFrame(raf);
    s = campaign
      ? fly
        ? samplingStart(chapter)
        : postStart(chapter)
      : fly
        ? lander(stage)
        : training
          ? practiceStart(part)
          : runner();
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
    const queued = jump,
      remaining = pending;
    releaseAll();
    jump = queued;
    pending = remaining;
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
  function checkpoint() {
    if (mode !== 'over' || !campaign || fly || s.win || !s.saveAt) return;
    releaseAll();
    frame = s.saveAt;
    frames.length = frame + 1;
    s = snapshot(frames[frame].s);
    s.retried = true;
    frames[frame].s.retried = true;
    keys = keys.slice(0, frame);
    set('pause');
    update();
    paint();
    start();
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
      fx.event(s, frames[frame - 1].s, frames[frame].key, settings.current.sound);
      if (frame === frames.length - 1) set('review');
    } else {
      const sound = settings.current.sound;
      // Ranked tapes record the actual successful buffered press, so
      // server replay remains byte-for-byte compatible with earlier runs.
      if (!fly && !campaign && jump) pending = 7;
      const take = pending > 0 && s.jumps < 2;
      if (take) pending = 0;
      else if (pending > 0) pending--;
      const key = fly
        ? campaign && settings.current.hold
          ? governor(s, mask)
          : mask
        : campaign
          ? +jump | (mask & 2)
          : +take;
      keys += key;
      if (fly) {
        if (campaign) sampleTick(s, key);
        else flyTick(s, key);
      } else {
        if (campaign) postTick(s, key);
        else if (training) runSection(s, take, part);
        else runTick(s, take);
        jump = false;
      }
      fx.event(s, frames[frame].s, key, sound);
      frame++;
      frames.push({ s: snapshot(s), key });
      if (s.done) {
        set('over');
        releaseAll();
        if (campaign) {
          if (s.win) finishLocal(s);
        } else if (!training && (!fly || s.win)) record({ score: s.score, inputs: keys, stage });
      }
    }
    if (s.done || frame % 4 === 0) update();
  }
  function loop(now) {
    const rate =
      training && settings.current.slow
        ? 0.6
        : campaign
          ? fly
            ? 0.54
            : settings.current.easeRun
              ? 0.83
              : 1
          : 1;
    lag += Math.max(0, Math.min(140, now - last)) * rate;
    last = now;
    while (lag >= frameTime && (mode === 'playing' || mode === 'movie')) {
      tick();
      lag -= frameTime;
    }
    paint();
    if (mode === 'playing' || mode === 'movie') raf = requestAnimationFrame(loop);
  }
  function down(e) {
    if (
      e.defaultPrevented ||
      e.target.closest?.('dialog') ||
      document.querySelector('dialog[open]')
    )
      return;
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
    const slide = campaign && !fly && (e.code === 'ArrowDown' || e.code === 'KeyS');
    const bit = slide ? 2 : bindings[e.code];
    if (!bit || (!fly && bit !== 1 && !slide) || mode === 'movie' || mode === 'review') return;
    if (e.code === 'Space' && e.target.closest?.('button,a,summary') && mode !== 'playing') return;
    e.preventDefault();
    if (e.repeat) return;
    if (mode !== 'playing') {
      start();
      if (!fly && !slide) return;
    }
    held.set(e.code, bit);
    refresh();
    if (!fly && bit === 1) jump = true;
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
    if (!fly && bit === 1) jump = true;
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
    if (!fly && bit === 1) {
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
  if (fly) {
    loading('loading');
    loadFlightArt(campaign ? s.survey.view : stage).then((images) => {
      if (disposed) return;
      art = images;
      loading(images?.craft && images?.back ? 'ready' : 'fallback');
      paint();
    });
  }
  const stageHost = canvas.closest('main');
  stageHost?.addEventListener('gallery-open', pause);
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  window.addEventListener('blur', pause);
  document.addEventListener('visibilitychange', pause);
  narrow.addEventListener('change', paint);
  motion.addEventListener('change', paint);
  return {
    start,
    pause,
    reset,
    seek,
    watch,
    rewind,
    checkpoint,
    paint,
    press,
    release,
    virtual,
    endReview,
    detach() {
      disposed = true;
      fx.silence();
      cancelAnimationFrame(raf);
      stageHost?.removeEventListener('gallery-open', pause);
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', pause);
      document.removeEventListener('visibilitychange', pause);
      narrow.removeEventListener('change', paint);
      motion.removeEventListener('change', paint);
    },
  };
}
