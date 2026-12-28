import { t, sk } from './client.js';
import { icon, projected } from './art.js';
import {
  badge,
  cityUrl,
  deadline,
  finishedInTime,
  impacts,
  MAX_HOUR,
  phases,
  points,
  teams,
  topics,
} from './data.js';
import {
  eventLabel,
  filters,
  forecast,
  handover,
  jobTitle,
  nextStep,
  openings,
  ordered,
  shiftClock,
  shiftDay,
  stepNames,
  visible,
} from './shift.js';

const tr = (pair) => t(...pair);
const loc = (c) => points[c.point][0];
const issue = (c) => jobTitle(c, sk);
const when = (h) => shiftClock(h, sk);
const caption = [
  ['Otvorené', 'Open'],
  ['Po termíne', 'Overdue'],
  ['Na kontrolu', 'For review'],
  ['Čakajúce', 'Waiting'],
  ['Sledované', 'Following'],
  ['Vyriešené', 'Resolved'],
  ['Všetky', 'All'],
];
const prompts = [
  ['Je nádoba prázdna a opäť použiteľná?', 'Is the container empty and ready for use?'],
  ['Dá sa veko opäť bezpečne otvoriť?', 'Does the lid open safely again?'],
  ['Je okolie stojiska čisté a prístup voľný?', 'Is the area clean and the access clear?'],
  ['Je povrch pri stojisku opäť rovný?', 'Is the surface by the station even again?'],
  [
    'Uvoľnili upravené kríky priestor pri stojisku?',
    'Have the trimmed shrubs cleared the station area?',
  ],
  ['Svieti lampa pri stojisku?', 'Is the light near the station working?'],
];
const choices = {
  assign: ['Prideliť výjazd', 'Schedule visit'],
  start: ['Začať prácu', 'Start work'],
  finish: ['Odovzdať na kontrolu', 'Submit for review'],
  check: ['Potvrdiť výsledok', 'Verify result'],
  reopen: ['Vrátiť na opravu', 'Request rework'],
  tick: ['Posunúť čas o hodinu', 'Advance one hour'],
};
const btn = (action, body, cls = '', attrs = '') =>
  `<button type="button" class="${cls}" data-shift="${action}" ${attrs}>${body}</button>`;
const option = (key, text, selected) =>
  `<option value="${key}"${selected ? ' selected' : ''}>${text}</option>`;
const focusable = 'tabindex="-1"';
const square = (op, name, tip, off) =>
  btn(op, icon(name), 'sh-mini', `aria-label="${tip}" title="${tip}" ${off ? 'disabled' : ''}`);
const quote = (v) =>
  String(v)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
const simplify = (v) =>
  v
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
export const pageSize = 6;

function heading(city, model) {
  const at = city.hour,
    stop = at === MAX_HOUR;
  const offline = model.offline;
  const tick = stop ? t('Koniec', 'Closed') : '+1 h';
  const hand = model.mode === 'handover';
  const day = shiftDay(at);
  const time = stop ? '16:00' : when(at).split(' · ')[1];
  const division = Array.from(
    { length: 8 },
    (_, i) => `<i class="${i < at - day * 8 ? 'elapsed' : i === at - day * 8 ? 'active' : ''}"></i>`
  ).join('');
  return `<div class="sh-head">
   <div><h1 id="sh-top" ${focusable}>${hand ? t('Odovzdanie zmeny', 'Shift handover') : t('Poradie zásahov', 'Visit priorities')}</h1>
   <p>${t('Fiktívne podnety a termíny. Nič sa neposiela mestu.', 'Cases and targets are fictional. Nothing goes to the city.')}</p></div>
   <div class="sh-rail">
    ${
      hand
        ? ''
        : `<div class="sh-clock">
      <div><span>${t('Deň', 'Day')} ${day + 1} / 30</span><strong>${time}</strong></div>
      <div aria-hidden="true">${division}</div>
    </div>`
    }
    ${
      hand
        ? btn('desk', icon('back') + t('Poradie zásahov', 'Visit priorities'), 'sh-outline')
        : btn(
            'preview:tick',
            icon('clock') + tick,
            'sh-outline',
            `aria-label="${tick} · ${tr(choices.tick)}" title="${tr(choices.tick)}" ${stop || offline ? 'disabled' : ''}`
          )
    }
    ${
      hand
        ? btn('csv', icon('file') + ' CSV', 'sh-outline') +
          btn('print', icon('paper') + t('Tlačiť', 'Print'), 'sh-main')
        : btn('handover', icon('paper') + t('Odovzdanie', 'Handover'), 'sh-pass')
    }
   </div></div>`;
}

const urgency = (city, c) => {
  if (c.status >= 3)
    return finishedInTime(c) ? t('Práca včas', 'Work on time') : t('Práca po termíne', 'Work late');
  const left = deadline(c) - city.hour;
  if (left === 0) return t('Po termíne', 'Overdue');
  if (left < 0) return t('Mešká', 'Late by') + ' ' + Math.abs(left) + ' h';
  return sk ? 'O ' + left + ' h' : left + ' h left';
};

function listLabel(item) {
  if (item.next.step === 'blocked') return t('Čaká na ', 'Waits for ') + badge(item.next.blockedBy);
  return tr(stepNames[item.next.step]);
}
export function queueItems(city, model) {
  const q = simplify(model.query);
  const all = ordered(city);
  const counts = filters.map((key) => all.filter((x) => visible(x, key)).length);
  const hits = all
    .map((r, i) => ({ ...r, rank: i + 1 }))
    .filter(
      (r) =>
        visible(r, model.filter) &&
        (!q ||
          simplify(
            [
              badge(r.c.id),
              loc(r.c),
              issue(r.c),
              r.c.team === null ? '' : tr(teams[r.c.team]),
            ].join(' ')
          ).includes(q))
    );
  const pages = Math.max(1, Math.ceil(hits.length / pageSize));
  const page = Math.min(model.page, pages - 1);
  return { all, counts, hits, page, pages };
}

function entries(city, c, { hits, page, pages }) {
  const records = hits
    .slice(page * pageSize, page * pageSize + pageSize)
    .map(({ c: r, rank, ...rest }) => {
      const focus = c.id === r.id;
      const stamp = rest.next.step === 'wait' ? when(r.visit) : urgency(city, r);
      const name = issue(r);
      return `<li value="${rank}">${btn(
        'pick:' + r.id,
        `<span class="sh-order" aria-hidden="true">${String(rank).padStart(2, '0')}</span>
    <span class="sh-title">
      <span class="sh-id">${badge(r.id)}${r.following ? `<span> · ${t('Sledujem', 'Following')}</span>` : ''}</span>
      <strong>${name}</strong><span>${loc(r)}</span>
    </span>
    <span class="sh-signal"><b>${listLabel(rest)}</b><span>${stamp}</span></span>`,
        'sh-entry' + (rest.overdue ? ' sh-late' : ''),
        `aria-pressed="${focus}"`
      )}</li>`;
    })
    .join('');

  return `${
    hits.length
      ? `<ol class="sh-queue" start="${page * pageSize + 1}">${records}</ol>`
      : `<p class="sh-empty">${t('Pre tento výber tu nie sú žiadne podnety.', 'No cases match this selection.')} ${btn('clear', t('Zobraziť všetky', 'Show all'), 'sh-link')}</p>`
  }
    ${pages > 1 ? `<div class="sh-pages">${square('prev', 'back', t('Predchádzajúca strana', 'Previous page'), !page)} <span>${page + 1} / ${pages}</span> ${square('next', 'forward', t('Ďalšia strana', 'Next page'), page + 1 >= pages)}</div>` : ''}`;
}

// Replacing the whole app on each keystroke can close a mobile keyboard.
export function updateSearch(host, city, c, model) {
  const items = queueItems(city, model);
  host.querySelector('#sh-items').innerHTML = entries(city, c, items);
  host.querySelector('#sh-count').textContent = String(items.hits.length);
  host.querySelector('.sh-warning').hidden = items.hits.some((r) => r.c.id === c.id);
  if (!model.preview && host.querySelector('#sh-review')) {
    host.querySelector('#sh-action').innerHTML = actions(city, c, model);
  }
  host.querySelector('#sh-message').textContent = model.message;
}

function queue(city, c, model, items) {
  const { counts, hits } = items;
  const tip = t('Hľadať číslo, ulicu alebo problém', 'Find an ID, street or issue');
  return `<section class="sh-left" aria-labelledby="sh-list-heading">
    <div class="sh-line"><h2 id="sh-list-heading" ${focusable}>${t('Poradovník', 'Queue')} <span id="sh-count" aria-live="polite" aria-atomic="true">${hits.length}</span></h2>
      ${btn('refresh', icon('refresh') + t('Obnoviť', 'Refresh'), 'sh-link')}
    </div>
    <div class="sh-filters">
      <label>${icon('search')}<input id="sh-query" type="search" maxlength="60" autocomplete="off" aria-label="${tip}" value="${quote(model.query)}" placeholder="${t('Číslo, ulica, problém', 'ID, street or issue')}"></label>
      <select id="sh-filter" aria-label="${t('Filtrovať poradie', 'Filter queue')}">
       ${filters.map((v, i) => option(v, tr(caption[i]) + ' (' + counts[i] + ')', v === model.filter)).join('')}
      </select>
    </div>
    <div id="sh-items">${entries(city, c, items)}</div>
    <details id="sh-rules" ${model.rules ? 'open' : ''}><summary>${t('Podľa čoho je určené poradie?', 'How are cases ordered?')}</summary>
     <p>${t('Najprv sú zásahy po termíne, pri ktorých sa dá konať. Nasledujú kontroly, rozpracované alebo pripravené návštevy, nové pridelenia, čakajúce prípady a vyriešené podnety.', 'Actionable overdue cases come first, then reviews, active or startable visits, assignments, waiting cases and resolved cases.')}</p>
     <p>${t('V skupine rozhoduje skorší cieľ, potom obmedzený prístup a nakoniec nižšie číslo. Termín je prvá hodina omeškania. Poradie nezávisí od údajov zo senzorov.', 'Within each group, earlier targets come first, then restricted access and lower IDs. The target is the first overdue hour. Sensor readings do not set priorities.')}</p>
    </details>
  </section>`;
}

// Re-use the real map and its attribution as a location index only.
function locator(c) {
  const [x, y] = projected[c.point];
  const width = 210,
    height = 133;
  const left = Math.max(0, Math.min(1000 - width, x - width / 2));
  const top = Math.max(0, Math.min(930 - height, y - height / 2));
  return `<div class="sh-map">
  <svg aria-hidden="true" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
    <image href="./map.svg" width="1000" height="930" x="-${left}" y="-${top}"/>
    <g transform="translate(${x - left} ${y - top})">
      <circle r="15" fill="#21347b" opacity=".14"/><circle r="8" fill="#21347b" stroke="white" stroke-width="2.5"/><circle r="2.8" fill="white"/>
    </g>
  </svg>
  <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>
 </div>`;
}

function track(c) {
  return `<ol class="sh-steps" aria-label="${t('Priebeh podnetu', 'Case progress')}">
  ${phases
    .map(
      (
        p,
        i
      ) => `<li class="${i < c.status ? 'sh-before' : ''}" ${i === c.status ? 'aria-current="step"' : ''}>
   <span aria-hidden="true">${i < c.status ? icon('check') : i + 1}</span>${tr(p)}</li>`
    )
    .join('')}
 </ol>`;
}

function fact(c) {
  const target = deadline(c);
  const allowed = target - c.created;
  const context =
    c.impact === 1
      ? t('Obmedzený prístup skrátil lehotu z ', 'Restricted access shortened the target from ') +
        topics[c.topic].hours +
        ' h ' +
        t('na ', 'to ') +
        allowed +
        ' h.'
      : t('Modelová lehota na prácu je ', 'The model allows ') + allowed + ' h.';
  return (
    context +
    ' ' +
    t('Práca má byť hotová pred cieľovou hodinou.', 'Work must finish before the target hour.')
  );
}

function history(city, c, model) {
  const events = `<ol>${c.log.map((e) => `<li><time>${when(e[0])}</time><span>${eventLabel(c, e, sk).slice(when(e[0]).length + 3)}</span></li>`).join('')}</ol>`;
  const title = t('Záznam krokov', 'Case log');
  const step = tr(stepNames[nextStep(city, c).step]);
  return `<details class="sh-log" id="sh-log">
   <summary>${title} <span>${c.log.length}</span></summary>${events}
 </details>
 <section class="sh-paper">
   <h3>${title} · ${when(city.hour)}</h3>
   ${events}
   <p>${t('Aktuálny stav', 'Current state')} · ${step}</p>
   ${model.offline ? `<p>${t('Bez spojenia, údaje môžu byť neaktuálne.', 'Offline, data may be out of date.')}</p>` : ''}
 </section>`;
}

export function suggested(city, c, model) {
  const slots = openings(city, c);
  const proposed = model.choice;
  return slots.find((x) => x.team === proposed?.team && x.hour === proposed?.hour) ?? slots[0];
}
function assignment(city, c, model) {
  const slots = openings(city, c),
    selected = suggested(city, c, model);
  const line = t('Posádka a čas výjazdu', 'Crew and visit time');
  const lateSlot = selected.hour >= deadline(c);
  const work = city.cases.find((x) => x.status === 2 && x.team === selected.team);
  return `<label class="sh-pick"><span>${line}</span>
   <select id="sh-slot">${slots
     .map((v) =>
       option(
         v.team + '-' + v.hour,
         tr(teams[v.team]) + ' · ' + when(v.hour),
         v.team === selected.team && v.hour === selected.hour
       )
     )
     .join('')}</select>
  </label>
  <div class="sh-responsive"><p>
   ${
     slots[0].hour === selected.hour
       ? t('Najskorší voľný čas.', 'Earliest open slot.')
       : t('Skorší čas je voľný.', 'An earlier slot is available.')
   }
   ${lateSlot ? t('Tento výjazd už termín nestihne.', 'This visit will miss the target.') : ''}
   ${work ? t('Posádka ešte pracuje na ', 'The crew is still on ') + badge(work.id) + '.' : ''}
  </p>${verify('assign')}</div>`;
}
const verify = (op, outline = false) =>
  btn(
    'preview:' + op,
    tr(choices[op]) + icon(op === 'check' ? 'check' : 'arrow'),
    outline ? 'sh-outline' : 'sh-main'
  );
const result = (c) => tr(topics[c.topic].result);

function pending(city, c, plan) {
  const op = plan.action[0];
  let text;
  switch (op) {
    case 'assign':
      text =
        tr(teams[plan.action[2]]) +
        ' · ' +
        when(plan.action[3]) +
        ' · ' +
        loc(c) +
        '. ' +
        t(
          'Tento termín bude obsadený aj po prípadnom vrátení.',
          'This slot stays booked even if the case is reopened.'
        );
      break;
    case 'start':
      text =
        tr(teams[c.team]) +
        ' · ' +
        loc(c) +
        '. ' +
        t(
          'Posádka ostane obsadená do dokončenia.',
          'The crew will stay busy until the job is finished.'
        );
      break;
    case 'finish':
      text =
        result(c) +
        '. ' +
        t(
          'Zaznamená sa čas práce. Výsledok ešte treba skontrolovať.',
          'Records the finish time. The result still needs review.'
        );
      break;
    case 'check':
      text =
        result(c) +
        '. ' +
        t(
          'Podnet sa uzavrie. Ďalšia oprava už nebude možná.',
          'This closes the case. No further rework will be possible.'
        );
      break;
    case 'reopen':
      text = t(
        'Podnet sa vráti na pridelenie. Pôvodný termín ostáva. Ďalšie vrátenie už nebude možné.',
        'The case goes back for assignment. The original target stays. No further rework will be available.'
      );
      break;
    case 'tick': {
      const next = forecast(city);
      const labels = (ids) => ids.map(badge).join(', ') || t('žiadne', 'none');
      text =
        when(city.hour) +
        ' → ' +
        when(next.at) +
        '. ' +
        t('Výjazdy v ďalšej hodine – ', 'Next visits – ') +
        labels(next.visits) +
        '. ' +
        t('Po termíne pribudnú – ', 'Newly overdue – ') +
        labels(next.due) +
        '. ' +
        t('Čas sa posunie pre všetky podnety.', 'The clock changes for all cases.');
      break;
    }
  }
  return `<div class="sh-confirm" role="group" aria-labelledby="sh-review">
   <h3 id="sh-review" ${focusable}>${tr(choices[op])}?</h3>
   <p>${op === 'tick' ? '' : badge(c.id) + ' · '}${text}</p>
   <div class="sh-buttons">${btn('confirm', icon('check') + t('Potvrdiť', 'Confirm'), 'sh-main')}
   ${btn('cancel', t('Späť bez zmeny', 'Back without changes'), 'sh-outline')}</div>
  </div>`;
}

function actions(city, c, model) {
  if (model.preview) return pending(city, c, model.preview);
  if (model.offline)
    return `<p>${t('Posledný známy stav. Pred ďalšou zmenou obnov údaje.', 'Last known state. Refresh before making another change.')}</p>${btn('refresh', icon('refresh') + t('Obnoviť údaje', 'Refresh cases'), 'sh-main')}`;
  const next = nextStep(city, c);
  switch (next.step) {
    case 'assign':
      return assignment(city, c, model);
    case 'wait':
      return `<h3>${tr(teams[c.team])} · ${when(c.visit)}</h3><div class="sh-responsive"><p>${t('Do výjazdu zostáva ', 'Time to visit · ')}${c.visit - city.hour} h. ${t('Čas beží iba pri jeho posune.', 'Time advances manually.')}</p>${verify('tick')}</div>`;
    case 'blocked':
      return `<h3>${tr(teams[c.team])} · ${tr(stepNames.blocked)}</h3>
   <p>${t('Pred začiatkom tejto práce dokonči predchádzajúci zásah.', 'Finish the previous visit before starting this one.')}</p>
   ${btn('pick:' + next.blockedBy, t('Otvoriť ', 'Open ') + badge(next.blockedBy), 'sh-main')}`;
    case 'full':
      return `<p>${
        city.hour === MAX_HOUR
          ? t(
              'Modelová zmena sa skončila. Podnet ostáva otvorený v prehľade.',
              'The simulation has ended. The case stays open on the handover sheet.'
            )
          : t(
              'V najbližších 16 pracovných hodinách do konca modelu nie je voľný termín. Skontroluj rozpis posádok.',
              'No available slot in the next 16 work hours within the model. Check the crew schedule.'
            )
      }</p>${btn('dispatch', t('Rozpis posádok', 'Crew schedule'), 'sh-outline')}`;
    case 'start':
      return `<h3>${tr(teams[c.team])} · ${when(c.visit)}</h3>
    <div class="sh-responsive"><p>${t('Posádka môže začať na tomto mieste.', 'The crew can now start this job.')}</p>${verify('start')}</div>`;
    case 'finish':
      return `<h3>${tr(teams[c.team])} · ${tr(phases[2])}</h3>
    <div class="sh-responsive"><p>${t('Výsledok zásahu', 'Work result')} · ${result(c)}</p>${verify('finish')}</div>`;
    case 'review': {
      const canReturn = !c.reopened && city.hour < MAX_HOUR;
      return `<h3>${tr(prompts[c.topic])}</h3>
     <p>${tr(teams[c.team])} · ${result(c)} · ${when(c.finished)}</p>
     ${canReturn ? '' : `<p>${t('Vrátenie už nie je možné. Ak výsledok nesedí, nechaj podnet na kontrolu.', 'Rework is no longer available. Leave the case for review if the result is unsatisfactory.')}</p>`}
     <div class="sh-buttons">${verify('check')}${canReturn ? verify('reopen', true) : ''}</div>`;
    }
    case 'done':
      return `<div class="sh-verified">${icon('check')}<div><h3>${t('Výsledok potvrdený', 'Resolution verified')}</h3>
    <p>${result(c)} · ${tr(teams[c.team])}<br>${t('Práca dokončená', 'Work completed')} · ${when(c.finished)}<br>${t('Potvrdenie', 'Verified')} · ${when(c.log.at(-1)[0])}</p></div></div>`;
  }
}

function ticket(city, c, model, items) {
  const rank = items.all.findIndex((r) => r.c.id === c.id);
  const row = items.all[rank];
  const next =
    items.all.find((r) => r.actionable && r.c.id !== c.id) ??
    items.all.find((r) => r.c.status !== 4 && r.c.id !== c.id);
  const filtered = !items.hits.some((r) => r.c.id === c.id);
  return `<article class="sh-ticket" aria-labelledby="sh-case">
   <div class="sh-cap"><span>${badge(c.id)} · ${tr(phases[c.status])}</span>
    ${btn('queue', icon('stack') + t('Poradovník', 'Queue'), 'sh-jump')}
    <span>${tr(impacts[c.impact])}</span></div>
   <p class="sh-warning" ${filtered ? '' : 'hidden'}>${t('Výber je mimo filtra.', 'Selection is outside the filter.')} ${btn('clear', t('Zobraziť všetky', 'Show all'), 'sh-link')}</p>
   <div class="sh-description">
    <div>
     <h2 id="sh-case" ${focusable}>${issue(c)}</h2>
     ${btn('map', icon('place') + loc(c), 'sh-place')}
     <p>${tr(topics[c.topic].detail)}${c.reopened ? ' · ' + t('Vrátené na opravu', 'Reopened for rework') : ''}</p>
    </div>${locator(c)}
   </div>
   ${track(c)}
   <dl class="sh-target">
    <div><dt>${t('Prijaté', 'Received')}</dt><dd>${when(c.created)}</dd></div>
    <div><dt>${t('Cieľový termín', 'Target')}</dt><dd>${when(row.due)}</dd></div>
    <div class="${row.overdue || (c.status >= 3 && !finishedInTime(c)) ? 'sh-late' : ''}"><dt>${t('Stav práce', 'Work timing')}</dt><dd>${urgency(city, c)}</dd></div>
   </dl>
   <p class="sh-explain">${fact(c)}</p>
   <section id="sh-action" class="sh-action" aria-label="${t('Ďalší krok', 'Next step')}">${actions(city, c, model)}</section>
   ${history(city, c, model)}
   <div class="sh-links">
    ${btn('case', icon('stack') + t('Karta podnetu', 'Case details'), 'sh-link')}
    ${btn('print', icon('paper') + t('Tlačiť', 'Print'), 'sh-link')}
    ${btn('dispatch', icon('tools') + t('Dispečing', 'Dispatch'), 'sh-link')}
    ${next ? btn('another:' + next.c.id, t('Ďalší', 'Next') + ' ' + badge(next.c.id) + icon('forward'), 'sh-link') : btn('handover', t('Odovzdanie', 'Handover'), 'sh-link')}
   </div>
  </article>`;
}

function register(city, model) {
  const report = handover(city, model.day ?? shiftDay(city.hour));
  const current = shiftDay(city.hour);
  const numbers = [
    [t('Prevzaté', 'Carried in'), report.incoming, ''],
    [t('Nové', 'New'), report.created, '+'],
    [t('Potvrdené', 'Verified'), report.resolved, '−'],
    [t('Otvorené', 'Still open'), report.outgoing, '='],
  ];
  const rows = report.rows
    .map(({ c, next, overdue }) => {
      const events = c.log.filter((e) => e[0] >= report.start);
      const eventHint = events.length
        ? `<ol>${events
            .map(
              (e) =>
                `<li><time>${when(e[0]).slice(-5)}</time> ${eventLabel(c, e, sk)
                  .slice(when(e[0]).length + 3)
                  .replace(/(Deň|Day) (\d+)/g, '$1\u00a0$2')}</li>`
            )
            .join('')}</ol>`
        : t('Bez zmeny počas služby', 'No changes this shift');
      const currentLabel = t('Otvoriť aktuálny stav ', 'Open current state of ') + badge(c.id);
      return `<tr>
   <th scope="row">
     ${btn('handoffCase:' + c.id, badge(c.id) + icon('forward'), 'sh-link', `aria-label="${currentLabel}"`)}
     <strong>${issue(c)}</strong><span>${loc(c)}</span>
   </th>
   <td><span>${c.created < report.start ? t('Prevzaté', 'Carried in') : t('Nové', 'New')} · ${tr(phases[c.status])}</span>
    <b>${tr(stepNames[next.step])}${next.step === 'blocked' ? ' · ' + badge(next.blockedBy) : ''}</b></td>
   <td class="${overdue || (c.status >= 3 && !finishedInTime(c)) ? 'sh-late' : ''}"><span>${when(deadline(c))}</span><b>${urgency({ hour: report.at }, c)}</b></td>
   <td>${c.team === null ? `<span>${t('Bez posádky', 'No crew')}</span>` : `<span>${tr(teams[c.team])}</span><b>${when(c.visit)}</b>`}</td>
   <td class="sh-events">${eventHint}</td>
  </tr>`;
    })
    .join('');
  const caption = report.active
    ? t('Priebežný stav', 'In progress')
    : t('Koniec zmeny', 'Shift close');
  const dayName = (n) => t('Deň ', 'Day ') + (n + 1);
  return `<section class="sh-book">
   <div class="sh-sheetbar"><h2>${dayName(report.day)} · ${caption}</h2>
   <label>${t('Pracovný deň', 'Workday')}
   <select id="sh-day">${Array.from({ length: current + 1 }, (_, i) => option(i, dayName(i), i === report.day)).join('')}</select>
   </label></div>
   <p>${t('Stav k poslednému zaznamenanému času', 'State at the last model hour')} · ${when(report.at)}.
   ${model.offline ? t('Bez spojenia, údaje môžu byť neaktuálne.', 'Offline, data may be out of date.') : ''}</p>
   <dl class="sh-balance">${numbers.map(([name, value, sign]) => `<div><dt>${name}</dt><dd><span aria-hidden="true">${sign}</span> ${value}</dd></div>`).join('')}</dl>
   <div class="sh-counts">
   <span>${t('Po termíne', 'Overdue')} <b>${report.overdue}</b></span>
   <span>${t('Na kontrolu', 'For review')} <b>${report.review}</b></span>
   <span>${t('Vrátené počas zmeny', 'Reopened this shift')} <b>${report.returned}</b></span>
   <span>${t('Práca včas z potvrdených', 'Verified with work on time')} <b>${report.onTime} / ${report.resolved}</b></span>
   </div>
   <p class="sh-caption">${t('Vyber číslo podnetu pre jeho aktuálny stav. Vrátenie na opravu sa nepočíta ako nový podnet.', 'Select a case ID to see its current state. Rework does not count as a new case.')}</p>
   <table class="sh-register">
    <caption>${t('Prevzaté a nové podnety', 'Incoming and new cases')}</caption>
    <thead><tr>${[t('Podnet a miesto', 'Case and location'), t('Stav a krok', 'State and step'), t('Cieľový termín', 'Target'), t('Posádka a výjazd', 'Crew and visit'), t('Záznam počas zmeny', 'Shift log')].map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>
    <tbody>${rows}</tbody>
   </table>
   ${rows ? '' : `<p class="sh-empty">${t('V tejto zmene neboli otvorené ani nové podnety.', 'No active or new cases this shift.')}</p>`}
   <p class="sh-footnote">${t('Práca musí skončiť pred cieľovou hodinou. Hodina kontroly termín nemení. Pracovné dni začínajú o 08:00.', 'Work must finish before the target hour. The review time does not affect that calculation. Workdays start at 08:00.')}</p>
  </section>`;
}

export function paintShift(city, c, model) {
  const hand = model.mode === 'handover';
  const items = hand ? null : queueItems(city, model);
  const content = hand
    ? register(city, model)
    : `${btn('detail', t('Prejsť na vybraný podnet', 'Skip to selected case'), 'sh-skip')}<div class="sh-columns">${queue(city, c, model, items)}${ticket(city, c, model, items)}</div>`;
  return `<div class="shift-desk${hand ? ' sh-report' : ''}">${heading(city, model)}
  <div id="sh-message" role="${model.error ? 'alert' : 'status'}" aria-atomic="true" ${focusable} class="${model.error ? 'sh-error' : ''}">${quote(model.message)}</div>
  ${content}
  <div class="sh-source"><span>${t('Iba polohy sú skutočné. Podnety nevychádzajú z meraní nádob.', 'Only the locations are real. Cases do not use sensor readings.')}</span>
   <a href="${cityUrl}" target="_blank" rel="noreferrer">Mesto Trnava · CC BY 4.0 · 12. 12. 2026</a>
  </div>
 </div>`;
}
