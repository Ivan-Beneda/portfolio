import {
  GRID,
  inventory,
  preview,
  shiftJobs,
  itinerary,
  openings,
  nextStep,
  shortage,
  cost,
  absent,
} from './dispatch.mjs';
import { mapView } from './atlas.mjs';
import {
  t,
  esc,
  jobId,
  place,
  crewName,
  issue,
  label,
  find,
  clock,
  square,
  z,
  icon,
  button,
  option,
  statusText,
  priorityText,
  times,
  textFor,
  jobWindow,
  assignedWindow,
  byPriority,
  readyJob,
  duration,
  money,
  range,
  action,
  result,
  skill,
  unit,
  titleOf,
  status,
  normal,
} from './ui.mjs';

const canMove = (j) => j.state === 'waiting' || j.state === 'planned';
const placements = new WeakMap();
function choices(ctx, j) {
  let cache = placements.get(ctx.s);
  if (!cache) {
    cache = new Map();
    placements.set(ctx.s, cache);
  }
  if (!cache.has(j.id)) cache.set(j.id, openings(ctx.cat, ctx.s, j));
  return cache.get(j.id);
}
export function tentative(ctx, j) {
  if (!j || !canMove(j)) return null;
  const first = choices(ctx, j)[0];
  const draft = ctx.draft?.id === j.id ? ctx.draft : null;
  const level = find(ctx.cat.issues, j.issue).skill;
  const qualified = ctx.s.crews.find((c) => c.skills.includes(level));
  const crew = draft?.crew || j.crew || first?.crew || qualified?.id || ctx.s.crews[0]?.id || 0;
  const at = draft?.at ?? (j.at || first?.at || j.earliest);
  if (!crew) return null;
  return { crew, at, ...preview(ctx.cat, ctx.s, j, crew, at) };
}

function callList(ctx, j) {
  const { s } = ctx;
  const day = s.jobs.filter((o) => o.date === ctx.date);
  const waiting = day.filter((o) => o.state === 'waiting');
  let rows = (ctx.list === 'all' ? day : waiting).filter((o) =>
    normal([o.id, o.asset, issue(ctx, o), place(ctx, o.site)].join(' ')).includes(
      normal(ctx.search),
    ),
  );
  rows = rows.sort((a, b) =>
    a.state === 'waiting' && b.state !== 'waiting'
      ? -1
      : b.state === 'waiting' && a.state !== 'waiting'
        ? 1
        : byPriority(a, b),
  );
  const free = inventory(s);
  const row = (o) => {
    const selected = j?.id === o.id;
    const missing = o.state === 'waiting' && o.parts.some(([id, qty]) => free.get(id).free < qty);
    return `<button type="button" class="ticket grade-${o.priority}${selected ? ' selected' : ''}" data-cmd="pick" data-id="${o.id}" aria-pressed="${selected}" ${canMove(o) ? 'draggable="true"' : ''}>
     <span class="slipline"><b>${jobId(o.id)}</b>${o.state === 'waiting' ? priorityText(o) : statusText(o)}</span>
     <strong>${place(ctx, o.site)}</strong>
     <span class="issue">${issue(ctx, o)}</span>
     <span class="limit"><span>${jobWindow(o)}</span><span>${o.duration} min</span></span>
     ${missing ? `<span class="lack">${icon('warning', 14)}${t('Chýba materiál', 'Needs stock')}</span>` : ''}
   </button>`;
  };
  return `<section class="queue" aria-label="${t('Zoznam zásahov', 'Job queue')}">
    <div class="queue-head"><div class="segments" role="group" aria-label="${t('Stav', 'Status')}">
      <button type="button" data-cmd="waiting" aria-pressed="${ctx.list === 'waiting'}">${t('Čakajú', 'Waiting')} <b>${waiting.length}</b></button>
      <button type="button" data-cmd="all" aria-pressed="${ctx.list === 'all'}">${t('Spolu', 'All')} <b>${day.length}</b></button>
    </div>${square('search', t('Hľadať zásah', 'Search jobs'), 'lookup', `aria-expanded="${ctx.searchOpen}"`)}</div>
    ${ctx.searchOpen ? `<label class="queue-search">${icon('lookup', 16)}<input type="search" data-input="queue" aria-label="${t('Hľadať', 'Search')}" value="${esc(ctx.search)}" placeholder="${t('Miesto alebo číslo', 'Site or number')}"></label>` : ''}
    <div class="slips" tabindex="0" role="group" aria-label="${t('Zásahy na vybraný deň', 'Jobs on the selected day')}">
      ${
        rows.map(row).join('') ||
        `<div class="queue-empty">${
          ctx.search
            ? t('Nič sa nenašlo.', 'No matches.')
            : t('Na tento deň nič nečaká.', 'No pending work here.')
        }${!ctx.search && day.length ? button('all', t('Zobraziť všetko', 'Show all')) : ''}</div>`
      }
    </div>
    <div class="queue-help">${icon('drag', 14)} ${t('Vlož zásah do plánu potiahnutím alebo výberom termínu.', 'Drag a job to the roster or choose a slot.')}</div>
 </section>`;
}

export function scheduleOptions(ctx, j) {
  const seen = new Set();
  const all = choices(ctx, j);
  const distinct = [];
  const other = [];
  for (const r of all) {
    if (seen.has(r.crew)) other.push(r);
    else distinct.push(r);
    seen.add(r.crew);
  }
  const show = [...distinct, ...other.slice(0, Math.max(0, 12 - distinct.length))];
  return `<p>${issue(ctx, j)} · ${place(ctx, j.site)} · ${jobWindow(j)}</p>
  <p class="fineprint">${t(
    'Najprv prvý voľný čas každej posádky, potom ďalšie možnosti. Presun navyše je rozdiel oproti trase bez tohto zásahu.',
    'The first available time for each crew is listed first, then other options. Extra driving is compared to the route without this job.',
  )}</p>
  <div class="choices">${show
    .map((r) => {
      const current = j.crew === r.crew && j.at === r.at;
      return `<button type="button" class="slot" data-cmd="pick-slot" data-id="${j.id}" data-crew="${r.crew}" data-at="${r.at}" ${current ? 'disabled' : ''}>
     <span><b>${range(r.at, r.at + j.duration)} · ${crewName(ctx, r.crew)}</b>
      <small>${clock(r.entry.leave)} · ${place(ctx, r.entry.from)} · ${r.entry.minutes} min ${t('na miesto', 'to site')}</small></span>
     <span>${current ? t('V pláne', 'Booked') : '+' + r.extra + ' min'}</span>${icon(current ? 'tick' : 'next', 16)}
    </button>`;
    })
    .join('')}</div>
  <p class="fineprint">${t('Zobrazené možnosti', 'Options shown')} ${show.length}/${all.length} · ${t('Výber stačí potvrdiť v pláne.', 'Review your choice before booking.')}</p>`;
}
function planChoice(ctx, j, p) {
  const { s } = ctx;
  const busy = j.state === 'planned';
  if (!p) {
    return `<div class="fixture-note">${t('Pridaj posádku s potrebnou odbornosťou.', 'Add a crew with the required skill.')}</div>
    ${button('crew-new', t('Pridať posádku', 'Add crew'), 'add', '', 'main')}`;
  }
  const available = choices(ctx, j);
  const first = available.find((r) => r.crew !== j.crew || r.at !== j.at);
  const same = j.crew === p.crew && j.at === p.at;
  const suggestion = first && (p.at !== first.at || p.crew !== first.crew);
  const hinted = p.error
    ? textFor(ctx, p.error, p.detail, j)
    : `${clock(p.entry.leave)} ${t('odchod', 'depart')} · ${p.entry.minutes} min ${t('presun', 'drive')} · ${clock(p.at + j.duration)} ${t('koniec', 'end')}`;
  const ready = available.length && !busy && !suggestion && !p.error;
  const head = busy
    ? t('Termín posádky', 'Crew booking')
    : ready
      ? t('Najskorší termín', 'Earliest slot')
      : t('Vyber termín', 'Choose slot');
  const problem = shortage(s, j)[0];
  return `<form class="assign" data-form="plan" data-id="${j.id}">
   <div class="caption"><strong>${head}</strong>
    ${suggestion ? button('suggest', t('Navrhnúť', 'Suggest'), 'clock', `data-id="${j.id}" data-crew="${first.crew}" data-at="${first.at}"`, 'text-btn') : available.length > 1 ? button('slots', t('Možnosti', 'Options') + ' (' + available.length + ')', 'clock', `data-id="${j.id}"`, 'text-btn') : ''}</div>
   <div class="field-pair">
    <label>${t('Posádka', 'Crew')}<select data-change="crew" name="crew">${s.crews.map((c) => option(c.id, z(c.id) + ' · ' + label(c), p.crew)).join('')}</select></label>
    <label>${t('Začiatok', 'Start')}<select data-change="time" name="at">${times(p.at, GRID.start, GRID.end - GRID.step)}</select></label>
   </div>
   <div class="dispatch-answer ${p.error ? 'clash' : ''}" aria-live="polite">
    ${icon(p.error ? 'warning' : 'route', 17)}<span>${hinted}</span></div>
   ${
     problem
       ? button(
           'stock-for',
           t('Prijať materiál', 'Receive stock'),
           'stock',
           `data-id="${problem.item}"`,
           'main full',
         )
       : same && !nextStep(s, j)?.error
         ? button('depart', action('depart'), 'arrow', `data-id="${j.id}"`, 'main full')
         : `<button class="btn main full" type="submit" ${p.error || same ? 'disabled' : ''}>${icon('plan')} ${busy ? t('Zmeniť termín', 'Reschedule') : t('Zaradiť do plánu', 'Book job')}</button>`
   }
   ${busy ? button('release', t('Vrátiť medzi čakajúce', 'Return to queue'), 'back', `data-id="${j.id}"`, 'text-btn') : ''}
 </form>`;
}

export function detail(ctx, j, p, wide = false) {
  if (!j) {
    const { s } = ctx;
    const steps = [
      [
        s.crews.length,
        'crews',
        t('Priprav prvú zmenu', 'Set up your first shift'),
        t(
          'Začni posádkou, miestom a materiálom. Všetko ostáva na tomto počítači.',
          'Start with a crew, site and inventory. All records stay on this computer.',
        ),
        'crew-new',
        t('Pridať posádku', 'Add crew'),
      ],
      [
        s.stops.length > 1,
        'point',
        t('Pridaj pracovisko', 'Add a work site'),
        t(
          'Umiestni bod do schémy a zadaj, koľko minút trvá jazda z dielní.',
          'Mark the site on your sketch and enter the drive from the depot in minutes.',
        ),
        'site-new',
        t('Nové miesto', 'Add site'),
      ],
      [
        s.items.length,
        'stock',
        t('Naplň sklad', 'Set up stock'),
        t(
          'Pridaj položku so skladovým minimom a obstarávacou cenou. Pri zadaní zásahu určíš plánovanú spotrebu.',
          'Add a minimum stock level and unit cost. Enter planned quantities on each work order.',
        ),
        'item-new',
        t('Nová položka', 'New item'),
      ],
      [
        s.jobs.length,
        'plan',
        t('Prvé zadanie', 'First work order'),
        t(
          'Priprav pracovný list s časovým oknom. Dostupnú posádku a presun potom dopočíta plán.',
          'Enter a work window. The roster will find a qualified crew and calculate travel.',
        ),
        'new',
        t('Nový zásah', 'New job'),
      ],
    ];
    const index = s.book === 'own' && !s.jobs.length ? steps.findIndex((row) => !row[0]) : -1;
    const [, glyph, title, explain, command, caption] = steps[index] || [
      0,
      'plan',
      t('Vyber zásah', 'Choose a job'),
      t('Otvor zásah na mape alebo pridaj nový.', 'Open a marker on the map or add a new job.'),
      'new',
      t('Nový zásah', 'New job'),
    ];
    return `<aside class="inspector empty">
   ${icon(glyph, 42)}
   ${index < 0 ? '' : `<p class="eyebrow">${t('Vlastná prevádzka', 'Own desk')} / ${index + 1} ${t('z', 'of')} 4</p>`}
   <h2>${title}</h2><p>${explain}</p>
   ${button(command, caption, 'add', '', 'main')}
   </aside>`;
  }
  const { s } = ctx;
  const required = find(ctx.cat.issues, j.issue).skill;
  const short = shortage(s, j);
  const blocked = short.length && j.state === 'waiting';
  const attrs = `data-id="${j.id}"`;
  const step = nextStep(s, j);
  const partsName = j.state === 'done' ? t('Spotreba', 'Used') : t('Materiál', 'Parts');
  const canBook = canMove(j);
  const planned = j.state === 'planned';
  const prompt =
    canBook &&
    (!planned ||
      !step?.error ||
      (ctx.draft?.id === j.id && ctx.draft.editing) ||
      p?.crew !== j.crew ||
      p?.at !== j.at);
  const costs = cost(s, j);
  const section = `<div class="meta-group">
   <div class="meta-top">
     <span class="serial">${jobId(j.id)}</span>${statusText(j)}
     <span class="push"></span>${square('print-job', t('Vytlačiť pracovný list', 'Print work order'), 'print', attrs)}
    </div>
    <h2>${issue(ctx, j)}</h2>
    <div class="site">${icon('point', 17)}<span>${place(ctx, j.site)}</span>${j.asset ? `<b>${esc(j.asset)}</b>` : ''}</div>
    ${wide && j.note ? `<p class="note">${esc(j.note)}</p>` : ''}
    <dl class="spec">
     <div><dt>${t('Odbornosť', 'Skill')}</dt><dd>${icon(required, 14)} ${skill(ctx, required)}</dd></div>
     <div><dt>${t('Časové okno', 'Window')}</dt><dd>${jobWindow(j)} · ${j.duration} min</dd></div>
     ${wide ? `<div><dt>${t('Priorita', 'Priority')}</dt><dd>${priorityText(j)}</dd></div>` : ''}
     ${j.crew && (!canBook || wide || step?.error) ? `<div><dt>${t('V pláne', 'Booked')}</dt><dd>${crewName(ctx, j.crew)} · ${assignedWindow(j)}</dd></div>` : ''}
     <div><dt>${partsName} (${j.parts.length})</dt><dd>${button('parts', money(costs), blocked ? 'warning' : 'stock', attrs, 'text-btn ' + (blocked ? 'bad' : ''))}</dd></div>
    </dl>
    ${
      wide && j.parts.length
        ? `<ul class="part-read">${j.parts
            .map(([id, n]) => {
              const i = find(s.items, id);
              return `<li><span>${label(i)}</span><b>${n} ${unit(ctx, i.unit)}</b></li>`;
            })
            .join('')}</ul>`
        : ''
    }
 </div>`;
  let editing = '';
  if (prompt) {
    editing = planChoice(ctx, j, p);
  } else if (step?.error) {
    editing = `<div class="next-action"><p>${textFor(ctx, step.error, step.detail, j)}</p>
    ${button('pick-step', t('Otvoriť ', 'Open ') + jobId(step.detail.job), 'next', `data-id="${step.detail.job}"`, 'main full')}
    ${button('adjust', t('Zmeniť termín', 'Reschedule'), 'clock', attrs, 'text-btn')}
    ${button('release', t('Uvoľniť', 'Release'), 'back', attrs, 'text-btn')}
    </div>`;
  } else if (step) {
    editing = `<div class="next-action">
      <p>${step.op === 'begin' ? t('Posádka smeruje na miesto. Príchodom začne práca.', 'Crew en route. Confirm arrival to start work.') : t('Pri uzavretí potvrď skutočnú spotrebu materiálu.', 'Confirm actual material use when finishing the job.')}</p>
      ${button(step.op, action(step.op), step.op === 'finish' ? 'tick' : 'point', attrs, 'main full')}
      ${button('defer', t('Odložiť zásah', 'Defer job'), 'back', attrs, 'text-btn')}
    </div>`;
  } else {
    editing = `<div class="finished"><b>${icon('tick')} ${result(j.result)}</b><span>${t('Materiál je zaúčtovaný.', 'Stock movements posted.')}</span>
    ${button('history-job', t('Priebeh zásahu', 'View history'), 'history', attrs, 'text-btn')}</div>`;
  }
  return `<aside class="inspector grade-${j.priority}" aria-label="${titleOf(ctx, j)}">${section}${editing}
   <div class="inspector-bottom">
   ${j.state === 'waiting' ? button('window', s.book === 'own' ? t('Upraviť zásah', 'Edit job') : t('Upraviť okno', 'Edit window'), 'edit', attrs, 'text-btn') : ''}
   ${!wide ? button('detail', t('Pracovný list', 'Work order'), 'jobs', attrs, 'text-btn') : ''}</div>
 </aside>`;
}

const total = GRID.end - GRID.start;
const percent = (n) => Math.round((n / total) * 100000) / 1000 + '%';
function pos(at, length) {
  return `left:${percent(at - GRID.start)};width:${percent(length)}`;
}
function row(ctx, c, j, p, compare) {
  const { s, date } = ctx;
  const off = absent(s, c.id, date);
  const selected = c.id === (compare?.crew || p?.crew || j?.crew);
  const jobs = shiftJobs(s, c.id, date);
  const actual = itinerary(s, c, jobs);
  const work = actual.work;
  const booked = actual.jobs.length;
  const tip = label(c) + ' · ' + c.skills.map((k) => skill(ctx, k)).join(' + ');
  const guide = t('Vybrať čas pre ', 'Choose slot for ') + label(c);
  const night = `<span class="outside" style="${pos(GRID.start, c.start - GRID.start)}"></span><span class="outside" style="${pos(c.end, GRID.end - c.end)}"></span>`;
  const drives = actual.legs
    .map((l) =>
      l.minutes
        ? `<span class="drive" style="${pos(l.leave, l.minutes)}" title="${place(ctx, l.from)} → ${place(ctx, l.to)} · ${l.minutes} min"></span>`
        : '',
    )
    .join('');
  const bars = jobs
    .map((o) => {
      const added = compare?.added.has(o.id);
      const inbound = actual.legs.find((l) => l.job === o.id);
      const note =
        t('Odchod ', 'Leave ') +
        clock(inbound.leave) +
        ' · ' +
        inbound.minutes +
        ' min · ' +
        (added && !compare.saved ? t('Návrh', 'Proposed') : status(o.state));
      const compact = assignedWindow(o) + ' · ' + jobId(o.id) + ' ' + place(ctx, o.site);
      const caption =
        (added ? (compare.saved ? t('Priradené', 'Booked') : t('Návrh', 'Proposed')) + ' · ' : '') +
        String(o.id) +
        ' ' +
        place(ctx, o.site) +
        ' · ' +
        issue(ctx, o) +
        ' · ' +
        assignedWindow(o) +
        ' · ' +
        status(o.state);
      return `<button type="button" title="${caption}" aria-label="${compare ? compact + ' ' + note + ' · ' + issue(ctx, o) : caption}" class="bar state-${o.state}${added ? ' proposed-bar' : ''}${o.id === j?.id ? ' bar-current' : ''}" data-cmd="${compare ? 'shift-bar' : 'job'}" data-id="${o.id}" style="${pos(o.at, o.duration)}" ${!compare && o.state === 'planned' ? 'draggable="true"' : ''}>
    <span>${o.state === 'done' ? icon('tick', 13) : o.state === 'active' ? '<i></i>' : ''}<b>${added ? '+' : ''}${o.id}</b> <em>${place(ctx, o.site)}</em></span>
    ${compare ? `<small class="compact-stop"><b>${compact}</b> ${note}</small>` : ''}
    </button>`;
    })
    .join('');
  let ghost = '';
  if (compare && !compare.saved) {
    ghost = compare.companion.slots
      .filter(([id, crew, at]) => {
        if (crew !== c.id) return false;
        const here = jobs.find((o) => o.id === id);
        return !here || here.at !== at;
      })
      .map(
        ([id, , at]) =>
          `<span class="peer-time" style="${pos(at, find(s.jobs, id).duration)}" aria-hidden="true"></span>`,
      )
      .join('');
  }
  if (selected && p && (j.crew !== p.crew || p.at !== j.at) && !p.error) {
    ghost = `<div class="ghost" style="${pos(p.at, j.duration)}" aria-hidden="true">${j.id}</div>
     <span class="drive trial-drive" style="${pos(p.entry.leave, p.entry.minutes)}"></span>`;
  }
  return `<div class="line ${selected ? 'matched' : ''}${off ? ' holiday' : ''}">
  <button type="button" class="crew" title="${tip}" data-cmd="${compare ? 'shift-crew' : 'crew'}" data-id="${c.id}">
    <span class="crew-code">${z(c.id)}</span><span class="crew-name"><b>${label(c)}</b>
    <small>${off ? t('Voľno', 'Off duty') : range(c.start, c.end)}</small></span><span class="skills">${c.skills.map((k) => icon(k, 17)).join('')}</span></button>
  <div class="lane" data-row="${c.id}">
   ${
     off
       ? `<span class="leave">${t('Voľno', 'Off duty')}</span>`
       : `
   ${compare ? '' : `<div class="lane-select" aria-hidden="true" data-row="${c.id}" data-cmd="lane" title="${guide}"></div>`}
   ${night}${c.rest ? `<span class="rest" style="${pos(c.rest, GRID.rest)}" title="${range(c.rest, c.rest + GRID.rest)}"></span>` : ''}
   ${drives}${bars}${ghost}`
   }
   ${compare ? `<span class="compact-duty">${off ? t('Voľno', 'Off duty') : `<span>${c.rest ? t('Prestávka ', 'Break ') + range(c.rest, c.rest + GRID.rest) : t('Bez prestávky', 'No break')}</span><b>${jobs.length ? t('Návrat ', 'Return ') + clock(actual.back) : t('Bez jázd', 'No trips')}</b>`}</span>` : ''}
  </div>
  <span class="crew-work" title="${booked} · ${t('Čistá práca bez jázd', 'Service time excluding drives')}">${compare ? `<span class="compact-work">${t('Práca', 'Labour')}</span>` : ''}${off ? '—' : duration(work)}</span>
 </div>`;
}
export function timeline(ctx, j, p, compare = null) {
  const { s } = ctx;
  let ticks = '';
  for (let i = GRID.start; i < GRID.end; i += 60)
    ticks += `<span>${z(i / 60)}<small>:00</small></span>`;
  const use = compare?.added.size || (!p?.error && p && (p.crew !== j.crew || p.at !== j.at));
  return `<section class="roster${compare ? ' comparison-roster' : ''}" aria-labelledby="crew-head">
  <header><h2 id="crew-head">${compare ? compare.letter + ' · ' : ''}${t('Plán posádok', 'Crew roster')}</h2>
    <div class="legend">
      ${use ? `<span><i class="swatch swatch-new"></i>${compare?.saved ? t('Priradené', 'Booked') : t('Návrh', 'Proposed')}</span>` : ''}
      ${compare && !compare.saved ? `<span><i class="swatch swatch-peer"></i>${t('Iný čas v ', 'Different in ')}${compare.peer}</span>` : ''}
      <span><i class="swatch swatch-here"></i>${t('V teréne', 'In field')}</span>
      <span><i class="swatch swatch-plan"></i>${t('V pláne', 'Booked')}</span>
      <span><i class="swatch swatch-done"></i>${t('Hotovo', 'Complete')}</span>
      <span><i class="swatch swatch-drive"></i>${t('Presun', 'Drive')}</span>
      <span><i class="swatch swatch-rest"></i>${t('Prestávka', 'Break')}</span>
    </div>
    ${square(compare ? 'print-shift' : 'print-day', compare ? t('Listy posádok A4', 'A4 crew sheets') : t('Vytlačiť denný plán', 'Print roster'), 'print')}</header>
   <div class="gantt" role="region" aria-label="${t('Plán od 6.00 do 19.00', 'Schedule from 06:00 to 19:00')}" tabindex="0">
    <div class="grid-sheet">
     <div class="line time-axis"><span>${t('Posádka', 'Crew')}</span><div>${ticks}</div><span>${t('Práca', 'Labour')}</span></div>
     ${s.crews.map((c) => row(ctx, c, j, p, compare)).join('') || `<p class="blank">${t('Zatiaľ tu nie sú posádky.', 'No crews yet.')}</p>`}
    </div>
   </div>
  <div class="drag-readout" hidden></div>
 </section>`;
}
export function dispatch(ctx) {
  const j = readyJob(ctx),
    p = tentative(ctx, j);
  return `<div class="dispatch">
   ${callList(ctx, j)}${mapView(ctx, j, p)}${detail(ctx, j, p)}
 </div>${timeline(ctx, j, p)}`;
}
