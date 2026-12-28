// An SVG plot with HTML axis labels. Only geometry stretches on narrow screens.
// The time scrubber is a native range, so arrows and touch share a value.

export function ticks(values, count = false) {
  const valid = values.filter(Number.isFinite);
  if (!valid.length) return null;
  let min = Math.min(...valid),
    max = Math.max(...valid);
  const step = Math.max((max - min) / 4, count ? 1 : 0.1);
  const exp = 10 ** Math.floor(Math.log10(step));
  const size = [1, 2, 2.5, 5, 10].find((n) => n * exp >= step) * exp;
  let low = Math.floor(min / size),
    high = Math.ceil(max / size);
  if (high === low) {
    low--;
    high++;
  }
  const lines = Array.from({ length: high - low + 1 }, (_, i) => (high - i) * size);
  return { lines, high: high * size, low: low * size };
}
export function linePath(series, key, x, y) {
  let start = true;
  return series
    .map((item, i) => {
      const value = item[key];
      if (!Number.isFinite(value)) {
        start = true;
        return '';
      }
      const drawing = (start ? 'M' : 'L') + x(i) + ',' + y(value);
      start = false;
      return drawing;
    })
    .join(' ');
}
export function bandPath(series, x, y) {
  let run = [];
  const bands = [];
  function flush() {
    if (run.length > 1) {
      const top = run.map((i) => x(i) + ',' + y(series[i].high));
      const bottom = run.toReversed().map((i) => x(i) + ',' + y(series[i].low));
      bands.push('M' + [...top, ...bottom].join(' L') + 'Z');
    }
    run = [];
  }
  for (const [i, s] of series.entries()) {
    if (!Number.isFinite(s.high) || !Number.isFinite(s.low)) flush();
    else run.push(i);
  }
  flush();
  return bands.join(' ');
}

export function plot(c, ctx) {
  const { num, t } = ctx;
  const { series, years, metric } = c;
  const scale = ticks(
    series.flatMap((s) => [s.focus, s.other, s.low, s.median, s.high]),
    metric === 'count'
  );
  if (!scale)
    return `<p class="peer-no-data">${t('Chýbajú hodnoty pre graf. Skús iný ukazovateľ.', 'No values to plot. Try another measure.')}</p>`;
  const digits =
    metric === 'count'
      ? 0
      : scale.lines.every(Number.isInteger)
        ? 0
        : scale.lines.every((n) => Math.abs(n * 10 - Math.round(n * 10)) < 1e-7)
          ? 1
          : 2;
  const x = (i) => +((1000 * i) / (series.length - 1)).toFixed(2);
  const y = (v) => +((200 * (scale.high - v)) / (scale.high - scale.low)).toFixed(2);
  const grid = scale.lines
    .map(
      (v) =>
        `<div class="peer-guide${v === 0 ? ' origin' : ''}" style="top:${y(v) / 2}%"><span>${num(v, digits)}</span></div>`
    )
    .join('');
  const curves = ['median', 'other', 'focus']
    .map(
      (k) =>
        `<path class="stroke-${k}" d="${linePath(series, k, x, y)}" vector-effect="non-scaling-stroke" />`
    )
    .join('');
  const yearsHtml = years
    .map((year, i) => {
      if (i && i !== series.length - 1) {
        if (years.length > 7 && i % 2) return '';
        if (years.length > 7 && i === series.length - 2) return '';
      }
      const edge = i === 0 ? 'first' : i === series.length - 1 ? 'last' : 'between';
      return `<span class="peer-year ${edge}" style="left:${x(i) / 10}%">${year}</span>`;
    })
    .join('');
  return `<div class="peer-plot ${metric === 'count' ? 'people' : ''}" data-top="${scale.high}" data-low="${scale.low}">
   <div aria-hidden="true">${grid}
    <svg class="peer-lines" viewBox="0 0 1000 200" preserveAspectRatio="none" focusable="false">
      <path d="${bandPath(series, x, y)}" fill="#cfe8e3"/>${curves}
    </svg>
    <div class="peer-cross"></div>${yearsHtml}</div>
   <input type="range" min="${c.from}" max="${c.to}" step="1" value="${c.to}" id="peer-year" aria-label="${t('Čítať hodnoty podľa roku', 'Read values by year')}" aria-describedby="peer-caption">
  </div>`;
}

export function moveRule(root, c, year, ctx) {
  const line = root.querySelector('.peer-cross');
  if (!line) return;
  const { display, t } = ctx;
  const r = c.series[year - c.from],
    p = root.querySelector('.peer-plot');
  const top = Number(p.dataset.top),
    low = Number(p.dataset.low);
  const input = root.querySelector('#peer-year');
  line.style.left = (100 * (year - c.from)) / (c.to - c.from) + '%';
  line.innerHTML = ['median', 'other', 'focus']
    .map((k) =>
      r[k] === null
        ? ''
        : `<i class="pin-${k}" style="top:${(100 * (top - r[k])) / (top - low)}%"></i>`
    )
    .join('');
  root.querySelector('#peer-read-year').textContent = year;
  const parts = [String(year)];
  input.value = year;
  for (const [k, name] of [
    ['focus', c.focus.area.name],
    ['other', c.peer?.area.name],
    ['median', t('Medián skupiny', 'Group median')],
  ]) {
    const out = root.querySelector('#peer-' + k);
    if (!out) continue;
    const value = display(r[k], c.metric);
    out.textContent = value;
    parts.push(name + ' ' + value);
  }
  const diff = root.querySelector('#peer-diff');
  if (diff) {
    root.querySelector('#peer-diff-year').textContent = year;
    const suffix =
      c.metric === 'median'
        ? t('r.', 'yr')
        : c.metric === 'count'
          ? t('osôb', 'people')
          : t('p. b.', 'pp');
    const amount = r.focus == null || r.median == null ? null : r.focus - r.median;
    const digits = c.metric === 'count' && Number.isInteger(amount) ? 0 : 2;
    diff.textContent = amount === null ? '—' : ctx.delta(amount, digits) + ' ' + suffix;
    parts.push(t('Rozdiel', 'Difference') + ' ' + diff.textContent);
  }
  input.setAttribute('aria-valuetext', parts.join(', '));
  const range = root.querySelector('#peer-quartile');
  if (range) {
    range.textContent = [display(r.low, c.metric), display(r.high, c.metric)].join(' – ');
  }
}

// The same projected paths and interior centres as the large atlas, drawn on a
// separate surface. A selectable HTML list covers every marker, including ties.
export function paintPeers(canvas, geo, c, ctx, highlight) {
  const { t } = ctx;
  const layers = geo.geo;
  const rows = [c.focus, ...c.rows].filter((r) => layers.has(r.area.id));
  const context = canvas.getContext('2d');
  if (!context || !rows.length) return;
  const rect = canvas.getBoundingClientRect();
  const w = Math.round(rect.width),
    h = Math.round(rect.height);
  if (w < 5 || h < 5) return;
  const ratio = Math.max(2, Math.min(devicePixelRatio, 3));
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  const extent =
    c.scope === 'national'
      ? [0, 0, 42587, 20207]
      : (layers.get(
          c.scope === 'district'
            ? c.focus.area.parent
            : c.focus.area.kind === 'city'
              ? c.focus.area.parent
              : c.focus.area.id.slice(0, 5)
        )?.box ?? [0, 0, 42587, 20207]);
  const [l, b, r, d] = extent;
  const scale = Math.min((w - 30) / Math.max(1, r - l), (h - 30) / Math.max(1, d - b));
  const offsetX = w / 2 - ((l + r) * scale) / 2,
    offsetY = h / 2 - ((b + d) * scale) / 2;
  context.save();
  context.translate(offsetX, offsetY);
  context.scale(scale, scale);
  const line = (shape, color, width) => {
    context.strokeStyle = color;
    context.lineWidth = width / scale;
    context.stroke(shape);
  };
  context.fillStyle = '#d9e3eb';
  context.fill(geo.regions, 'evenodd');
  line(geo.districts, '#f8fcff', 0.7);
  line(geo.regions, '#a5bacd', 0.95);
  for (const row of rows) {
    context.fillStyle = row === c.focus ? '#143f80' : row === c.peer ? '#c9481c' : '#16796c';
    context.fill(layers.get(row.area.id).path, 'evenodd');
  }
  context.restore();
  const markers = rows.map((row) => {
    const [x, y] = layers.get(row.area.id).centre;
    return { row, x: x * scale + offsetX, y: y * scale + offsetY };
  });
  const point = (m, color, radius) => {
    context.beginPath();
    context.arc(m.x, m.y, radius, 0, Math.PI * 2);
    context.fillStyle = color;
    context.fill();
    context.strokeStyle = 'white';
    context.lineWidth = 1.5;
    context.stroke();
  };
  for (const a of markers)
    if (a.row !== c.focus && a.row !== c.peer)
      point(a, '#007165', markers.length > 100 ? 2.45 : 4.7);
  context.font = '750 12px Manrope, sans-serif';
  const placed = [];
  function annotate(m, color, second) {
    if (!m) return;
    const short = m.row.area.name.replace(/^Okres /, '').replace(/^.* - mestská časť /, '');
    const text = short.length > 26 ? short.slice(0, 24) + '…' : short;
    const width = Math.min(w - 8, context.measureText(text).width + 14);
    const x = Math.max(3, Math.min(w - width - 3, m.x - width / 2));
    const gap = second ? 15 : -38;
    const boxes = [gap, -gap - 23, 40, -62, 64, -86].map((dy) => [
      x,
      Math.min(h - 25, Math.max(3, m.y + dy)),
      width,
      22,
    ]);
    const box = boxes.find(([u, v, k]) =>
      placed.every(([a, b, d]) => u + k < a - 2 || a + d < u - 2 || v + 24 < b || b + 24 < v)
    );
    if (!box) return;
    placed.push(box);
    const y = box[1];
    context.strokeStyle = color;
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(m.x, m.y);
    context.lineTo(x + width / 2, y + 11);
    context.stroke();
    context.fillStyle = color;
    context.fillRect(x, y, width, 22);
    context.fillStyle = 'white';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(text, x + width / 2, y + 11, width - 8);
  }
  const main = markers[0],
    partner = markers.find((m) => m.row === c.peer);
  annotate(main, '#163f83', false);
  annotate(partner, '#a23913', true);
  if (partner) point(partner, '#af3917', 6);
  point(main, '#103774', 6.5);
  canvas.setAttribute(
    'aria-label',
    t('Mapa porovnania', 'Comparison map') +
      ' · ' +
      c.focus.area.name +
      (c.peer ? ' / ' + c.peer.area.name : '')
  );
  canvas.onclick = (e) => {
    const box = canvas.getBoundingClientRect();
    const x = e.clientX - box.left,
      y = e.clientY - box.top;
    const hits = markers
      .filter((m) => m.row !== c.focus)
      .map((m) => ({ m, d: Math.hypot(m.x - x, m.y - y) }))
      .filter((a) => a.d <= 13)
      .sort((a, b) => a.d - b.d);
    if (hits.length) highlight(hits[0].m.row.area.id);
  };
}
