import { symbols, dayCsv, makeDay, dateKey, hour } from './day.js';
import { stale } from './model.js';
import { dayFeeds } from './feeds.js';
import { tape } from './tape.js';

const scales = {
  change: {
    edges: [-0.8, -0.4, -0.15, -0.02, 0.02, 0.15, 0.4, 0.8],
    colours: [
      '#ffb48e',
      '#df885d',
      '#8b432e',
      '#54362f',
      '#25313e',
      '#193f43',
      '#195e5a',
      '#49b49e',
      '#87e8cb',
    ],
  },
  range: {
    edges: [0.2, 0.4, 0.6, 0.9, 1.3, 1.8],
    colours: ['#22313e', '#1c3e58', '#204f75', '#27628b', '#5697c9', '#8bbfec', '#cde7fb'],
  },
  trades: {
    edges: [10, 30, 75, 150, 300, 600],
    colours: ['#27303a', '#423824', '#57431e', '#75541d', '#c49747', '#e6bb71', '#ffe4a0'],
  },
};
const clamp = (x, last) => Math.min(last, Math.max(0, x));
const options = (values) => values.map((v) => `<option>${v}</option>`).join('');
const pad = (n) => String(n).padStart(2, '0');
const hourTag = (ts) => pad(new Date(ts * 1000).getUTCHours());

function cellColour(measure, value) {
  const scale = scales[measure];
  const step = scale.edges.filter((x) => value >= x).length;
  return scale.colours[step];
}

// Select black or white numerals from the actual sRGB background luminance.
function light(hex) {
  const rgb = hex
    .slice(1)
    .match(/../g)
    .map((hex) => {
      const v = parseInt(hex, 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2] > 0.18;
}

export function mountMatrix(el, ui, initial) {
  const {
    t,
    n,
    price,
    icon,
    badge,
    stamp,
    now,
    request,
    download,
    onBusy,
    onPair,
    onState,
    notify,
    locale,
  } = ui;
  const $ = (key) => el.querySelector(key);
  const title = {
    change: t('Zmena', 'Change'),
    range: t('Rozpätie', 'Range'),
    trades: t('Obchody', 'Trades'),
  };
  const description = {
    change: t('Zmena od otvorenia po uzavretie hodiny', 'Change from open to close over one hour'),
    range: t(
      'Rozdiel maxima a minima ako % z otváracej ceny',
      'High minus low as a percentage of the open',
    ),
    trades: t('Počet obchodov za hodinu', 'Number of trades in one hour'),
  };
  const labels = {
    absent: t('Chýba', 'Missing'),
    fresh: t('V poriadku', 'Current'),
    stale: t('Staršie', 'Delayed'),
    fallback: t('Záloha', 'Fallback'),
    waiting: t('Čakám', 'Waiting'),
    available: t('Pokrytie', 'Coverage'),
    age: t('Vek', 'Age'),
    day: t('Denná mapa', 'Day map'),
  };
  const full = new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const short = new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    day: '2-digit',
    month: 'short',
  });
  const rangeLabel = (first, last, fmt = short) => {
    const day = (ts) => fmt.format(ts * 1000);
    return (
      day(first) +
      ' · ' +
      hourTag(first) +
      ':00 – ' +
      (day(first) === day(last) ? '' : day(last) + ' · ') +
      hourTag(last) +
      ':00 UTC'
    );
  };
  const act = (key, caption, label) =>
    `<button type="button" class="square" data-act="${key}" title="${label}" aria-label="${label}">${icon(caption)}</button>`;
  const prev = (key, label) => act(key, 'left', label);
  const next = (key, label) => act(key, 'right', label);
  const meter = (key) =>
    `<button type="button" data-scale="${key}" title="${description[key]}">${title[key]}${key === 'trades' ? '' : ' %'}</button>`;
  const mark = t(
    'Vyber hodinu v mape. Šípky menia hodinu a trh. Enter otvorí porovnanie a medzerník zobrazí detail.',
    'Choose an hour. Use arrow keys for the hour and market. Enter opens the comparison and Space moves to the details.',
  );
  el.innerHTML = `<div class="matrix-tools">
    <div class="day-period">
    <h1>${labels.day}</h1>
    <div class="day-switch">
    ${prev('older', t('Predchádzajúci deň UTC', 'Previous UTC day'))}
    <select id="dayPeriod" aria-label="${t('Obdobie v UTC', 'Period in UTC')}"></select>
    ${next('newer', t('Novší deň UTC', 'Next UTC day'))}
    </div></div>
    <div class="day-measures">
    <div class="segment" role="group" aria-label="${t('Zobraziť v hodinách', 'Hourly measure')}">${Object.keys(title).map(meter).join('')}</div>
    <button class="outline" type="button" data-act="csv" aria-label="${t('Exportovať 192 hodín do CSV', 'Export 192 hourly slots to CSV')}">${icon('down')}CSV</button></div>
    </div>
    <div class="day-origin"><div class="day-source">
    <b>Kraken · OHLC 60 min · <span id="dayUnit"></span></b>
    <span id="dayWindow"></span></div>
    <div class="day-legend"><span id="dayKey"></span><span class="no-entry"><i class="hatch"></i>${labels.absent}</span></div>
    </div>
    <div class="run-line"><i></i></div>
    <div id="dayEmpty" role="status"></div>
    <section id="dayBody" hidden aria-label="${t('Hodinové údaje', 'Hourly data')}">
    <div class="pager" hidden>
      ${prev('previous', t('Skoršie hodiny', 'Earlier hours'))}<span id="visibleHours"></span>
      ${next('next', t('Neskoršie hodiny', 'Later hours'))}
    </div>
    <div id="dayGrid"></div>
    <div class="peek">
      <span id="peekActive"></span>
      <button type="button" class="outline" data-act="detail">${t('Grafy', 'Charts')} ${icon('right')}</button>
    </div>
    <div class="day-note">
      <span id="scaleInfo"></span>
      <span id="coverage"></span>
    </div>
    </section>
    <div id="dayStatus" role="status"></div>
    <details id="receipt" hidden>
      <summary><span>${t('Zdroj a vek údajov', 'Source and age')}</span> <b id="dayAge"></b></summary>
      <div id="snapshots"></div>
      <p>${t('Čas je v UTC. Prevzaté označuje čas získania odpovede z burzy. Záloha je staršia kópia po výpadku. Posledná otvorená sviečka každého trhu sa vynechá.', 'Times are UTC. Fetched is when the exchange response was retrieved. Fallback marks an earlier copy after a failed request. The last open candle is excluded for each market.')}</p>
    </details>
    <section id="hourDetail" hidden aria-label="${t('Dvojica grafov', 'Paired charts')}">
    <div class="hour-tools">
    <div class="pair-choice">
    <select id="dayAsset" aria-label="${t('Prvý trh', 'First market')}">${options(symbols)}</select>
    ${act('swap', 'swap', t('Vymeniť trhy', 'Swap markets'))}
    <select id="dayPeer" aria-label="${t('Porovnávací trh', 'Reference market')}">${options(symbols)}</select>
    </div>
    <div class="hour-jump">
    ${prev('left', t('Predchádzajúca hodina', 'Previous hour'))}<time id="hourStamp"></time>${next('right', t('Nasledujúca hodina', 'Next hour'))}</div>
    <button type="button" data-act="pair" class="outline">${icon('compare')}${t('Porovnať v grafe', 'Open comparison')}</button>
    </div>
    <div class="tapes"><section id="primaryTape"></section><section id="referenceTape"></section></div>
    <p id="pairWarning"></p>
    <button type="button" class="outline" data-act="map">${icon('back')} ${t('Späť na mapu', 'Return to map')}</button>
    <p class="grid-help" id="dayHelp">${mark} ${t('Grafy majú vlastné cenové osi. Duté telo ukazuje rast, plné pokles.', 'Each chart has its own price scale. Hollow bodies mark a rise, filled bodies a decline.')}</p>
    </section>`;
  let unit;
  let anchor = initial.asset;
  let peer = initial.compare || (anchor === 'BTC' ? 'ETH' : 'BTC');
  let date = /^\d{4}-\d{2}-\d{2}$/.test(initial.day) ? initial.day : '';
  let scale = Object.hasOwn(scales, initial.scale) ? initial.scale : 'change';
  let cursor = 23;
  let target = initial.time;
  let matrix = null;
  let pending = new Set();
  let width = 24;
  let clockStatus = '';
  const rowOf = (asset) => matrix.rows[symbols.indexOf(asset)];
  const activeCell = () => $('#dayGrid button[tabindex="0"]');
  const action = (key) => $('[data-act="' + key + '"]');

  function signed(value, percent = false) {
    if (value === null) return '—';
    const near = value !== 0 && Math.abs(value) < 0.005;
    const sign = value > 0 ? '+' : value < 0 ? '−' : '';
    return sign + (near ? '≈0' : n(Math.abs(value), 2)) + (percent ? ' %' : '');
  }
  function display(value) {
    if (scale === 'change') return signed(value);
    if (scale === 'range') return value > 0 && value < 0.005 ? '≈0' : n(value);
    if (value < 10000) return String(value);
    return value < 1e6 ? n(value / 1000, 0) + 'k' : n(value / 1e6, 0) + 'M';
  }
  const exact = (cell) =>
    [
      t('Zmena', 'Change') + ' ' + n(cell.change, 6, 2) + ' %',
      title.range + ' ' + n(cell.range, 6, 2) + ' %',
      title.trades + ' ' + n(cell.trades, 0),
    ].join(' · ');
  function legend() {
    const meter = scales[scale];
    const label = (v) => (scale === 'trades' ? String(v) : n(v, 2) + ' %');
    const first = scale === 'change' ? label(meter.edges[0]) : '0';
    const last = '≥ ' + label(meter.edges.at(-1));
    $('#dayKey').innerHTML =
      `<span>${first}</span><span class="swatches" aria-hidden="true">${meter.colours.map((c) => `<i style="background:${c}"></i>`).join('')}</span><span>${last}</span>`;
    for (const b of el.querySelectorAll('[data-scale]'))
      b.setAttribute('aria-pressed', b.dataset.scale === scale);
    $('#scaleInfo').textContent =
      description[scale] +
      '. ' +
      t('Δ 24 h potrebuje všetkých 24 sviečok.', 'Δ 24h requires all 24 candles.');
  }

  function age(doc) {
    if (!doc) return '—';
    const seconds = now() - doc.fetched;
    if (seconds < -120) return t('Čas?', 'Clock?');
    if (seconds < 60) return Math.max(seconds, 0) + ' s';
    return seconds < 3600 ? Math.floor(seconds / 60) + ' m' : Math.floor(seconds / 3600) + ' h';
  }
  function status(row) {
    if (!row.source) return pending.has(row.asset) ? labels.waiting : labels.absent;
    if (row.source.stale) return labels.fallback;
    return stale(row.source, now()) ? labels.stale : labels.fresh;
  }
  function clock() {
    if (!matrix || el.hidden) return;
    const docs = matrix.rows.filter((r) => r.source);
    const total = matrix.rows.reduce((v, r) => v + r.covered, 0);
    const ages = docs.map((r) => r.source.fetched);
    const missing = matrix.rows.filter((r) => !r.source && !pending.has(r.asset));
    const delayed = docs.filter((r) => status(r) !== labels.fresh);
    const gaps = docs.reduce((g, r) => g + 24 - r.covered, 0);
    const oldest = age({ fetched: Math.min(...ages) });
    const youngest = age({ fetched: Math.max(...ages) });
    $('#dayAge').textContent =
      (oldest === youngest ? oldest : youngest + ' – ' + oldest) + ' · ' + docs.length + '/8';
    $('#coverage').textContent = labels.available + ' · ' + total + '/192';
    const states = [];
    if (pending.size)
      states.push(t('Načítavam trhy', 'Loading markets') + ' · ' + (8 - pending.size) + '/8');
    const names = (list) => list.map((r) => r.asset).join(', ');
    if (missing.length) states.push(t('Bez odpovede', 'Unavailable') + ' · ' + names(missing));
    if (delayed.length) states.push(t('Staršie údaje', 'Older data') + ' · ' + names(delayed));
    if (gaps) states.push(t('Chýbajúce hodiny', 'Missing hours') + ' · ' + gaps);
    const note = states.join('   /   ');
    if (note !== clockStatus) {
      $('#dayStatus').textContent = note;
      clockStatus = note;
    }
    $('#dayStatus').classList.toggle('delayed', !!(delayed.length || missing.length || gaps));
    for (const row of matrix.rows) {
      const field = $('[data-age="' + row.asset + '"]');
      const value = status(row);
      const old = value !== labels.fresh;
      const label = row.source
        ? (old ? '! ' : '') + age(row.source)
        : pending.has(row.asset)
          ? '…'
          : '—';
      field.classList.toggle('overdue', old);
      if (field.textContent !== label) field.textContent = label;
      field.title = value + (row.source ? ' · ' + stamp(row.source.fetched) + ' UTC' : '');
    }
    if ($('#receipt').open) sources();
  }
  let receiptMarkup = '';
  function sources() {
    if (!matrix) return;
    const th = (v) => `<th scope="col">${v}</th>`;
    const html = `<table><thead><tr>${th(t('Trh', 'Asset'))}${th(t('Prevzaté', 'Fetched') + ' · UTC')}${th(labels.age)}${th('h')}${th(t('Stav', 'Status'))}</tr></thead>
    <tbody>${matrix.rows
      .map(
        (r) => `<tr>
      <th scope="row">${r.asset}</th>
      <td>${r.source ? dateKey(r.source.fetched) + ' ' + stamp(r.source.fetched, false) : '—'}</td>
      <td>${age(r.source)}</td>
      <td>${r.covered}/24</td>
      <td class="${status(r) === labels.fresh ? '' : 'overdue'}">${status(r)}</td></tr>`,
      )
      .join('')}</tbody></table>`;
    if (receiptMarkup !== html) {
      $('#snapshots').innerHTML = html;
      receiptMarkup = html;
    }
  }
  function fit() {
    const w = $('#dayGrid').clientWidth;
    const compact = w < 620;
    const margins = compact ? 117 : 190;
    const num = [24, 12, 8, 6, 4, 3, 2].find((k) => (w - margins) / k >= 40) || 2;
    el.classList.toggle('small-grid', compact);
    return num;
  }
  function drawGrid(refocus = false) {
    const host = $('#dayGrid');
    const hold = refocus || host.contains(document.activeElement);
    width = fit();
    const begin = Math.floor(cursor / width) * width;
    const hours = matrix.times.slice(begin, begin + width);
    $('.pager').hidden = width === 24;
    $('#visibleHours').textContent = rangeLabel(hours[0], hours.at(-1) + hour);
    action('previous').disabled = begin === 0;
    action('next').disabled = begin + width === 24;
    const previousHour = (j) => (begin + j > 0 && hourTag(hours[j]) === '00' ? 'new-day' : '');
    const columns = hours
      .map((ts, j) => {
        const k = begin + j;
        return `<th aria-colindex="${k + 2}" scope="col" class="${k === cursor ? 'is-hour' : ''} ${previousHour(j)}" title="${stamp(ts)} UTC">${hourTag(ts)}</th>`;
      })
      .join('');
    const lines = matrix.rows
      .map((row) => {
        const name = row.asset;
        const side = name === anchor ? 'at-left' : name === peer ? 'at-right' : '';
        const cells = hours
          .map((ts, j) => {
            const i = begin + j;
            const chosen = i === cursor && name === anchor;
            const cell = row.cells[i];
            const done = row.source || !pending.has(name);
            const title =
              name +
              ' / ' +
              unit +
              ' · ' +
              stamp(ts) +
              ' UTC · ' +
              (cell ? exact(cell) : done ? labels.absent : labels.waiting);
            const colour = cell ? cellColour(scale, cell[scale]) : '';
            const className = cell
              ? light(colour)
                ? 'dark-ink'
                : ''
              : done
                ? 'hatch'
                : 'empty-slot';
            const value = cell ? display(cell[scale]) : done ? '—' : '…';
            return `<td aria-colindex="${i + 2}" class="${i === cursor ? 'is-hour' : ''} ${previousHour(j)}" aria-selected="${chosen}">
          <button type="button" class="matrix-cell ${className}" data-slot="${i}" data-symbol="${name}" tabindex="${chosen ? 0 : -1}"
          aria-label="${value} · ${title}" title="${title}" style="--heat:${colour || '#25313e'}">${value}</button></td>`;
          })
          .join('');
        return `<tr class="${side}"><th aria-colindex="1" scope="row" class="sym"><div>${badge(name)}<span>${name}<small data-age="${name}"></small></span></div></th>
        ${cells}<td class="day-delta ${row.delta > 0 ? 'gain' : row.delta < 0 ? 'negative' : ''}" aria-colindex="26">${signed(row.delta)}<small>${row.covered}/24</small></td></tr>`;
      })
      .join('');
    host.innerHTML = `<table role="grid" aria-colcount="26" aria-label="${title[scale]} · ${unit} · UTC" aria-describedby="dayHelp">
      <colgroup><col class="sym-space"><col span="${width}"><col class="delta-space"></colgroup>
      <thead><tr><th scope="col" aria-colindex="1">UTC</th>${columns}<th scope="col" aria-colindex="26">Δ 24 h %</th></tr></thead><tbody>${lines}</tbody></table>`;
    clock();
    if (hold) activeCell()?.focus({ preventScroll: !refocus });
  }
  function detail() {
    const a = rowOf(anchor),
      b = rowOf(peer);
    $('#dayAsset').value = anchor;
    $('#dayPeer').value = peer;
    const ts = matrix.times[cursor];
    const hit = a.cells[cursor];
    const value = !hit ? '—' : display(hit[scale]) + (scale === 'trades' ? '' : ' %');
    $('#peekActive').textContent = anchor + ' · ' + hourTag(ts) + ':00 UTC · ' + value;
    $('#hourStamp').textContent = rangeLabel(ts, ts + hour);
    $('#hourStamp').dateTime = new Date(ts * 1000).toISOString();
    action('left').disabled = cursor === 0;
    action('right').disabled = cursor === 23;
    $('#primaryTape').innerHTML = tape(ui, matrix, a, cursor, 'a');
    $('#referenceTape').innerHTML = tape(ui, matrix, b, cursor, 'b');
    const unavailable = !a.cells[cursor] || !b.cells[cursor];
    action('pair').disabled = unavailable;
    $('#pairWarning').hidden = !unavailable;
    $('#pairWarning').textContent = unavailable
      ? t(
          'Vyber hodinu, v ktorej majú oba trhy údaje.',
          'Select an hour with data for both markets.',
        )
      : '';
  }
  function select(first, second, index, focus = false) {
    if (!matrix) return;
    target = null;
    if (first === second) second = anchor === first ? peer : anchor;
    anchor = first;
    peer = second;
    cursor = clamp(index, 23);
    drawGrid(focus);
    detail();
    onState();
  }
  function periods() {
    const latest = t('Posledných 24 h', 'Last 24 hours');
    if ($('#dayPeriod').options[1]?.value !== matrix.dates[0])
      $('#dayPeriod').innerHTML =
        `<option value="">${latest}</option>` +
        matrix.dates
          .map(
            (key) =>
              `<option value="${key}">${full.format(Date.parse(key + 'T00:00:00Z'))}</option>`,
          )
          .join('');
    $('#dayPeriod').value = matrix.date;
    action('older').disabled = matrix.date === matrix.dates.at(-1);
    action('newer').disabled = !matrix.date;
    $('#dayWindow').textContent = rangeLabel(matrix.start, matrix.end);
  }
  function redraw(docs) {
    const first = !matrix;
    try {
      matrix = makeDay(docs, unit, date);
    } catch (e) {
      if (e.message !== 'day') throw e;
      matrix = makeDay(docs, unit);
      if (!pending.size) {
        date = '';
        notify(
          t(
            'Zadaný deň je mimo dostupnej histórie. Zobrazujem posledných 24 hodín.',
            'That date is outside the available history. Showing the last 24 hours.',
          ),
        );
      }
    }
    if (target && (!pending.size || first)) {
      const k = matrix.times.indexOf(target);
      if (k >= 0) cursor = k;
      if (!pending.size) target = null;
    }
    $('#dayEmpty').hidden = true;
    $('#dayBody').hidden = $('#hourDetail').hidden = $('#receipt').hidden = false;
    periods();
    drawGrid();
    detail();
  }

  const feeds = dayFeeds({
    now,
    request,
    changed: (docs, waiting) => {
      pending = waiting;
      onBusy(!!pending.size);
      action('csv').disabled = !!pending.size || !docs.length;
      el.classList.toggle('syncing', !!pending.size);
      $('.run-line i').style.width = (8 - pending.size) * 12.5 + '%';
      if (!docs.length) {
        matrix = null;
        $('#dayBody').hidden = $('#hourDetail').hidden = $('#receipt').hidden = true;
        $('#dayEmpty').hidden = false;
        $('#dayWindow').textContent = '';
        $('#dayPeriod').innerHTML =
          `<option>${date || t('Posledných 24 h', 'Last 24 hours')}</option>`;
        $('#dayPeriod').disabled = action('older').disabled = action('newer').disabled = true;
        $('#dayStatus').textContent = clockStatus = '';
        $('#dayEmpty').innerHTML = pending.size
          ? `<span class="loader"></span>${t('Načítavam trhy', 'Loading markets')} · ${8 - pending.size}/8`
          : `<span>${t('Hodinové údaje sú nedostupné.', 'Hourly data unavailable.')}</span>
          <button type="button" class="outline" data-do="refresh">${t('Obnoviť', 'Retry')}</button>`;
        return;
      }
      $('#dayPeriod').disabled = false;
      if (!pending.size || !matrix || matrix.rows.filter((r) => r.source).length < docs.length)
        redraw(docs);
      else clock();
      if (!pending.size) onState();
    },
  });
  const switchDate = (key) => {
    date = key;
    target = null;
    redraw(matrix.rows.flatMap((r) => (r.source ? [r.source] : [])));
    onState();
  };
  function focusDetail() {
    $('#dayAsset').focus({ preventScroll: true });
    $('#hourDetail').scrollIntoView({ block: 'start' });
  }
  function openPair() {
    if (action('pair').disabled) return;
    const a = rowOf(anchor).source,
      b = rowOf(peer).source;
    onPair(a, b, matrix.times[cursor]);
  }
  $('#dayPeriod').addEventListener('change', (e) => switchDate(e.target.value));
  $('#dayAsset').addEventListener('change', (e) => select(e.target.value, peer, cursor));
  $('#dayPeer').addEventListener('change', (e) => {
    const ref = e.target.value;
    select(ref === anchor ? peer : anchor, ref, cursor);
  });
  $('#receipt').addEventListener('toggle', () => {
    if ($('#receipt').open) sources();
  });
  $('#dayGrid').addEventListener('keydown', (e) => {
    if (!matrix || !e.target.matches('[data-slot]') || e.altKey || e.metaKey) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (e.key === 'Enter') openPair();
      else focusDetail();
      return;
    }
    const a = symbols.indexOf(anchor);
    const keys = {
      ArrowLeft: [a, cursor - 1],
      ArrowRight: [a, cursor + 1],
      ArrowUp: [a - 1, cursor],
      ArrowDown: [a + 1, cursor],
      Home: [e.ctrlKey ? 0 : a, 0],
      End: [e.ctrlKey ? 7 : a, 23],
      PageUp: [a, cursor - width],
      PageDown: [a, cursor + width],
    };
    if (!Object.hasOwn(keys, e.key)) return;
    const [row, k] = keys[e.key];
    e.preventDefault();
    select(symbols[clamp(row, 7)], peer, k, true);
  });
  el.addEventListener('click', (e) => {
    const tick = e.target.closest('svg[data-tape]');
    if (tick && matrix) {
      const area = tick.getBoundingClientRect();
      select(anchor, peer, Math.floor(((e.clientX - area.left) * 24) / area.width));
      return;
    }
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.scale) {
      scale = b.dataset.scale;
      legend();
      if (matrix) drawGrid();
      onState();
      return;
    }
    if (!matrix) return;
    if (b.dataset.slot) {
      select(b.dataset.symbol, peer, Number(b.dataset.slot), true);
      return;
    }
    const step = matrix.dates.indexOf(matrix.date);
    const op = b.dataset.act;
    switch (op) {
      case 'older':
        switchDate(matrix.dates[step + 1]);
        break;
      case 'newer':
        switchDate(matrix.dates[step - 1] || '');
        break;
      case 'previous':
        select(anchor, peer, cursor - width);
        break;
      case 'next':
        select(anchor, peer, cursor + width);
        break;
      case 'left':
        select(anchor, peer, cursor - 1);
        break;
      case 'right':
        select(anchor, peer, cursor + 1);
        break;
      case 'swap':
        select(peer, anchor, cursor);
        break;
      case 'detail':
        focusDetail();
        break;
      case 'map':
        activeCell()?.focus({ preventScroll: true });
        $('#dayGrid').scrollIntoView({ block: 'center' });
        break;
      case 'pair':
        openPair();
        break;
      case 'csv':
        download(
          'Kurzovna-' +
            unit +
            '-' +
            dateKey(matrix.start) +
            '-' +
            hourTag(matrix.start) +
            'h-UTC.csv',
          dayCsv(matrix),
        );
        notify(t('CSV pripravené · 192 riadkov', 'CSV prepared · 192 rows') + ' · ' + unit);
        break;
    }
    if (b.disabled && op !== 'pair' && op !== 'csv') {
      const other = {
        older: 'newer',
        newer: 'older',
        left: 'right',
        right: 'left',
        previous: 'next',
        next: 'previous',
      }[op];
      action(other)?.focus({ preventScroll: true });
    }
  });
  new ResizeObserver(() => {
    if (matrix && !el.hidden && fit() !== width) drawGrid();
  }).observe($('#dayGrid'));
  legend();
  return {
    load(currency, seeds, force) {
      if (unit !== currency) matrix = null;
      unit = currency;
      $('#dayUnit').textContent = unit;
      return feeds.load(unit, seeds, force);
    },
    cancel() {
      feeds.cancel();
      pending = new Set();
      onBusy(false);
    },
    clock,
    route(q) {
      q.set('view', 'day');
      q.set('asset', anchor);
      q.set('compare', peer);
      q.delete('range');
      q.delete('metric');
      if (date) q.set('day', date);
      if (scale !== 'change') q.set('measure', scale);
      if (matrix && cursor !== 23) q.set('hour', String(matrix.times[cursor]));
    },
  };
}
