import { btn, h, icon, link, select } from './ui.js';
import { links } from './calendar.js';
import { clock } from './plan.js';
import { background } from './paths.js';
import {
  draftTransfers,
  knownRoom,
  reserves,
  roomCodes,
  routePoints,
  sample,
  speeds,
  transfers,
  walkHref,
} from './transfers.js';

const osm = 'https://www.openstreetmap.org/copyright';
const fmk = 'https://fmk.ucm.sk/sk/studuj-fmk/bakalarske-magisterske-studium/prvy-semester/';
const credit = () => link(osm, '© OpenStreetMap contributors · ODbL 1.0');
const names = {
  herdu: 'Nám. J. Herdu',
  vjame: 'V Jame',
  skladova: 'Skladová',
  hajdoczyho: 'Hajdóczyho',
  spacince: 'Špačince',
};
const pressed = (yes) => 'aria-pressed="' + Boolean(yes) + '"';
const tempo = (n, lang) => n.toLocaleString(lang === 'sk' ? 'sk-SK' : 'en-GB') + ' km/h';
const model = (t) =>
  t(
    'Model medzi bodmi na mape. Presuny v budovách, hľadanie vchodu a čakanie na priechodoch treba pripočítať.',
    'Model between map points. Allow extra time indoors, to find entrances and to wait at crossings.'
  );
const labels = (t) => ({
  studio: t('Cvičenie', 'Tutorial'),
  lecture: t('Prednáška', 'Lecture'),
  'lecture-alt': t('Prednáška', 'Lecture'),
  lab: t('Praktikum', 'Practical'),
  project: t('Seminár', 'Seminar'),
  field: t('Laboratórium', 'Lab'),
});
const tone = (row) =>
  row.kind === 'walk'
    ? row.slack > 0
      ? 'roomy'
      : row.slack === 0
        ? 'exact'
        : 'short'
    : ['overlap', 'blocked'].includes(row.kind)
      ? 'short'
      : 'review';

function verdict(t, row) {
  if (row.kind === 'walk') {
    if (row.slack === 0) return t('Presne na čas', 'No time to spare');
    const min = Math.abs(row.slack) + ' min';
    if (row.slack > 0) return t('Navyše ' + min, min + ' spare');
    const missing = row.slack <= -2 && row.slack >= -4 ? 'Chýbajú ' : 'Chýba ';
    return t(missing + min, min + ' short');
  }
  return {
    overlap: t('Kolízia hodín', 'Classes overlap'),
    blocked: t('Over poradie', 'Check order'),
    indoor: t('V jednej budove', 'Same building'),
    regional: t('Mimo Trnavy', 'Outside Trnava'),
    unmapped: t('Over učebňu', 'Check room'),
    venue: t('Samostatné kino', 'Separate cinema'),
    invalid: t('Over čas', 'Check time'),
  }[row.kind];
}

function explanation(t, row) {
  return {
    overlap: t(
      'Tieto hodiny sa prekrývajú. Najprv over ich časy a opakovanie v AIS2.',
      'These classes overlap. Check their times and frequency in AIS2 first.'
    ),
    blocked: t(
      'Jedna z hodín sa prekrýva s ďalšou. Kým nie je jasné poradie, cestu nepočítame.',
      'One class overlaps another. Resolve the order before estimating a walk.'
    ),
    indoor: t(
      'Oba kódy patria do rovnakej budovy. Čas na chodby, výťah či schody nepoznáme. Skontroluj poschodie a číslo dverí.',
      'Both room codes refer to the same building. Indoor walking, lift and stair times are unknown. Check the floor and door number.'
    ),
    regional: t(
      'Špačince sú mimo mesta. Mestská zastávka Špačinská je inde. Skontroluj regionálny spoj, následnú chôdzu a miesto výučby.',
      'Špačince is outside the city. Špačinská is a different stop in Trnava. Check regional transport, the walk from the stop and the class location.'
    ),
    unmapped: t(
      'Zadaj presný kód z rozvrhu, napríklad SMS35 alebo JC11. Neznámy kód ani prázdna učebňa neznamenajú nulový presun.',
      'Use an exact timetable code such as SMS35 or JC11. A missing or unrecognised code does not mean zero travel time.'
    ),
    venue: t(
      'Kino OKO má samostatný vstup na námestí. Bod hlavnej budovy nie je vstupom do kina.',
      'Kino OKO has a separate entrance on the square. The main building marker does not locate the cinema door.'
    ),
    invalid: t('Skontroluj začiatok a koniec hodín.', 'Check the start and end times.'),
  }[row.kind];
}

function caution(t, ...rows) {
  const messages = [];
  if (rows.some((row) => [row.from, row.to].includes('hajdoczyho')))
    messages.push(
      t(
        'Plnú prevádzku na Hajdóczyho plánuje UCM od letného semestra 2026/27. Over miesto výučby v rozvrhu.',
        'UCM plans full use of Hajdóczyho from summer term 2026/27. Check your timetable for the location.'
      )
    );
  if (rows.some((row) => [row.a, row.b].some((b) => knownRoom(b.room)?.code === 'ZMH331')))
    messages.push(
      t(
        'Legenda pri ZMH331 uvádza H311. Číslo dverí si over na fakulte.',
        'The room key lists H311 beside ZMH331. Confirm the door number with the faculty.'
      )
    );
  return messages.length
    ? `<p class="trip-caution">${icon('warning')}${messages.join(' ')}</p>`
    : '';
}

// North-up overview from the same outdoor geometry as the full walking guide.
// A and B label the graph endpoints. Bearings and positions aren't live GPS.
function stripMap(row) {
  const points = routePoints(row);
  const x = points.map((p) => p[0]),
    y = points.map((p) => p[1]);
  const left = Math.min(...x),
    right = Math.max(...x),
    top = Math.min(...y),
    bottom = Math.max(...y);
  const scale = Math.min(410 / Math.max(1, right - left), 112 / Math.max(1, bottom - top));
  const tx = 255 - ((left + right) * scale) / 2,
    ty = 86 - ((top + bottom) * scale) / 2;
  const line = (d, stroke, w) =>
    `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w / scale}"/>`;
  const pin = ([u, v], key) => `<g transform="translate(${tx + u * scale} ${ty + v * scale})">
    <circle r="16" stroke="#fff" stroke-width="3" fill="${key === 'A' ? '#123e34' : '#a84522'}"/>
    <text y="5" fill="#fff" font-weight="800" text-anchor="middle" font-size="15">${key}</text></g>`;
  const route = 'M' + points.map((point) => point.join(',')).join(' ');
  return `<svg class="trip-map" viewBox="0 0 510 172" aria-hidden="true" focusable="false">
    <rect width="510" height="172" fill="#e1eadf"/>
    <g transform="translate(${tx} ${ty}) scale(${scale})" stroke-linecap="round" stroke-linejoin="round">
      <path d="${background.green}" fill="#bcdabd"/>
      <path d="${background.water}" fill="#94c6c7"/>
      ${line(background.waterway, '#94c6c7', 2)}${line(background.street, '#fafbf5', 2.4)}
      ${line(background.main, '#cad7c6', 6)}${line(background.main, '#fffefa', 4.5)}
      <path d="${background.sites}" fill="#a9bdaa" stroke="#73937e" stroke-width="${0.9 / scale}"/>
      ${line(route, 'white', 8)}${line(route, '#185440', 5)}
    </g>
    ${pin(points[0], 'A')}${pin(points.at(-1), 'B')}
    <path d="M488 10l-6 21 6-4 6 4Z" fill="#123e34"/>
  </svg>`;
}

function timing(t, r) {
  const ratio = (n) => (100 * n) / Math.max(r.needed, r.gap);
  return `<div class="trip-time">
    <div class="trip-edges"><b>${clock(r.a.end)}</b>
      <span>${t('Prestávka', 'Break')} ${r.gap} min</span><b>${clock(Math.max(r.b.start, r.ready))}</b></div>
    <div class="trip-scale" aria-hidden="true">
      <i class="trip-walk" style="width:${ratio(r.walk)}%"></i>
      <i class="trip-buffer" style="width:${ratio(r.reserve)}%"></i>
      <i class="trip-tick" style="left:${ratio(r.gap)}%"></i>
    </div>
    <div class="trip-key">
      <span>${t('Chôdza', 'Walk')} <b>${r.walk} min</b></span>
      <span>${t('Rezerva', 'Buffer')} <b>${r.reserve} min</b></span>
      <span>${t('Spolu', 'Total')} <b>${r.needed} min</b></span>
    </div>
    <div class="trip-class-edge">${t('Začiatok ďalšej hodiny', 'Next class starts')} <b>${clock(r.b.start)}</b></div>
    <p>${t('Pri odchode o ', 'Leaving at ')}${clock(r.a.end)}${t(' vychádza príchod na ', ' gives an estimated arrival of ')}
    <b>${clock(r.arrival)}</b>${t(', s rezervou ', ', or ')}<b>${clock(r.ready)}</b>${t('.', ' with the buffer.')}</p>
  </div>`;
}

const room = (t, b) => h(b.room?.trim() || t('Bez kódu', 'No code'));
const labelPair = (t, r) => `${room(t, r.a)} <span aria-hidden="true">→</span> ${room(t, r.b)}`;
const gapText = (t, r) => (r.gap < 0 ? t('Prekrytie', 'Overlap') : r.gap + ' min');

function list({ t, weekdays }, rows, index) {
  const start = Math.floor(index / 5) * 5;
  const items = rows
    .slice(start, start + 5)
    .map((r, n) => {
      const current = index === start + n;
      return `<li><button type="button" class="trip-row ${tone(r)}" data-action="tripRow" data-id="${start + n}"
      ${pressed(current)} aria-controls="trip-detail">
      <span class="trip-clock"><b>${clock(r.a.end)} · ${clock(r.b.start)}</b>
       <small>${gapText(t, r)}</small></span>
      <span class="trip-codes"><b>${labelPair(t, r)}</b><small>${verdict(t, r)}</small></span>
      ${icon('next')}</button></li>`;
    })
    .join('');
  return `<div class="trip-day">
    <h2>${weekdays[rows[index].a.day - 1]}<small>${t('Presun', 'Transfer')} ${index + 1} / ${rows.length}</small></h2>
    <ol>${items}</ol>
    ${
      rows.length > 5
        ? `<div class="trip-pages">
       ${btn('tripRow', t('Predošlé', 'Previous'), 'prev', 'secondary', start - 1, start === 0 ? 'disabled' : '')}
       ${btn('tripRow', t('Ďalšie', 'Next'), 'next', 'secondary', start + 5, start + 5 >= rows.length ? 'disabled' : '')}</div>`
        : ''
    }
    <p>${t(
      'Vyber dvojicu hodín. Časy ukazujú koniec prvej a začiatok druhej hodiny.',
      'Choose a pair. Times show the end of one class and the start of the next.'
    )}</p>
    ${rows[index].kind !== 'walk' && rows.some((r) => r.kind === 'walk') ? credit() : ''}
  </div>`;
}

function detail(ctx, r, demo) {
  const { t, lang, name, where } = ctx;
  const stops = [
    [r.a, r.from, 'A'],
    [r.b, r.to, 'B'],
  ]
    .map(
      ([b, id, tag]) => `<div>
      <span class="stop-key">${tag}</span><div><h3>${room(t, b)}${id ? ' · ' + names[id] : ''}</h3>
      <p>${clock(b.start)}–${clock(b.end)} · ${h(demo ? labels(t)[b.id] : name(b))}</p></div>
      ${btn(demo ? 'tripEdit' : 'editSlot', (demo ? t('Upraviť ukážku', 'Edit example') : t('Upraviť', 'Edit')) + ' ' + clock(b.start), 'edit', 'square', b.id)}
    </div>`
    )
    .join('');
  const href = walkHref(r, lang, where);
  const body = href
    ? `<div class="trip-chart">
      ${timing(t, r)}
      <figure><a class="open-walk" target="_blank" rel="noopener noreferrer" href="${h(href)}">
        ${stripMap(r)}<strong>${t('Otvoriť trasu v Kompase UCM', 'Open walk in Kompas UCM')}${icon('link')}</strong>
      </a><figcaption>${credit()}</figcaption></figure>
    </div>
    <p class="trip-explain">${model(t)} ${t(
      'Odkaz prenesie iba budovy a jazyk. Prestávku, tempo aj rezervu v Kompase nastav ručne.',
      'Only buildings and language are linked. Set the break, pace and buffer manually in Kompas.'
    )}</p>`
    : `<div class="trip-guide"><h3>${t('Bez odhadu chôdze', 'No walking estimate')}</h3>
      <p>${explanation(t, r)}</p>
      ${r.kind === 'regional' ? link(links.welcome + '#page=10', t('Doprava podľa FPV', 'FPV transport guide')) : link(links.places, t('Legenda učební', 'Room key'))}
    </div>`;
  return `<article id="trip-detail" class="${tone(r)}" aria-labelledby="trip-status">
    <div class="trip-outcome">
      <h2 id="trip-status" tabindex="-1" aria-live="polite" aria-atomic="true">${verdict(t, r)}</h2>
      <span>${r.kind === 'walk' ? r.distance + ' m · ' + tempo(r.pace, lang) : gapText(t, r)}</span>
    </div>
    <div class="trip-stops">${stops}</div>
    ${caution(t, r)}${body}
  </article>`;
}

export function exampleEditor({ t, weeks }, b) {
  const values = roomCodes.map((code) => [code, code + ' · ' + names[knownRoom(code).building]]);
  const field = (id, label, value) => `<label class="field">${label}
    <input type="time" id="${id}" required step="60" min="06:00" max="22:00" value="${clock(value)}" autocomplete="off"></label>`;
  return `<form id="example-form" data-id="${h(b.id)}">
    <p><b>${labels(t)[b.id]}</b> · ${weeks[b.week]}</p>
    <p>${t('Meníš iba ukážku do obnovenia stránky.', 'Only the example changes, until you reload.')}</p>
    <div class="fieldGrid">${field('example-start', t('Od', 'From'), b.start)}${field('example-end', t('Do', 'To'), b.end)}</div>
    <label class="field">${t('Učebňa', 'Room')}${select('example-room', t('Učebňa', 'Room'), values, b.room)}</label>
    <div id="example-hints" aria-live="polite"></div>
    <div class="dialogActions">
      <button type="submit" class="primary">${icon('check')}${t('Použiť v ukážke', 'Apply to example')}</button>
      ${btn('close', t('Zrušiť', 'Cancel'), '', 'secondary')}
    </div>
  </form>`;
}

function controls({ t, lang, weeks, weekdays }, settings, days) {
  const { parity, pace, reserve, day } = settings;
  const field = (id, label, pairs, value) =>
    `<label class="trip-field">${label}${select(id, label, pairs, value)}</label>`;
  return `<div class="trip-controls">
    <div>${['odd', 'even'].map((p) => btn('tripWeek', weeks[p], '', '', p, pressed(parity === p))).join('')}</div>
    ${
      days.length > 1
        ? field(
            'trip-day',
            t('Deň', 'Day'),
            days.map((id) => [id, weekdays[id - 1]]),
            day
          )
        : ''
    }
    ${field(
      'trip-speed',
      t('Tempo chôdze', 'Walking pace'),
      speeds.map((n) => [n, tempo(n, lang)]),
      pace
    )}
    ${field(
      'trip-reserve',
      t('Rezerva', 'Buffer'),
      reserves.map((n) => [n, n + ' min']),
      reserve
    )}
    ${btn('tripReset', settings.demo ? t('Obnoviť ukážku', 'Reset example') : t('Obnoviť tempo a rezervu', 'Reset pace and buffer'), 'undo', 'flat')}
  </div>`;
}

export function transferPage(ctx, settings, blocks) {
  const { t, weeks, weekdays, termSwitch } = ctx;
  const { demo, parity } = settings;
  const all = transfers(demo ? (settings.example ?? sample) : blocks, parity, settings);
  const days = [...new Set(all.map((r) => r.a.day))];
  if (!days.includes(settings.day)) settings.day = days[0] ?? 1;
  const rows = all.filter((row) => row.a.day === settings.day);
  settings.index = Math.min(Math.max(0, settings.index), Math.max(0, rows.length - 1));
  const selected = rows[settings.index];
  const heading = t('Presuny medzi hodinami', 'Between classes');
  const subtitle = demo
    ? t(
        'Vymyslené hodiny. Ceruzkou upravíš čas aj učebňu bez zmeny vlastného rozvrhu.',
        'Fictional classes. Use the pencil to try times and rooms without changing your own timetable.'
      )
    : t(
        'Vidíš dni s aspoň dvoma hodinami vo svojom rozvrhu v zvolenom týždni.',
        'From your manual timetable. Showing days with at least two classes in this week.'
      );
  const info = t('Zdroje a spôsob výpočtu', 'Sources and method');
  const empty = `<div class="trip-empty"><h2>${t('Zatiaľ niet čo porovnať', 'Nothing to compare yet')}</h2>
    <p>${t(
      'Pridaj do jedného dňa aspoň dve hodiny s kódmi učební. Ak máš hodiny len každý druhý týždeň, prepni párnosť.',
      'Enter at least two classes and their room codes on one day. For classes every other week, switch week parity.'
    )}</p>
    ${btn('timetable', t('Otvoriť môj týždeň', 'Open my week'), 'timetable', 'primary')}
    ${btn('tripSource', t('Skúsiť ukážku', 'Try the example'), 'transfers', 'flat', 'demo')}</div>`;
  return `<div class="trip-head">
    <div><small>${t('Neoficiálny plánovač', 'Independent planner')} · FPV UCM / 2026–27</small>
      <h1 tabindex="-1">${heading}</h1></div>
    <div class="trip-source">
      ${btn('tripSource', t('Ukážkový deň', 'Example day'), '', '', 'demo', pressed(demo))}
      ${btn('tripSource', t('Môj rozvrh', 'My timetable'), '', '', 'mine', pressed(!demo))}
    </div>
  </div>
  <div class="trip-sub">${demo ? '' : termSwitch()}<p>${subtitle}</p></div>
  ${controls(ctx, settings, days)}
  <p class="trip-paper">${demo ? t('Ukážkový deň', 'Example day') : t('Môj rozvrh', 'My timetable')} · ${weeks[parity]} · ${weekdays[settings.day - 1]} · ${tempo(settings.pace, ctx.lang)} · ${t('rezerva', 'buffer')} ${settings.reserve} min</p>
  ${selected ? `<div class="trip-spread">${list(ctx, rows, settings.index)}${detail(ctx, selected, demo)}</div>` : empty}
  <div class="trip-after">
    <details><summary>${info}</summary>
      <p>${t(
        'Porovnávam po sebe idúce hodiny osobitne pre nepárny a párny týždeň podľa ISO. Čas chôdze na trase z Kompasu UCM zaokrúhľujem nahor na minúty a pripočítam rezervu.',
        'I compare adjacent classes separately for odd and even ISO weeks. Walking time along a Kompas UCM route is rounded up to whole minutes before the buffer is added.'
      )}</p>
      <p>${t(
        'Pri štyroch mestských budovách je známych šesť peších trás. Vynechanie schodov označených v mape ich nemení. Bezbariérovosť nie je overená. Mapové údaje z 11. 12. 2026, kódy overené 28. 12. 2026.',
        'There are six walks between four city buildings. Excluding mapped steps gives the same paths. Step-free access is unverified. Map data dated 11 Dec 2026, room codes checked 28 Dec 2026.'
      )}</p>
      <p>${t(
        'Časy a miestnosti si over v AIS2. Ukážka tam nepristupuje.',
        'Confirm times and rooms in AIS2. The planner does not access it.'
      )}</p>
      <div>${link(links.places, t('Legenda FPV', 'FPV room key'))}
      ${link(links.welcome + '#page=9', t('Manuál FPV', 'FPV handbook'))}
      ${link(fmk, t('Učebne FMK', 'FMK rooms'))}
      ${link('./paths.js', t('Mapové dáta · ODbL 1.0', 'Map data · ODbL 1.0'))}</div>
    </details>
    ${btn('timetable', t('Prejsť na môj týždeň', 'Go to my week'), 'timetable', 'flat')}
  </div>`;
}

export function transferNote({ t, weeks }, blocks, settings) {
  const rows = transfers(blocks, settings.parity, settings);
  const late = rows.filter((r) => r.kind === 'walk' && r.slack < 0);
  const unmeasured = rows.filter((r) => r.kind !== 'walk');
  const n = rows.length;
  const title = n
    ? t('Prestávky medzi hodinami', 'Class breaks') + ' · ' + weeks[settings.parity]
    : t('Stíhaš presuny medzi budovami?', 'Time to walk between classes?');
  const note = n
    ? t('Krátke prestávky', 'Short breaks') +
      ' ' +
      late.length +
      ' / ' +
      n +
      ' · ' +
      t('Bez odhadu', 'Without estimate') +
      ' ' +
      unmeasured.length +
      ' · ' +
      tempo(settings.pace, settings.lang) +
      ' · ' +
      t('rezerva', 'buffer') +
      ' ' +
      settings.reserve +
      ' min'
    : t(
        'Zadaj dve hodiny v jeden deň alebo skús ukážku s Kompasom UCM.',
        'Add two classes on one day or explore the example with Kompas UCM.'
      );
  return `<div class="trip-week${late.length ? ' short' : ''}">
    ${icon('transfers')}<div><b>${title}</b><p>${note}</p>${n ? credit() : ''}</div>
    ${btn('tripOpen', n ? t('Skontrolovať presuny', 'Check transfers') : t('Skúsiť ukážku', 'Try example'), 'next', 'secondary', n ? 'mine' : 'demo')}</div>`;
}

export function slotNote({ t, weeks }, blocks, draft, settings) {
  const rows = draftTransfers(blocks, draft, settings);
  if (!rows.length) return '';
  return `<div class="trip-draft">
    <b>${t('Presuny pri tejto hodine', 'Transfers for this class')}</b>
    <ul>${rows
      .map(
        (r) => `<li class="${tone(r)}">
      <small>${weeks[r.week]} · ${labelPair(t, r)}</small>
      <strong>${verdict(t, r)}</strong>
      ${r.kind === 'walk' ? `<span>${t('Prestávka', 'Break')} ${r.gap} min · ${r.walk} + ${r.reserve} min</span>` : ''}
      </li>`
      )
      .join('')}</ul>
    ${caution(t, ...rows)}
    ${rows.some((r) => r.kind === 'walk') ? `<p>${tempo(settings.pace, settings.lang)} · ${model(t)}</p>${credit()}` : ''}
  </div>`;
}
