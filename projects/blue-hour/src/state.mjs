// Deliberately transient. No state in the page history, URL, storage or telemetry.
import { clamp } from './math.mjs';
import { tourSeconds } from './camera.mjs';
export const views = ['trail', 'front', 'porch', 'window'];
export const times = ['sunset', 'blue', 'night'];
export const preset = [0, 77 / 124, 1];
export const tiers = ['auto', 'low', 'high', 'still'];
export const crops = ['live', '16:9', '3:2', '4:5', '9:16'];
export const snow = [0, 0.344, 0.917];
const initialTour = [0, 0.2, 0.8, 0.5];
const choice = (s, key, list, fallback) => (list.includes(s.get(key)) ? s.get(key) : fallback);
export function begin(search, reduced) {
  const q = new URLSearchParams(search);
  return {
    en: q.get('lang') === 'en',
    hour: preset[times.indexOf(choice(q, 'time', times, 'blue'))],
    view: views.indexOf(choice(q, 'view', views, 'trail')),
    quality: choice(q, 'quality', tiers, 'auto'),
    tour: -1,
    touring: false,
    drift: false,
    direction: 1,
    paused: !!reduced,
    motion: 3.71,
    zoom: 1,
    yaw: 0,
    pitch: 0,
    ev: 0,
    wind: 0.87,
    snow: snow[1],
    room: true,
    lanterns: true,
    hidden: false,
    panel: '',
    crop: 'live',
    grid: false,
    still: false,
    engine: '',
    busy: false,
    resume: null,
  };
}
export function selectView(s, value) {
  s.resume = null;
  s.view = ((value % views.length) + views.length) % views.length;
  s.yaw = 0;
  s.pitch = 0;
  s.zoom = 1;
  s.tour = -1;
  s.touring = false;
}
export function setTour(s) {
  if (s.still) return;
  if (s.tour < 0) s.tour = initialTour[s.view] * tourSeconds;
  s.touring = !s.touring;
  if (s.touring) {
    s.yaw = 0;
    s.pitch = 0;
    s.zoom = 1;
    s.paused = false;
  }
}
export function motion(s, dt) {
  if (s.paused || s.still || dt <= 0) return;
  const elapsed = Math.min(dt, 0.087);
  s.motion += elapsed;
  if (s.touring) s.tour = (s.tour + elapsed) % tourSeconds;
  if (s.drift) {
    s.hour += (elapsed * s.direction) / 96;
    if (s.hour > 1) {
      s.hour = 2 - s.hour;
      s.direction = -1;
    } else if (s.hour < 0) {
      s.hour = -s.hour;
      s.direction = 1;
    }
  }
}
export function align(s, yaw, pitch) {
  if (s.still) return;
  s.touring = false;
  s.yaw = clamp(yaw, -21, 21);
  s.pitch = clamp(pitch, -7.2, 8.2);
}
export function setTime(s, value) {
  s.drift = false;
  s.hour = s.still ? preset[closest(value)] : clamp(value);
  if (s.resume) s.resume.hour = s.hour;
  s.direction = s.hour > 0.99 ? -1 : 1;
}
export function toggleClock(s) {
  if (s.still) return;
  s.drift = !s.drift;
  if (s.drift) s.paused = false;
}
export function closest(value) {
  return value < preset[1] / 2 ? 0 : value < (preset[1] + 1) / 2 ? 1 : 2;
}
export function pickQuality(width, chosen, reduced, lowMemory = false) {
  if (chosen !== 'auto') return chosen;
  if (lowMemory || width < 525) return 'low';
  return width >= 1060 && !reduced ? 'high' : 'balanced';
}
export function reattach(s) {
  if (s.resume) Object.assign(s, s.resume);
  s.resume = null;
  s.still = false;
}
export function attached(s) {
  if (!s.still && s.engine) {
    s.resume = { yaw: s.yaw, pitch: s.pitch, tour: s.tour, hour: s.hour };
    s.paused = true;
  }
  s.still = true;
  s.tour = -1;
  s.touring = false;
  s.drift = false;
  s.hour = preset[closest(s.hour)];
  s.yaw = 0;
  s.pitch = 0;
  s.engine = 'still';
}
export function framing(width, height, crop, screen = null) {
  if (!crops.includes(crop) || (crop === 'live' && !screen)) return [width, height];
  const [a, b] = crop === 'live' ? screen : crop.split(':').map(Number);
  const unit = Math.min(width / a, height / b);
  return [a * unit, b * unit];
}
export function pixelSize(width, height, pixelRatio, budget, capture = false) {
  const scale = capture
    ? Math.min(2560 / Math.max(width, height), Math.sqrt(budget / (width * height)))
    : Math.min(
        Math.max(1, pixelRatio),
        Math.sqrt(budget / (width * height)),
        3000 / Math.max(width, height)
      );
  return [Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale))];
}
export function captureSize(width, height, crop, mode, limit = Infinity) {
  const max = mode === 'high' ? 3120000 : mode === 'low' ? 1060000 : 2080000;
  const [w, h] = pixelSize(width, height, 1, Math.min(max, limit), true);
  if (crop === 'live') return [w, h];
  const [a, b] = crop.split(':').map(Number);
  let step = Math.max(1, Math.floor(Math.min(w / a, h / b)));
  if ((crop === '16:9' || crop === '9:16') && mode !== 'still') {
    step = Math.min(step, mode === 'high' ? 144 : mode === 'low' ? 80 : 120);
  }
  return [a * step, b * step];
}
export function photoPath(s, ratio) {
  return (
    'still/' +
    views[s.view] +
    '-' +
    times[closest(s.hour)] +
    '-' +
    (ratio < 0.87 ? 'portrait' : 'wide') +
    '.webp'
  );
}
export function setEV(s, value) {
  s.ev = clamp(value, -1.5, 1.5);
}
export function setZoom(s, value) {
  s.zoom = clamp(value, 1, 1.83);
}
export function renderState(s) {
  return { ...s, exposure: 2 ** s.ev };
}
