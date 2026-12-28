// Two independent price scales share one 24-hour time axis. Each candle is
// drawn at its own UTC slot. A missing interval leaves that slot hatched.
export function tape({ t, n, price, badge, stamp }, matrix, row, index, marker) {
  const values = row.cells.filter(Boolean);
  const hh = (i) => new Date(matrix.times[i] * 1000).toISOString().slice(11, 16);
  const selected = row.cells[index];
  const high = Math.max(...values.map((v) => v.high));
  const low = Math.min(...values.map((v) => v.low));
  const volume = Math.max(0, ...values.map((v) => v.volume));
  const y = (v) => (high === low ? 52 : 6 + (88 * (high - v)) / (high - low));
  const x = (i) => 15 + i * 30;
  const shade = (v) => (v.close > v.open ? '#65dcc0' : v.close < v.open ? '#ffa77f' : '#f2f5ff');
  const ticks = row.cells
    .map((v, i) => {
      const pos = x(i);
      if (!v) return `<rect x="${pos - 15}" width="30" height="126" fill="url(#slot-${marker})"/>`;
      const colour = shade(v);
      const top = y(Math.max(v.open, v.close));
      const height = Math.abs(y(v.open) - y(v.close));
      const len = volume ? (v.volume / volume) * 21 : 0;
      return `<g stroke="${colour}" stroke-width="1.5">
      <path d="M${pos} ${y(v.high)}V${y(v.low)}" vector-effect="non-scaling-stroke"/>
      <rect x="${pos - 7}" y="${top}" width="14" height="${Math.max(height, 0.6)}"
        fill="${v.close > v.open ? '#132231' : colour}" vector-effect="non-scaling-stroke"/>
      <rect x="${pos - 8}" y="${126 - len}" width="16" height="${len}" fill="#9bb6cb" fill-opacity="0.62" stroke="none"/>
      </g>`;
    })
    .join('');
  const current = `<path d="M${x(index)} 0V126" stroke="#fff" stroke-dasharray="3,3" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
  const cursor = `<rect x="${index * 30}" width="30" height="126" fill="#ffffff1f" />`;
  const info = t(
    'Otváracia cena, maximum, minimum, záverečná cena a objem',
    'Open, high, low, close and volume',
  );
  const cell = (label, value) => `<div><dt>${label}</dt><dd>${value}</dd></div>`;
  const delta = selected?.change;
  const rate =
    delta === undefined
      ? ''
      : (delta > 0 ? '+' : '') + n(delta, Math.abs(delta) < 0.005 && delta !== 0 ? 4 : 2) + ' %';
  return `<div class="tape-head">
    <h3>${badge(row.asset)}${row.asset} <small>/ ${matrix.currency}</small></h3>
    <strong>${price(selected?.close)}</strong>
    <span class="${delta > 0 ? 'gain' : delta < 0 ? 'negative' : ''}">${rate}</span>
    <span class="tape-count">${row.covered}/24 h</span></div>
    <div class="tape-canvas" dir="ltr">
    <svg data-tape="${marker}" role="img" aria-label="${info} · ${row.asset} · ${stamp(matrix.times[index])} UTC"
      viewBox="0 0 720 126" preserveAspectRatio="none">
      <defs><pattern id="slot-${marker}" patternUnits="userSpaceOnUse" width="10" height="10">
      <path d="M0 10L10 0" stroke="#6b8190" stroke-width="2"/></pattern></defs>
      <path d="M0 6H720M0 50H720M0 94H720M0 126H720M180 0V126M360 0V126M540 0V126" stroke="#354655" fill="none" vector-effect="non-scaling-stroke"/>
      ${cursor}${current}${ticks}
    </svg>
    <div class="tape-price" aria-hidden="true"><span>${price(high)}</span><span>${price(low)}</span><span>V · ${row.asset}</span></div>
    <div class="tape-axis" aria-hidden="true">${[0, 6, 12, 18, 23].map((i) => `<span>${hh(i)}</span>`).join('')}</div>
    </div>
    ${
      selected
        ? `<dl>
    ${cell(t('Otvorenie', 'Open'), price(selected.open))}
    ${cell(t('Max.', 'High'), price(selected.high))}
    ${cell(t('Min.', 'Low'), price(selected.low))}
    ${cell(t('Objem', 'Volume') + ' · ' + row.asset, n(selected.volume, 4, 0))}
    ${cell(t('Obchody', 'Trades'), n(selected.trades, 0))}
    </dl>`
        : `<p>${t('Pre túto hodinu chýba sviečka.', 'No candle for this hour.')}</p>`
    }`;
}
