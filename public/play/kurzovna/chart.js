import { paintPair } from './compare.js';
/** A high-DPI candle/line plot with volume and an inspectable time cursor. */
const positive = '#54dabc',
  negative = '#ff8d8a',
  muted = '#a3afbf',
  grid = '#293541',
  panel = '#111c27';
export function mountChart(canvas, inspect) {
  const ctx = canvas.getContext('2d');
  let config = null,
    index = -1,
    pin = -1,
    geometry = null;
  const line = (x, y, x2, y2, color, width = 1) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };
  function paint() {
    const w = Math.round(canvas.clientWidth),
      h = Math.round(canvas.clientHeight);
    if (!w || !h || !config) return;
    const ratio = Math.min(3, devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (config.paired) {
      geometry = paintPair(ctx, w, h, config, index);
      return;
    }
    const { view, mode, average, price, time } = config;
    const { rows, sma } = view;
    const ma = average ? sma.filter(Number.isFinite) : [];
    const max = Math.max(view.high, ...ma),
      min = Math.min(view.low, ...ma);
    const pad = Math.max((max - min) * 0.09, max * 0.00005, 0.00000001),
      ceiling = max + pad,
      floor = min - pad;
    const small = w < 480;
    const size = small ? 10 : 11;
    ctx.font = size + 'px Consolas, monospace';
    const margin = Math.max(55, Math.ceil(ctx.measureText(price(ceiling)).width) + 13);
    const height = h - 91,
      left = 6,
      right = w - margin,
      top = 13,
      zero = h - 76;
    const area = right - left,
      dx = area / rows.length;
    const x = (i) => left + dx * (i + 0.5),
      y = (v) => top + (height * (ceiling - v)) / (ceiling - floor);
    geometry = { dx, left, rows };
    const up = rows.at(-1)[4] >= rows[0][1],
      accent = up ? positive : negative;
    const largest = Math.max(0.000000001, ...rows.map((r) => r[5]));
    ctx.fillStyle = muted;
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 5; i++) {
      const k = i / 4,
        z = top + height * k;
      line(left, z, right, z, grid, 0.85);
      ctx.textAlign = 'right';
      ctx.fillText(price(ceiling - k * (ceiling - floor)), w - 3, z);
    }
    const count = small ? 3 : 5;
    for (let n = 0; n < count; n++) {
      const i = Math.round((n * (rows.length - 1)) / (count - 1));
      line(x(i), top, x(i), h - 26, grid, 0.6);
      ctx.fillStyle = muted;
      ctx.textAlign = n === 0 ? 'left' : n === count - 1 ? 'right' : 'center';
      ctx.fillText(time(rows[i][0]), x(i), h - 11);
    }
    const path = (values, color, noArea) => {
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < values.length; i++) {
        if (values[i] === null) continue;
        if (!started) {
          ctx.moveTo(x(i), y(values[i]));
          started = true;
        } else ctx.lineTo(x(i), y(values[i]));
      }
      if (!started) return;
      ctx.strokeStyle = color;
      ctx.lineWidth = noArea ? 1.4 : 1.75;
      ctx.stroke();
      if (noArea) return;
      ctx.lineTo(x(values.length - 1), zero);
      ctx.lineTo(x(0), zero);
      ctx.closePath();
      const gradient = ctx.createLinearGradient(0, top, 0, zero);
      gradient.addColorStop(0, color + '5f');
      gradient.addColorStop(1, color + '00');
      ctx.fillStyle = gradient;
      ctx.fill();
    };
    if (mode === 'line')
      path(
        rows.map((r) => r[4]),
        accent,
        false,
      );
    for (const [i, r] of rows.entries()) {
      const color = r[4] >= r[1] ? positive : negative;
      const c = x(i);
      const width = Math.max(0.65, dx * 0.72);
      if (mode === 'candle') {
        line(c, y(r[2]), c, y(r[3]), color, Math.min(1.3, Math.max(0.5, dx * 0.55)));
        ctx.fillStyle = color;
        ctx.fillRect(
          c - width / 2,
          Math.min(y(r[1]), y(r[4])),
          width,
          Math.max(1, Math.abs(y(r[4]) - y(r[1]))),
        );
      }
      const v = (r[5] / largest) * 38;
      ctx.fillStyle = color + '83';
      ctx.fillRect(c - width / 2, h - 27 - v, width, v);
    }
    if (average) path(sma, '#e7b958', true);
    ctx.textAlign = 'left';
    ctx.fillStyle = muted;
    ctx.fillText('VOL', right + 9, h - 42);
    const last = rows.at(-1)[4],
      val = index >= 0 ? rows[index][4] : last;
    const at = y(val);
    ctx.setLineDash([3, 4]);
    line(left, at, right, at, index >= 0 ? '#bec9d6' : accent, 1);
    if (index >= 0) line(x(index), top, x(index), h - 26, '#bec9d6');
    ctx.setLineDash([]);
    ctx.fillStyle = index >= 0 ? '#f7f9fc' : accent;
    ctx.fillRect(right + 1, at - 10, margin - 1, 20);
    ctx.fillStyle = panel;
    ctx.textAlign = 'center';
    ctx.font = 'bold ' + size + 'px Consolas, monospace';
    ctx.fillText(price(val), right + margin / 2, at);
    if (mode === 'line' || index >= 0) {
      ctx.beginPath();
      ctx.arc(x(index >= 0 ? index : rows.length - 1), at, 4, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.strokeStyle = panel;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  function change(i) {
    if (!config) return;
    i = Math.max(-1, Math.min(i, config.view.rows.length - 1));
    if (i === index) return;
    index = i;
    inspect(index);
    paint();
  }
  function point(e) {
    if (!geometry) return;
    if (geometry.nearest) {
      change(geometry.nearest(e.clientX - canvas.getBoundingClientRect().left));
      return;
    }
    change(
      Math.max(
        0,
        Math.floor((e.clientX - canvas.getBoundingClientRect().left - geometry.left) / geometry.dx),
      ),
    );
  }
  canvas.addEventListener('pointermove', point);
  canvas.addEventListener('pointerdown', point);
  canvas.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') change(pin);
  });
  canvas.addEventListener('blur', () => change(pin));
  canvas.addEventListener('keydown', (e) => {
    if (!config) return;
    const n = config.view.rows.length;
    const at = index < 0 ? n - 1 : index;
    const keys = {
      ArrowLeft: Math.max(0, at - 1),
      ArrowRight: Math.min(n - 1, at + 1),
      Home: 0,
      End: n - 1,
      Escape: -1,
    };
    if (Object.hasOwn(keys, e.key)) {
      e.preventDefault();
      change(keys[e.key]);
    }
  });
  const observer = new ResizeObserver(paint);
  observer.observe(canvas);
  return {
    update(c) {
      config = c;
      pin = c.spotlight ? c.view.rows.findIndex((row) => row[0] === c.spotlight) : -1;
      index = pin;
      paint();
      inspect(index);
    },
    destroy() {
      observer.disconnect();
      geometry = null;
      config = null;
    },
  };
}
