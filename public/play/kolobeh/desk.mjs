import {
  arrange,
  plus,
  check,
  firstDay,
  example,
  seat,
  amend,
  mark,
  allowed,
  week,
  seats,
  proposals,
  minDate,
  maxDate,
} from './plan.mjs';
import { calendar, names, revision } from './calendar.mjs';
import { icon, logo, vignette } from './ink.mjs';

const root = document.querySelector('#app');
const updates = document.querySelector('#updates');
const query = new URLSearchParams(location.search);
let en = query.get('lang') === 'en';
const narrow = matchMedia('(max-width: 839px)');
let current = { sheet: example(query.get('week')), rev: revision() };
const undo = [],
  redo = [];
let selected = 0,
  focusX = 0,
  view = 'availability',
  comparison = null,
  error = '',
  caution = null;
let help = false,
  returnTo = 'first';
const t = (sk, english) => (en ? english : sk);
const brief = (a, b) => a + (a === b ? '' : '–' + b);
const fmt = (d, options) =>
  new Intl.DateTimeFormat(en ? 'en-GB' : 'sk-SK', { ...options, timeZone: 'UTC' }).format(
    new Date(d + 'T00:00:00Z'),
  );
const dname = (s, d) => fmt(plus(s.first, d), { weekday: 'short' }).replace(/\.$/, '');
const num = (s, d) => Number(plus(s.first, d).slice(-2));
const date = (s, d) => fmt(plus(s.first, d), { day: 'numeric', month: 'short' });
const long = (s, d) => fmt(plus(s.first, d), { day: 'numeric', month: 'long', weekday: 'long' });
const span = (s, d, n) =>
  d === -1 ? t('Čaká', 'Waiting') : brief(dname(s, d), dname(s, d + n - 1));
const period = (s, d, n) => {
  const a = plus(s.first, d),
    b = plus(s.first, d + n - 1);
  if (n === 1) return date(s, d);
  if (a.slice(0, 7) === b.slice(0, 7)) return num(s, d) + t('. – ', '–') + date(s, d + n - 1);
  return date(s, d) + ' – ' + date(s, d + n - 1);
};
const sign = (v) => icon(['minus', 'circle', 'star'][v]);
const meaning = (v) => [t('Nemôžem', 'Busy'), t('Môžem', 'Free'), t('Najradšej', 'Preferred')][v];
const days = (n) => n + t(n === 1 ? ' deň' : ' dni', n === 1 ? ' day' : ' days');
const person = (i) => t('Osoba ', 'Borrower ') + seats[i];
const pinName = (s, i) => person(i) + ' · ' + span(s, s.rows[i].pin, s.rows[i].span);
const pinned = (s) => s.rows.flatMap((r, i) => (r.pin >= 0 ? [i] : []));
const announce = (msg) => {
  updates.textContent = msg;
};
const options = (list, value) =>
  list
    .map(
      ([n, label, disabled = false]) =>
        `<option value="${n}"${n === value ? ' selected' : ''}${disabled ? ' disabled' : ''}>${label}</option>`,
    )
    .join('');
const choices = (
  id,
  label,
  list,
  value,
  off = false,
) => `<label class="picker ${id}"><span>${label}</span>
  <select id="${id}"${off ? ' disabled' : ''}>${options(list, value)}</select></label>`;
const between = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => i + lo);
const btn = (id, label, content, off = false) =>
  `<button type="button" id="${id}" title="${label}" aria-label="${label}"${off ? ' disabled' : ''}>${content}</button>`;
function masthead(s, p) {
  return `<header class="mast">
    <div class="top">
      <div class="word">${logo}<h1>Kolobeh</h1></div>
      <span class="topline">${t('Rozpis výpožičiek', 'Shared study kit')}</span>
      <nav aria-label="${t('Nástroje rozpisu', 'Rota controls')}">
        ${btn('undo', t('Späť', 'Undo'), icon('undo'), !undo.length)}
        ${btn('redo', t('Zopakovať', 'Redo'), icon('redo'), !redo.length)}
        <button id="help" type="button" aria-expanded="${help}" aria-controls="guide">${t('Návod', 'Guide')}</button>
        <button id="lang" aria-label="${t('EN · Switch to English', 'SK · Prepnúť do slovenčiny')}" lang="${t('en', 'sk')}">${t('EN', 'SK')}</button>
      </nav>
    </div>
    <div class="tools">
      <div class="item-drawing">${vignette(s.item)}</div>
      <div class="problem">
        <p>${t('Sedem dní na výmenu', 'A seven-day rota')}</p>
        <label><span class="sr">${t('Predmet', 'Item')}</span>
          <select id="item">${options(
            names(en).map((name, i) => [i, name]),
            s.item,
          )}</select>${icon('down')}
        </label>
        <div class="samplelinks">
          <button type="button" id="fresh">${icon('more')}${t('Nový hárok', 'New sheet')}</button>
          <button type="button" id="exam">${t('Pred skúškou', 'Exam week')}</button>
          <button type="button" id="seminar">${t('Seminár', 'Seminar')}</button>
        </div>
      </div>
      <div class="controls">
        <label class="picker first"><span>${t('Prvý deň', 'First day')}</span>
          <input type="date" id="first" aria-describedby="date-message" min="${minDate}" max="${maxDate}" required value="${s.first}" />
        </label>
        ${choices(
          'copies',
          t('Kusy', 'Copies'),
          between(1, 3).map((i) => [i, i]),
          s.copies,
        )}
        ${choices(
          'count',
          t('Ľudia', 'People'),
          between(2, 8).map((i) => [i, i]),
          s.rows.length,
        )}
      </div>
    </div>
    <div id="date-review" class="alert" hidden>
      <p id="date-message" role="status"></p><div>
        <button id="date-apply">${t('Použiť dátum', 'Use date')}</button>
        <button id="date-cancel">${t('Zrušiť', 'Cancel')}</button>
      </div>
    </div>
    <section class="guide" id="guide" aria-labelledby="how" ${help ? '' : 'hidden'}>
      <h2 id="how">${t('Ako sa dohodnúť', 'How it works')}</h2>
      <ol>
        <li>${t(
          'Začni tlačidlom Nový hárok. Každý dostane písmeno a môže si požičať jeden kus na jeden až tri celé dni po sebe.',
          'Choose New sheet to start your own week. Each person has a letter and may borrow one item for one to three consecutive days.',
        )}</li>
        <li>${t(
          'Tlačidlá v riadku menia dostupnosť. Písmenom vyber človeka. Pod tabuľkou nastav dĺžku a prípadne zafixuj začiatok. Zámok chráni dátumy. Číslo kusu sa ešte môže zmeniť.',
          'Set availability in each row. Choose a letter to edit the duration and optionally fix the start below. A lock fixes the dates. The copy number may still change.',
        )}</li>
        <li>${t(
          'Rozpis dá termín čo najviac ľuďom. Pri zhode rozhodne poradie od zvoleného písmena. Potom rozhodne súčet podielov obľúbených dní jednotlivých ľudí a napokon skoršie dátumy.',
          'First give the most people a turn. Break ties in queue order, then by the sum of each person’s preferred share, then by earlier starts in that order.',
        )}</li>
        <li>${t(
          'Vytlač si hárok na prevzatie a vrátenie. Kalendár zahŕňa len pridelené termíny. Opakovaný import zmenenej verzie môže zdvojiť termíny. Po obnovení stránky sa úpravy stratia.',
          'Print a handover sheet or export allocated dates to a calendar. Importing a revised file can duplicate dates. Reloading the page clears your edits.',
        )}</li>
      </ol>
      <p>${t(
        'V tabuľke použi šípky, Home a End. Medzerník prepne stav, čísla 0 až 2 ho nastavia priamo. Tab prejde na ďalšie nastavenie. Ctrl + Z vráti zmenu a Ctrl + Y ju zopakuje.',
        'Use arrows, Home and End inside the grid. Space cycles a cell, 0 to 2 set it directly. Tab moves to the next control. Undo with Ctrl + Z and redo with Ctrl + Y.',
      )}</p>
      <button id="close-guide">${t('Zavrieť návod', 'Close guide')}</button>
    </section>
  </header>`;
}

function matrix(s, p) {
  const who = s.rows[selected];
  const options = [
    [-1, t('Voľný výber', 'Automatic')],
    ...week
      .filter((d) => allowed(who, d))
      .map((d) => {
        const busy = check(amend(s, selected, { pin: d })) === 'capacity';
        return [
          d,
          (who.span === 1 ? dname(s, d) + ' · ' : '') +
            period(s, d, who.span) +
            (busy ? t(' · obsadené', ' · taken') : ''),
          busy,
        ];
      }),
  ];
  const rows = s.rows
    .map((r, i) => {
      const start = p.starts[i];
      const letter = seats[i];
      const hot = selected === i;
      const tag = `<th scope="row"><button id="who-${i}" class="seat" data-col="0" data-i="${i}" tabindex="${hot && focusX === 0 ? 0 : -1}"
      aria-pressed="${hot}">
      <strong>${letter}</strong> ${r.pin < 0 ? `<small>${r.span} d<span class="sr">${t(r.span === 1 ? 'eň' : 'ni', r.span === 1 ? 'ay' : 'ays')}</span></small>` : icon('pin')}
      <span class="sr">${r.pin < 0 ? '' : days(r.span) + t(', pevný termín', ', fixed')}, ${start < 0 ? t('čaká', 'waiting') : span(s, start, r.span)}</span></button></th>`;
      const cells = r.marks
        .map((v, d) => {
          const assigned = start >= 0 && d >= start && d < start + r.span;
          const fixed = assigned && r.pin !== -1;
          const desc =
            person(i) +
            ', ' +
            long(s, d) +
            ', ' +
            meaning(v) +
            (fixed
              ? t(', pevný termín', ', fixed')
              : assigned
                ? t(', pridelené', ', allocated')
                : '');
          return `<td class="${fixed ? 'fixed' : assigned ? 'given' : ''}${d === start ? ' begins' : ''}${assigned && d === start + r.span - 1 ? ' ends' : ''}">
        <button id="dot-${i}-${d}" data-i="${i}" data-col="${d + 1}" data-mark="${v}" aria-label="${desc}"
          tabindex="${hot && focusX === d + 1 ? 0 : -1}" title="${desc}">${sign(v)}</button></td>`;
        })
        .join('');
      return `<tr class="${hot ? 'selected ' : ''}${start === -1 ? 'waiting' : ''}">${tag}${cells}</tr>`;
    })
    .join('');
  return `<section class="availability" aria-labelledby="when" id="availability">
    <div class="section-title">
      <h2 id="when">${t('Kto kedy môže?', 'Who’s free when?')}</h2>
      ${choices(
        'lead',
        t('Prvý v poradí', 'First in line'),
        s.rows.map((r, i) => [i, seats[i]]),
        s.lead,
      )}
    </div>
    <p class="instructions" id="instructions">${t('Kliknutím na deň zmeníš dostupnosť. Písmenom vyberieš človeka.', 'Tap a day to change availability. Choose a letter to edit the loan.')}</p>
    <div class="key">${[0, 1, 2].map((n) => `<span>${sign(n)}${meaning(n)}</span>`).join('')}</div>
    <table class="grid" role="grid" aria-labelledby="when" aria-describedby="instructions">
      <thead><tr><th scope="col">${t('Kto', 'Who')}</th>${week.map((d) => `<th scope="col"><abbr title="${long(s, d)}">${dname(s, d)}</abbr><b>${num(s, d)}</b></th>`).join('')}</tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="pencil">
      <strong aria-hidden="true">${seats[selected]}</strong>
      ${choices(
        'span',
        t('Dĺžka', 'Duration'),
        [1, 2, 3].map((x) => [x, days(x)]),
        who.span,
        who.pin >= 0,
      )}
      ${choices('fixed', t('Pevný termín', 'Fix dates'), options, who.pin)}
      ${
        who.pin >= 0
          ? btn('unpin', t('Uvoľniť termín', 'Release dates'), icon('unlock'))
          : btn(
              'pin',
              t('Zafixovať návrh', 'Fix proposed dates'),
              icon('pin'),
              p.starts[selected] < 0,
            )
      }
    </div>
    <p class="explain">${person(selected)} · ${
      who.pin >= 0
        ? span(s, who.pin, who.span) +
          ' · ' +
          period(s, who.pin, who.span) +
          t(
            ' · Termín je pevný. Ak sa dohoda zmení, odomkni ho.',
            ' · Dates are fixed. Unlock if the agreement changes.',
          )
        : p.starts[selected] >= 0
          ? t(
              'Tmavá plocha je návrh. Zámkom potvrdíš dátumy.',
              'Dark cells are proposed dates. Lock them to keep this allocation.',
            )
          : t(
              'Termín zatiaľ chýba. V rozpise vyber Porovnať.',
              'Still waiting. See the options in the rota.',
            )
    }</p>
  </section>`;
}

function board(s, p) {
  const cases = p.pending
    .map((i) => {
      const row = s.rows[i],
        starts = week.filter((d) => allowed(row, d));
      const suggestion =
        starts.length === 0
          ? t('Chýba súvislý úsek.', 'No continuous slot.')
          : starts.length === 1
            ? t('Jediný termín je obsadený.', 'Only possible slot is taken.')
            : t('Voľné dni sa prekrývajú.', 'Dates clash.');
      return `<li>
      <span class="wait-tag">${seats[i]}</span>
      <span><b>${starts.length === 1 ? period(s, starts[0], row.span) : days(row.span)}</b>${suggestion}</span>
      ${btn('resolve-' + i, t('Porovnať možnosti pre ', 'Compare options for ') + seats[i], t('Porovnať', 'Compare') + icon('arrow'))}
      </li>`;
    })
    .join('');
  const wait = cases
    ? `<section class="queue" aria-label="${t('Bez termínu', 'Waiting list')}">
     <h3>${icon('warning')} ${t('Bez termínu', 'Waiting list')}</h3>
     <ul>${cases}</ul></section>`
    : '';
  const timeline = week
    .map((d) => {
      const items = [];
      for (let k = 0; k < s.copies; ++k) {
        const current = p.load[d].find((x) => x.copy === k);
        if (!current) {
          items.push(`<td class="empty"><span>${t('Voľné', 'Free')}</span></td>`);
        } else if (current.start === d) {
          const { i, end } = current;
          const n = end - d;
          const pinned = s.rows[i].pin >= 0;
          const label =
            seats[i] +
            (n > 1 ? ' ' + days(n) : '') +
            ' · ' +
            period(s, d, n) +
            ' · ' +
            t('Upraviť', 'Edit') +
            (pinned ? t(', pevný termín', ', fixed') : '');
          items.push(`<td rowspan="${n}" class="owner${pinned ? ' promised' : ''}">
          ${btn('loan-' + i, label, `<b>${seats[i]}</b> <span>${n > 1 ? days(n) : ''}</span>${pinned ? icon('pin') : icon('edit')}`)}
        </td>`);
        }
      }
      return `<tr><th scope="row"><span>${dname(s, d)}</span>${date(s, d)}</th>${items.join('')}</tr>`;
    })
    .join('');
  return `<section class="rota" id="rota" aria-labelledby="outcome">
    <div class="section-title">
      <h2 id="outcome">${t('Odovzdanie', 'Handovers')}</h2>
      <strong class="ratio" aria-label="${t('Pridelené termíny', 'Dates allocated')}">${p.loans.length} / ${s.rows.length}</strong>
    </div>
    ${
      comparison
        ? compare(s, p)
        : `${wait}
      <table class="chain">
       <caption class="sr">${t('Rozpis po dňoch a kusoch', 'Allocation by day and copy')}</caption>
       <thead><tr><th scope="col">${t('Dátum', 'Date')}</th>
       ${between(1, s.copies)
         .map((k) => `<th scope="col">${t('Kus ', 'Copy ')}${k}</th>`)
         .join('')}</tr></thead>
       <tbody>${timeline}</tbody>
      </table>
      <div class="publish">
       <button id="ics" ${p.loans.length ? '' : 'disabled'}>${icon('calendar')}${t('Kalendár', 'Calendar')} <span>.ics</span></button>
       <button id="print" ${p.loans.length ? '' : 'disabled'}>${icon('print')}${t('Tlačiť', 'Print')}</button>
      </div>
      <p class="explain">${t(
        'Export obsahuje iba pridelené termíny. Vrátenie vždy do konca posledného dňa.',
        'Only allocated dates are exported. Return by the end of the last marked day.',
      )}</p>`
    }
  </section>`;
}
function compare(s, p) {
  const { i, choices, list } = comparison;
  const header = `<button id="cancel">${icon('back')}${t('Späť na rozpis', 'Back to rota')}</button>
    <h3 id="together">${t('Ako zaradiť ', 'Make room for ')}${seats[i]}${t('?', '')}</h3>`;
  if (!choices.length)
    return `<div class="compare">${header}<p>${t(
      'Nenašla sa jednoduchá zmena, pri ktorej by každý s termínom zostal v rozpise. Skús po dohode zmeniť dĺžku alebo dostupnosť.',
      'No single suggestion keeps everyone already on the rota. Try agreeing a different duration or more available days.',
    )}</p>
    <button id="edit-${i}">${t('Upraviť ', 'Edit ')}${seats[i]} ${icon('arrow')}</button></div>`;
  const a = choices[list];
  const short = (kind) =>
    kind === 'free'
      ? t('Presun', 'Move')
      : kind === 'allow'
        ? t('Iné dni', 'Availability')
        : t('Viac kusov', 'Extra copy');
  const msg =
    a.kind === 'free'
      ? t('Uvoľniť pevný termín', 'Release fixed dates') +
        ' · ' +
        a.details.map((j) => pinName(s, j)).join(', ')
      : a.kind === 'allow'
        ? t('Pridať voľné dni pre ', 'Add availability for ') +
          seats[i] +
          ' · ' +
          a.details.map((d) => date(s, d)).join(', ')
        : t('Pridať na celý týždeň ďalší kus.', 'Add one more copy for the whole week.');
  const describe = (plan, i) => {
    const x = plan.loans.find((row) => row.i === i);
    if (!x) return t('Čaká', 'Waiting');
    return (
      period(s, x.start, x.end - x.start) +
      (a.next.copies > 1 ? ` <small>№${x.copy + 1}</small>` : '')
    );
  };
  const changed = s.rows
    .map((r, j) => {
      const diff =
        p.starts[j] !== a.plan.starts[j] ||
        r.pin !== a.next.rows[j].pin ||
        p.loans.find((x) => x.i === j)?.copy !== a.plan.loans.find((x) => x.i === j)?.copy;
      return `<tr class="${diff ? 'changed' : ''}"><th scope="row">${seats[j]}</th>
      <td>${describe(p, j)}</td><td>${diff ? icon('arrow') : ''}${describe(a.plan, j)}</td></tr>`;
    })
    .join('');
  return `<div class="compare" aria-labelledby="together">${header}
    <div id="variants">${choices.map((x, j) => `<button id="choice-${j}" aria-pressed="${j === list}">${short(x.kind)}</button>`).join('')}</div>
    <p class="advice">${msg}</p>
    <table><caption class="sr">${t('Zmeny pre jednotlivých ľudí', 'Changes for each borrower')}</caption>
      <thead><tr><th scope="col">${t('Kto', 'Who')}</th><th scope="col">${t('Teraz', 'Now')} · ${p.loans.length}</th>
      <th scope="col">${t('Návrh', 'Proposed')} · ${a.plan.loans.length}</th></tr></thead>
      <tbody>${changed}</tbody>
    </table>
    <p class="explain">${t(
      'Šípky označujú zmeny. Termíny uprav až po dohode v skupine.',
      'Arrows mark changes. Check with the group before updating dates.',
    )}</p>
    <button id="apply">${icon('done')}${t('Použiť návrh', 'Use proposal')}</button>
  </div>`;
}

function paperwork(s, p) {
  const item = names(en)[s.item];
  return `<article class="paper">
    <header>${logo}<strong>Kolobeh</strong><span>${t('Preberací hárok', 'Handover record')}</span></header>
    <h2>${item}</h2>
    <p>${fmt(s.first, { dateStyle: 'long' })} – ${fmt(plus(s.first, 6), { dateStyle: 'long' })}
      · ${t('Počet kusov', 'Copies')} ${s.copies}</p>
    <p>${t(
      'Pri prevzatí skontrolujte stav a príslušenstvo. Vráťte do konca posledného dňa. Po kontrole označte políčko.',
      'Check condition and accessories together. Return by the end of the final day. Tick each box after checking.',
    )}</p>
    <table>
      <thead><tr>${[t('Kto', 'Who'), t('Kus', 'Copy'), t('Od', 'From'), t('Do', 'Through'), t('Prevzaté', 'Out'), t('Vrátené', 'Back'), t('Poznámka', 'Condition')].map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead>
      <tbody>${p.loans
        .map(
          ({ i, start, end, copy }) => `<tr><th scope="row">${seats[i]}</th><td>${copy + 1}</td>
      <td>${date(s, start)}</td><td>${date(s, end - 1)}</td><td><i></i></td><td><i></i></td><td></td></tr>`,
        )
        .join('')}</tbody>
    </table>
    <h3>${t('Stav pri vrátení', 'Condition on return')}</h3>
    <p>${
      [
        t(
          'Skontrolujte displej, kryt, tlačidlá a napájanie kalkulačky.',
          'Check the display, cover, keys and power.',
        ),
        t(
          'Skontrolujte väzbu, rohy a prípadné chýbajúce strany.',
          'Check binding, corners and missing pages.',
        ),
        t(
          'Skontrolujte priložený kábel, konektor a kryt nabíjačky.',
          'Check the included cable, connector and charger casing.',
        ),
      ][s.item]
    }</p>
    <div class="writing"></div>
    <p>${t(
      'Hárok je pomôcka pre skupinu. Nevytvára rezerváciu v škole ani v knižnici.',
      'This handover record is for a study group. It does not reserve anything at a school or library.',
    )}</p>
  </article>`;
}

function labels(s, p) {
  const done =
    t('Pridelené termíny', 'Dates allocated') + ' ' + p.loans.length + ' / ' + s.rows.length;
  return `<div class="tabs">
    <button id="a-view" aria-controls="availability" aria-pressed="${view === 'availability'}">${t('Dostupnosť', 'Availability')}</button>
    <button id="r-view" aria-controls="rota" aria-pressed="${view === 'rota'}">${t('Rozpis', 'Rota')} <b>${p.loans.length}/${s.rows.length}</b>${p.pending.length ? icon('warning') : ''}</button>
  </div>
  ${error ? `<div role="alert" class="alert" id="warning">${icon('warning')}<p id="issue">${error}</p><button id="dismiss" aria-describedby="issue">${t('Zavrieť', 'Close')}</button></div>` : ''}
  ${
    caution
      ? `<div role="group" aria-labelledby="verify" class="alert" id="warning">
    ${icon('warning')}<p id="verify">${t(
      'Výberom iného predmetu uvoľníš pevné termíny. Pokračovať?',
      'Changing the item releases the fixed dates. Continue?',
    )}</p>
    <div><button id="keep">${t('Zachovať', 'Keep dates')}</button><button id="release">${t('Uvoľniť', 'Release')}</button></div>
  </div>`
      : ''
  }
  <p class="sr" id="count-summary">${done}</p>`;
}

function bring(id, scroll = false) {
  const el = document.getElementById(id);
  if (!el) return;
  el.focus({ preventScroll: true });
  if (scroll) el.scrollIntoView({ block: 'nearest', behavior: 'instant' });
}
function draw(focus, scroll = false, msg = '') {
  const { sheet: s } = current;
  const p = arrange(s);
  document.documentElement.lang = en ? 'en' : 'sk';
  document.title = 'Kolobeh · ' + t('Týždenný rozpis výpožičiek', 'Shared study kit');
  root.innerHTML = `<div class="stationery" data-view="${view}">${masthead(s, p)}
    ${labels(s, p)}
    <div class="columns">${matrix(s, p)}${board(s, p)}</div>
    <footer><span>${t('Písmená namiesto mien. Rozpis sa po obnovení stránky stratí.', 'Use letters for names. Reloading clears this sheet.')}</span>
      <button id="to-top">${t('Na začiatok', 'Back to top')} ↑</button></footer>
    </div>${paperwork(s, p)}`;
  if (focus) bring(focus, scroll);
  const a = comparison?.choices[comparison.list];
  if (a)
    announce(
      root.querySelector('.advice').textContent + ' ' + a.plan.loans.length + ' / ' + s.rows.length,
    );
  else if (msg)
    announce(
      msg +
        ' ' +
        p.loans.length +
        ' / ' +
        s.rows.length +
        '. ' +
        t('Čakajú ', 'Waiting ') +
        (p.pending.map((i) => seats[i]).join(', ') || '0'),
    );
  return p;
}

function message(kind) {
  return {
    pin: t(
      'Tento deň je pevný. Najprv uvoľni termín pod tabuľkou.',
      'This date is fixed. Unlock it below the grid before editing.',
    ),
    capacity: t(
      'Na ten istý deň sú už pevne pridelené všetky kusy. Najprv uvoľni niektorý termín.',
      'All copies on these dates are fixed. Release a booking first.',
    ),
    count: t(
      'Medzi poslednými ľuďmi je pevný termín. Uvoľni ho pred zmenšením skupiny.',
      'A person leaving the group has a fixed date. Unlock it before reducing the group.',
    ),
    date: t('Zvoľ deň v rozmedzí rokov 1901 až 2099.', 'Choose a date between 1901 and 2099.'),
    bounds: t(
      'Skontroluj hodnotu. Rozpis sa nezmenil.',
      'Check the value. The rota has not changed.',
    ),
  }[kind];
}
function warn(kind, id) {
  caution = null;
  comparison = null;
  error = message(kind);
  returnTo = id;
  draw('dismiss', true);
}
function store(next, focus, scroll = false, msg = t('Upravené.', 'Updated.')) {
  caution = null;
  comparison = null;
  error = '';
  const issue = check(next);
  if (issue) {
    warn(issue, focus);
    return;
  }
  selected = Math.min(selected, next.rows.length - 1);
  undo.push(current);
  if (undo.length > 90) undo.shift();
  redo.length = 0;
  current = { sheet: next, rev: revision() };
  draw(focus, scroll, msg);
}
function rollback(back) {
  const from = back ? undo : redo;
  const to = back ? redo : undo;
  if (!from.length) return;
  to.push(current);
  current = from.pop();
  selected = Math.min(selected, current.sheet.rows.length - 1);
  comparison = null;
  caution = null;
  error = '';
  draw(
    back ? (undo.length ? 'undo' : 'redo') : redo.length ? 'redo' : 'undo',
    false,
    back ? t('Vrátený krok.', 'Undone.') : t('Obnovený krok.', 'Redone.'),
  );
}
function setDot(i, d, val) {
  const s = current.sheet,
    k = s.rows[i];
  selected = i;
  focusX = d + 1;
  const id = 'dot-' + i + '-' + d;
  const fixed = k.pin >= 0 && d >= k.pin && d < k.pin + k.span;
  const next = val ?? (fixed ? 3 - k.marks[d] : (k.marks[d] + 1) % 3);
  if (fixed && next === 0) {
    warn('pin', id);
    return;
  }
  if (next === k.marks[d]) {
    draw(id);
    return;
  }
  store(mark(s, i, d, next), id, false, person(i) + ', ' + date(s, d) + ', ' + meaning(next) + '.');
}
function edit(i, fromRota = false) {
  selected = i;
  focusX = 0;
  view = 'availability';
  comparison = null;
  caution = null;
  error = '';
  draw(
    fromRota ? (current.sheet.rows[i].pin >= 0 ? 'fixed' : 'span') : 'who-' + i,
    fromRota || narrow.matches,
  );
  if (!fromRota) announce(person(i) + ', ' + days(current.sheet.rows[i].span));
}
function changeDateOrItem(next, id) {
  if (!pinned(current.sheet).length) {
    store(next, id);
    return;
  }
  comparison = null;
  error = '';
  caution = { sheet: { ...next, rows: next.rows.map((r) => ({ ...r, pin: -1 })) }, id };
  draw('keep', true);
}
// Browsers fire change for intermediate years (0002, 0020, 0202).
// Preserve the native editor until the user finishes entering the whole date.
function dateReview() {
  const panel = document.querySelector('#date-review');
  const field = document.querySelector('#first');
  const s = current.sheet,
    value = field.value;
  const changed = value !== s.first;
  const valid = firstDay(value);
  field.setAttribute('aria-invalid', String(!valid));
  panel.hidden = !changed;
  panel.querySelector('#date-apply').disabled = !valid;
  let proposal = '';
  if (changed && valid) {
    proposal =
      fmt(value, { dateStyle: 'long' }) + ' – ' + fmt(plus(value, 6), { dateStyle: 'long' }) + '.';
    if (pinned(s).length)
      proposal += t(
        ' Zmenou uvoľníš pevné termíny.',
        ' Changing the week releases the fixed dates.',
      );
  } else if (changed) proposal = message('date');
  document.querySelector('#date-message').textContent = proposal;
  for (const other of root.querySelectorAll(
    '.top,.problem,.picker.copies,.picker.count,.guide,.columns,.tabs,footer,#warning',
  ))
    other.inert = changed;
}
function decideDate(apply) {
  const first = document.getElementById('first').value;
  const s = current.sheet;
  if (!apply) {
    draw('first', true);
    return;
  }
  if (!firstDay(first) || first === s.first) return;
  store({ ...s, first, rows: s.rows.map((r) => ({ ...r, pin: -1 })) }, 'first', true);
}
root.addEventListener('input', (e) => {
  if (e.target.id === 'first') dateReview();
});
root.addEventListener('change', (event) => {
  const { id, value } = event.target;
  const n = Number(value),
    { sheet: s } = current;
  switch (id) {
    case 'item':
      if (n !== s.item) changeDateOrItem({ ...s, item: n }, id);
      break;
    case 'first':
      dateReview();
      break;
    case 'copies':
      store({ ...s, copies: n }, id);
      break;
    case 'lead':
      store({ ...s, lead: n }, id);
      break;
    case 'count':
      if (s.rows.slice(n).some((r) => r.pin >= 0)) {
        warn('count', id);
        return;
      }
      store(
        {
          ...s,
          rows: Array.from({ length: n }, (_, i) => s.rows[i] || seat()),
          lead: s.lead < n ? s.lead : 0,
        },
        id,
      );
      break;
    case 'span':
      store(amend(s, selected, { span: n }), id);
      break;
    case 'fixed':
      store(amend(s, selected, { pin: n }), id);
      break;
  }
});
root.addEventListener('keydown', (e) => {
  if (e.isComposing || e.altKey) return;
  if (!document.getElementById('date-review').hidden) {
    if (e.key === 'Escape' || (e.key === 'Enter' && e.target.id === 'first')) {
      e.preventDefault();
      decideDate(e.key === 'Enter');
    }
    return;
  }
  const { key, target } = e;
  if ((e.ctrlKey || e.metaKey) && target.id !== 'first' && ['z', 'y'].includes(key.toLowerCase())) {
    e.preventDefault();
    rollback(key.toLowerCase() === 'z' && !e.shiftKey);
    return;
  }
  if (e.shiftKey) return;
  if (key === 'Escape') {
    if (caution) {
      const id = caution.id;
      caution = null;
      draw(id, true);
    } else if (error) {
      error = '';
      draw(returnTo, true);
    } else if (comparison) {
      const i = comparison.i;
      comparison = null;
      draw('resolve-' + i, true);
    } else if (help) {
      help = false;
      draw('help', true);
    }
    return;
  }
  if (!target.matches('button[data-col]')) return;
  const s = current.sheet;
  let x = +target.dataset.col,
    i = +target.dataset.i;
  switch (key) {
    case 'ArrowLeft':
      x--;
      break;
    case 'ArrowRight':
      x++;
      break;
    case 'ArrowUp':
      i--;
      break;
    case 'ArrowDown':
      i++;
      break;
    case 'Home':
      x = 0;
      if (e.ctrlKey || e.metaKey) i = 0;
      break;
    case 'End':
      x = 7;
      if (e.ctrlKey || e.metaKey) i = s.rows.length - 1;
      break;
    case '0':
    case '1':
    case '2':
      if (x > 0) {
        e.preventDefault();
        setDot(i, x - 1, +key);
      }
      return;
    default:
      return;
  }
  e.preventDefault();
  if (i < 0 || i >= s.rows.length || x < 0 || x > 7) return;
  selected = i;
  focusX = x;
  const id = x === 0 ? 'who-' + i : 'dot-' + i + '-' + (x - 1);
  if (i !== +target.dataset.i) draw(id, true);
  else {
    target.tabIndex = -1;
    document.getElementById(id).tabIndex = 0;
    bring(id, true);
  }
});
function sendCalendar() {
  const { sheet, rev } = current;
  const content = calendar(sheet, rev, en);
  const url = URL.createObjectURL(new Blob([content], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Kolobeh-' + sheet.first + '-' + t('SK', 'EN') + '.ics';
  document.body.append(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 20000);
  announce(t('Súbor pre kalendár je pripravený.', 'Calendar file ready.'));
}
root.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const id = b.id;
  const { sheet: s } = current;
  const [op, n, d] = id.split('-');
  const i = +n;
  if (op === 'who') {
    edit(i);
    return;
  }
  if (op === 'dot') {
    setDot(i, +d);
    return;
  }
  if (op === 'loan' || op === 'edit') {
    edit(i, true);
    return;
  }
  if (op === 'resolve') {
    view = 'rota';
    error = '';
    caution = null;
    comparison = { i, choices: proposals(s, arrange(s), i), list: 0 };
    draw(comparison.choices.length ? 'choice-0' : 'cancel', true);
    return;
  }
  if (op === 'choice') {
    comparison.list = i;
    draw(id, false);
    return;
  }
  switch (id) {
    case 'date-apply':
    case 'date-cancel':
      decideDate(id === 'date-apply');
      break;
    case 'undo':
    case 'redo':
      rollback(id === 'undo');
      break;
    case 'to-top':
      bring('help', true);
      break;
    case 'fresh':
    case 'exam':
    case 'seminar':
      view = 'availability';
      selected = 0;
      focusX = 0;
      store(example(id), id, false, t('Nový týždeň.', 'New week.'));
      break;
    case 'pin':
      store(
        amend(s, selected, { pin: arrange(s).starts[selected] }),
        'unpin',
        false,
        t('Pevne pridelené.', 'Dates fixed.'),
      );
      break;
    case 'unpin':
      store(amend(s, selected, { pin: -1 }), 'fixed', false, t('Uvoľnené.', 'Dates released.'));
      break;
    case 'help':
    case 'close-guide':
      help = !help;
      draw('help', true);
      break;
    case 'lang':
      en = !en;
      error = '';
      if (window.parent === window) {
        const path = new URL(location.href);
        path.searchParams.set('lang', en ? 'en' : 'sk');
        history.replaceState(null, '', path);
      }
      draw('lang');
      break;
    case 'apply': {
      const opt = comparison.choices[comparison.list];
      selected = comparison.i;
      focusX = 0;
      store(opt.next, 'loan-' + selected, true, t('Návrh prijatý.', 'Change applied.'));
      break;
    }
    case 'cancel': {
      const k = comparison.i;
      comparison = null;
      draw('resolve-' + k, true);
      break;
    }
    case 'dismiss':
      error = '';
      draw(returnTo, true);
      break;
    case 'keep': {
      const field = caution.id;
      caution = null;
      draw(field, true);
      break;
    }
    case 'release':
      store(caution.sheet, caution.id, true);
      break;
    case 'a-view':
    case 'r-view':
      view = id === 'a-view' ? 'availability' : 'rota';
      draw(id, true);
      break;
    case 'ics':
      sendCalendar();
      break;
    case 'print':
      window.print();
      break;
  }
});
function reportHeight() {
  if (window.parent !== window && window.location.origin !== 'null') {
    const value = Math.ceil(root.getBoundingClientRect().height);
    if (value > 0) window.parent.postMessage({ kind: 'lab-height', value }, location.origin);
  }
}
draw();
document.body.dataset.ready = 'true';
if (window.parent !== window) {
  new ResizeObserver(reportHeight).observe(root);
  document.fonts.ready.then(reportHeight);
  reportHeight();
}
