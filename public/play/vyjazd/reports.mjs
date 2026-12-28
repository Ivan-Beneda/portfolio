import { replenishment, cost, shiftJobs, itinerary, absent } from './dispatch.mjs';
import {
  t,
  en,
  esc,
  jobId,
  issue,
  label,
  find,
  clock,
  z,
  jobWindow,
  assignedWindow,
  duration,
  money,
  range,
  result,
  skill,
  unit,
  status,
  stamp,
  local,
  level,
  moveReason,
  daystring,
  eventName,
} from './ui.mjs';
import { jobRows, stockRows, crewRows, eventRows, eventDescription } from './records.mjs';

const field = (s, id) => local(find(s, id).label);
const work = (ctx, j) => field(ctx.cat.issues, j.issue);
const place = (ctx, id) => field(ctx.s.stops, id);
const team = (ctx, id) => (id ? field(ctx.s.crews, id) : '');
// A string is always quoted and any leading formula operator in text is
// neutralised. Measured numeric deltas remain numbers, including negatives.
export function cell(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  let s = String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ');
  if (/^\s*[=+\-@＝＋－＠]/u.test(s)) s = "'" + s;
  return '"' + s.replaceAll('"', '""') + '"';
}
export function csv(rows, separator = en ? ',' : ';') {
  return '\uFEFF' + rows.map((r) => r.map(cell).join(separator)).join('\r\n') + '\r\n';
}
export function table(ctx, moves = 0) {
  if (moves) {
    const i = find(ctx.s.items, moves);
    return [
      [
        t('Zápis', 'Entry'),
        t('Čas', 'Time'),
        t('Materiál', 'Material'),
        t('Pohyb', 'Movement'),
        t('Množstvo', 'Quantity'),
        t('Jednotka', 'Unit'),
        t('Zásah', 'Job'),
      ],
      ...ctx.s.moves
        .filter((m) => m.item === moves)
        .map((m) => [
          m.rev,
          stamp(m.at),
          local(i.label),
          moveReason(m.reason),
          m.delta,
          unit(ctx, i.unit),
          m.job ? jobId(m.job) : '',
        ]),
    ];
  }
  switch (ctx.view) {
    case 'stock':
      return [
        [
          t('Kód', 'ID'),
          t('Regál', 'Bin'),
          t('Materiál', 'Material'),
          t('Jednotka', 'Unit'),
          t('Fyzicky', 'On hand'),
          t('Viazané', 'Held'),
          t('Voľné', 'Available'),
          t('Minimum', 'Threshold'),
          t('Cena v centoch', 'Unit price in cents'),
          t('Hodnota v centoch', 'Value in cents'),
        ],
        ...stockRows(ctx).map((i) => [
          i.id,
          i.bin,
          local(i.label),
          unit(ctx, i.unit),
          i.onHand,
          i.held,
          i.free,
          i.minimum,
          i.price,
          i.price * i.onHand,
        ]),
      ];
    case 'history':
      return [
        [
          t('Zápis', 'Entry'),
          t('Čas', 'Time'),
          t('Úkon', 'Action'),
          t('Zásah', 'Job'),
          t('Záznam', 'Details'),
        ],
        ...eventRows(ctx).map((e) => [
          e.rev,
          stamp(e.at),
          eventName(e.op),
          e.job ? jobId(e.job) : '',
          eventDescription(ctx, e),
        ]),
      ];
    case 'crews':
      return [
        [
          t('Deň', 'Day'),
          t('Posádka', 'Crew'),
          t('Odbornosť', 'Skills'),
          t('Služba', 'Shift'),
          t('Prestávka', 'Break'),
          t('Jazda (min)', 'Driving (min)'),
          t('Práca (min)', 'Service (min)'),
          t('Voľné (min)', 'Spare (min)'),
          t('Počet zásahov', 'Jobs'),
        ],
        ...crewRows(ctx).map((c) => [
          ctx.date,
          local(c.label),
          c.skills.map((k) => skill(ctx, k)).join(' + '),
          c.off ? t('Voľno', 'Off duty') : range(c.start, c.end),
          !c.off && c.rest ? range(c.rest, c.rest + 30) : '',
          c.trip.driving,
          c.trip.work,
          c.spare,
          c.trip.jobs.length,
        ]),
      ];
    default:
      return [
        [
          t('Zásah', 'Job'),
          t('Deň', 'Day'),
          t('Stav', 'Status'),
          t('Miesto', 'Site'),
          t('Zariadenie', 'Asset'),
          t('Druh', 'Type'),
          t('Priorita', 'Priority'),
          t('Najskôr', 'Earliest'),
          t('Najneskôr', 'Latest'),
          t('Minúty', 'Minutes'),
          t('Posádka', 'Crew'),
          t('Čas', 'Booked time'),
          t('Materiál v centoch', 'Material value in cents'),
          t('Výsledok', 'Result'),
          t('Poznámka', 'Note'),
        ],
        ...jobRows(ctx).map((j) => [
          jobId(j.id),
          j.date,
          status(j.state),
          place(ctx, j.site),
          j.asset,
          work(ctx, j),
          j.priority,
          clock(j.earliest),
          clock(j.latest),
          j.duration,
          team(ctx, j.crew),
          j.at ? assignedWindow(j) : '',
          cost(ctx.s, j),
          result(j.result),
          j.note,
        ]),
      ];
  }
}
export function download(blob, name) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
export function exportBuyList(ctx) {
  const rows = replenishment(ctx.s);
  const labels = [
    t('Regál', 'Bin'),
    t('Položka', 'Item'),
    t('Jednotka', 'Unit'),
    t('Voľné', 'Free'),
    t('Čakajúce zásahy', 'Waiting demand'),
    t('Minimum', 'Minimum'),
    t('Doplniť', 'Required'),
    t('Cena v centoch', 'Unit price in cents'),
    t('Spolu v centoch', 'Total in cents'),
    t('Zásahy', 'Jobs'),
  ];
  const body = rows.map((i) => [
    i.bin,
    local(i.label),
    unit(ctx, i.unit),
    i.free,
    i.pending,
    i.minimum,
    i.needed,
    i.price,
    i.amount,
    i.orders.map((r) => jobId(r.job) + ' × ' + r.qty).join(', '),
  ]);
  download(
    new Blob([csv([labels, ...body])], { type: 'text/csv;charset=utf-8' }),
    `Vyjazd-${ctx.s.book}-replenishment-r${ctx.s.rev}.csv`,
  );
}
export function exportCSV(ctx, id = 0) {
  const data = csv(table(ctx, id));
  download(
    new Blob([data], { type: 'text/csv;charset=utf-8' }),
    `Vyjazd-${ctx.s.book}-${id ? 'item-' + id : ctx.view}-r${ctx.s.rev}.csv`,
  );
}
function top(ctx, label, code, day) {
  return `<header><div class="print-brand"><img src="./mark.svg" width="38" height="38" alt="">Výjazd</div>
 <div><small>${ctx.s.book === 'sample' ? t('Javorov / Cvičná zmena', 'Javorov / Practice shift') : t('Vlastná prevádzka', 'Own desk')}</small>
 <strong>${daystring(day)}</strong></div></header>
 <div class="print-title"><h1>${label}</h1><b>${code}</b></div>`;
}
function foot(ctx) {
  return `<footer><span>Výjazd 1.0 / ${t('Revízia', 'Revision')} ${ctx.s.rev}</span>
 <span>${ctx.s.book === 'sample' ? t('Vymyslené údaje · cvičný výtlačok', 'Fictional data · sample copy') : t('Miestna evidencia', 'Local records')}</span></footer>`;
}
function detailBlock(key, value) {
  return `<div><dt>${key}</dt><dd>${value || '...'}</dd></div>`;
}
function headings(names) {
  return `<thead><tr>${names.map((k) => `<th scope="col">${k}</th>`).join('')}</tr></thead>`;
}
function sheet(ctx, id) {
  const { s } = ctx;
  const j = find(s.jobs, id);
  const order = jobId(id);
  let approach = '';
  if (j.crew) {
    const trip = itinerary(s, find(s.crews, j.crew), shiftJobs(s, j.crew, j.date));
    const leg = trip.legs.find((l) => l.job === id);
    approach =
      clock(leg.leave) +
      ' · ' +
      leg.nodes.map((n) => esc(place(ctx, n))).join(' / ') +
      ' (' +
      leg.minutes +
      ' min)';
  }
  const rows =
    j.parts
      .map(([id, n]) => {
        const i = find(s.items, id);
        return `<tr><td>${esc(i.bin)}</td><th scope="row">${label(i)}</th>
    <td>${n} ${unit(ctx, i.unit)}</td><td>${money(i.price)}</td><td>${money(i.price * n)}</td></tr>`;
      })
      .join('') || `<tr><td colspan="5">${t('Bez materiálu', 'No materials')}</td></tr>`;
  return `<article>
 ${top(ctx, t('Pracovný list', 'Work order'), order, j.date)}
 <section class="summary-print"><h2>${issue(ctx, j)} · ${esc(place(ctx, j.site))}</h2>
  <p>${status(j.state)} · ${level(j.priority)} · ${skill(ctx, find(ctx.cat.issues, j.issue).skill)}</p></section>
 <dl class="facts">
  ${detailBlock(t('Označenie', 'Reference'), esc(j.asset))}
  ${detailBlock(t('Posádka', 'Crew'), esc(team(ctx, j.crew)))}
  ${detailBlock(t('Časové okno', 'Window'), jobWindow(j) + ' (' + j.duration + ' min)')}
  ${detailBlock(t('Plánovaný zásah', 'Booked slot'), j.at ? assignedWindow(j) : '')}
  ${approach ? detailBlock(t('Odchod a trasa', 'Departure and route'), approach) : ''}
  ${j.note ? detailBlock(t('Poznámka', 'Note'), esc(j.note)) : ''}
 </dl>
 <h3>${j.state === 'done' ? t('Spotrebovaný materiál', 'Materials used') : t('Plánovaný materiál', 'Planned materials')}</h3>
 <table class="materials">${headings([t('Regál', 'Bin'), t('Položka', 'Item'), t('Množstvo', 'Qty.'), t('Cena', 'Unit price'), t('Spolu', 'Amount')])}
 <tbody>${rows}<tr class="sum"><th scope="row" colspan="4">${t('Hodnota materiálu', 'Total material value')}</th><td>${money(cost(s, j))}</td></tr></tbody></table>
 <section class="sign"><h3>${t('Záznam posádky', 'Crew record')}${j.result ? ' · ' + result(j.result) : ''}</h3>
 <p>${t('Príchod', 'Arrival')} ____________________ &nbsp;&nbsp;&nbsp;&nbsp; ${t('Ukončenie', 'Finish')} ____________________</p>
 <h3>${t('Vykonané práce a odchýlky od plánu', 'Work performed and changes to plan')}</h3>
 ${'<div class="ruled"></div>'.repeat(4)}
 <div class="signatures"><p>${t('Posádka', 'Crew')}</p><p>${t('Prevzal', 'Received by')}</p></div>
 </section>
 ${foot(ctx)}</article>`;
}
function route(ctx, crew) {
  const { s, date } = ctx;
  const plan = itinerary(s, crew, shiftJobs(s, crew.id, date));
  const off = absent(s, crew.id, date);
  const rest = crew.rest ? t('Prestávka ', 'Break ') + range(crew.rest, crew.rest + 30) : '';
  return `<section class="print-trip"><h2>${z(crew.id)} · ${label(crew)} <span>${off ? t('Voľno', 'Off duty') : range(crew.start, crew.end) + ' ' + rest}</span></h2>
 ${
   plan.jobs.length
     ? `<table>
 ${headings([t('Odchod', 'Leave'), t('Trasa', 'Route'), t('Zásah', 'Job'), t('Termín', 'Slot'), t('Práca', 'Work')])}
 <tbody>${plan.legs
   .map((l) => {
     const j = find(s.jobs, l.job);
     return `<tr><td>${clock(l.leave)}</td><td>${l.nodes.map((n) => esc(place(ctx, n))).join(' / ')} · ${l.minutes} min</td>
   <td>${j ? jobId(l.job) : ''}</td><td>${j ? assignedWindow(j) : clock(plan.back)}</td><td>${j ? issue(ctx, j) : t('Návrat', 'Return')}</td></tr>`;
   })
   .join(
     '',
   )}</tbody></table><p>${t('Práca', 'Work')} ${duration(plan.work)} · ${t('Jazda', 'Drive')} ${duration(plan.driving)}</p>`
     : off
       ? ''
       : `<p>${t('Bez pridelených zásahov.', 'No bookings.')}</p>`
 }
 </section>`;
}
function loadingList(ctx, crew) {
  const jobs = shiftJobs(ctx.s, crew, ctx.date).filter((j) => j.state === 'planned');
  const items = new Map();
  for (const job of jobs) {
    for (const [id, n] of job.parts) {
      const row = items.get(id) || { item: find(ctx.s.items, id), quantity: 0, allocation: [] };
      row.quantity += n;
      row.allocation.push(jobId(job.id) + ' × ' + n);
      items.set(id, row);
    }
  }
  const sorted = [...items.values()].sort((a, b) => a.item.bin.localeCompare(b.item.bin));
  if (!sorted.length) return '';
  return `<section class="loading">
  <h3>${t('Príprava materiálu podľa regálov', 'Pick list by stock bin')}</h3>
  <p>${t(
    'Na prípravu sú iba zásahy v pláne. Rozbehnuté a ukončené zásahy sú vynechané.',
    'For booked jobs awaiting dispatch. Jobs already en route, on site or complete are excluded.',
  )}</p>
  <table>${headings([t('Regál', 'Bin'), t('Materiál', 'Material'), t('Rozpis', 'Allocation'), t('Spolu', 'Total'), t('Vydané', 'Packed')])}
   <tbody>${sorted
     .map(
       ({
         item,
         quantity,
         allocation,
       }) => `<tr><td>${esc(item.bin)}</td><th scope="row">${label(item)}</th>
    <td>${allocation.join(', ')}</td><td>${quantity} ${unit(ctx, item.unit)}</td><td><span class="pack"></span></td></tr>`,
     )
     .join('')}</tbody></table>
  <div class="signatures"><p>${t('Pripravil', 'Prepared by')}</p><p>${t('Prevzal', 'Received by')}</p></div></section>`;
}
function roster(ctx, id) {
  const collection = ctx.s.crews.filter((c) => !id || id === c.id);
  const waiting = ctx.s.jobs.filter((j) => !id && !j.crew && j.date === ctx.date);
  return `<article>${top(ctx, id ? t('Trasa posádky', 'Crew route') : t('Denný plán', 'Daily roster'), id ? z(id) : ctx.date, ctx.date)}
 ${collection.map((c) => route(ctx, c)).join('')}
 ${id ? loadingList(ctx, id) : ''}
 ${
   waiting.length
     ? `<section class="print-trip"><h2>${t('Čakajúce zásahy', 'Waiting jobs')}</h2>
  <table><tbody>${waiting.map((j) => `<tr><td>${jobId(j.id)}</td><td>${esc(place(ctx, j.site))}</td><td>${issue(ctx, j)}</td><td>${jobWindow(j)}</td></tr>`).join('')}</tbody></table></section>`
     : ''
 }
 <p>${t(
   'Časy presunov sú odhady v zadanej sieti. Návrhy sa tlačia až po potvrdení.',
   'Drive times are estimates for the configured network. Only confirmed bookings appear.',
 )}</p>${foot(ctx)}</article>`;
}
export function report(ctx, kind, id) {
  const html = kind === 'print-job' ? sheet(ctx, id) : roster(ctx, kind === 'print-crew' ? id : 0);
  return html.replace(/[\u2011-\u2015]/g, '-');
}
