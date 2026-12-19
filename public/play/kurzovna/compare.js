import { checked, ranges } from './model.js';

// Input rows are sorted by UTC start. Drop each feed's own unfinished tail.
// A gap in one market must never pull the other market one candle forward.
export function matchEnds(a, b) {
  if (!a || !b || a.asset === b.asset || a.currency !== b.currency || a.interval !== b.interval)
    throw Error('pair');
  checked(a, a.currency, a.asset, a.interval);
  checked(b, a.currency, b.asset, a.interval);
  const other = new Map(b.candles.slice(0, -1).map((row) => [row[0], row[4]]));
  return a.candles
    .slice(0, -1)
    .filter((row) => other.has(row[0]))
    .map((row) => [row[0], row[4], other.get(row[0])]);
}

export function pairedWindow(rows, range, last = rows.length, count = ranges[range][1]) {
  if (rows.length < 2) return null;
  const n = Math.min(rows.length, Math.max(8, Math.round(count)));
  const end = Math.min(rows.length, Math.max(n, Math.round(last)));
  const slice = rows.slice(end - n, end);
  let peakA = 0,
    peakB = 0;
  const metrics = slice.map(([time, left, right]) => {
    peakA = Math.max(peakA, left);
    peakB = Math.max(peakB, right);
    return [
      time,
      left,
      right,
      (left / slice[0][1]) * 100,
      (right / slice[0][2]) * 100,
      (left / peakA - 1) * 100,
      (right / peakB - 1) * 100,
    ];
  });
  const interval = ranges[range][0] * 60;
  const missing = 1 + (slice.at(-1)[0] - slice[0][0]) / interval - metrics.length;
  return {
    rows: metrics,
    start: end - n,
    last: end,
    caughtUp: end === rows.length,
    interval,
    missing,
    provisional: false,
    worst: [Math.min(...metrics.map((r) => r[5])), Math.min(...metrics.map((r) => r[6]))],
    gain: [metrics.at(-1)[3] - 100, metrics.at(-1)[4] - 100],
  };
}

export function pairCsv(a, b, view) {
  const header =
    'start_utc,currency,interval_min,a,b,a_close,b_close,a_index,b_index,a_under_peak_pct,b_under_peak_pct,source';
  const data = view.rows.map(([ts, left, right, ...metrics]) =>
    [
      new Date(ts * 1000).toISOString().replace('.000Z', 'Z'),
      a.currency,
      a.interval,
      a.asset,
      b.asset,
      left,
      right,
      ...metrics.map((v) => v.toFixed(6)),
      a.provider,
    ].join(','),
  );
  return [header, ...data].join('\r\n') + '\r\n';
}

// Use elapsed time on the horizontal axis, leave missing values unconnected
// and distinguish the second series by a dashed stroke and square markers.
export function paintPair(ctx, w, h, config, index) {
  const { view, time, n, loss } = config;
  const rows = view.rows,
    ia = loss ? 5 : 3,
    ib = ia + 1;
  const start = rows[0][0],
    finish = rows.at(-1)[0],
    small = w < 440;
  const high = Math.max(...rows.map((r) => Math.max(r[ia], r[ib]))),
    low = Math.min(...rows.map((r) => Math.min(r[ia], r[ib])));
  const pad = Math.max((high - low) * 0.09, 0.025),
    ceiling = high + pad,
    floor = low - pad;
  const label = (v) => n(v, high - low < 0.1 ? 3 : 2) + (loss ? '%' : '');
  ctx.font = (small ? '10.5px' : '12px') + ' Consolas, monospace';
  const right =
    w -
    13 -
    Math.ceil(Math.max(ctx.measureText(label(ceiling)).width, ctx.measureText(label(floor)).width));
  const left = 8,
    top = 17,
    bottom = h - 38;
  const x = (ts) => left + ((ts - start) / (finish - start)) * (right - left);
  const y = (value) => top + ((ceiling - value) / (ceiling - floor)) * (bottom - top);
  const line = (u, v, a, b, c, s = 1) => {
    ctx.beginPath();
    ctx.moveTo(u, v);
    ctx.lineTo(a, b);
    ctx.strokeStyle = c;
    ctx.lineWidth = s;
    ctx.stroke();
  };
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'right';
  for (let i = 0; i < 5; i++) {
    const k = i / 4,
      z = top + (bottom - top) * k;
    line(left, z, right, z, '#30404c', 0.75);
    ctx.fillStyle = '#beccd6';
    ctx.fillText(label(ceiling - k * (ceiling - floor)), w - 1, z);
  }
  const at = loss ? 0 : 100;
  line(left, y(at), right, y(at), '#9ca8af', 1);
  const ticks = small ? 3 : 5;
  for (let i = 0; i < ticks; i++) {
    const ts = start + ((finish - start) * i) / (ticks - 1),
      u = x(ts);
    line(u, top, u, bottom + 3, '#30404c', 0.6);
    ctx.textAlign = i === 0 ? 'left' : i === ticks - 1 ? 'right' : 'center';
    ctx.fillText(time(ts), u, h - 13);
  }
  const pos = index < 0 ? rows.length - 1 : index;
  if (index >= 0) {
    ctx.setLineDash([2, 4]);
    line(x(rows[pos][0]), top, x(rows[pos][0]), bottom, '#c7dce5');
    ctx.setLineDash([]);
  }
  function series(col, color, second) {
    ctx.strokeStyle = color;
    ctx.lineWidth = second ? 1.95 : 2.1;
    ctx.lineJoin = 'round';
    ctx.setLineDash(second ? [6, 3] : []);
    ctx.beginPath();
    for (let i = 0; i < rows.length; i++) {
      const u = x(rows[i][0]),
        v = y(rows[i][col]);
      if (i === 0 || rows[i][0] - rows[i - 1][0] > view.interval) {
        ctx.moveTo(u, v);
        if (i + 1 === rows.length || rows[i + 1][0] - rows[i][0] > view.interval) {
          ctx.fillStyle = color;
          ctx.fillRect(u - 1.6, v - 1.6, 3.2, 3.2);
        }
      } else ctx.lineTo(u, v);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    const u = x(rows[pos][0]),
      v = y(rows[pos][col]);
    ctx.beginPath();
    if (second) ctx.rect(u - 3.8, v - 3.8, 7.6, 7.6);
    else ctx.arc(u, v, 5, 0, Math.PI * 2);
    ctx.strokeStyle = '#101922';
    ctx.lineWidth = 1.5;
    ctx.fillStyle = color;
    ctx.fill();
    ctx.stroke();
  }
  series(ia, '#68e0bc', false);
  series(ib, '#ffc471', true);
  // Nearest real timestamp, including when the pointer lies in a gap.
  return {
    nearest(u) {
      const ts = start + ((u - left) * (finish - start)) / (right - left);
      let lo = 0,
        hi = rows.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (rows[mid][0] < ts) lo = mid + 1;
        else hi = mid;
      }
      return lo && ts - rows[lo - 1][0] < rows[lo][0] - ts ? lo - 1 : lo;
    },
  };
}
