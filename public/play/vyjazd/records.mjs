import { inventory, replenishment, absent, shiftJobs, itinerary, path, cost } from './dispatch.mjs';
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
  normal,
  compareJobs,
  eventName,
  moveReason,
  delay,
  viewLabel,
  number,
  daystring,
} from './ui.mjs';
export const PER_PAGE = 16;

function toolbar(ctx, body, placeholder) {
  return `<div class="table-tools">
  <label class="find">${icon('lookup', 18)}<input type="search" data-input="query" value="${esc(ctx.query)}"
    placeholder="${placeholder}" aria-label="${placeholder}"></label>
  ${body}
  <span class="push"></span>
  ${button('csv', t('Export CSV', 'Export CSV'), 'export', '', 'text-btn')}
 </div>`;
}
function page(ctx, rows, render) {
  const pageCount = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const current = Math.min(ctx.page, pageCount - 1);
  const slice = rows.slice(current * PER_PAGE, (current + 1) * PER_PAGE);
  return `${slice.length ? render(slice) : `<p class="blank">${t('Tomuto výberu nevyhovuje žiadny záznam.', 'No entries match this selection.')}</p>`}
 <div class="pager">
  <span>${t('Počet záznamov', 'Entries')} <b>${rows.length}</b></span>
  ${
    pageCount > 1
      ? `<span class="push"></span>${square('prev-page', t('Predchádzajúca strana', 'Previous page'), 'left', current === 0 ? 'disabled' : '')}
   <span>${current + 1} / ${pageCount}</span>${square('next-page', t('Ďalšia strana', 'Next page'), 'right', current === pageCount - 1 ? 'disabled' : '')}`
      : ''
  }
 </div>`;
}
function heading(titles) {
  return `<thead><tr>${titles.map((title) => `<th scope="col">${title}</th>`).join('')}</tr></thead>`;
}
const atSite = (ctx, j) =>
  `<b>${place(ctx, j.site)}</b><small>${issue(ctx, j)}${j.asset ? ' · ' + esc(j.asset) : ''}</small>`;
const contains = (ctx, values) => normal(values.join(' ')).includes(normal(ctx.query));

export function jobRows(ctx) {
  const all = ctx.s.jobs.filter(
    (j) =>
      (ctx.allDays || j.date === ctx.date) &&
      (!ctx.stage || j.state === ctx.stage) &&
      (!ctx.crewFilter || j.crew === ctx.crewFilter) &&
      contains(ctx, [
        jobId(j.id),
        j.date,
        issue(ctx, j),
        place(ctx, j.site),
        j.note,
        j.asset,
        crewName(ctx, j.crew),
      ]),
  );
  return all.sort((a, b) => a.date.localeCompare(b.date) || compareJobs(a, b));
}
export function jobs(ctx) {
  const rows = jobRows(ctx);
  const filters = `<select aria-label="${t('Stav zásahu', 'Job status')}" data-change="stage">
  ${option('', t('Všetky stavy', 'All statuses'), ctx.stage)}
  ${['waiting', 'planned', 'travel', 'active', 'done'].map((st) => option(st, status(st), ctx.stage)).join('')}</select>
  <select aria-label="${t('Posádka', 'Crew')}" data-change="crew-filter">
   ${option(0, t('Všetky posádky', 'All crews'), ctx.crewFilter)}${ctx.s.crews.map((c) => option(c.id, label(c), ctx.crewFilter)).join('')}
  </select><label class="check"><input type="checkbox" data-change="days" ${ctx.allDays ? 'checked' : ''}> ${t('Všetky dni', 'All days')}</label>`;
  return `<section class="book-list">${toolbar(ctx, filters, t('Miesto, číslo, poznámka', 'Site, number, note'))}
 ${page(
   ctx,
   rows,
   (
     collection,
   ) => `<div class="scroll-table" tabindex="0" role="region" aria-label="${viewLabel(ctx.view)}"><table>
  ${heading([t('Zásah', 'Job'), t('Miesto a práca', 'Location and work'), t('Priorita', 'Priority'), t('Posádka', 'Crew'), t('Plán', 'Slot'), t('Stav', 'Status'), t('Materiál', 'Materials'), t('Akcie', 'Actions')])}
 <tbody>${collection
   .map(
     (j) => `<tr>
   <th scope="row">${button('detail', jobId(j.id), '', `data-id="${j.id}"`, 'text-btn mono')}<small>${j.date}</small></th>
   <td>${atSite(ctx, j)}</td><td>${priorityText(j)}</td>
   <td>${crewName(ctx, j.crew)}</td><td><strong class="mono">${assignedWindow(j)}</strong><small>${jobWindow(j)}</small></td>
   <td>${statusText(j)}</td><td class="amount">${money(cost(ctx.s, j))}</td>
   <td><div class="row-buttons">${square('job', t('Otvoriť v pláne', 'View in schedule') + ' · ' + jobId(j.id), 'plan', `data-id="${j.id}"`)}
     ${square('print-job', t('Tlačiť', 'Print') + ' · ' + jobId(j.id), 'print', `data-id="${j.id}"`)}</div></td>
  </tr>`,
   )
   .join('')}</tbody></table></div>`,
 )}
 </section>`;
}

export function stockRows(ctx) {
  return Array.from(inventory(ctx.s).values()).filter(
    (i) => (!ctx.low || i.free <= i.minimum) && contains(ctx, [i.bin, label(i), number(i.id)]),
  );
}
export function movementRows(ctx) {
  return ctx.s.moves
    .filter((m) => m.item === ctx.item)
    .slice()
    .reverse();
}
export function movementPanel(ctx, item) {
  if (!item)
    return `<aside class="ledger-side"><h2>${t('Kniha skladu', 'Stock ledger')}</h2><p>${t('Vyber materiál na zobrazenie pohybov.', 'Select an item to see movements.')}</p></aside>`;
  const changes = ctx.s.moves
    .filter((m) => m.item === item.id)
    .slice()
    .reverse();
  const locks = ctx.s.jobs.filter(
    (j) =>
      ['travel', 'active', 'planned'].includes(j.state) &&
      j.parts.some((line) => line[0] === item.id),
  );
  const u = unit(ctx, item.unit);
  const count = ctx.moreMoves ? changes.length : 8;
  return `<aside class="ledger-side">
 <p class="eyebrow">${t('Karta skladu', 'Stock card')} / ${esc(item.bin)}</p>
 <h2>${label(item)}</h2>
 <div class="summary-row">
  <div>${t('Fyzicky', 'On hand')}<strong>${item.onHand} ${u}</strong></div>
  <div>${t('Viazané', 'Reserved')}<strong>${item.held}</strong></div>
  <div>${t('Voľné', 'Free')}<strong>${item.free}</strong></div>
 </div>
 <p class="small-pair">${t('Hodnota zásoby', 'Inventory value')} <b>${money(item.onHand * item.price)}</b></p>
 ${button('stock-for', t('Zapísať pohyb', 'Record movement'), 'add', `data-id="${item.id}"`, 'main full')}
 ${
   locks.length
     ? `<h3>${t('Rezervované na zásahy', 'Reserved for jobs')}</h3>
  ${locks
    .map(
      (
        j,
      ) => `<p class="small-pair">${button('detail', jobId(j.id) + ' · ' + place(ctx, j.site), '', `data-id="${j.id}"`, 'text-btn')}
   <b>${j.parts.find((l) => l[0] === item.id)[1]} ${u}</b></p>`,
    )
    .join('')}`
     : ''
 }
 <div class="caption"><h3>${t('Pohyby', 'Movements')}</h3>${button('csv-moves', 'CSV', 'export', `data-id="${item.id}"`, 'text-btn')}</div>
 <ul class="ledger-lines">${
   changes
     .slice(0, count)
     .map(
       (m) => `<li>
   <span>${moveReason(m.reason)}${m.job ? ' · ' + jobId(m.job) : ''}<small>${stamp(m.at, true)}</small></span>
   <b class="${m.delta < 0 ? 'minus' : 'plus'}">${m.delta > 0 ? '+' : ''}${m.delta} ${u}</b></li>`,
     )
     .join('') || `<li>${t('Bez pohybov', 'No movements')}</li>`
 }</ul>
 ${changes.length > 8 ? button('moves', ctx.moreMoves ? t('Menej', 'Less') : t('Zobraziť všetko', 'Show all'), 'down', '', 'text-btn') : ''}
 </aside>`;
}
export function replenishmentSheet(ctx) {
  const rows = replenishment(ctx.s);
  const explanation = t(
    'Počítajú sa čakajúce zásahy zo všetkých dní aj skladové minimá. Viazané množstvo je už odpočítané. Príjem zapíš až po dodaní, žiadna objednávka sa neodosiela.',
    'Demand includes waiting jobs across all days and minimum stock. Reserved units are already excluded. Receive parts only when delivered. No order is sent.',
  );
  const introduction = `<p>${explanation}</p>`;
  if (!rows.length)
    return (
      introduction +
      `<p class="blank">${t('Voľné zásoby vystačia aj po započítaní minima.', 'Free stock covers waiting demand and minimum levels.')}</p>`
    );
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  const body = rows
    .map(
      (i) => `<tr>
   <th scope="row">${label(i)}<small>${esc(i.bin)} · ${unit(ctx, i.unit)}</small></th>
   <td>${i.free}</td>
   <td>${i.pending}${i.orders.length ? `<small>${i.orders.map((a) => jobId(a.job) + ' × ' + a.qty).join(', ')}</small>` : ''}</td>
   <td>${i.minimum}</td><td><strong class="${i.shortage ? 'bad' : ''}">${i.shortage ? icon('warning', 14) : ''} ${i.needed} ${unit(ctx, i.unit)}</strong></td>
   <td class="amount">${money(i.amount)}</td>
   <td>${button('stock-for', t('Príjem', 'Receive'), 'add', `data-id="${i.id}" data-qty="${Math.min(999, i.needed)}"`, 'text-btn')}</td>
 </tr>`,
    )
    .join('');
  return `${introduction}
  <div class="scroll-table" role="region" aria-label="${t('Materiál na doplnenie', 'Required stock')}" tabindex="0">
   <table class="buy">
    ${heading([t('Položka', 'Item'), t('Voľné', 'Free'), t('Čakajúce zásahy', 'Waiting jobs'), t('Minimum', 'Min.'), t('Doplniť', 'Required'), t('Odhad', 'Estimate'), t('Po dodaní', 'On receipt')])}
    <tbody>${body}</tbody>
   </table></div>
  <div class="small-pair"><strong>${t('Odhad spolu', 'Total estimate')} · ${money(total)}</strong>
   ${button('csv-buy', t('Export CSV', 'Export CSV'), 'export', '', 'text-btn')}</div>
  <p class="fineprint">${t(
    'Červené množstvo označuje chýbajúci materiál pre samotnú prácu. Výpočet obsahuje aj rezervu do minima.',
    'A warning marks a shortage for the work itself. Quantities also replenish stock to its minimum.',
  )}</p>`;
}
export function stock(ctx) {
  const rows = stockRows(ctx),
    selected = rows.find((i) => i.id === ctx.item) || rows[0];
  const filters = `<label class="check"><input type="checkbox" data-change="low" ${ctx.low ? 'checked' : ''}> ${t('Na doplnenie', 'Low stock')}</label>
 ${button('replenish', t('Čo doplniť', 'Restock list'), 'stock')}
 ${ctx.s.book === 'own' ? button('item-new', t('Nová položka', 'New item'), 'add') : ''}`;
  return `<section class="book-list">
 ${toolbar(ctx, filters, t('Položka alebo regál', 'Item or bin'))}
 <div class="stock-layout">
 <div>${page(
   ctx,
   rows,
   (
     collection,
   ) => `<div class="scroll-table" role="region" aria-label="${viewLabel('stock')}" tabindex="0"><table class="inventory">
 ${heading([t('Regál', 'Bin'), t('Materiál', 'Material'), t('Fyzicky', 'On hand'), t('Viazané', 'Held'), t('Voľné', 'Free'), t('Minimum', 'Min.'), t('Cena', 'Unit cost')])}<tbody>
 ${collection
   .map(
     (i) => `<tr class="${i.id === selected?.id ? 'sel' : ''}">
 <td class="mono">${esc(i.bin)}</td><th scope="row">${button('item', label(i), '', `data-id="${i.id}" aria-pressed="${i.id === selected?.id}"`, 'text-btn')}
 <small>${number(i.id)} · ${unit(ctx, i.unit)}</small></th>
 <td>${i.onHand}</td><td>${i.held || '—'}</td>
 <td><b class="amount ${i.free <= i.minimum ? 'bad' : ''}">${i.free <= i.minimum ? icon('warning', 14) : ''} ${i.free}</b></td><td>${i.minimum}</td><td class="amount">${money(i.price)}</td></tr>`,
   )
   .join('')}
 </tbody></table></div>`,
 )}</div>
 ${movementPanel(ctx, selected)}
 </div></section>`;
}

export function crewRows(ctx) {
  const { s, date } = ctx;
  return s.crews
    .filter((c) => contains(ctx, [label(c), c.skills.map((k) => skill(ctx, k)).join(' ')]))
    .map((c) => {
      const trip = itinerary(s, c, shiftJobs(s, c.id, date)),
        off = absent(s, c.id, date);
      return {
        ...c,
        trip,
        off,
        spare: off ? 0 : c.end - c.start - (c.rest ? 30 : 0) - trip.work - trip.driving,
      };
    });
}
export function crews(ctx) {
  const rows = crewRows(ctx);
  const filters =
    ctx.s.book === 'own' ? button('crew-new', t('Pridať posádku', 'Add crew'), 'add') : '';
  const { s } = ctx;
  return `<section class="book-list">${toolbar(ctx, filters, t('Posádka alebo odbornosť', 'Crew or skill'))}
 ${page(
   ctx,
   rows,
   (
     collection,
   ) => `<div class="scroll-table" role="region" aria-label="${viewLabel('crews')}" tabindex="0"><table class="crews">
 ${heading([t('Posádka', 'Crew'), t('Odbornosť', 'Skills'), t('Služba', 'Shift'), t('Prestávka', 'Break'), t('Jazda', 'Drive'), t('Práca', 'Work'), t('Voľné', 'Spare'), t('Denný plán', 'Roster'), t('Služba', 'Duty')])}
 <tbody>${collection
   .map(
     (c) => `<tr>
  <th scope="row"><span class="crew-code">${z(c.id)}</span> ${label(c)}</th>
  <td>${c.skills.map((k) => `<span class="expert">${icon(k, 14)} ${skill(ctx, k)}</span>`).join('')}</td>
  <td>${c.off ? t('Voľno', 'Off duty') : range(c.start, c.end)}</td><td>${c.off || !c.rest ? '—' : range(c.rest, c.rest + 30)}</td>
  <td>${duration(c.trip.driving)}</td><td>${duration(c.trip.work)}</td><td>${duration(c.spare)}</td>
  <td>${button('crew', t('Trasa', 'Route') + ' (' + c.trip.jobs.length + ')', 'route', `data-id="${c.id}"`, 'text-btn')}</td>
  <td>${button('absence', c.off ? t('Do služby', 'On duty') : t('Voľno', 'Day off'), '', `data-id="${c.id}"`)}</td></tr>`,
   )
   .join('')}</tbody>
 </table></div>`,
 )}
 <div class="network-head"><div><h2>${t('Sieť miest', 'Site network')}</h2><p>${t('Časy jazdy z dielní podľa zadaných úsekov.', 'Drive times from the depot using configured links.')}</p></div>
 ${ctx.s.book === 'own' ? button('site-new', t('Nové miesto', 'Add site'), 'point') : button('map', t('Otvoriť mapu', 'Open map'), 'map')}</div>
 <ul class="site-index">${s.stops.map((site) => `<li><span>${z(site.id)} · ${label(site)}</span><b>${site.id === 1 ? icon('stock', 16) : path(s, 1, site.id).minutes + ' min'}</b></li>`).join('')}</ul>
 </section>`;
}
export function routeSheet(ctx, id) {
  const { s } = ctx;
  const c = find(s.crews, id),
    trip = itinerary(s, c, shiftJobs(s, c.id, ctx.date));
  return `<div class="route-sheet">
  <p>${daystring(ctx.date)} · ${c.skills.map((k) => skill(ctx, k)).join(', ')}</p>
  <div class="summary-row"><div>${t('Práca', 'Labour')}<strong>${duration(trip.work)}</strong></div><div>${t('Jazda', 'Drive')}<strong>${duration(trip.driving)}</strong></div><div>${t('Návrat', 'Return')}<strong>${trip.jobs.length ? clock(trip.back) : '—'}</strong></div></div>
  <ol class="legs">${
    trip.legs
      .map((l) => {
        const j = find(s.jobs, l.job);
        return `<li><strong class="mono">${clock(l.leave)}</strong>
     <div><small>${l.nodes.map((site) => place(ctx, site)).join(' → ')} · ${l.minutes} min</small>
     ${j ? button('job', assignedWindow(j) + ' · ' + issue(ctx, j), '', `data-id="${j.id}"`, 'text-btn') : t('Návrat do dielní', 'Back to depot')}</div>
    </li>`;
      })
      .join('') ||
    `<li>${absent(s, id, ctx.date) ? t('Voľno', 'Off duty') : t('Zatiaľ bez jázd.', 'No dispatches yet.')}</li>`
  }</ol>
  <div class="foot-actions">${button('print-crew', t('Tlačiť trasu', 'Print route'), 'print', `data-id="${id}"`, 'main')}
   ${button('view-crews', t('Posádky', 'Crews'), 'crews')}</div>
 </div>`;
}

export function eventDescription(ctx, e) {
  const { s } = ctx;
  const crew = e.crew ? localCrew(ctx, e.crew) : '';
  const rawSite = (n) => find(s.stops, n)?.label[ctx.en ? 1 : 0] || '';
  const rawItem = (n) => find(s.items, n)?.label[ctx.en ? 1 : 0] || '';
  const parts = (values) => values.map(([id, n]) => n + ' × ' + rawItem(id)).join(', ') || '—';
  switch (e.op) {
    case 'new':
      return rawSite(e.site) + ' · ' + e.date;
    case 'shift':
      return [
        e.date,
        e.strategy === 1
          ? t('A · Skoré termíny', 'A · Early starts')
          : t('B · Limit jazdy', 'B · Drive cap') + ' ' + e.cap + ' min',
        '+' + e.extra + ' min',
        t('Materiál ', 'Materials ') + money(e.cost),
        e.slots
          .map(([key, id, at]) => jobId(key) + ' ' + localCrew(ctx, id) + ' ' + clock(at))
          .join(', '),
      ].join(' · ');
    case 'plan':
      return (
        (e.oldCrew ? localCrew(ctx, e.oldCrew) + ' ' + clock(e.oldTime) + ' → ' : '') +
        crew +
        ' ' +
        clock(e.scheduled)
      );
    case 'revise':
      return rawSite(e.site) + ' · ' + e.date + ' · ' + range(e.earliest, e.latest);
    case 'window':
      return e.date + ' ' + range(e.earliest, e.latest) + ' · ' + e.duration + ' min';
    case 'parts':
      return parts(e.before) + ' → ' + parts(e.after);
    case 'finish':
      return result(e.result) + ' · ' + parts(e.after) + ' · ' + money(e.cost);
    case 'new_item':
    case 'stock':
      return (
        (e.op === 'stock' ? moveReason(['', 'supply', 'return', 'loss'][e.reason]) + ' · ' : '') +
        rawItem(e.item) +
        ' ' +
        (e.delta > 0 ? '+' : '') +
        e.delta
      );
    case 'defer':
      return crew + ' · ' + delay(e.reason);
    case 'absence':
      return [crew, e.date, e.off ? t('Voľno', 'Off duty') : t('Služba', 'On duty')].join(' · ');
    case 'new_stop':
      return rawSite(e.site);
    default:
      return crew + (e.scheduled ? ' · ' + clock(e.scheduled) : '');
  }
}
const localCrew = (ctx, id) => find(ctx.s.crews, id)?.label[ctx.en ? 1 : 0] || '';
export function eventRows(ctx) {
  return ctx.s.events
    .filter(
      (e) =>
        (!ctx.historyId ||
          e.job === ctx.historyId ||
          e.slots?.some(([key]) => key === ctx.historyId)) &&
        contains(ctx, [e.job ? jobId(e.job) : '', eventName(e.op), eventDescription(ctx, e)]),
    )
    .slice()
    .reverse();
}
export function history(ctx) {
  const rows = eventRows(ctx);
  const filters = ctx.historyId ? button('history-all', jobId(ctx.historyId), 'close') : '';
  return `<section class="book-list">${toolbar(ctx, filters, t('Úkon, číslo alebo posádka', 'Action, number or crew'))}
 <p class="lead-note">${t(
   'Denník uvádza čas zápisu podľa tohto zariadenia. Časy jázd patria do plánu zmeny.',
   'The journal shows entry timestamps in this device’s time zone. Trip times belong to the shift plan.',
 )}</p>
 ${
   rows.length
     ? page(
         ctx,
         rows,
         (
           collection,
         ) => `<div class="scroll-table" tabindex="0" role="region" aria-label="${viewLabel('history')}"><table>
 ${heading([t('Zápis', 'Entry'), t('Uložené', 'Saved'), t('Úkon', 'Action'), t('Zásah', 'Job'), t('Záznam', 'Details')])}
 <tbody>${collection
   .map(
     (
       e,
     ) => `<tr><td class="mono">${number(e.rev)}</td><td>${stamp(e.at)}</td><th scope="row">${eventName(e.op)}</th>
 <td>${e.job ? button('detail', jobId(e.job), '', `data-id="${e.job}"`, 'text-btn') : e.slots ? `<span class="shift-event">${e.slots.map(([key]) => button('detail', jobId(key), '', `data-id="${key}"`, 'text-btn')).join(' ')}</span>` : '—'}</td>
 <td>${esc(eventDescription(ctx, e))}</td></tr>`,
   )
   .join('')}</tbody></table></div>`,
       )
     : `<div class="blank"><h2>${ctx.query ? t('Žiadna zhoda', 'No matches') : t('Zatiaľ bez zápisov', 'No entries yet')}</h2><p>${t('Po úprave plánu alebo skladu sa tu objaví prvý zápis.', 'Changes to the plan and stock appear here as you work.')}</p></div>`
 }
 </section>`;
}
