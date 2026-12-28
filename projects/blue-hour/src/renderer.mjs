// Runtime boundaries: a hidden tab or a paused view schedules no animation.
// Only the active viewer is downloaded. The stills are original renders.
import {
  attached,
  reattach,
  captureSize,
  framing,
  motion,
  photoPath,
  pickQuality,
  pixelSize,
  renderState,
  times,
  views,
  closest,
} from './state.mjs';
import { hourAt } from './camera.mjs';
const id = (name) => document.getElementById(name);
const fps = { high: 30, balanced: 30, low: 20 };
function png(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob && blob.size > 0 ? resolve(blob) : reject(Error('PNG encoding failed'))),
      'image/png'
    );
  });
}
function deliver(blob, name) {
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 20000);
}
export function runtime(s, hooks) {
  const lens = id('lens'),
    monitor = id('monitor'),
    sheet = id('image');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const weak = navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 2;
  let canvas = id('world');
  let drawing = null,
    art = null,
    library = null,
    bitmap = null,
    requested = '',
    picture = '';
  let width = 1,
    height = 1,
    dims = [1, 1],
    size = [1, 1];
  let batch = 0,
    frameId = 0,
    dirty = false,
    seen = true,
    last = 0,
    sluggish = 0,
    frames = 0;
  let waiting = true,
    used = false;
  function loading(state, key) {
    waiting = state;
    id('message').textContent = hooks.t(key);
    const screen = id('loading');
    screen.hidden = !state;
    screen.classList.toggle('busy', used && state && key !== 'broken');
    monitor.inert = state && (!used || key === 'broken');
    id('inspector').inert = monitor.inert;
    id('retry').hidden = key !== 'broken';
    document.body.setAttribute('aria-busy', String(state));
    if (key === 'broken') id('retry').focus({ preventScroll: true });
  }
  function ready() {
    if (!used || waiting) {
      loading(false, 'loading');
      used = true;
      document.body.dataset.ready = 'true';
    }
    const data = document.body.dataset;
    if (data.render !== s.engine) data.render = s.engine;
    if (data.view !== views[s.view]) data.view = views[s.view];
    const active = String(animates());
    if (data.active !== active) data.active = active;
  }
  function release() {
    if (drawing) {
      try {
        drawing.dispose();
      } catch {
        /* A lost GPU context may already be detached. */
      }
    }
    drawing = null;
  }
  function detach(old) {
    if (old !== canvas) return;
    const tier = s.engine;
    // An independent replacement allows an explicit retry even if restoration never fires.
    const fresh = document.createElement('canvas');
    fresh.setAttribute('aria-hidden', 'true');
    fresh.id = 'world';
    fresh.hidden = true;
    canvas.replaceWith(fresh);
    canvas = fresh;
    canvas.addEventListener('webglcontextlost', contextLost);
    if (s.still) return;
    fallback(true);
    const generation = batch;
    old.addEventListener(
      'webglcontextrestored',
      async () => {
        if (batch !== generation || !s.still || s.quality === 'still') return;
        await start(tier);
        if (!s.still) hooks.note('back');
      },
      { once: true }
    );
  }
  function contextLost(e) {
    e.preventDefault();
    const old = e.currentTarget;
    queueMicrotask(() => detach(old));
  }
  canvas.addEventListener('webglcontextlost', contextLost);
  function measure() {
    const photo = s.panel === 'photo',
      shell = id('shell');
    const screen = photo ? [Math.max(1, shell.clientWidth), Math.max(1, shell.clientHeight)] : null;
    [width, height] = framing(
      Math.max(1, monitor.clientWidth),
      Math.max(1, monitor.clientHeight),
      photo ? s.crop : 'live',
      screen
    );
    lens.style.width = width + 'px';
    lens.style.height = height + 'px';
    dims = pixelSize(
      width,
      height,
      devicePixelRatio || 1,
      s.still ? 1460000 : library?.memoryLimit(s.engine) || 690000
    );
    let area = Infinity;
    if (s.still && bitmap) {
      const scale = Math.min(bitmap.width / width, bitmap.height / height) / s.zoom;
      area = width * height * scale * scale;
    }
    size = captureSize(width, height, s.crop, s.engine, area);
    hooks.size(size);
    request();
  }
  function fallback(warn) {
    const token = ++batch;
    release();
    last = 0;
    attached(s);
    canvas.hidden = true;
    sheet.hidden = false;
    requested = '';
    picture = '';
    bitmap = null;
    hooks.changed();
    if (warn) hooks.note('replaced');
    measure();
    readStill(token);
  }
  async function start(force) {
    const tier = force || pickQuality(id('shell').clientWidth, s.quality, reduced.matches, weak);
    if (tier === 'still') return fallback(false);
    const token = ++batch;
    const prevFocus = document.activeElement;
    loading(true, 'loading');
    last = 0;
    sluggish = 0;
    frames = 0;
    try {
      const gl = canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        preserveDrawingBuffer: false,
        failIfMajorPerformanceCaveat: true,
      });
      if (!gl || gl.isContextLost()) throw Error('No accelerated WebGL 2');
      library ??= await import('./scene.mjs');
      if (token !== batch) return;
      art ??= await library.loadArt();
      if (token !== batch) return;
      release();
      drawing = library.createView(canvas, art, tier);
      s.engine = tier;
      reattach(s);
      sheet.hidden = true;
      canvas.hidden = false;
      hooks.changed();
      measure();
      paint(dims);
      ready();
      last = 0;
      request();
      if (prevFocus !== document.body && prevFocus?.isConnected)
        prevFocus.focus({ preventScroll: true });
    } catch {
      if (token !== batch) return;
      fallback(true);
    }
  }
  async function readStill(token) {
    const src = photoPath(s, width / height);
    if (requested === src) return;
    requested = src;
    loading(true, 'lightLoading');
    const img = new Image();
    try {
      img.src = src;
      await img.decode();
      if (batch !== token || src !== requested) return;
      if (src !== photoPath(s, width / height)) {
        requested = '';
        readStill(token);
        return;
      }
      picture = src;
      bitmap = img;
      measure();
      paint(dims);
      ready();
      request();
    } catch {
      if (batch === token && src === requested) {
        requested = '';
        bitmap = null;
        picture = '';
        document.body.dataset.ready = 'false';
        loading(true, 'broken');
      }
    }
  }
  function drawImage(w, h) {
    if (!bitmap || picture !== photoPath(s, width / height)) return;
    sheet.width = w;
    sheet.height = h;
    const ctx = sheet.getContext('2d', { alpha: false });
    ctx.imageSmoothingQuality = 'high';
    const scale = Math.max(w / bitmap.width, h / bitmap.height) * s.zoom;
    const iw = bitmap.width * scale,
      ih = bitmap.height * scale;
    // Composite in canvas space so the PNG and preview have the same exposure.
    ctx.filter = 'brightness(' + 2 ** s.ev + ')';
    ctx.drawImage(bitmap, (w - iw) / 2, (h - ih) / 2, iw, ih);
    if (!('filter' in CanvasRenderingContext2D.prototype) && s.ev) {
      const pixels = ctx.getImageData(0, 0, w, h);
      for (let i = 0; i < pixels.data.length; i += 4) {
        for (let j = 0; j < 3; j++) pixels.data[i + j] *= 2 ** s.ev;
      }
      ctx.putImageData(pixels, 0, 0);
    }
  }
  function paint([w, h]) {
    if (s.still) {
      drawImage(w, h);
      return;
    }
    if (!drawing || drawing.gpu.getContext().isContextLost()) throw Error('Unavailable GPU');
    drawing.draw(renderState(s), w, h);
  }
  function animates() {
    return (
      !!drawing &&
      !s.still &&
      !s.paused &&
      seen &&
      !document.hidden &&
      !id('guide').open &&
      !waiting
    );
  }
  function request() {
    dirty = true;
    if (!frameId && !waiting) frameId = requestAnimationFrame(loop);
  }
  function reset() {
    last = 0;
    request();
  }
  function loop(now) {
    frameId = 0;
    if (waiting) return;
    if (s.still && picture !== photoPath(s, width / height)) {
      readStill(batch);
      return;
    }
    const running = animates();
    if (!dirty && !running) {
      last = 0;
      document.body.dataset.active = 'false';
      return;
    }
    const ms = last ? Math.max(0, now - last) : 0;
    if (running && !dirty && ms < 1000 / fps[s.engine] - 0.8) {
      frameId = requestAnimationFrame(loop);
      return;
    }
    if (s.quality === 'auto' && running && !dirty && ms && frames++ >= 5) {
      const slow = s.engine === 'low' ? 166 : s.engine === 'balanced' ? 102 : 78;
      sluggish = ms > slow ? sluggish + 1 : Math.max(0, sluggish - 0.75);
      if (sluggish >= 13) {
        if (s.engine === 'low') fallback(true);
        else start(s.engine === 'high' ? 'balanced' : 'low');
        return;
      }
    }
    if (running) motion(s, ms * 0.001);
    last = running ? now : 0;
    dirty = false;
    if (s.drift || s.touring) hooks.tick();
    try {
      paint(dims);
      ready();
    } catch {
      if (drawing?.gpu.getContext().isContextLost()) detach(canvas);
      else if (!s.still) fallback(true);
      else loading(true, 'broken');
      return;
    }
    if (running) frameId = requestAnimationFrame(loop);
  }
  async function save() {
    if (waiting || s.busy || !used || (!s.still && !drawing)) return;
    if (s.still && picture !== photoPath(s, width / height)) return;
    s.busy = true;
    hooks.size(size);
    const name =
      [
        'blue-hour',
        views[s.view],
        times[closest(s.hour)],
        hourAt(s.hour).replace(':', ''),
        size.join('x'),
      ].join('-') + '.png';
    try {
      paint(size);
      // No preserved WebGL buffer. Capture before returning the frame to the compositor.
      const data = png(s.still ? sheet : canvas);
      paint(dims);
      deliver(await data, name);
      hooks.note('sent');
    } catch {
      hooks.note('saveFailed');
      request();
    } finally {
      s.busy = false;
      hooks.size(size);
      last = 0;
    }
  }
  new ResizeObserver(measure).observe(monitor);
  new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    reset();
  }).observe(monitor);
  reduced.addEventListener('change', (e) => {
    if (e.matches) {
      s.paused = true;
      hooks.changed();
      reset();
    }
  });
  document.addEventListener('visibilitychange', reset);
  window.addEventListener('pageshow', reset);
  id('retry').addEventListener('click', () => (s.still ? fallback(false) : start()));
  return { start, measure, request, reset, save };
}
