import { metrics, folds } from './model.js';
import { escape as esc, escapeArea, icon, control as btn, select } from './ui.js';
import { bands, pageSize, cohort, selection, scopes, ageShift, peerCSV } from './peers.js';
import { measure, spansCensus } from './proof.js';
import { peerProof, connectProof } from './peer-proof.js';
import { plot, moveRule, paintPeers } from './peer-plot.js';

const marker = (role, body) =>
  `<span class="peer-symbol sym-${role}" aria-hidden="true"></span>${body}`;
const targetName = (r) => escapeArea(r.area);
const p = (sk, en) => [sk, en];
const groupNames = {
  town: p('Obce a celé mestá', 'Municipalities and whole cities'),
  borough: p('Mestské časti', 'City boroughs'),
  region: p('Kraje', 'Regions'),
  district: p('Okresy', 'Districts'),
  military: p('Vojenský obvod', 'Military district'),
  country: p('Slovensko', 'Slovakia'),
};
const areas = {
  national: p('Celé Slovensko', 'Across Slovakia'),
  region: p('Rovnaký kraj', 'Same region'),
  district: p('Rovnaký okres', 'Same district'),
};

function bodyFor(c, ctx, expanded, year) {
  const { t, num, delta, description, label, display } = ctx;
  const type = t(...groupNames[c.type]);
  const inRange = `${num(c.min)} – ${num(c.max)} ${t('obyv.', 'residents')}`;
  const count = c.rows.length;
  const metricOptions = Object.keys(metrics).map((k) => [k, label(k)]);
  const chooseMeasure = select(
    'peer-metric',
    t('Ukazovateľ v grafe', 'Chart measure'),
    metricOptions,
    c.metric
  );
  const title = `<div class="peer-title">
   <div><p class="peer-suptitle">${t('Podobné územia', 'Peer areas')} <span> / </span> ${c.from} – ${c.to}</p>
   <h1 tabindex="-1" id="peer-title">${targetName(c.focus)}</h1>
   <p>${esc(description(c.focus.area))} · ${num(c.base)} ${t('obyv. v roku ', 'residents in ')}${c.from}</p></div>
   <div class="peer-band" ${c.usable ? '' : 'hidden'}>
    <strong>${t('Podľa počtu obyvateľov v roku ', 'By population in ')}${c.from}</strong>
    ${select(
      'peer-band',
      t('Rozpätie veľkosti', 'Size band'),
      bands.map((v) => [v, '± ' + v + ' %']),
      c.band
    )}
    <small>${type} · ${t(...areas[c.scope])} · ${inRange}</small>
   </div>
   <div class="peer-tools">${btn('csv', t('Všetky roky CSV', 'All years CSV'), 'download', 'flat')}
   ${btn('print', t('Tlačiť', 'Print'), 'print', 'flat')}</div>
  </div>`;
  const unavailable =
    c.type === 'military'
      ? t(
          'Vojenské obvody nezaraďujeme medzi obce.',
          'Military districts are excluded from municipal peer groups.'
        )
      : t(
          'Údaje za celú krajinu nemajú v tomto súbore rovnocenný náprotivok.',
          'The dataset contains no other country for a national comparison.'
        );
  const prompt = t(
    'Vyber obec, mestskú časť, okres alebo kraj vo vyhľadávaní.',
    'Use search to choose a municipality, borough, district or region.'
  );
  const guidance = !c.usable
    ? unavailable + ' ' + prompt
    : !count
      ? t(
          'V zvolenom rozpätí sa nenašlo ďalšie územie. Skús väčšie rozpätie, širšie územie alebo iný počiatočný rok.',
          'No other area fits this band. Try a wider band, a larger area or another starting year.'
        )
      : '';
  const empty = guidance
    ? `<div class="peer-empty"><p>${guidance}</p>${btn('peerExample', t('Ukážka pre Terchovú', 'Try Terchová'), 'arrow', 'flat')}</div>`
    : '';
  const focus = c.focus;
  const peer = c.peer;
  const value = c.series.at(-1);
  const lineRead = (key, name, v) =>
    `<div class="peer-line">${marker(key, `<span>${name}</span>`)}<b id="peer-${key}">${display(v, c.metric)}</b></div>`;
  const bandExists = value.low !== null;
  const heading =
    c.metric === 'change' ? t('Zmena od roku ', 'Change since ') + c.from : label(c.metric);
  const unit =
    c.metric === 'count' ? t('osoby', 'people') : c.metric === 'median' ? t('roky', 'years') : '%';
  const reader = `<div class="peer-legend">
    <strong id="peer-read-year">${c.to}</strong>
    ${lineRead('focus', targetName(focus), value.focus)}
    ${peer ? lineRead('other', targetName(peer), value.other) + lineRead('median', t('Medián skupiny', 'Group median'), value.median) : ''}
  </div>`;
  const detail = `<p id="peer-caption"><span>${t('Posuň rok dotykom alebo šípkami.', 'Move the year by touch or arrow keys.')}</span>
    ${bandExists ? `<span>${marker('range', t('Stredných 50 %', 'Middle 50%'))} <b id="peer-quartile"></b></span>` : count ? `<span>${t('Pásmo zobrazujeme od štyroch porovnaní.', 'Four peers are needed to draw the band.')}</span>` : ''}</p>`;
  const plotPanel = `<section class="peer-panel" aria-labelledby="peer-measure">
    <div class="peer-heading"><h2 id="peer-measure">${heading} <span> / ${unit}</span></h2>${chooseMeasure}</div>
    ${reader}${plot(c, ctx)}${c.series.some((r) => r.focus !== null) ? detail : ''}
    ${spansCensus(c.from,c.to) ? `<p class="break-label">${t('Sčítanie 2021 zmenilo základ bilancie.', 'The 2021 census changed the population base.')}</p>` : ''}
  </section>`;
  const biggest = Math.max(
    1,
    ...['child', 'working', 'senior'].map((k) => Math.abs(ageShift(focus, k) ?? 0))
  );
  const summary = `<div class="peer-summary">
    <h2>${t('Zmena vekového zloženia', 'Change in age profile')}</h2>
    <p>${targetName(focus)} · ${t('rozdiel v percentuálnych bodoch', 'difference in percentage points')}</p>
    <table><thead><tr><th scope="col">${t('Vek', 'Age')}</th><th scope="col">${c.from}</th><th scope="col">${c.to}</th><th scope="col">${t('Zmena', 'Change')}</th></tr></thead><tbody>
      ${['child', 'working', 'senior']
        .map((k, i) => {
          const diff = ageShift(focus, k);
          return `<tr><th scope="row">${['0–14', '15–64', '65+'][i]}</th><td>${display(focus.values[0][k], k)}</td><td>${display(focus.end[k], k)}</td>
          <td><span class="peer-delta" style="--d:${(50 * Math.abs(diff || 0)) / biggest}%" data-sign="${Math.sign(diff || 0)}" aria-hidden="true"></span><b>${delta(diff, 2)}</b></td></tr>`;
        })
        .join('')}
    </tbody></table>
    <p class="endpoints">${t('Vekové skupiny porovnávame vždy na začiatku a konci obdobia.', 'The age table always compares the two endpoints.')}</p>
  </div>`;
  const spatial = `<section class="peer-spatial" aria-labelledby="peer-map-label">
   <div><h2 id="peer-map-label">${t('V skupine', 'Peer group')} <span> / </span> ${num(count)}</h2>
    ${peer ? `<button data-do="peerSwap">${icon('reset')}${t('Vymeniť územia', 'Swap areas')}</button>` : ''}</div>
   ${ctx.geo() && c.type !== 'country' ? `<canvas class="peer-canvas" role="img"></canvas>` : `<p>${ctx.geo() ? t('Slovenská republika', 'Slovak Republic') : t('Mapu sa nepodarilo načítať. Hodnoty ostali dostupné.', 'Map unavailable. Values are still available.')}</p>`}
   <p class="peer-source">${count ? t('Mimo vlastného územia', 'Excluding the chosen area') + ' · ' : ''}GKÚ Bratislava · ZBGIS</p>
  </section>`;
  const timeline = `<details class="peer-details"><summary>${t('Čísla za každý rok', 'Figures for each year')}</summary>
   <div tabindex="0" role="region" aria-label="${esc(heading)}"><table>
   <caption>${heading} · ${unit}</caption>
   <thead><tr>${[t('Rok', 'Year'), targetName(focus), ...(peer ? [targetName(peer), t('Počet v skupine', 'Valid peers'), 'Q1', t('Medián', 'Median'), 'Q3'] : [])].map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>
   <tbody>${c.series
     .map(
       (s) => `<tr><th scope="row">${s.year}</th><td>${display(s.focus, c.metric)}</td>
     ${peer ? [display(s.other, c.metric), num(s.n), display(s.low, c.metric), display(s.median, c.metric), display(s.high, c.metric)].map((s) => `<td>${s}</td>`).join('') : ''}</tr>`
     )
     .join('')}</tbody></table></div></details>`;
  const method = `<details class="peer-details peer-method"><summary>${t('Ako sa vyberá skupina', 'How the group is chosen')}</summary>
    <p>${t(
      'Používame veľkosť na konci prvého zvoleného roka. Obe hranice sú vrátane. Počas obdobia sa členstvo nemení. Každé ďalšie územie má rovnakú váhu. Vybrané územie do mediánu nevstupuje.',
      'We use population at the end of the first year, including both boundaries. Membership stays fixed. All other areas get equal weight. The selected area is excluded from the median.'
    )}</p>
    <p>${t(
      'V skupine obcí berieme Bratislavu a Košice ako celé mestá. Ich mestské časti porovnávame iba navzájom, okresy s okresmi a kraje s krajmi. Vojenské obvody sú vynechané. Rovnaká veľkosť ešte neznamená rovnaké podmienky.',
      'Municipal comparisons count Bratislava and Košice once as whole cities. Boroughs are compared with boroughs, districts with districts and regions with regions. Military districts are excluded. Similar size does not establish similar circumstances.'
    )}</p>
    <p>${t(
      'Medián je stredná hodnota. Q1 až Q3 označujú prostrednú polovicu hodnôt podľa lineárnej interpolácie. Chýbajúce hodnoty sa do výpočtu nezaradia. Zmenu nemožno priradiť konkrétnej príčine.',
      'The median is the midpoint. Q1 to Q3 mark the central half of the values using linear interpolation. Missing values are omitted. Changes cannot be attributed to a specific cause.'
    )}</p>
    ${c.from < 2021 && c.to >= 2021 ? `<p>${t('Sčítanie 2021 sa vzťahuje k 1. januáru. Tu porovnávaš stavy na konci rokov. Samotný rozdiel nie je dôkazom sťahovania.', 'The 2021 census used 1 January as its reference. This chart compares year-end values. A difference alone is not evidence of migration.')} <a href="https://www.scitanie.sk/ako-sa-realizovalo-scitanie-obyvatelov-domov-bytov-2021" target="_blank" rel="noreferrer">SODB 2021</a></p>` : ''}
    <p>${t('Údaje k 31. decembru. Pevná orientačná mapa pre všetky roky.', 'Year-end figures. The same indicative boundaries are used for all years.')} ŠÚ SR · om7101rr / om7052rr · CC BY 4.0.</p>
    ${btn('about', t('Zdroje a metodika', 'Sources and method'), 'info', 'flat')}</details>`;
  return (
    title +
    empty +
    `<div class="peer-page">
    ${plotPanel}${peerProof(c, ctx, expanded, year)}${spatial}
    <section class="peer-directory" aria-labelledby="peer-neighbours" id="peer-directory"></section>
    ${summary}
  </div><div class="peer-footnotes">${timeline}${method}</div>
  <div class="peer-paper">${t('Skupina je určená veľkosťou v prvom roku. Medián vychádza z ostatných území. Pásmo Q1 až Q3 od štyroch hodnôt.', 'Group fixed by population in the first year. Median excludes the focus area. Q1 to Q3 band shown from four observations.')}</div>`
  );
}

function neighbours(c, ctx, input, page) {
  const { t, num, display, description, label } = ctx;
  const terms = folds(input).split(' ');
  const displayRows = c.rows.filter((r) => terms.every((term) => r.area.query.includes(term)));
  const pages = Math.max(1, Math.ceil(displayRows.length / pageSize));
  const current = Math.min(pages - 1, Math.max(0, page));
  const pos = current * pageSize;
  const shown = displayRows.slice(pos, pos + pageSize);
  if (!c.rows.length)
    return `<h2 id="peer-neighbours">${t('Bez ďalšieho územia', 'No other area')}</h2>
   <p>${t('Časová os patrí iba vybranému územiu. Vlastný výber môžeš zostaviť v Porovnaní.', 'The trend covers just the selected area. Use Compare to build a custom selection.')}</p>`;
  const tag = t('Počet v roku ', 'Residents in ');
  const go = (key, title, i, disabled) => btn(key, title, i, 'icon', disabled ? 'disabled' : '');
  const arrow = `<div class="peer-paginate">${go('peerPrev', t('Predošlé územia', 'Previous peers'), 'prev', !current)}
   <span>${num(current + 1)} / ${num(pages)}</span>${go('peerNext', t('Ďalšie územia', 'Next peers'), 'next', current >= pages - 1)}</div>`;
  const interval = `<span id="peer-rows" role="status">${displayRows.length ? num(pos + 1) + '–' + num(pos + shown.length) : '0'} / ${num(displayRows.length)}</span>`;
  return `<div class="peer-row-head"><h2 id="peer-neighbours" tabindex="-1">${t('Podľa rozdielu v počte', 'Closest by population')} · ${c.from}</h2>
    ${c.rows.length > pageSize ? `<label class="peer-filter">${icon('search')}<input type="search" maxlength="94" placeholder="${t('Hľadať v skupine', 'Filter peers')}" aria-label="${t('Hľadať v skupine', 'Filter peers')}" value="${esc(input)}" id="peer-search"></label>` : ''}
    ${interval}</div>
    <div class="peer-rows">
     <div class="peer-row col-head"><span>${t('Územie', 'Area')}</span><span>${tag}${c.from}</span><span>${label(c.metric)} · ${c.to}</span></div>
     ${
       shown
         .map(
           (
             r
           ) => `<button class="peer-row" data-peerpick="${r.area.id}" aria-pressed="${r === c.peer}" type="button">
       <span>${marker(r === c.peer ? 'other' : 'dot', `<span><b>${targetName(r)}</b><small>${esc(description(r.area))}</small></span>`)}</span>
       <span>${num(r.start)}</span><strong>${display(r.end[c.metric], c.metric)}</strong>
     </button>`
         )
         .join('') ||
       `<p>${t('Nič sa nenašlo. Skús kód alebo iný názov.', 'No match. Try a code or another name.')}</p>`
     }
    </div>
    <div class="peer-actions">${pages > 1 ? arrow : ''}
    ${btn('peerPair', t('Porovnať označenú dvojicu', 'Compare highlighted pair'), 'compare', 'flat')}</div>`;
}

export function mountPeers(root, ctx) {
  const { index, t, num, delta, getState, render, announce } = ctx;
  const settings = selection(index, location.search);
  let group = null,
    year = null,
    query = '',
    page = 0;
  const display = (value, metric) => measure(value, metric, ctx);
  ctx = { ...ctx, display };
  let updateProof = () => {};
  const get = (selector) => root.querySelector(selector);
  const scopeControl = () => {
    const anchor = index.byId.get(getState().id);
    const available = scopes(anchor);
    if (!available.includes(settings.scope)) settings.scope = 'national';
    return select(
      'peer-scope',
      t('Hľadať podobné v území', 'Area for peers'),
      available.map((k) => [
        k,
        t(
          ...{
            national: ['Slovensko', 'Slovakia'],
            region: ['Kraj', 'Region'],
            district: ['Okres', 'District'],
          }[k]
        ),
      ]),
      settings.scope
    );
  };
  const pageOf = (id) =>
    Math.max(0, Math.floor(group.rows.findIndex((r) => r.area.id === id) / pageSize));
  function browse(keepSearch = false) {
    const list = get('#peer-directory');
    const html = neighbours(group, ctx, query, page);
    if (!keepSearch) {
      list.innerHTML = html;
      return;
    }
    // Preserve the actual text input, caret and composition while filtering.
    const temp = document.createElement('template');
    temp.innerHTML = html;
    const find = (key) => temp.content.querySelector(key);
    get('#peer-rows').textContent = find('#peer-rows').textContent;
    for (const part of ['.peer-rows', '.peer-actions']) get(part).replaceWith(find(part));
  }
  const focus = (selector) => get(selector)?.focus({ preventScroll: true });
  const map = () => {
    const canvas = get('.peer-canvas');
    if (!canvas || !group || root.hidden) return;
    paintPeers(canvas, ctx.geo(), group, ctx, (id) => pick(id, true));
  };
  const observe = new ResizeObserver(map);
  const visit = () => {
    if (!group) return;
    const state = getState();
    const origin = group.focus.area.id;
    const trackSame = origin === state.id && group.from === state.from && group.to === state.to;
    if (!trackSame) {
      year = null;
      query = '';
      page = 0;
    }
  };
  function show() {
    observe.disconnect();
    visit();
    const state = getState();
    const old = group;
    group = cohort(index, state, settings);
    const id = group.peer?.area.id ?? null;
    const same =
      old?.focus.area === group.focus.area &&
      old?.band === group.band &&
      old?.scope === group.scope &&
      old?.from === group.from;
    if (!same || settings.peer !== id) {
      page = pageOf(id);
      query = '';
    }
    settings.peer = id;
    year ??= group.to;
    const expanded = !!get('.proof.group')?.open;
    const previousBase = expanded && old?.focus.area === group.focus.area
      ? old.from === group.from ? Number(get('#test-from')?.value) : old.from
      : null;
    root.innerHTML = bodyFor(group, ctx, expanded, year);
    get('#peer-band').disabled = !group.usable;
    browse();
    moveRule(root, group, year, ctx);
    updateProof = connectProof(root, group, ctx, year, move, usePeriod, previousBase);
    const canvas = get('.peer-canvas');
    if (canvas) {
      map();
      observe.observe(canvas);
    }
  }
  function move(next) {
    if (!group?.years.includes(next)) return;
    year = next;
    moveRule(root, group, year, ctx);
    updateProof(year);
  }
  function usePeriod(from, to) {
    if (!index.years.includes(from) || !index.years.includes(to) || from >= to) return;
    const state = getState();
    state.from = from;
    state.to = to;
    year = to;
    render();
    const label = get('.proof.group summary');
    label?.focus();
    label?.scrollIntoView({ block: 'nearest' });
    announce(t('Zvolené obdobie ', 'Period selected ') + from + ' – ' + to);
  }
  function change() {
    settings.peer = null;
    query = '';
    page = 0;
    year = null;
  }
  function pick(id, onMap = false) {
    if (!group.rows.some((row) => row.area.id === id)) return;
    if (onMap) {
      page = pageOf(id);
      query = '';
    }
    settings.peer = id;
    render();
    if (!onMap) focus('[data-peerpick="' + id + '"]');
    announce(t('Zvýraznené územie', 'Highlighted area') + ' · ' + index.byId.get(id).name);
  }
  root.addEventListener('input', (event) => {
    const field = event.target;
    if (field.id === 'peer-year') {
      move(field.valueAsNumber);
    }
    if (field.id === 'peer-search') {
      query = field.value;
      page = 0;
      browse(true);
    }
  });
  root.addEventListener('click', (event) => {
    const b = event.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.peerpick) {
      pick(b.dataset.peerpick);
      return;
    }
    const action = b.dataset.do;
    const state = getState();
    if (action === 'peerPair' && group.peer) {
      state.compare = [state.id, group.peer.area.id];
      ctx.showView('compare');
      document.querySelector('#nav [data-do=compare]')?.focus();
    }
    if (action === 'peerSwap' && group.peer) {
      const other = group.peer.area.id;
      settings.peer = state.id;
      state.id = other;
      state.area = 'SK0';
      query = '';
      page = 0;
      year = null;
      render();
      get('#peer-title').focus();
    }
    if (action === 'peerPrev' || action === 'peerNext') {
      page += action === 'peerNext' ? 1 : -1;
      browse();
      const available =
        get('[data-do="' + action + '"]:enabled') || get('.peer-paginate button:enabled');
      available?.focus({ preventScroll: true });
    }
    if (action === 'peerExample') {
      reset();
      Object.assign(state, {
        id: 'SK031B518042',
        area: 'SK0',
        metric: 'change',
        from: 2015,
        to: 2025,
      });
      render();
      get('#peer-title').focus();
    }
  });
  function reset() {
    Object.assign(settings, { scope: 'national', band: 25 });
    change();
  }
  return {
    show,
    scopeControl,
    reset,
    change,
    update(key, value) {
      if (key === 'peer-scope') settings.scope = value;
      else if (key === 'peer-band') settings.band = Number(value);
      else if (key === 'peer-metric' && Object.hasOwn(metrics, value)) {
        getState().metric = value;
        return true;
      } else return false;
      change();
      return true;
    },
    append(params) {
      params.set('band', String(settings.band));
      params.set('within', settings.scope);
      if (settings.peer) params.set('peer', settings.peer);
    },
    print() {
      if (group && getState().view === 'peers') {
        moveRule(root, group, group.to, ctx);
        map();
      }
    },
    resume() {
      if (group && getState().view === 'peers') {
        moveRule(root, group, year, ctx);
        map();
      }
    },
    exportCSV() {
      return peerCSV(group, getState().en);
    },
  };
}
