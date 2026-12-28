import {
  coins,
  currencies,
  ranges,
  change,
  chartWindow,
  checked,
  stale,
  checkAlerts,
  amount,
  asNumber,
  positions,
  summary,
  exportEntries,
  importEntries,
  chartCsv,
} from './model.js';
import { mountMatrix } from './matrix.js';
import { mountChart } from './chart.js';
import { matchEnds, pairedWindow, pairCsv } from './compare.js';
const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));
const root = $('#app');
const params = new URLSearchParams(location.search);
const sk = params.get('lang') !== 'en';
const t = (a, b) => (sk ? a : b);
document.documentElement.lang = t('sk', 'en');
const locale = sk ? 'sk-SK' : 'en-GB';
const paths = {
  map: 'M3 4h4v4H3zM10 4h4v4h-4zM17 4h4v4h-4zM3 11h4v4H3zM10 11h4v4h-4zM17 11h4v4h-4zM3 18h4v2H3zM10 18h4v2h-4zM17 18h4v2h-4z',
  swap: 'M3 8h18m-5-5 5 5-5 5M21 16H3m5-5-5 5 5 5',
  compare: 'M3 19V5m0 14h18M6 14l5-8 4 3 6-5M6 8l5 8 4-4 6 2',
  star: 'M12 2l3 6 7 1-5 5 1.3 7-6.3-3.5L5.7 21 7 14 2 9l7-1z',
  refresh: 'M21 5v6h-6M3 19v-6h6M3 9a9.3 9.3 0 0 1 17.5 0M21 15a9.3 9.3 0 0 1-17.5 0',
  down: 'M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5',
  line: 'M2 18l7-9 5 4 8-9',
  candle: 'M6 3v4M3 7h6v10H3zM6 17v4M18 1v6m-3 0h6v5h-6zm3 5v6',
  left: 'M14 5l-7 7 7 7',
  right: 'M10 5l7 7-7 7',
  plus: 'M4 12h16M12 4v16',
  minus: 'M4 12h16',
  up: 'M6 18 18 6m-8 0h8v8',
  fall: 'M6 6l12 12m-8 0h8v-8',
  cross: 'M6 6l12 12m0-12L6 18',
  info: 'M12 11v6m0-10v.1M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0',
  bell: 'M10 20q2 3 4 0M12 2v2m-8 13h16l-2-4V9a6 6 0 0 0-12 0v4z',
  table: 'M3 4h18v16H3zM3 10h18M10 10v10M3 15h18',
  calc: 'M5 2h14v20H5zM8 6h8m-8 5h.3m3.7 0h.3m3.7 0h.3M8 16h.3m3.7 0h.3m3.7 0h.3',
  book: 'M4 4h16v16H4zM7 8h10M7 12h6M7 16h8',
  back: 'M20 12H4m6-6-6 6 6 6',
};
const icon = (k) =>
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
  paths[k] +
  '"/></svg>';
const logo = '<img class="logo" src="./kurzovna.svg" width="36" height="36" alt="">';
const btn = (a, html, cls = '', attrs = '') =>
  '<button type="button" class="' +
  cls +
  '" data-do="' +
  a +
  '" ' +
  attrs +
  '>' +
  html +
  '</button>';
const square = (a, k, title, off = false) =>
  btn(
    a,
    icon(k),
    'square',
    'aria-label="' + title + '" title="' + title + '" ' + (off ? 'disabled' : ''),
  );
const pressed = (b) => 'aria-pressed="' + b + '"';
const now = () => Math.floor(Date.now() / 1000);
const watchKey = (a) => 'kurzovna-star-' + a;
function saved(a) {
  try {
    return localStorage.getItem(watchKey(a)) !== 'off';
  } catch {
    return true;
  }
}
const assets = Object.keys(coins);
const fav = new Set(assets.filter(saved));
const digits = (v) => (Math.abs(v) < 0.01 ? 7 : Math.abs(v) < 1 ? 5 : Math.abs(v) < 10 ? 4 : 2);
// A 24-hour board formats hundreds of values per interaction.
const formatters = new Map();
function n(v, d = 2, min = d) {
  if (!Number.isFinite(v)) return '—';
  const key = d + '/' + min;
  if (!formatters.has(key))
    formatters.set(
      key,
      new Intl.NumberFormat(locale, { minimumFractionDigits: min, maximumFractionDigits: d }),
    );
  return formatters.get(key).format(v);
}
const price = (v) => n(v, digits(v));
const raw = (n) => (Number.isFinite(n) ? n.toFixed(8).replace(/\.?0+$/, '') : '');
const percent = (value) => (value === null ? '—' : (value > 0 ? '+' : '') + n(value, 2) + ' %');
const tone = (value) => (value > 0 ? 'gain' : value < 0 ? 'loss' : '');
const sign = (value) => (value > 0 ? '+' : '') + n(value);
const badge = (a) =>
  '<span class="assetBadge" style="--symbol:' +
  coins[a][1] +
  '">' +
  { BTC: '₿', ETH: 'Ξ', SOL: '≋', DOGE: 'Ð', DOT: '●', XRP: 'X', ADA: 'A', LTC: 'Ł' }[a] +
  '</span>';
const clocks = [false, true].map(
  (date) =>
    new Intl.DateTimeFormat(locale, {
      timeZone: 'UTC',
      hourCycle: 'h23',
      ...(date ? { day: '2-digit', month: '2-digit', year: 'numeric' } : {}),
      hour: '2-digit',
      minute: '2-digit',
      second: date ? undefined : '2-digit',
    }),
);
const stamp = (time, date = true) => clocks[Number(date)].format(time * 1000);
const tickTime = (ts) =>
  new Date(ts * 1000).toLocaleString(locale, {
    timeZone: 'UTC',
    hourCycle: 'h23',
    ...(view && view.rows.at(-1)[0] - view.rows[0][0] < 86400
      ? { hour: '2-digit', minute: '2-digit' }
      : { month: 'short', day: 'numeric' }),
  });
const selection = (k, map, fallback) =>
  Object.hasOwn(map, params.get(k)) ? params.get(k) : fallback;
let asset = selection('asset', coins, 'BTC'),
  currency = selection('currency', { EUR: 1, USD: 1 }, 'EUR'),
  range = selection('range', ranges, '7D');
let compare = selection('compare', coins, '');
if (compare === asset) compare = '';
let daily = params.get('view') === 'day',
  busyDay = false;
let spotlight = !daily && compare && range === '7D' ? Number(params.get('hour')) || null : null;
let loss = compare && params.get('metric') === 'loss',
  peer = null,
  matched = null;
let mode = 'line',
  average = false,
  starsOnly = false,
  auto = true;
let market = null,
  historyData = null,
  view = null,
  count = null,
  stop = null;
let busyQuotes = false,
  busyChart = false,
  quoteError = false,
  chartError = false;
let quoteSeq = 0,
  chartSeq = 0,
  controllerA,
  controllerB,
  lastUpdate = now();
let tool = 'convert',
  alerts = [],
  entries = [],
  nextId = 1,
  selectedTable = 0;
const quote = () => market?.quotes.find((q) => q.asset === asset);
const currentSymbol = () => (currency === 'EUR' ? '€' : '$');
const assetOptions = () =>
  assets.map((a) => '<option ' + (a === asset ? 'selected' : '') + '>' + a + '</option>').join('');
function notify(text) {
  const element = $('#message');
  element.textContent = text;
  element.hidden = false;
  clearTimeout(element.timer);
  element.timer = setTimeout(() => (element.hidden = true), 5500);
}
function download(name, data) {
  const el = document.createElement('a');
  el.href = URL.createObjectURL(new Blob([data], { type: 'text/csv;charset=utf-8' }));
  el.download = name;
  document.body.appendChild(el);
  el.click();
  el.remove();
  setTimeout(() => URL.revokeObjectURL(el.href), 3000);
}
function build() {
  root.innerHTML = `<header><div class="brand">${logo}<b>Kurzovňa</b><span>Kraken / Spot</span></div>
 <div id="workspaces" role="group" aria-label="${t('Zobrazenie', 'Workspace')}">
 ${btn('workspace:chart', icon('line') + t('Trhy', 'Markets'))}
 ${btn('workspace:day', icon('map') + t('Denná mapa', 'Day map'))}
 </div><div class="trade-clock"><span id="utc-date"></span><time id="utc-clock"></time></div>
 <div class="options"><label class="auto"><input type="checkbox" id="auto" checked><span></span>${t('Obnova', 'Auto')} 60 s</label>
 <div id="currencies" class="segment" aria-label="${t('Mena', 'Currency')}" role="group"></div>
 ${square('refresh', 'refresh', t('Obnoviť údaje', 'Refresh data'))}
 ${square('about', 'info', t('Metodika a údaje', 'Methods and data'))}</div></header>
 <div id="health" role="status"></div>
 <section id="matrix" hidden aria-label="${t('Denná mapa', 'Day map')}"></section>
 <div class="desk-summary" id="breadth" hidden></div>
 <div class="workbench"><aside>
  <div class="listTitle"><h2>${t('Trhy', 'Markets')}</h2>${btn('stars', icon('star') + t('Sledované', 'Watchlist'), 'watch', pressed(false))}</div>
  <div class="quoteTitles"><span>${t('Aktívum', 'Asset')}</span><span>${t('Cena', 'Last')} · <strong id="quoteUnit"></strong></span><span>${t('Dnes', 'Today')}</span></div>
  <div id="quotes"></div>
  <div class="feedTime" id="feedTime"></div>
 </aside>
 <section class="plotBox" aria-label="${t('Cenový graf', 'Market chart')}">
 <div id="pair"></div>
 <div class="toolbar"><div class="segment" role="group" id="ranges" aria-label="${t('Obdobie', 'Period')}"></div><div class="modes">
 ${btn('compare', icon('compare') + '<span>' + t('Porovnať', 'Compare') + '</span>', 'compare', pressed(false))}
 ${btn('average', 'SMA 20', 'sma', pressed(false))}
 <div class="segment" id="styles" role="group" aria-label="${t('Graf', 'Plot')}">${btn('mode:line', icon('line'), '', 'aria-label="' + t('Čiara', 'Line') + '" ' + pressed(true))}${btn('mode:candle', icon('candle'), '', 'aria-label="' + t('Sviečky', 'Candles') + '" ' + pressed(false))}</div>
 </div></div>
 <div id="pairTools" hidden>
 <div class="refs"><span class="ref-1" id="assetA"></span><span class="ref-2"><select id="assetB" aria-label="${t('Druhý trh', 'Second market')}">${assetOptions()}</select></span></div>
 <div class="segment" role="group" aria-label="${t('Metrika', 'Metric')}">${btn('metric:index', t('Index', 'Index'))}${btn('metric:loss', t('Pokles', 'Drawdown'))}</div>
 <span id="axisTitle"></span>
 </div>
 <div class="inspector" id="inspect" aria-live="off"></div>
 <div class="plot"><canvas id="graph" tabindex="0" role="img" aria-label="${t('Graf v UTC. Šípky vyberú sviečku. Home a End prejdú na okraje. Dáta nájdeš aj v tabuľke.', 'UTC chart. Arrow keys select a candle. Home and End go to the edges. Data is also available as a table.')}"></canvas><div id="overlay"></div></div>
 <div class="chartFoot"><div class="chartMove"></div><div class="exports">${btn('table', icon('table') + t('Tabuľka', 'Table'))}${btn('csv', icon('down') + 'CSV')}</div></div>
 <div id="historyTime"></div><dl class="stats" id="stats"></dl><p id="pairNote" hidden></p></section>
 </div>
 <section class="tools">
 <div class="toolHeader" role="group" aria-label="${t('Nástroje', 'Tools')}">${[
   ['convert', 'calc', t('Prepočet', 'Convert')],
   ['positions', 'book', t('Modelové pozície', 'Model positions')],
   ['alerts', 'bell', t('Upozornenia', 'Alerts')],
 ]
   .map(([k, i, label]) =>
     btn(
       'tool:' + k,
       icon(i) + label + (k === 'alerts' ? '<span id="alertCount"></span>' : ''),
       '',
       pressed(tool === k),
     ),
   )
   .join('')}</div>
 <div id="tool"></div></section>
 <footer><span>${t('Verejné údaje', 'Public data')} · <a href="https://docs.kraken.com/api-reference/market-data/get-ticker-information" target="_blank" rel="noopener">Kraken</a> · ${t('Čas je v UTC.', 'All times UTC.')}</span>
 <span>${t('Bez pripojenia peňaženky alebo zadávania pokynov.', 'No wallet access or order placement.')}</span></footer>
 <div id="message" hidden role="status"></div>`;
}
function updateLink() {
  const q = new URLSearchParams({ lang: t('sk', 'en'), asset, currency, range });
  if (compare) {
    q.set('compare', compare);
    if (loss) q.set('metric', 'loss');
  }
  if (daily) dayView.route(q);
  else if (compare && spotlight) q.set('hour', String(spotlight));
  history.replaceState(null, '', '?' + q);
}
function workspaces() {
  $('#matrix').hidden = !daily;
  $('.workbench').hidden = $('.tools').hidden = daily;
  $('#breadth').hidden = daily || !market;
  $('[data-do="workspace:day"]').setAttribute('aria-pressed', daily);
  $('[data-do="workspace:chart"]').setAttribute('aria-pressed', !daily);
}
function tabs() {
  workspaces();
  paintModes();
  $('#currencies').innerHTML = currencies
    .map((s) => btn('currency:' + s, s, '', pressed(s === currency)))
    .join('');
  $('#ranges').innerHTML = Object.keys(ranges)
    .map((r) => btn('range:' + r, r === '1Y' ? t('1R', '1Y') : r, '', pressed(r === range)))
    .join('');
  all('#styles button').forEach((el) =>
    el.setAttribute('aria-pressed', el.dataset.do === 'mode:' + mode),
  );
  $('[data-do=average]').setAttribute('aria-pressed', average);
  $('[data-do=stars]').setAttribute('aria-pressed', starsOnly);
}
function paintModes() {
  const joined = !!compare;
  root.classList.toggle('paired', joined);
  $('#pairTools').hidden = !joined;
  $('#styles').hidden = $('[data-do=average]').hidden = joined;
  $('[data-do=compare]').setAttribute('aria-pressed', joined);
  $('[data-do=compare] span').textContent = joined
    ? t('Jeden trh', 'Single market')
    : t('Porovnať', 'Compare');
  $('[data-do="metric:index"]').setAttribute('aria-pressed', !loss);
  $('[data-do="metric:loss"]').setAttribute('aria-pressed', loss);
  $('#assetA').textContent = asset;
  const selector = $('#assetB');
  for (const opt of selector.options) opt.disabled = opt.value === asset;
  selector.value = compare;
  $('#axisTitle').textContent = loss
    ? t('Od priebežného maxima', 'Below running peak')
    : t('Prvá záverečná cena = 100', 'First shared close = 100');
}
function pairStats() {
  if (!compare || !view || !peer) return;
  const first = view.rows[0][0],
    last = view.rows.at(-1)[0];
  const elapsed = t('Zmena od začiatku výberu', 'Window change'),
    dd = t('Najhlbší pokles od maxima', 'Largest decline from peak');
  const field = (title, value) => '<div><dt>' + title + '</dt><dd>' + value + '</dd></div>';
  $('#stats').innerHTML =
    field(asset + ' · ' + t('zmena', 'change'), percent(view.gain[0])) +
    field(compare + ' · ' + t('zmena', 'change'), percent(view.gain[1])) +
    field(asset + ' · ' + dd, percent(view.worst[0])) +
    field(compare + ' · ' + dd, percent(view.worst[1]));
  $('#stats').setAttribute('aria-label', elapsed + ' / ' + dd);
  const gap = view.missing ? ' · ' + t('chýbajúce', 'missing') + ' ' + view.missing : '';
  $('#historyTime').innerHTML =
    '<span>' +
    historyData.interval +
    ' min · ' +
    view.rows.length +
    ' ' +
    t('spoločných intervalov', 'paired closes') +
    gap +
    '</span>' +
    '<span>' +
    stamp(first) +
    ' – ' +
    stamp(last) +
    ' UTC</span>';
  $('#pairNote').textContent =
    t(
      'Len dokončené intervaly. Čas udáva začiatok. Prevzaté',
      'Completed intervals only. Times show starts. Fetched',
    ) +
    ' ' +
    asset +
    ' ' +
    stamp(historyData.fetched, false) +
    ' / ' +
    compare +
    ' ' +
    stamp(peer.fetched, false) +
    ' UTC.';
}
function inspectPair(i) {
  const r = view.rows.at(i),
    time = stamp(r[0]) + ' UTC';
  const point = (key, side) =>
    '<span class="ref-' +
    side +
    '"><b>' +
    key +
    '</b> ' +
    price(r[side]) +
    ' ' +
    currency +
    ' · ' +
    (loss ? percent(r[side + 4]) : n(r[side + 2])) +
    '</span>';
  $('#inspect').innerHTML = '<time>' + time + '</time>' + point(asset, 1) + point(compare, 2);
  $('#graph').setAttribute(
    'aria-label',
    $('#axisTitle').textContent +
      '. ' +
      $('#inspect').innerText.replaceAll('\n', ', ') +
      '. ' +
      t('Na presun použi šípky.', 'Use arrow keys to inspect.'),
  );
}
function setReference(other) {
  if (other === asset || other === compare || (other && !Object.hasOwn(coins, other))) return;
  compare = other;
  spotlight = null;
  loss = false;
  getHistory(true);
  updateLink();
  tabs();
  quotes();
  hero();
  health();
}
function locationRail(q, full = false) {
  if (!q || q.high24 <= q.low24) return '';
  const position = ((q.price - q.low24) / (q.high24 - q.low24)) * 100;
  const caption = t(
    'Posledná cena medzi minimom a maximom za 24 h',
    'Last price between 24h low and high',
  );
  const label = caption + ' · ' + price(q.low24) + ' – ' + price(q.high24) + ' ' + currency;
  const rail = `<span class="rail" title="${label}" aria-label="${label}" role="img"><i style="left:${Math.min(100, Math.max(0, position))}%"></i></span>`;
  if (!full) return rail;
  return `<div class="quote-scale"><div><span>${price(q.low24)}</span><b>24 h</b><span>${price(q.high24)}</span></div>${rail}</div>`;
}
function quotes() {
  overview();
  const focused = $('#quotes')?.contains(document.activeElement)
    ? document.activeElement?.dataset.do
    : null;
  const list = assets.filter((a) => !starsOnly || fav.has(a));
  $('#quoteUnit').textContent = currency;
  $('#quotes').innerHTML =
    list
      .map((a) => {
        const q = market?.quotes.find((v) => v.asset === a),
          delta = q ? change(q.price, q.open) : null;
        return `<div class="quote ${a === asset ? 'selected' : a === compare ? 'benchmark' : ''}">
 ${btn('star:' + a, icon('star'), 'star', pressed(fav.has(a)) + ' aria-label="' + t('Sledovať', 'Watch') + ' ' + a + '"')}
 ${btn('asset:' + a, badge(a) + '<span class="coinName"><b>' + a + '</b><small>' + coins[a][0] + '</small></span><span class="last">' + (q ? price(q.price) : '—') + locationRail(q) + '</span><span class="percent ' + tone(delta) + '">' + percent(delta) + '</span>', 'row', pressed(a === asset))}</div>`;
      })
      .join('') ||
    '<p class="empty">' +
      t(
        'Vyber hviezdičku pri aktíve a pridaj ho medzi sledované.',
        'Select a star in All markets to follow an asset.',
      ) +
      '</p>' +
      btn('stars', t('Všetky trhy', 'All markets'), 'textlink');
  if (focused)
    all('#quotes button')
      .find((b) => b.dataset.do === focused)
      ?.focus({ preventScroll: true });
  $('#feedTime').innerHTML =
    '<span class="signal ' +
    (stale(market, now()) || quoteError ? 'delayed' : '') +
    '"></span>' +
    (market
      ? t('Prevzaté', 'Fetched') +
        ' ' +
        stamp(market.fetched, false) +
        ' UTC' +
        ' <span id="feedAge"></span>'
      : quoteError
        ? t('Zdroj nedostupný', 'Source unavailable')
        : t('Načítavam', 'Loading'));
}
function hero() {
  const q = quote(),
    d = q ? change(q.price, q.open) : null;
  $('#pair').innerHTML =
    `<div class="pairTitle">${badge(asset)}<div><h1>${coins[asset][0]} <small>${asset} / ${currency}</small></h1>
 <p class="bigPrice">${q ? price(q.price) : '—'} <span>${currentSymbol()}</span></p></div></div>
 ${locationRail(q, true)}
 <div class="daily"><strong class="${tone(d)}">${d !== null ? icon(d >= 0 ? 'up' : 'fall') : ''}${percent(d)}</strong><small>${t('od 00:00 UTC', 'since 00:00 UTC')}</small></div>`;
  if (compare) {
    pairStats();
    return;
  }
  $('#stats').removeAttribute('aria-label');
  const item = (k, v) => '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>';
  $('#stats').innerHTML =
    item(t('Minimum · 24 h', 'Low · 24h'), price(q?.low24)) +
    item(t('Maximum · 24 h', 'High · 24h'), price(q?.high24)) +
    item(t('Objem · 24 h', 'Volume · 24h'), (q ? n(q.volume24, 2, 0) : '—') + ' ' + asset) +
    item(t('Nákup / predaj', 'Bid / ask'), price(q?.bid) + ' / ' + price(q?.ask));
}
function inspect(index) {
  const row = view?.rows.at(index);
  if (!row) return;
  if (compare) return inspectPair(index);
  const i = index === -1 ? view.rows.length - 1 : index;
  const isOpen = view.provisional && i === view.rows.length - 1;
  const value = (k, v) => '<span>' + k + ' <b>' + v + '</b></span>';
  const time = stamp(row[0]) + ' UTC';
  const text =
    '<time>' +
    time +
    '</time>' +
    value('O', price(row[1])) +
    value('H', price(row[2])) +
    value('L', price(row[3])) +
    value('C', price(row[4])) +
    value('V', n(row[5], 3, 0)) +
    (average ? value('SMA', price(view.sma[i])) : '') +
    (isOpen ? '<em>' + t('Otvorená', 'Open') + '</em>' : '');
  $('#inspect').innerHTML = text;
  $('#graph').setAttribute(
    'aria-label',
    $('#inspect').innerText.replaceAll('\n', ', ') +
      '. ' +
      t('Na presun použi šípky.', 'Use arrow keys to inspect.'),
  );
}
build();
const chart = mountChart($('#graph'), inspect);
const dayView = mountMatrix(
  $('#matrix'),
  {
    t,
    locale,
    icon,
    n,
    price,
    badge,
    stamp,
    now,
    request,
    download,
    notify,
    onBusy(busy) {
      busyDay = busy;
      health();
    },
    onState: updateLink,
    onPair: inspectDay,
  },
  {
    asset,
    compare,
    day: params.get('day'),
    scale: params.get('measure'),
    time: Number(params.get('hour')),
  },
);

function positionPair() {
  if (!spotlight || !matched) return;
  const slot = matched.findIndex((r) => r[0] === spotlight);
  if (slot < 0) {
    spotlight = null;
    notify(t('Zadaná hodina už nemá spoločné údaje.', 'No shared data for that hour.'));
    updateLink();
    return;
  }
  const span = ranges[range][1];
  stop = Math.max(
    Math.min(span, matched.length),
    Math.min(matched.length, slot + Math.floor(span / 2)),
  );
}
function inspectDay(a, b, ts) {
  const overlap = matchEnds(a, b);
  if (overlap.length < 2) {
    notify(
      t(
        'Na porovnanie treba aspoň dve spoločné hodiny.',
        'A comparison needs at least two shared hours.',
      ),
    );
    return;
  }
  dayView.cancel();
  daily = false;
  historyData = a;
  peer = b;
  asset = a.asset;
  compare = b.asset;
  loss = false;
  range = '7D';
  matched = overlap;
  count = stop = null;
  spotlight = ts;
  positionPair();
  chartError = false;
  view = null;
  tabs();
  quotes();
  hero();
  drawTool();
  plot();
  health();
  updateLink();
  $('#graph').focus({ preventScroll: true });
  $('.plotBox').scrollIntoView({ block: 'start' });
}
function workspace(value) {
  if (value === daily) return;
  daily = value;
  workspaces();
  if (daily) {
    chartSeq++;
    controllerB?.abort();
    busyChart = false;
    dayView.load(currency, [historyData, peer], false);
  } else {
    dayView.cancel();
    if (!historyData || stale(historyData, now()) || (peer && stale(peer, now()))) getHistory();
    else plot();
  }
  health();
  updateLink();
}

function plot() {
  const canvas = $('#graph'),
    loading = $('#overlay');
  view = compare
    ? matched
      ? pairedWindow(matched, range, stop ?? undefined, count ?? undefined)
      : null
    : historyData
      ? chartWindow(historyData.candles, range, stop ?? undefined, count ?? undefined)
      : null;
  canvas.hidden = !view;
  loading.hidden = !!view;
  $('#pairNote').hidden = !(compare && view);
  $('#stats').hidden = !!(compare && !view);
  if (view) {
    chart.update({
      view,
      mode,
      average,
      price,
      time: tickTime,
      paired: !!compare,
      loss,
      n,
      spotlight,
    });
    if (compare) pairStats();
    else {
      const step = historyData.interval;
      $('#historyTime').innerHTML =
        '<span>' +
        step +
        ' min · ' +
        view.rows.length +
        ' ' +
        t('intervalov', 'bars') +
        '</span><span class="' +
        tone(view.delta) +
        '">' +
        t('Výber', 'Window') +
        ' ' +
        percent(view.delta) +
        '</span><span>' +
        t('Graf načítaný', 'Chart fetched') +
        ' ' +
        stamp(historyData.fetched, false) +
        ' UTC</span>';
    }
  } else {
    $('#inspect').textContent = '';
    $('#historyTime').textContent = '';
    loading.innerHTML = busyChart
      ? '<div class="loader"></div>' + t('Načítavam graf', 'Loading data')
      : t('História sa nenačítala.', 'History unavailable.') +
        btn('refresh', t('Skúsiť znova', 'Try again'), 'outline');
  }
  $('.chartMove').innerHTML =
    square('past', 'left', t('Staršie obdobie', 'Earlier'), !view || view.start === 0) +
    square(
      'future',
      'right',
      t('Novšie obdobie', 'Later'),
      !view || (compare ? view.caughtUp : view.provisional),
    ) +
    square('in', 'plus', t('Priblížiť', 'Zoom in'), !view || view.rows.length <= 12) +
    square(
      'out',
      'minus',
      t('Oddialiť', 'Zoom out'),
      !view || view.rows.length >= (matched || historyData?.candles)?.length,
    ) +
    btn(
      'reset',
      t('Obnoviť rozsah', 'Reset'),
      '',
      'aria-label="' + t('Obnoviť rozsah', 'Reset') + '" ' + (!view ? 'disabled' : ''),
    );
  all('.exports button').forEach((el) => (el.disabled = !view));
}
function tickerAge() {
  const tag = $('#feedAge');
  if (tag && market) {
    const sec = Math.max(0, now() - market.fetched);
    tag.textContent = '· ' + (sec < 60 ? sec + ' s' : Math.floor(sec / 60) + ' m');
  }
}
function health() {
  const el = $('#health');
  const issues = [];
  if (quoteError || (market && stale(market, now())))
    issues.push(
      market
        ? t('Prehľad cien je neaktuálny.', 'Price list is out of date.')
        : t('Ceny nie sú dostupné.', 'Prices unavailable.'),
    );
  if (
    !daily &&
    (chartError || (historyData && stale(historyData, now())) || (peer && stale(peer, now())))
  )
    issues.push(
      historyData
        ? t('Graf zobrazuje staršie údaje.', 'The chart shows earlier data.')
        : t('Graf nie je dostupný.', 'Chart unavailable.'),
    );
  el.hidden = !issues.length;
  if (issues.length && el.dataset.problem !== issues.join(' ')) {
    el.dataset.problem = issues.join(' ');
    el.innerHTML =
      icon('info') +
      '<span>' +
      issues.join(' ') +
      ' ' +
      t('Skontroluj čas prevzatia.', 'Check retrieval times.') +
      '</span>' +
      btn('refresh', t('Obnoviť', 'Retry'));
  }
  const working = busyQuotes || busyChart || busyDay;
  root.setAttribute('aria-busy', String(working));
  tickerAge();
  const signal = $('#feedTime .signal');
  signal?.classList.toggle('delayed', !!(stale(market, now()) || quoteError));
  const b = $('header [data-do=refresh]');
  b.disabled = working;
  b.classList.toggle('loadingNow', b.disabled);
}
async function request(query, signal) {
  const r = await fetch('/api/market?' + query, { credentials: 'omit', cache: 'no-store', signal });
  if (!r.ok) throw Error('http');
  return await r.json();
}
function runAlerts() {
  if (!market || quoteError) return;
  const prev = alerts;
  alerts = checkAlerts(alerts, market, now());
  for (const item of alerts)
    if (item.hit && !prev.find((a) => a.id === item.id)?.hit)
      notify(
        t('Dosiahnutá hranica', 'Threshold reached') +
          ' · ' +
          item.asset +
          ' ' +
          price(item.hit.price) +
          ' ' +
          item.currency,
      );
  $('#alertCount').textContent = alerts.filter((a) => a.hit).length || '';
}
async function getQuotes() {
  const seq = ++quoteSeq,
    unit = currency;
  controllerA?.abort();
  controllerA = new AbortController();
  const controller = controllerA;
  const timer = setTimeout(() => controller.abort(), 15800);
  busyQuotes = true;
  health();
  try {
    const value = checked(await request('currency=' + unit, controller.signal), unit);
    if (seq !== quoteSeq) return;
    market = value;
    quoteError = false;
    runAlerts();
  } catch {
    if (seq === quoteSeq) quoteError = true;
  } finally {
    clearTimeout(timer);
    if (seq === quoteSeq) {
      busyQuotes = false;
      quotes();
      hero();
      health();
      updateToolValues();
    }
  }
}
async function getHistory(reset = false) {
  const seq = ++chartSeq,
    unit = currency,
    symbol = asset,
    other = compare,
    interval = ranges[range][0];
  controllerB?.abort();
  controllerB = new AbortController();
  const controller = controllerB;
  const timer = setTimeout(() => controller.abort(), 15800);
  if (reset) {
    historyData = peer = matched = null;
    count = stop = null;
    chartError = false;
  }
  busyChart = true;
  health();
  if (!historyData) plot();
  const get = async (a) =>
    checked(
      await request(
        'currency=' + unit + '&asset=' + a + '&interval=' + interval,
        controller.signal,
      ),
      unit,
      a,
      interval,
    );
  try {
    // Replace both snapshots atomically. Never mix a new feed with an old or switched one.
    const [value, nextPeer] = await Promise.all([get(symbol), other ? get(other) : null]);
    if (seq !== chartSeq) return;
    const matches = nextPeer ? matchEnds(value, nextPeer) : null;
    if (matches && matches.length < 2) throw Error('overlap');
    if (stop !== null && historyData) {
      const end = (matched || historyData.candles)[stop - 1]?.[0];
      const location = (matches || value.candles).findIndex((r) => r[0] === end);
      stop = location < 0 ? null : location + 1;
    }
    historyData = value;
    peer = nextPeer;
    matched = matches;
    positionPair();
    chartError = false;
  } catch {
    controller.abort();
    if (seq === chartSeq) chartError = true;
  } finally {
    clearTimeout(timer);
    if (seq === chartSeq) {
      busyChart = false;
      plot();
      health();
    }
  }
}
async function refresh() {
  if (busyQuotes || busyChart || busyDay) return;
  lastUpdate = now();
  await Promise.all([
    getQuotes(),
    daily ? dayView.load(currency, [historyData, peer]) : getHistory(),
  ]);
}
function switchSelection(key, v) {
  const unitChanged = key === 'currency',
    symbolChange = key === 'asset';
  if (unitChanged) {
    if (v === currency) return;
    currency = v;
    market = null;
    quoteError = false;
    lastUpdate = now();
    getQuotes();
  }
  if (symbolChange) {
    if (v === compare) compare = asset;
    asset = v;
  }
  if (key === 'range') range = v;
  count = null;
  stop = null;
  spotlight = null;
  if (daily && unitChanged) {
    historyData = peer = matched = view = null;
    chartError = false;
    dayView.load(currency);
  } else if (unitChanged || symbolChange || historyData?.interval !== ranges[range][0])
    getHistory(true);
  else plot();
  updateLink();
  tabs();
  quotes();
  hero();
  health();
  if (unitChanged || symbolChange) drawTool();
}
function notice() {
  return t(
    'Modelové údaje zostávajú v pamäti otvorenej stránky. Obnovením stránky sa stratia.',
    'Model data stays in this tab’s memory. Reloading clears it.',
  );
}
function drawTool() {
  all('[data-do^="tool:"]').forEach((el) =>
    el.setAttribute('aria-pressed', el.dataset.do === 'tool:' + tool),
  );
  const pane = $('#tool');
  if (tool === 'convert') {
    pane.innerHTML = `<div class="converter">
  <label>${t('Množstvo', 'Quantity')}<div><input id="qty" value="1" inputmode="decimal" maxlength="19" autocomplete="off"><span>${asset}</span></div></label>
  ${icon('right')}
  <div class="conversion"><span>${t('Hodnota pri poslednej cene', 'Value at the last price')}</span><strong id="value">—</strong></div>
  <p>${t('Prepočet bez poplatkov. Na zmenu aktíva použi zoznam trhov.', 'Excludes fees. Select a market to switch assets.')}</p>
  </div>`;
  } else if (tool === 'positions') {
    pane.innerHTML = `<div class="bookTop"><div><h2>${t('Modelové pozície', 'Model positions')} · ${currency}</h2><p>${notice()}</p></div><div class="toolsActions">${btn('entry', icon('plus') + t('Pridať operáciu', 'Add entry'), 'accent')}${btn('import', t('Import CSV', 'Import CSV'), 'outline')}${btn('ledger', icon('down') + 'CSV', 'outline')}${btn('undo', icon('back') + t('Späť', 'Undo'), 'outline')}<input type="file" id="upload" accept=".csv,text/csv" hidden></div></div><div id="book"></div>`;
  } else {
    pane.innerHTML = `<div class="bookTop"><div><h2>${t('Cenové hranice', 'Price thresholds')}</h2><p>${t('Kontrola pri každom úspešnom obnovení cien v aktívnej mene. Upozornenie vidíš iba v tejto karte.', 'Checked on each successful price refresh in the selected currency. Alerts appear only in this tab.')}</p></div>${btn('newAlert', icon('bell') + t('Nastaviť hranicu', 'Set threshold'), 'accent')}</div><div id="alerts"></div>`;
  }
  updateToolValues();
}
function updateToolValues() {
  if (tool === 'convert') {
    try {
      const qty = asNumber(amount($('#qty').value, true));
      $('#value').textContent = quote() ? n(qty * quote().price) + ' ' + currency : '—';
    } catch {
      $('#value').textContent = t('Zadaj množstvo', 'Enter a quantity');
    }
  } else if (tool === 'positions') {
    $('[data-do=ledger]').disabled = !entries.length;
    $('[data-do=undo]').disabled = !entries.length;
    $('[data-do=entry]').disabled = entries.length >= 200;
    const book = $('#book'),
      showEntries = book.querySelector('details')?.open,
      left = book.querySelector('.scroll')?.scrollLeft || 0;
    if (!entries.length) {
      book.innerHTML =
        '<p class="empty">' +
        t(
          'Pridaj skúšobný nákup alebo načítaj svoj export. Každá mena má vlastný súčet.',
          'Add a sample purchase or import an export. Each currency is tracked separately.',
        ) +
        '</p>';
      return;
    }
    const ledger = positions(entries, currency),
      s = market ? summary(entries, market) : null;
    book.innerHTML = `<div class="balance">
  <div><small>${t('Hodnota', 'Value')}</small><strong>${n(s?.value)} ${currency}</strong></div>
  <div><small>${t('Otvorený výsledok', 'Unrealised')}</small><strong class="${tone(s?.open)}">${sign(s?.open)}</strong></div>
  <div><small>${t('Uzavretý výsledok', 'Realised')}</small><strong>${sign(ledger.reduce((a, b) => a + b.closed, 0))}</strong></div>
  </div>
  <div class="scroll" tabindex="0"><table><thead><tr>${[t('Aktívum', 'Asset'), t('Množstvo', 'Units'), t('Priemerná cena', 'Avg. price'), t('Náklady', 'Cost'), t('Hodnota', 'Value'), t('Otvorený výsledok', 'Unrealised')].map((x) => '<th>' + x + '</th>').join('')}</tr></thead>
  <tbody>${(s?.rows || ledger).map((row) => '<tr><th>' + row.asset + '</th><td>' + n(row.units, 8, 0) + '</td><td>' + price(row.average) + '</td><td>' + n(row.cost) + '</td><td>' + n(row.value) + '</td><td class="' + tone(row.open) + '">' + sign(row.open) + '</td></tr>').join('')}</tbody></table></div>
  <p>${t('Priemer vrátane nákupných poplatkov. Uzavretý výsledok zahŕňa poplatok za predaj. Späť vráti poslednú operáciu v oboch menách.', 'Weighted average includes purchase fees. Realised results include sale fees. Undo reverts the latest entry across both currencies.')}</p>
  <details ${showEntries ? 'open' : ''}><summary>${t('Operácie vo všetkých menách', 'All entries')} · ${entries.length}</summary>${entries.map((r, i) => '<div class="entry"><span>' + (i + 1) + ' · ' + (r.side === 'buy' ? t('Nákup', 'Buy') : t('Predaj', 'Sell')) + '</span><b>' + r.asset + ' ' + n(Number(r.qty), 8, 0) + '</b><span>' + n(Number(r.price), 8, 0) + ' ' + r.currency + '</span><small>' + t('Poplatok', 'Fee') + ' ' + n(Number(r.fee), 8, 0) + '</small></div>').join('')}</details>`;
    book.querySelector('.scroll').scrollLeft = left;
  } else {
    $('[data-do=newAlert]').disabled = alerts.length >= 24;
    $('#alerts').innerHTML =
      alerts
        .map(
          (a) =>
            '<div class="alertRow"><b>' +
            a.asset +
            ' / ' +
            a.currency +
            '</b><span>' +
            (a.above ? '≥ ' : '≤ ') +
            n(a.target, 8, 0) +
            '</span><small>' +
            (a.hit
              ? t('Dosiahnuté', 'Reached') + ' ' + stamp(a.hit.at) + ' UTC · ' + price(a.hit.price)
              : a.currency === currency
                ? t('Čaká na cenu', 'Waiting')
                : t('Iná mena', 'Other currency')) +
            '</small>' +
            square('cancel:' + a.id, 'cross', t('Zrušiť hranicu', 'Cancel threshold')) +
            '</div>',
        )
        .join('') ||
      '<p class="empty">' + t('Žiadne aktívne upozornenia.', 'No active alerts.') + '</p>';
  }
}

// The portfolio expands an embedded document to content height. Centre a
// native modal in the *visible* slice, including when its frame is taller
// than the window. An opaque cross-origin frame simply uses native layout.
function fitDialog(d) {
  const frame = window.frameElement;
  if (!frame || !frame.isConnected) return;
  const sync = () => {
    const height = parent.innerHeight;
    const frameY = frame.getBoundingClientRect().top;
    const start = Math.max(0, -frameY),
      end = Math.min(innerHeight, height - frameY);
    const visible = end - start;
    if (visible < 210) return;
    d.style.maxHeight = Math.min(740, visible - 24) + 'px';
    d.style.margin = '0 auto';
    d.style.bottom = 'auto';
    d.style.top = start + Math.max(12, (visible - d.getBoundingClientRect().height) / 2) + 'px';
  };
  const watch = new ResizeObserver(sync);
  watch.observe(d);
  sync();
  parent.addEventListener('scroll', sync, { passive: true });
  parent.addEventListener('resize', sync);
  d.addEventListener(
    'close',
    () => {
      watch.disconnect();
      parent.removeEventListener('scroll', sync);
      parent.removeEventListener('resize', sync);
    },
    { once: true },
  );
}
function modal(title, body, wide = false) {
  const d = document.createElement('dialog');
  d.setAttribute('aria-labelledby', 'modalHeading');
  d.className = wide ? 'wide' : '';
  d.innerHTML =
    '<div class="modalTitle"><h2 id="modalHeading">' +
    title +
    '</h2>' +
    square('close', 'cross', t('Zavrieť', 'Close')) +
    '</div>' +
    body;
  document.body.appendChild(d);
  d.addEventListener('close', () => d.remove(), { once: true });
  d.showModal();
  fitDialog(d);
  return d;
}
function explain() {
  modal(
    t('Ako čítať údaje', 'Reading the data'),
    `
 <p>${t('Verejné spotové trhy burzy Kraken. Dnešná zmena porovnáva poslednú cenu s otváracou cenou od polnoci UTC. Minimum, maximum a objem pokrývajú posledných 24 hodín.', 'Public spot markets from Kraken. Today’s change compares the last price to the opening price since midnight UTC. Low, high and volume cover the last 24 hours.')}</p>
 <p>${t('Každá sviečka ukazuje otváraciu cenu, maximum, minimum a záverečnú cenu (O, H, L, C). Stĺpce pod grafom ukazujú zobchodované množstvo aktíva (V). Posledný interval sa ešte mení.', 'Each candle shows the open, high, low and close (O, H, L, C). The bars below the chart show volume in units of the asset (V). The last interval is still changing.')}</p>
 <p>${t('SMA 20 je jednoduchý priemer 20 po sebe idúcich záverečných cien vrátane vybranej sviečky. Zmena výberu porovnáva začiatok prvej a koniec poslednej zobrazenej sviečky.', 'SMA 20 averages 20 consecutive closes through the selected bar. Window change compares the first visible open with the last visible close.')}</p>
 <p>${t('Porovnanie používa len spoločné uzavreté intervaly. Záverečná cena prvého z nich má index 100. Pokles je percentuálna vzdialenosť od najvyššej záverečnej ceny dosiahnutej od začiatku výberu. Zmena výrezu zmení aj základ. Medzery ostávajú prázdne.', 'A comparison uses shared completed intervals. The first matching close equals 100. Drawdown is the percentage below the highest close so far in the visible window. Zooming resets this base. Gaps stay empty.')}</p>
 <p>${t('Denná mapa porovnáva posledných 24 uzavretých hodín alebo vybraný celý deň UTC. Čas udáva začiatok hodiny. Zmena je rozdiel záverečnej a otváracej ceny delený otváracou cenou. Rozpätie porovnáva rozdiel maxima a minima s otváracou cenou. Obchody ukazujú počet transakcií. Šrafovanie značí chýbajúcu hodinu. Znak ≈0 označuje nenulovú hodnotu pod 0,005 %.', 'The day map covers the last 24 closed hours or a complete UTC day. Times show hour starts. Change is close minus open, divided by open. Range is high minus low, divided by open. Trades counts transactions. Hatching marks a missing hour. The ≈0 symbol indicates a nonzero magnitude below 0.005%.')}</p>
 <p>${t('Cena na úsečke v zozname trhov ukazuje polohu poslednej ceny medzi minimom a maximom za posledných 24 hodín. V mape sa Δ 24 h počíta z prvého otvorenia a posledného uzavretia iba pri úplných údajoch. Pri rovnakom okne môže mať index dvojice iný začiatok, pretože používa prvú spoločnú záverečnú cenu.', 'The line under each market price places the last price between the 24-hour low and high. The map shows Δ 24h from the first open to the last close only with full coverage. The two-market index starts from the first shared close, so its baseline can differ.')}</p>
 <p>${t('Aktívna karta žiada nové údaje každú minútu. Vyrovnávacia pamäť drží ceny 45 sekúnd, grafy podľa intervalu 1, 3 alebo 10 minút. Pri výpadku môže byť označená záložná kópia stará najviac hodinu. Upozornenia preskočia zastarané ceny.', 'An active tab requests updates every minute. Prices are cached for 45 seconds. Charts are cached for 1, 3 or 10 minutes depending on the interval. A flagged fallback can be up to an hour old during an outage. Alerts skip stale prices.')}</p>
 <p>${t('Hviezdičky sa ukladajú v tomto prehliadači. Skúšobné operácie a upozornenia ostávajú do obnovenia stránky iba v tejto karte. Výpočty sú orientačné. Aplikácia neposkytuje investičné odporúčania.', 'Watchlist stars are stored in this browser. Model entries and alerts remain only in this tab until reload. Estimates are illustrative. This app provides no investment advice.')}</p>
 <p><a href="https://docs.kraken.com/api-reference/market-data/get-ticker-information" target="_blank" rel="noopener">Kraken · Ticker ↗</a> &nbsp; <a href="https://docs.kraken.com/api-reference/market-data/get-ohlc-data" target="_blank" rel="noopener">Kraken · OHLC ↗</a></p>`,
  );
}
function problem(e) {
  const msgs = {
    amount: t(
      'Použi kladné číslo s najviac ôsmimi desatinnými miestami.',
      'Use a positive number with up to eight decimal places.',
    ),
    size: t(
      'Prekročený limit modelu. Najviac 200 operácií a miliarda jednotiek alebo nákladov na aktívum.',
      'Model limit exceeded. Maximum 200 entries and one billion in units or cost per asset.',
    ),
    fee: t('Poplatok prevyšuje hodnotu predaja.', 'The fee exceeds the sale value.'),
    balance: t(
      'Na predaj chýba množstvo v tejto mene.',
      'Insufficient units in this currency to sell.',
    ),
  };
  return (
    msgs[e.message] ||
    t(
      'Nesprávny súbor. Použi export operácií z Kurzovne v CSV do 50 kB.',
      'Invalid file. Use a model CSV exported by Kurzovňa, up to 50 kB.',
    )
  );
}
function appendRecords(records) {
  const next = entries.concat(records);
  if (next.length > 200) throw Error('size');
  for (const unit of currencies) positions(next, unit);
  entries = next;
  updateToolValues();
}
function editor(trade) {
  const field = (k, label, v = '') =>
    '<label>' +
    label +
    '<input autocomplete="off" name="' +
    k +
    '" inputmode="decimal" maxlength="19" required value="' +
    v +
    '"></label>';
  const f = trade
    ? field('qty', t('Množstvo', 'Quantity')) +
      field('price', t('Cena za jednotku', 'Unit price') + ' · ' + currency, raw(quote()?.price)) +
      field('fee', t('Poplatok', 'Fee') + ' · ' + currency, '0')
    : field('price', t('Hranica', 'Threshold') + ' · ' + currency, raw(quote()?.price));
  const directions = trade
    ? '<option value="buy">' +
      t('Nákup', 'Buy') +
      '</option><option value="sell">' +
      t('Predaj', 'Sell') +
      '</option>'
    : '<option value="above">' +
      t('Aspoň (≥)', 'At least (≥)') +
      '</option><option value="below">' +
      t('Najviac (≤)', 'At most (≤)') +
      '</option>';
  const title = trade ? t('Modelová operácia', 'Model entry') : t('Nové upozornenie', 'New alert');
  const submit = trade ? t('Pridať operáciu', 'Add entry') : t('Nastaviť hranicu', 'Set threshold');
  const d = modal(
    title,
    `<form><div class="formRow"><label>${t('Aktívum', 'Asset')}<select name="asset">${assetOptions()}</select></label><label>${trade ? t('Operácia', 'Side') : t('Podmienka', 'Condition')}<select name="type">${directions}</select></label></div>${f}
 <p>${trade ? notice() : t('Pri splnenej podmienke sa upozornenie zobrazí hneď. Zostáva v tejto karte do obnovenia stránky.', 'If the condition is already met, the alert appears immediately. It remains in this tab until reload.')}</p>
 <div role="alert"></div><button type="submit" class="accent">${submit}</button></form>`,
  );
  const form = d.querySelector('form');
  form.elements.asset.onchange = () => {
    form.elements.price.value = raw(
      market?.quotes.find((q) => q.asset === form.elements.asset.value)?.price,
    );
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const field = (k) => String(data.get(k)).trim().replace(',', '.');
    try {
      if (trade) {
        appendRecords([
          {
            asset: field('asset'),
            currency,
            side: field('type'),
            qty: field('qty'),
            price: field('price'),
            fee: field('fee'),
          },
        ]);
      } else {
        const target = asNumber(amount(field('price')));
        alerts.push({
          id: nextId++,
          asset: field('asset'),
          currency,
          target,
          above: field('type') === 'above',
          hit: null,
        });
        runAlerts();
        updateToolValues();
      }
      d.close();
    } catch (err) {
      d.querySelector('[role=alert]').textContent = problem(err);
    }
  };
}
function table() {
  if (!view) return;
  const shown = view,
    list = shown.rows.slice().reverse();
  selectedTable = 0;
  const names = compare
    ? [
        'UTC',
        asset + ' ' + currency,
        compare + ' ' + currency,
        asset + ' · 100',
        compare + ' · 100',
        asset + ' · ' + t('pokles %', 'drop %'),
        compare + ' · ' + t('pokles %', 'drop %'),
      ]
    : [
        'UTC',
        t('Otvorenie', 'Open'),
        t('Max.', 'High'),
        t('Min.', 'Low'),
        t('Záver', 'Close'),
        t('Objem', 'Volume'),
        t('Obchody', 'Trades'),
      ];
  const d = modal(
    asset +
      (compare ? ' + ' + compare : '') +
      ' / ' +
      currency +
      ' · ' +
      historyData.interval +
      ' min',
    `
 <p>${compare ? t('Čas je začiatok intervalu. Porovnanie používa záverečné ceny, ich indexy a percentá pod priebežným maximom.', 'Interval starts, closing prices, indices and percentage below the running high.') : t('Čas je začiatok intervalu. Objem je v jednotkách aktíva.', 'Times indicate interval starts. Volume is in asset units.')} ${shown.provisional ? t('Prvý riadok (*) sa ešte mení.', 'First row (*) is provisional.') : ''}</p><small class="scrollHint">${t('Všetky stĺpce zobrazíš posunutím tabuľky do strany.', 'Scroll the table sideways to see every column.')}</small>
 <div class="scroll" tabindex="0"><table><thead><tr>${names.map((n) => '<th>' + n + '</th>').join('')}</tr></thead><tbody></tbody></table></div>
 <div class="pagination">${btn('newer', icon('left') + t('Novšie', 'Newer'))}<output></output>${btn('older', t('Staršie', 'Older') + icon('right'))}</div>`,
    true,
  );
  const step = 12,
    newer = d.querySelector('[data-do=newer]'),
    older = d.querySelector('[data-do=older]');
  const draw = () => {
    const start = step * selectedTable,
      end = Math.min(list.length, start + step);
    d.querySelector('tbody').innerHTML = list
      .slice(start, end)
      .map((r, i) => {
        const cells = r
          .slice(1)
          .map((v) => '<td>' + n(v, 8, 0) + '</td>')
          .join('');
        return (
          '<tr><th>' +
          stamp(r[0]) +
          (shown.provisional && start + i === 0 ? ' *' : '') +
          '</th>' +
          cells +
          '</tr>'
        );
      })
      .join('');
    newer.disabled = !selectedTable;
    older.disabled = end === list.length;
    d.querySelector('output').textContent = start + 1 + '–' + end + ' / ' + list.length;
  };
  newer.onclick = () => {
    selectedTable--;
    draw();
  };
  older.onclick = () => {
    selectedTable++;
    draw();
  };
  draw();
}
function adjust(op) {
  if (!view || !historyData) return;
  if (spotlight) {
    spotlight = null;
    updateLink();
  }
  let rows = view.rows.length;
  const max = (matched || historyData.candles).length,
    step = Math.max(1, Math.floor(rows * 0.65));
  let end = view.last;
  if (op === 'reset') count = stop = null;
  else {
    if (op === 'past') end -= step;
    if (op === 'future') end += step;
    if (op === 'in') rows = Math.max(12, Math.floor(rows / 2));
    if (op === 'out') rows = Math.min(max, rows * 2);
    count = rows;
    stop = Math.min(max, Math.max(end, count));
    if (stop === max) stop = null;
  }
  plot();
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('button[data-do]');
  if (!button || button.disabled) return;
  const [op, v] = button.dataset.do.split(':');
  const refocus = () => {
    if (!button.isConnected)
      all('button[data-do]')
        .find((b) => b.dataset.do === button.dataset.do)
        ?.focus({ preventScroll: true });
  };
  switch (op) {
    case 'workspace':
      workspace(v === 'day');
      break;
    case 'compare':
      setReference(compare ? '' : asset === 'BTC' ? 'ETH' : 'BTC');
      break;
    case 'metric':
      if (compare) {
        loss = v === 'loss';
        tabs();
        plot();
        updateLink();
      }
      break;
    case 'about':
      explain();
      break;
    case 'close':
      button.closest('dialog').close();
      break;
    case 'refresh':
      refresh();
      break;
    case 'star':
      if (fav.has(v)) fav.delete(v);
      else fav.add(v);
      try {
        localStorage.setItem(watchKey(v), fav.has(v) ? 'on' : 'off');
      } catch {}
      quotes();
      refocus();
      break;
    case 'stars':
      starsOnly = !starsOnly;
      tabs();
      quotes();
      refocus();
      break;
    case 'leader':
      switchSelection('asset', v);
      $('#pair').setAttribute('tabindex', '-1');
      $('#pair').focus();
      break;
    case 'currency':
    case 'range':
    case 'asset':
      switchSelection(op, v);
      refocus();
      if (op === 'asset' && matchMedia('(max-width:900px)').matches)
        $('header').scrollIntoView({ block: 'start' });
      break;
    case 'mode':
      mode = v;
      tabs();
      plot();
      break;
    case 'average':
      average = !average;
      tabs();
      plot();
      break;
    case 'past':
    case 'future':
    case 'in':
    case 'out':
    case 'reset':
      adjust(op);
      refocus();
      break;
    case 'table':
      table();
      break;
    case 'csv':
      if (view && compare) {
        download(
          'Kurzovna-' +
            asset +
            '-' +
            compare +
            '-' +
            currency +
            '-' +
            historyData.interval +
            'm.csv',
          pairCsv(historyData, peer, view),
        );
        break;
      }
      if (view)
        download(
          'Kraken-' + asset + '-' + currency + '-' + historyData.interval + 'm.csv',
          chartCsv(historyData, view),
        );
      break;
    case 'tool':
      tool = v;
      drawTool();
      break;
    case 'entry':
      editor(true);
      break;
    case 'newAlert':
      editor(false);
      break;
    case 'cancel':
      $('#message').hidden = true;
      alerts = alerts.filter((a) => a.id !== Number(v));
      $('#alertCount').textContent = alerts.filter((a) => a.hit).length || '';
      updateToolValues();
      $('[data-do=newAlert]').focus({ preventScroll: true });
      break;
    case 'import':
      $('#upload').click();
      break;
    case 'ledger':
      download('Kurzovna.csv', exportEntries(entries));
      break;
    case 'undo':
      entries.pop();
      updateToolValues();
      break;
  }
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'qty') updateToolValues();
});
document.addEventListener('change', async (e) => {
  const input = e.target;
  if (input.id === 'assetB') {
    setReference(input.value);
    return;
  }
  if (input.id === 'auto') {
    auto = input.checked;
    tick();
  }
  if (input.id !== 'upload') return;
  const file = input.files[0];
  if (!file) return;
  try {
    if (file.size > 50000) throw Error('file');
    const rows = importEntries(await file.text());
    appendRecords(rows);
    notify(t('Pridané operácie', 'Added entries') + ' · ' + rows.length);
  } catch (err) {
    notify(problem(err));
  } finally {
    input.value = '';
  }
});
const dateTag = new Intl.DateTimeFormat(locale, {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
function clock() {
  if (document.hidden) return;
  const d = new Date();
  $('#utc-date').textContent = dateTag.format(d);
  $('#utc-clock').textContent = d.toISOString().slice(11, 19) + ' UTC';
  if (daily) dayView.clock();
  else tickerAge();
}
function overview() {
  const el = $('#breadth');
  if (!market) {
    el.hidden = true;
    return;
  }
  const values = market.quotes
    .map((q) => ({ asset: q.asset, d: change(q.price, q.open) }))
    .sort((a, b) => a.d - b.d);
  const rise = values.filter((a) => a.d > 0).length,
    fall = values.filter((a) => a.d < 0).length;
  const link = (title, a) =>
    btn(
      'leader:' + a.asset,
      '<span>' +
        title +
        '</span><b>' +
        a.asset +
        '</b><strong class="' +
        tone(a.d) +
        '">' +
        percent(a.d) +
        '</strong>',
      'extreme',
    );
  const head = t('Od polnoci UTC', 'Since 00:00 UTC');
  el.hidden = daily;
  el.innerHTML =
    '<div class="breadth-title">' +
    head +
    '<span>' +
    currency +
    ' · ' +
    values.length +
    ' ' +
    t('trhov', 'markets') +
    '</span></div>' +
    '<div class="breadth-count"><span>' +
    t('Rast', 'Up') +
    ' <b>' +
    rise +
    '</b></span><i aria-hidden="true">' +
    values
      .slice()
      .reverse()
      .map((v) => '<u class="' + tone(v.d) + '"></u>')
      .join('') +
    '</i><span>' +
    t('Pokles', 'Down') +
    ' <b>' +
    fall +
    '</b></span></div>' +
    link(t('Najvyššia zmena', 'Highest change'), values.at(-1)) +
    link(t('Najnižšia zmena', 'Lowest change'), values[0]);
}
function tick() {
  if (document.hidden) return;
  health();
  if (daily) dayView.clock();
  if (auto && now() - lastUpdate >= 60) refresh();
}
document.addEventListener('visibilitychange', tick);
clock();
setInterval(clock, 1000);
tabs();
quotes();
hero();
drawTool();
if (window.parent !== window) {
  const sendHeight = () =>
    parent.postMessage(
      { kind: 'lab-height', value: Math.ceil(root.getBoundingClientRect().height) },
      location.origin,
    );
  new ResizeObserver(sendHeight).observe(root);
  sendHeight();
}
await refresh();
document.body.dataset.ready = 'true';
setInterval(tick, 10000);
