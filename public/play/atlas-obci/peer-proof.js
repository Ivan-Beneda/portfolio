import { escape as esc, escapeArea, icon, select } from './ui.js';
import { trial, otherBase } from './peers.js';
import { countBridge, terms, measure, gapValue, censusNote, source, spansCensus } from './proof.js';

const options = (years) => years.map((y) => [y, y]);
const countSource = (v, num) => num(v.start) + ' → ' + num(v.count);

export function peerProof(c, ctx, open, year) {
  const { t } = ctx;
  if (!c.usable) return '';
  return `<details class="proof group" ${open ? 'open' : ''}>
  <summary>
   <span class="read-stamp"><b id="peer-diff-year">${year}</b> ${escapeArea(c.focus.area)}</span>
   <span class="read-gap">${t('Oproti mediánu', 'Against the median')} <strong id="peer-diff">—</strong></span>
   <span class="read-link">${t('Výpočet a voľba rokov', 'Calculation and years')} ${icon('down')}</span>
  </summary>
  <div class="proof-body">
   <div class="read-controls">
    <strong>${ctx.label(c.metric)}</strong>
    <div class="screen-note">${t('Rok v grafe', 'Chart year')} ${select('proof-year', t('Rok v grafe', 'Chart year'), options(c.years), year)}</div>
    <button type="button" class="keep-year" hidden></button>
    <p class="screen-note scope-note"></p>
   </div>
   <div class="proof-split">
    <div class="peer-working"></div>
    <div class="test-base">
     <div class="try-head">
      <h3>${t('Skús iný začiatok', 'Try another start year')}</h3>
      <span class="test-picker screen-note"></span>
     </div>
     <div class="test-result"></div>
     <div class="preview-message screen-note" role="status" aria-atomic="true"></div>
     <button type="button" class="use-base primary" hidden></button>
    </div>
   </div>
   <div class="proof-foot">${source(t, c.metric)}<p class="screen-note">${t('Otvorený výpočet sa vytlačí s označeným náhľadom.', 'Print includes the open calculation and labels the preview separately.')}</p></div>
  </div>
 </details>`;
}

function gapHint(c, r, t) {
  if (r.gap === null)
    return t(
      'Bez platného porovnania sa rozdiel nedá určiť.',
      'No valid comparison is available for this difference.'
    );
  if (c.metric === 'count')
    return t(
      'Porovnávame počet obyvateľov v danom roku. Pri párnom počte území môže mať medián aj desatinnú časť.',
      'This compares resident counts in the chart year. With an even group, the median can fall between whole numbers.'
    );
  if (c.metric === 'median')
    return t(
      'Porovnávame miestne mediány veku v rokoch. Každé územie má rovnakú váhu.',
      'This compares local median ages in years. Each area carries equal weight.'
    );
  if (c.metric !== 'change')
    return t(
      'Porovnávame publikované podiely. Rozdiel vyjadrujú percentuálne body (p. b.). Počty ľudí z podielov neodhadujeme.',
      'We compare published shares. The gap is in percentage points (pp). No headcounts are inferred from shares.'
    );
  if (r.year === c.from)
    return t(
      'V prvom roku sa každý počet porovnáva sám so sebou. Zmena je nulová.',
      'Every count is compared with itself in the first year, so change is zero.'
    );
  const note = t(
    'Percentá vyjadrujú zmenu. Rozdiel dvoch zmien meriame v percentuálnych bodoch (p. b.).',
    'The rates are percentages. Their difference is measured in percentage points (pp).'
  );
  if (r.focus < 0 && r.median < 0 && r.gap > 0)
    return (
      t(
        'Percentuálny pokles bol menší než typický pokles v skupine. ',
        'The local percentage decline was smaller than the median decline. '
      ) + note
    );
  return note;
}
function working(c, year, ctx) {
  const { t, num } = ctx,
    k = year - c.from,
    m = c.metric,
    r = c.series[k],
    v = c.focus.values[k];
  const display = (v, places = 2) => measure(v, m, ctx, places);
  const precision = m === 'change' ? 4 : m === 'count' ? 2 : 3;
  const rate = m === 'change';
  const lead = rate
    ? countBridge(v, c.from, year, ctx) + `<p class="equation">${terms(ctx, v)}</p>`
    : `<p class="equation">${ctx.label(m)} · ${year} <b>${display(r.focus)}</b></p>`;
  const centres = r.centres
    .map((id, j) => {
      const area = ctx.index.byId.get(id);
      const v = c.rows.find((o) => o.area.id === id).values[k];
      return `<div class="centre-line">
    <span class="ordinal">${num(Math.floor((r.n - 1) / 2) + 1 + j)}.</span>
    <span class="centre-area">${escapeArea(area)}<small>${rate ? countSource(v, num) + ' · ' : ''}${esc(area.id)}</small></span>
    <b>${display(v[m], rate ? 4 : 2)}</b></div>`;
    })
    .join('');
  const middle =
    r.centres.length === 2
      ? t('Priemer dvoch stredných hodnôt', 'Mean of the two middle values')
      : t('Prostredná hodnota', 'Middle value');
  const group = r.n
    ? `<div class="centres">
    <h4>${middle}<span>${t('Počet porovnaní', 'Valid peers')} · ${num(r.n)}</span></h4>
    ${centres}
    <p>${t('Medián skupiny', 'Group median')} <b>${display(r.median, precision)}</b></p>
  </div>`
    : '';
  const calculation =
    r.gap == null
      ? ''
      : `<div class="proof-total">
  <span>${t('Výber mínus medián', 'Selected value minus median')}</span>
  <div><span>${display(r.focus, precision)} − (${display(r.median, precision)})</span><strong>${m === 'count' ? '=' : '≈'} ${gapValue(r.gap, m, ctx)}</strong></div>
 </div>`;
  const nNote =
    r.n === 0
      ? ''
      : r.n < 4
        ? t(
            'Málo porovnaní. Medián výrazne ovplyvní aj jediné územie.',
            'With so few peers, one area can shift the median considerably.'
          )
        : t(
            'Pásmo Q1 až Q3 opisuje rozdiely medzi územiami. Neurčuje spoľahlivosť odhadu.',
            'The Q1 to Q3 band describes differences among areas. It does not measure estimation uncertainty.'
          );
  const links = t(
    'Vybrané územie do mediánu nevstupuje. Medzivýpočty ukazujú viac číslic. Zaokrúhľujeme až výsledok.',
    'The focus area is excluded. Intermediate values show extra digits. We round only the result.'
  );
  return `<h3>${escapeArea(c.focus.area)} <span>${rate ? c.from + ' – ' : ''}${year}</span></h3>${lead}${group}${calculation}
 <p class="gap-hint">${gapHint(c, r, t)}</p>
 ${censusNote(c.from, year, t)}
 ${r.n ? `<p class="method-hint">${links} ${nNote}</p>` : ''}`;
}

function testView(c, year, trialBase, ctx) {
  const { t, num, index } = ctx;
  if (!trialBase)
    return `<p class="no-trial">${t('V grafe vyber neskorší rok, aby sa dali porovnať dva rôzne začiatky.', 'Select a later chart year to compare two different starting points.')}</p>`;
  const m = c.metric;
  const { alternate, joined, left } = trial(index, c, year, trialBase);
  const a = c.series[year - c.from],
    b = alternate.series.at(-1);
  const display = (v) => measure(v, m, ctx);
  const row = (name, left, right, kind = '') =>
    `<tr class="${kind}"><th scope="row">${name}</th><td>${left}</td><td>${right}</td></tr>`;
  const hasGroup = b.n > 0;
  const name = escapeArea(c.focus.area);
  const headings = `<thead><tr><th scope="col">${t('Do roku ', 'Through ')}${year}</th><th scope="col">${t('Od ', 'From ')}${c.from}</th><th scope="col">${t('Od ', 'From ')}${trialBase}</th></tr></thead>`;
  const axis = (n) => {
    const max = Math.max(Math.abs(a.gap || 0), Math.abs(b.gap || 0));
    const len = max === 0 ? 0 : (50 * Math.abs(n)) / max;
    return n == null
      ? ''
      : `<span aria-hidden="true" class="compare-axis" data-dir="${Math.sign(n)}" style="--pct:${len}%"></span>`;
  };
  const summary = `<table class="test-grid">
 <caption>${t('Náhľad', 'Preview')} · ${name} · ${ctx.label(m)}</caption>
 ${headings}
 <tbody>
 ${row(t('Obyvatelia na začiatku', 'Starting population'), num(c.base), num(alternate.base))}
 ${row(t('Platné porovnania', 'Valid peers'), num(a.n), num(b.n))}
 ${row(name, display(a.focus), display(b.focus))}
 ${row(t('Medián skupiny', 'Group median'), display(a.median), display(b.median))}
 ${row(t('Rozdiel', 'Gap'), gapValue(a.gap, m, ctx) + axis(a.gap), gapValue(b.gap, m, ctx) + axis(b.gap), 'gap-test')}
 </tbody></table>`;
  const names = (ids) =>
    ids
      .slice(0, 3)
      .map((id) => escapeArea(index.byId.get(id)))
      .join(', ') + (ids.length > 3 ? ' …' : '');
  const movement =
    joined.length || left.length
      ? [
          joined.length
            ? `<p>${t('Pribudli', 'Added')} (${num(joined.length)}) · ${names(joined)}</p>`
            : '',
          left.length ? `<p>${t('Vypadli', 'Left')} (${num(left.length)}) · ${names(left)}</p>` : '',
        ].join('')
      : `<p>${t('Skupina obsahuje rovnaké územia.', 'Group membership is unchanged.')}</p>`;
  const centres = b.centres.map((id) => escapeArea(index.byId.get(id))).join(' · ');
  const range = `<p>${t('Rozpätie v roku ', 'Size band in ')}${trialBase} · ${num(alternate.min)} – ${num(alternate.max)} ${t('obyv.', 'residents')}</p>`;
  const warning = !hasGroup
    ? t(
        'V náhľade chýba platné porovnanie. Skús iný začiatok alebo širšie rozpätie.',
        'No valid peer in the preview. Try another start year or a wider band.'
      )
    : m === 'change'
      ? t(
          'Nový začiatok mení dĺžku obdobia aj základ výpočtu. Porovnávame celkové zmeny počas rôzne dlhých období.',
          'The start year changes both duration and baseline. These are total changes across different time spans.'
        )
      : t(
          'Hodnota vo vybranom roku zostáva rovnaká. Nový začiatok môže zmeniť zloženie skupiny aj jej medián.',
          'The selected value stays fixed. A new start can change the group and its median.'
        );
  const flips =
    a.gap != null &&
    b.gap != null &&
    Math.abs(a.gap) >= 0.005 &&
    Math.abs(b.gap) >= 0.005 &&
    Math.sign(a.gap) !== Math.sign(b.gap);
  const direction = !flips
    ? ''
    : a.gap > 0
      ? t(
          'Pri pôvodnom začiatku je hodnota nad mediánom. V náhľade je pod ním.',
          'The selected value is above the median with the original start year and below it in the preview.'
        )
      : t(
          'Pri pôvodnom začiatku je hodnota pod mediánom. V náhľade je nad ním.',
          'The selected value is below the median with the original start year and above it in the preview.'
        );
  const census =
    spansCensus(c.from, year) === spansCensus(trialBase, year)
      ? ''
      : `<p class="census-note">${t('Zmenu základu po sčítaní zahŕňa iba obdobie', 'Only this period crosses the census break')} ${Math.min(c.from, trialBase)} – ${year}.</p>`;
  return `${summary}<div class="test-note">${direction ? `<p><b>${direction}</b></p>` : ''}${range}${movement}
 ${centres ? `<p>${t('Územia v strede poradia', 'Areas in the middle')} · ${centres}</p>` : ''}
 <p>${warning}</p>${census}</div>`;
}

// Native controls stay in place while the slider and the preview update.
// A temporary reading is only committed by an explicit period button.
export function connectProof(root, c, ctx, year, read, apply, previousBase) {
  const detail = root.querySelector('.proof.group');
  if (!detail) return () => {};
  const { t, index } = ctx;
  const find = (key) => detail.querySelector(key);
  const picker = find('#proof-year'),
    keep = find('.keep-year'),
    use = find('.use-base');
  let base = previousBase;
  function preview() {
    find('.test-result').innerHTML = testView(c, year, base, ctx);
    use.hidden = base == null;
    if (base != null)
      use.innerHTML = t('Použiť obdobie ', 'Use period ') + base + ' – ' + year + icon('arrow');
  }
  function sync(next) {
    year = next;
    picker.value = String(year);
    if (!detail.open) return;
    find('.scope-note').textContent =
      year === c.to
        ? t('Náhľad nemení graf ani CSV.', 'The preview leaves the chart and CSV unchanged.')
        : t(
            'Tabuľky, prvá strana tlače a CSV zostávajú do roku ',
            'Tables, the first printed page and CSV still end in '
          ) +
          c.to +
          '.';
    keep.hidden = year === c.to || year === c.from;
    if (!keep.hidden) keep.textContent = t('Skrátiť na ', 'Shorten to ') + c.from + ' – ' + year;
    find('.peer-working').innerHTML = working(c, year, ctx);
    base = otherBase(index.years, c.from, year, base);
    find('.test-picker').innerHTML =
      base == null
        ? ''
        : select(
            'test-from',
            t('Iný počiatočný rok', 'Alternative starting year'),
            options(index.years.filter((y) => y < year && y !== c.from)),
            base
          );
    preview();
  }
  picker.addEventListener('change', () => {
    read(Number(picker.value));
    find('.preview-message').textContent =
      year + ' · ' + t('Rozdiel', 'Gap') + ' ' + gapValue(c.series[year - c.from].gap, c.metric, ctx);
  });
  detail.addEventListener('change', (event) => {
    if (event.target.id !== 'test-from') return;
    base = otherBase(index.years, c.from, year, Number(event.target.value));
    preview();
    if (base != null)
      find('.preview-message').textContent =
        t('Náhľad od roku ', 'Preview from ') +
        base +
        ' · ' +
        t('Rozdiel', 'Gap') +
        ' ' +
        find('.gap-test td:last-child').textContent;
  });
  keep.addEventListener('click', () => apply(c.from, year));
  use.addEventListener('click', () => apply(base, year));
  detail.addEventListener('toggle', () => {
    if (detail.open) sync(year);
  });
  if (detail.open) sync(year);
  return sync;
}
