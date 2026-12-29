import {
  arrivalOptions,
  compareChoices,
  deadline,
  decision,
  delayLimit,
  firstDifference,
  rowAt,
} from './delay.js';
import { local } from './clock.js';
import {
  badge,
  changeCount,
  clock,
  duration,
  h,
  occurrence,
  shortDate,
  sourceName,
  t,
} from './display.js';
import { icon } from './icons.js';
import { timing } from './changes.js';

const pad = (n) => String(n).padStart(2, '0');
const pace = (n) => pad(Math.floor(n / 60)) + ':' + pad(n % 60);
const elapsed = (n) => (n ? duration(n) : '0 s');
const delta = (n) => (n === null ? '—' : (n > 0 ? '+' : n < 0 ? '−' : '') + elapsed(Math.abs(n)));
const bay = (p) => (p.platform ? ' · ' + t('nást.', 'plat.') + '\u00a0' + h(p.platform) : '');
const stop = (p) => h(p.name) + bay(p);
const stamp = (sec, date) => (sec === undefined ? '—' : clock(sec, date));
const station = (p) => h(p.name);

// Each transfer has its own margin. Never offer a delay test for in-seat links.
export function delayEntry(journey, state) {
  if (state.recovery) return '';
  const changes = journey.legs.flatMap((leg, i) => {
    const change = timing(journey, i, state.query.minutes);
    if (!change || change.point.place === state.query.to) return [];
    return [
      `<button data-test-delay="${i}"><span>${icon('clock')}${t('Vyskúšať meškanie', 'Test a delay')}</span><span>${station(change.point)} · ${t('navyše ', 'spare ')}<b>${elapsed(change.spare)}</b></span>${icon('forward')}</button>`,
    ];
  });
  return changes.length ? `<div class="delay-links">${changes.join('')}</div>` : '';
}

function dial(seconds, spare) {
  const polar = (sec, r) => {
    const a = (((sec / delayLimit) * 260 - 130) * Math.PI) / 180;
    return [80 + Math.sin(a) * r, 80 - Math.cos(a) * r].map((x) => x.toFixed(2)).join(' ');
  };
  const ticks = Array.from(
    { length: 31 },
    (_, i) =>
      `<path d="M${polar(i * 60, i % 5 ? 61 : 56)} L${polar(i * 60, 67)}" stroke-width="${i % 5 ? 1.5 : 3}"/>`
  ).join('');
  const range = (end, colour) =>
    end > 0
      ? `<path d="M${polar(0, 49)} A49 49 0 ${(end / delayLimit) * 260 > 180 ? 1 : 0} 1 ${polar(end, 49)}" fill="none" stroke="${colour}" stroke-width="7"/>`
      : '';
  return `<svg aria-hidden="true" viewBox="0 0 160 135"><g stroke="#c4d9ea">${ticks}</g>
  ${range(delayLimit, '#486783')}${range(Math.min(delayLimit, spare), '#67d6ac')}
  <path d="M80 80 L${polar(seconds, 62)}" stroke="#ffcf39" stroke-width="3.5"/>
  <circle cx="80" cy="80" r="7" fill="#ffcf39"/><circle cx="80" cy="80" r="2" fill="#102b4b"/>
  <g fill="#eaf4ff" text-anchor="middle" font-size="12" font-weight="650"><text x="50" y="130">0</text><text x="110" y="130">30</text><text x="80" y="10">15</text></g></svg>`;
}

function control(board, seconds) {
  const hit = Math.min(board.spare, delayLimit);
  const named = (sec, label) => `<button data-delay-to="${sec}">${label} <b>${pace(sec)}</b></button>`;
  return `<div class="gauge">
 <div class="gauge-head"><div id="clock-face">${dial(seconds, board.spare)}</div>
 <div><label for="delay-range">${t('Meškanie linky', 'Delay on line')} ${h(board.incoming.line.code)}</label>
 <b id="delay-digits">${pace(seconds)}</b><span>${t('minúty a sekundy', 'minutes and seconds')}</span></div></div>
 <div class="adjust"><button data-shift="-1" aria-label="−1 s · ${t('O sekundu menej', 'One second less')}">−1 s</button>
 <input id="delay-range" type="range" min="0" max="${delayLimit}" step="1" value="${seconds}" aria-valuetext="${elapsed(seconds)}">
 <button data-shift="1" aria-label="+1 s · ${t('O sekundu viac', 'One second more')}">+1 s</button></div>
 <div class="gauge-jump">
 ${named(hit, board.spare > delayLimit ? t('Vyskúšať', 'Try') : t('Ešte stíham', 'Last second'))}
 ${hit < delayLimit ? named(hit + 1, t('Už nestíham', 'Just missed')) : named(0, t('Bez meškania', 'On time'))}
 </div></div>`;
}

export function onward(changes) {
  return changes
    ? t('Ešte ' + changeCount(changes), changes + (changes === 1 ? ' more change' : ' more changes'))
    : t('Priamo do cieľa', 'Direct to destination');
}

// Use an uninflected station label for arbitrary feed text.
function fromStation(point) {
  return t(
    point.name === 'Patrónka' ? 'Ďalej z Patrónky' : 'Ďalej zo zastávky · ' + station(point),
    'From ' + station(point)
  );
}

const route = (journey) => journey.legs.map((l) => h(l.line.code)).join(' → ');
const landing = (journey) => journey.legs.at(-1).stops.at(-1);

function crossing(journey, board, date) {
  return journey.legs
    .map((leg, i) => {
      const change = timing(journey, i, board.buffer / 60);
      if (!change) return '';
      const before = journey.legs[i - 1].stops.at(-1);
      const redirect =
        before.name === change.point.name ? bay(change.point) : ' · ' + stop(change.point);
      return `<p class="next-change">${icon('transfer')}<span>
      <strong>${t('Ďalší prestup', 'Next change')} · ${station(before)}</strong>
      ${badge(journey.legs[i - 1].line, i - 1)} ${clock(before.arr, date)}${bay(before)}
      → ${badge(leg.line, i)} ${clock(change.point.dep, date)}${redirect}
      <span>${t('Presun', 'Walk')} ${elapsed(change.walk)} + ${t('rezerva', 'buffer')} ${elapsed(change.buffer)} · ${t('navyše', 'spare')} <b>${elapsed(change.spare)}</b></span>
    </span></p>`;
    })
    .join('');
}

function missed(journey, date, by) {
  const code = h(journey.legs[0].line.code);
  return (
    t('Spoj ' + code + ' o ', 'Line ' + code + ' at ') +
    clock(journey.departure, date) +
    t(' ujde o ', ' missed by ') +
    elapsed(by)
  );
}

function travel(board, seconds, date) {
  const {
    row,
    journey: j,
    previous,
    alight,
    ready,
    spare,
    missedBy,
    originalMargin,
    changes,
  } = decision(board, seconds);
  const run = j?.legs[0];
  const point = (time, label, sublabel, kind = '') =>
    `<li class="${kind}"><span>${label}</span><b>${stamp(time, date)}</b><small>${sublabel}</small></li>`;
  const message = !previous
    ? originalMargin
      ? t('Prestup vychádza', 'Connection holds')
      : t('Prestup vychádza presne', 'Exactly on the limit')
    : missed(previous, date, missedBy);
  const arrival = j
    ? row.impact === 0
      ? t('V cieli načas', 'On schedule')
      : t('V cieli ', 'At destination ') + delta(row.impact)
    : t('Bez náhrady v okne', 'No service in window');
  const first =
    previous && previous !== board.planned
      ? `<span class="original-loss">${t('Pôvodný odchod', 'Original departure')} ${clock(board.planned.departure, date)} ${t('ujde o', 'missed by')} <b>${elapsed(-originalMargin)}</b></span>`
      : '';
  const count = j
    ? `<span>${t('Celá cesta', 'Whole journey')} · <b>${changeCount(changes)}</b>${changes !== board.originalChanges ? ' (' + t('pôvodne ', 'originally ') + changeCount(board.originalChanges) + ')' : ''}</span>`
    : `<span>${board.directOnly ? t('Skúste najskorší príchod.', 'Try earliest arrival.') : t('Skúste iný čas alebo nástupište.', 'Try another time or platform.')}</span>`;
  return `<div class="outcome"><strong>${icon(!previous ? 'check' : !j ? 'alert' : 'transfer')}<span>${message}</span></strong><b>${arrival}</b></div>
 <ol class="delay-track">
 ${point(alight, t('Výstup', 'Alight') + ' · ' + h(board.incoming.line.code), stop(board.alight))}
 ${point(ready, t('Po presune a rezerve', 'After walk and buffer'), stop(board.point))}
 ${point(j?.departure, t('Odchod', 'Departure') + (run ? ' · ' + h(run.line.code) : ''), run ? t('smer ', 'towards ') + h(run.head) : '—', 'board-stop')}
 ${point(j?.arrival, t('Cieľ', 'Destination'), j ? stop(landing(j)) : station(landing(board.planned)), 'final-stop')}
 </ol>
 <p class="equation">${icon('walk')}<span>${t('Odhad presunu', 'Estimated walk')} <b>${elapsed(board.walk)}</b> + ${t('rezerva', 'buffer')} <b>${elapsed(board.buffer)}</b>${j ? ' · ' + t('ostáva', 'remaining') + ' <b>' + elapsed(spare) + '</b>' : ''}</span></p>
 ${j ? crossing(j, board, date) : ''}
 <div class="change-summary">${count}${first}</div>`;
}

function compareText(recovery) {
  const { fastest, direct, seconds, query } = recovery;
  const { best, other, cost } = compareChoices(fastest, direct, seconds);
  if (!best.journey) return t('V oboch prípadoch bez náhrady.', 'Neither option has a replacement.');
  if (best.row.pick === 0)
    return t('Pôvodný spoj ešte stíhate.', 'The original connection still works.');
  if (!best.journey.changes)
    return t('Teraz rovnaký výsledok pre obe možnosti.', 'Both options currently give the same result.');
  const describe = (journey) =>
    `<span><b>${route(journey)}</b> <span>${clock(journey.departure, query.date)} → ${clock(journey.arrival, query.date)}${bay(landing(journey))}</span></span>`;
  return `${describe(best.journey)}
   ${
     other.journey
       ? describe(other.journey) +
         `<strong>${t('Priamo o ', 'Direct arrives ')}${elapsed(cost)}${t(' neskôr', ' later')}</strong>`
       : `<strong>${t('Priamy spoj v okne nie je.', 'No direct ride in the window.')}</strong>`
   }`;
}

function choice(recovery) {
  const { board, direct, fastest } = recovery;
  if (!direct) return '';
  const first = firstDifference(fastest);
  const radio = (key, selected, title) =>
    `<label><input id="choice-${key}" type="radio" name="after-miss" value="${key}" ${selected ? 'checked' : ''}
      aria-controls="delay-impact delay-intervals ride"><span>${title}</span></label>`;
  return `<div class="ways">
    <fieldset><legend>${t('Po zmeškaní', 'After a miss')}</legend>
      ${radio('fast', !board.directOnly, t('Najskorší príchod', 'Earliest arrival'))}
      ${radio('direct', board.directOnly, t('Bez ďalšieho prestupu', 'No further changes'))}
    </fieldset>
    <div id="delay-comparison">${compareText(recovery)}</div>
    <button id="branch-test" data-delay-to="${first.from}">${t('Prvý rozdiel', 'First difference')} · <span class="sr">${t('meškanie v minútach a sekundách ', 'delay in minutes and seconds ')}</span>${pace(first.from)}${icon('forward')}</button>
  </div>`;
}

function summaryRow(board, row, selected, date) {
  const j = board.journeys[row.pick];
  const lines = j?.legs.map((l, i) => badge(l.line, i)).join('') || t('Bez spojenia', 'No service');
  const state = j ? onward(j.changes) : t('V tomto okne', 'In this window');
  return `<li><button data-window="${row.from}" aria-pressed="${selected}" aria-controls="delay-impact">
 <span class="interval"><span class="sr">${t('Meškanie minúty a sekundy', 'Delay minutes and seconds')} </span>${pace(row.from)} – ${pace(row.to)}</span>
 <span class="branch">${lines}<small>${state}</small></span>
 <span class="board-time"><span class="sr">${t('Odchod', 'Depart')} </span>${stamp(j?.departure, date)}</span>
 <span class="finish-time"><span class="sr">${t('Príchod', 'Arrive')} </span>${stamp(j?.arrival, date)}</span>
 <span class="lost"><span class="sr">${t('Zmena príchodu', 'Arrival change')} </span>${delta(row.impact)}</span>
 </button></li>`;
}

function deadlineText(recovery) {
  const { board, grace, seconds } = recovery;
  const { target, limit } = deadline(board, grace);
  const choice = board.journeys[rowAt(board, seconds).pick];
  const status = choice
    ? choice.arrival <= target
      ? t('V limite', 'Within deadline')
      : t('Po limite', 'Too late')
    : t('Bez spoja', 'No service');
  return `<strong>${status}</strong> · ${t('Meškanie linky', 'Delay on line')} ${h(board.incoming.line.code)} ${t('najviac', 'up to')} <b>${elapsed(limit)}</b> · ${t('model 0–30 min', '0–30 min model')}`;
}

function goal(recovery) {
  const { board, grace, query } = recovery;
  const { limit, target } = deadline(board, grace);
  const choices = arrivalOptions(recovery.fastest, recovery.direct)
    .map((m) => {
      const offset = Math.round(m * 60);
      const sec = board.planned.arrival + offset;
      const d = local(sec);
      const time =
        d.time +
        (d.second === '00' ? '' : ':' + d.second) +
        occurrence(sec, d) +
        (d.date > query.date ? ' +1' : '');
      return `<option value="${m}" ${grace === m ? 'selected' : ''}>${time} · ${m ? '+' + elapsed(offset) : t('plán', 'plan')}</option>`;
    })
    .join('');
  return `<div class="goal"><label for="delay-goal">${t('V cieli do', 'Arrive by')}</label>
 <select id="delay-goal">${choices}</select>
 <span class="print-only" id="print-goal">${clock(target, query.date)}</span>
 <span id="goal-status">${deadlineText(recovery)}</span>
 <button id="goal-test" data-delay-to="${limit}">${t('Skúsiť hranicu', 'Test limit')}${icon('forward')}</button>
 </div>`;
}

function coverage(state) {
  if (!state.official) return '';
  const src = state.view.feeds
    .map((f) => sourceName(f.id) + ' ' + shortDate(f.start) + ' – ' + shortDate(f.end))
    .join(' · ');
  const credit = state.view.feeds.some((f) => f.id === 'city')
    ? t('Spracované údaje MHD', 'Adapted city schedules') +
      ' · Dopravný podnik Bratislava, a. s. · CC BY 4.0 · https://creativecommons.org/licenses/by/4.0/'
    : '';
  return `<p class="delay-source">${src} · ${t('Načítané', 'Fetched')} ${shortDate(local(state.view.feeds[0].fetched).date)}<span class="print-only">${credit}</span></p>`;
}

export function delayPanel(state) {
  const { board, seconds, query } = state.recovery;
  const { date } = query;
  const depart = board.planned.legs[0];
  const cutoff = rowAt(board, seconds);
  const basis = state.official
    ? t('Model z poriadku IDS BK', 'IDS BK schedule model')
    : t('Vymyslená trasa', 'Fictional journey');
  const info = t(
    'Mešká iba linka ' + h(board.incoming.line.code) + '. Ostatné spoje idú podľa poriadku.',
    'Only line ' + h(board.incoming.line.code) + ' is delayed. Other services run on schedule.'
  );
  const note =
    t(
      'Obe hranice intervalu platia. Po zmeškaní hľadáme z rovnakého nástupišťa pri pôvodnej rezerve',
      'Both ends of each interval count. After a miss we use the same boarding point and buffer'
    ) +
    (board.directOnly
      ? t(' iba spoje bez ďalšieho prestupu.', ' and exclude any further changes.')
      : t(
          ' najskorší príchod v rámci limitu prestupov.',
          ' to find the earliest arrival within the change limit.'
        ));
  return `<section class="delay-desk" aria-labelledby="delay-heading">
 <div class="delay-nav">
  <button class="restore" data-action="restore">${icon('back')} ${t('Pôvodná cesta', 'Original journey')}</button>
  <span>${basis} · ${shortDate(date)}</span>
  <button data-action="delay-csv">${icon('download')} ${t('Intervaly CSV', 'Intervals CSV')}</button>
  <button data-action="print">${icon('print')} ${t('Tlačiť', 'Print')}</button>
 </div>
 <div class="print-only"><strong>Prestup BK · ${basis} · ${shortDate(date)}</strong>
   <p>${t('Zvolené meškanie linky', 'Selected delay on line')} ${h(board.incoming.line.code)} · <b id="print-delay">${elapsed(seconds)}</b>
    · ${t('Pôvodne v cieli', 'Planned arrival')} ${stamp(board.planned.arrival, date)}</p></div>
 <div class="delay-title"><div><h2 id="delay-heading" tabindex="-1">${t('Stihnem prestup?', 'Will I make it?')}</h2>
  <p>${info}</p></div>
  <div class="planned-stamp"><span>${t('Podľa poriadku', 'As scheduled')} · ${station(board.point)} → ${stop(landing(board.planned))}</span>
   <div>${badge(board.incoming.line, 0)} ${clock(board.alight.arr, date)} ${icon('arrow')} ${badge(depart.line, 1)} ${clock(board.point.dep, date)} ${icon('arrow')} ${clock(board.planned.arrival, date)}</div>
  </div>
 </div>
 <div class="delay-grid">
  ${control(board, seconds)}
  <div class="delay-trip"><div id="delay-impact">${travel(board, seconds, date)}</div>
   <div class="delay-detail"><span>${t('Čas navyše pri presnom príchode', 'Spare time when on schedule')} <b>${elapsed(board.spare)}</b></span>
    <button data-action="delay-detail" ${cutoff.pick < 0 ? 'hidden' : ''}>${t('Trasa zo zastávky', 'Onward journey')}${icon('down')}</button>
   </div>
  </div>
 </div>
 ${choice(state.recovery)}
 ${goal(state.recovery)}
 <div class="delay-origin">
  <h3 id="delay-from">${fromStation(board.point)}</h3>
  <p>${badge(board.incoming.line, 0)} ${t('podľa poriadku', 'scheduled')} ${clock(board.alight.arr, date)}
   · ${t('odhad presunu', 'estimated walk')} ${elapsed(board.walk)} + ${t('rezerva', 'buffer')} ${elapsed(board.buffer)}</p>
 </div>
 <div class="delay-ledger" id="delay-intervals" role="group" aria-labelledby="delay-from">
  <div class="ledger-key" aria-hidden="true"><span>${t('Meškanie linky', 'Delay on line')} ${h(board.incoming.line.code)} · mm:ss</span><span>${t('Ďalej do cieľa', 'Onward to destination')}</span><span>${t('Odchod', 'Depart')}</span><span>${t('Cieľ', 'Arrive')}</span><span>${t('Zmena v cieli', 'Arrival change')}</span></div>
  <ol aria-label="${t('Intervaly meškania', 'Delay intervals')}">${board.rows.map((row) => summaryRow(board, row, cutoff === row, date)).join('')}</ol>
 </div>
 <p class="delay-note">${note} ${t('Odchody po', 'Departures after')} ${clock(board.point.dep, date)} ${t('do', 'through')} ${clock(state.result.firstEnd - 1, date)}. ${t('Model nezohľadňuje živé meškania ani garantované čakanie.', 'The model excludes live delays and guaranteed waiting times.')}</p>
 ${coverage(state)}
 <p class="print-only">${state.official ? t('IDS BK · plánované časy · www.idsbk.sk/system/open-data/', 'IDS BK · scheduled times · www.idsbk.sk/system/open-data/') : t('UKÁŽKA · NEPLATÍ NA CESTOVANIE', 'DEMO · NOT FOR TRAVEL')}</p>
 </section>`;
}

export function delayStatus(state) {
  const { seconds, board, query } = state.recovery;
  const { journey, previous, missedBy, changes } = decision(board, seconds);
  const reason = previous
    ? missed(previous, query.date, missedBy)
    : t('Prestup vychádza', 'Connection holds');
  const data = journey
    ? route(journey) +
      t(' odchod ', ' departs ') +
      clock(journey.departure, query.date) +
      t(', v cieli ', ', arrives ') +
      clock(journey.arrival, query.date) +
      '. ' +
      onward(journey.changes) +
      t('. Celá cesta ', '. Whole journey ') +
      changeCount(changes)
    : t('Žiadna náhrada v okne', 'No replacement in the window');
  const node = document.createElement('span');
  node.innerHTML = [
    t('Meškanie ', 'Delay ') + h(board.incoming.line.code) + ' ' + elapsed(seconds),
    reason,
    data,
    deadlineText(state.recovery),
    state.recovery.direct ? compareText(state.recovery) : '',
  ]
    .filter(Boolean)
    .join('. ');
  return node.textContent;
}

export function setDelay(state, value) {
  const recovery = state.recovery;
  const { board, query } = recovery;
  recovery.seconds = Math.max(0, Math.min(delayLimit, value));
  const seconds = recovery.seconds;
  const selected = rowAt(board, seconds);
  const previous = state.picked;
  state.picked = selected.pick;
  const $ = (id) => document.getElementById(id);
  $('delay-digits').textContent = pace(seconds);
  $('print-delay').textContent = elapsed(seconds);
  $('delay-range').value = String(seconds);
  $('delay-range').setAttribute('aria-valuetext', elapsed(seconds));
  $('clock-face').innerHTML = dial(seconds, board.spare);
  $('delay-impact').innerHTML = travel(board, seconds, query.date);
  if (recovery.direct) $('delay-comparison').innerHTML = compareText(recovery);
  const { target, limit } = deadline(board, recovery.grace);
  $('goal-status').innerHTML = deadlineText(recovery);
  $('goal-test').dataset.delayTo = String(limit);
  $('print-goal').innerHTML = clock(target, query.date);
  if (previous === state.picked) return false;
  const active = document.querySelector('[data-window][aria-pressed=true]');
  const next = document.querySelector('[data-window="' + selected.from + '"]');
  active?.setAttribute('aria-pressed', 'false');
  next.setAttribute('aria-pressed', 'true');
  const list = next.closest('ol');
  const row = next.getBoundingClientRect(),
    viewport = list.getBoundingClientRect();
  if (row.bottom > viewport.bottom) list.scrollTop += row.bottom - viewport.bottom;
  else if (row.top < viewport.top) list.scrollTop += row.top - viewport.top;
  document.querySelector('[data-action="delay-detail"]').hidden = state.picked < 0;
  return true;
}
