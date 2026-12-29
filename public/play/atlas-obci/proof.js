import { escape as esc, escapeArea, icon } from './ui.js';
import { belongs, mapBucket, decimalCell } from './model.js';

export function measure(n, m, { t, num, delta }, places = 2) {
  if (!Number.isFinite(n)) return '—';
  if (m === 'count') return num(n, Number.isInteger(n) ? 0 : 2);
  if (m === 'median') return num(n, places) + ' ' + t('r.', 'yr');
  return (m === 'change' ? delta(n, places) : num(n, places)) + ' %';
}
export function gapValue(v, m, { t, delta }) {
  if (!Number.isFinite(v)) return '—';
  const unit = m === 'median' ? t('r.', 'yr') : m === 'count' ? t('obyv.', 'people') : t('p. b.', 'pp');
  return delta(v, m === 'count' && Number.isInteger(v) ? 0 : 2) + ' ' + unit;
}
export function spansCensus(from, to) {
  return from < 2021 && to >= 2021;
}
export function censusNote(from, to, t) {
  return spansCensus(from, to)
    ? `<p class="census-note"><b>${t('Sčítanie 2021', '2021 census')}</b> ${t('Od roku 2021 vychádza bilancia z nového sčítania. Zmenu nemožno pripísať len sťahovaniu.', 'From 2021, population estimates use a new census base. The change cannot be attributed to migration alone.')}</p>`
    : '';
}
export function source(t, metric = 'change') {
  const link = (code) =>
    `<a href="https://statdata.statistics.sk/public/api/dc/opendata/cube/dataset/${code}" target="_blank" rel="noreferrer">${code}</a>`;
  const age = metric === 'change' || metric === 'count' ? '' : ' / ' + link('om7052rr');
  return `<p class="proof-source">${t('Stav k 31. decembru', 'Figures at 31 December')} · ŠÚ SR · ${link('om7101rr')}${age} · CC&nbsp;BY&nbsp;4.0</p>`;
}
export function terms({ num, t, delta }, v) {
  if (v.diff == null) return t('Počet obyvateľov chýba.', 'Population unavailable.');
  if (!v.start)
    return t(
      'Pri nulovom základe nemožno vypočítať percentuálnu zmenu.',
      'A percentage change is undefined when the starting count is zero.'
    );
  return `<span>${delta(v.diff)} ÷ ${num(v.start)} × 100</span> <b>≈ ${measure(v.change, 'change', { num, t, delta })}</b>`;
}
export function countBridge(v, from, to, { num, t, delta }) {
  return `<div class="count-bridge">
 <span>${from}<b>${num(v.start)}</b></span>
 <span>${to}<b>${num(v.count)}</b></span>
 <span>${t('Rozdiel', 'Difference')}<b>${delta(v.diff)}</b></span>
 </div>`;
}
export function roundedAcrossCut(change) {
  if (!Number.isFinite(change)) return false;
  const visible = Number(decimalCell(change).replace(',', '.'));
  return mapBucket('change', change) !== mapBucket('change', visible);
}
export function changeProof(rows, { from, to }, ctx, open = false) {
  const { t, num } = ctx;
  const pair = rows.length > 1;
  const overlap = rows.some(({ a }) => rows.some(({ a: b }) => b.id !== a.id && belongs(a.id, b.id)));
  const item = ({ a, v }) => {
    const near = roundedAcrossCut(v.change);
    return `<section class="local-proof">
 <h3>${escapeArea(a)} <small>${esc(a.id)}</small></h3>
 ${countBridge(v, from, to, ctx)}
 <p class="equation">${terms(ctx, v)}</p>
 ${near ? `<p>${t('Pred zaokrúhlením', 'Before rounding')} ${num(v.change, 4)} %. ${t('Farba mapy vychádza z presnej hodnoty.', 'The map colour uses the unrounded value.')}</p>` : ''}</section>`;
  };
  const edge = rows.some(({ v }) => roundedAcrossCut(v.change));
  return `<details class="proof local" ${open ? 'open' : ''}>
  <summary>${icon('down')}<span>${edge ? t('Výpočet a zaokrúhlenie na mape', 'Calculation and map rounding') : t('Ako sa počíta zmena?', 'How is change calculated?')}</span></summary>
  <div class="proof-body"><p class="proof-intro">${t('Počty obyvateľov k 31. decembru. Rozdiel delíme počtom v roku ', 'Year-end resident counts. Divide the difference by the population in ')}${from}${t(' a násobíme číslom 100.', ' and multiply by 100.')}</p>
  <div class="local-ledger" data-rows="${rows.length}">${rows.map(item).join('')}</div>
  ${pair && overlap ? `<p class="proof-context">${t('Niektoré územia sa prekrývajú. Ich počty nesčítavaj.', 'Some areas overlap. Do not add their populations together.')}</p>` : ''}
  ${censusNote(from, to, t)}${source(t)}
  <p class="screen-note">${t('K tlači sa pridá výpočet a počty za každý rok.', 'Printing adds this calculation and annual population counts.')}</p>
 </div></details>`;
}

// Capture the active reading before printing the endpoint on the main chart.
// A static appendix avoids duplicate IDs, focus changes and hidden controls.
export function paperProof(target, active, { from, to }, { t, num }, rows) {
  const detail = active?.querySelector('.proof[open] .proof-body');
  target.replaceChildren();
  if (!detail) return;
  const title = document.createElement('h2');
  const reading = detail.querySelector('#proof-year')?.value;
  title.textContent =
    'Atlas obcí · ' +
    t('Výpočet', 'Calculation') +
    ' · ' +
    from +
    ' – ' +
    to +
    (reading ? ' · ' + t('Rok v grafe ', 'Chart year ') + reading : '');
  const copy = detail.cloneNode(true);
  copy.querySelectorAll('button,.screen-note,select,input,.picker').forEach((el) => el.remove());
  copy.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
  target.append(title, copy);
  if (!rows.length) return;
  const line = ({ a }) => `<th scope="col">${escapeArea(a)}</th>`;
  const annual = Array.from({ length: to - from + 1 }, (_, i) => from + i)
    .map(
      (y) =>
        `<tr><th scope="row">${y}</th>${rows.map(({ a }) => `<td>${num(a.values[y - 2011][0])}</td>`).join('')}</tr>`
    )
    .join('');
  target.insertAdjacentHTML(
    'beforeend',
    `<table class="annual-proof">
    <caption>${t('Počet obyvateľov k 31. decembru', 'Population on 31 December')}</caption>
    <thead><tr><th scope="col">${t('Rok', 'Year')}</th>${rows.map(line).join('')}</tr></thead>
    <tbody>${annual}</tbody></table>`
  );
}
