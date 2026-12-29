import { inventory, cost } from './dispatch.mjs';
import {
  t,
  esc,
  jobId,
  place,
  crewName,
  issue,
  label,
  find,
  square,
  icon,
  button,
  option,
  times,
  readyJob,
  duration,
  money,
  result,
  skill,
  unit,
  stamp,
  local,
  level,
  moveReason,
  delay,
  dayLimits,
  daystring,
  eventName,
} from './ui.mjs';
import { detail, tentative, scheduleOptions } from './plan.mjs';
import { routeSheet, eventDescription, replenishmentSheet } from './records.mjs';
import { mapView } from './atlas.mjs';
import { batch, checkSheet, rulesSheet, shiftMap } from './shift.mjs';
import { comparisonSheet } from './briefing.mjs';

const field = (name, body, more = '') =>
  `<label class="field ${more}"><span>${name}</span>${body}</label>`;
const input = (name, max, required = true) =>
  `<input name="${name}" maxlength="${max}" ${required ? 'required' : ''} autocomplete="off">`;
const integer = (name, min, max, value) =>
  `<input type="number" step="1" inputmode="numeric" name="${name}" min="${min}" max="${max}" value="${value}" required>`;
const select = (name, body, extra = '') => `<select name="${name}" ${extra}>${body}</select>`;
function submit(text, glyph = 'tick') {
  return `<div class="foot-actions"><button type="submit" class="btn main">${icon(glyph)}${text}</button>
 ${button('close', t('Zrušiť', 'Cancel'))}</div>`;
}
function form(kind, inner, caption, id = 0, glyph = 'tick') {
  return `<form data-form="${kind}" data-id="${id}" class="fields" autocomplete="off">
  ${inner}${submit(caption, glyph)}
 </form>`;
}
function amountOption(ctx, row, id) {
  return option(row.id, esc(row.bin) + ' · ' + label(row) + ' (' + unit(ctx, row.unit) + ')', id);
}
export function line(ctx, id = 0, qty = 1) {
  const options = ctx.s.items.map((row) => amountOption(ctx, row, id)).join('');
  return `<div class="partline" data-entry>
    <select name="item" aria-label="${t('Položka', 'Item')}" required data-change="part-item">${options}</select>
    <input type="number" value="${qty}" name="qty" step="1" min="1" max="999" inputmode="numeric" data-change="quantity" required aria-label="${t('Množstvo', 'Quantity')}">
    ${square('drop-line', t('Vynechať riadok', 'Omit row'), 'minus')}
    <small data-free></small>
 </div>`;
}
export function partFields(ctx, parts) {
  return `<fieldset class="parts"><legend>${t('Materiál', 'Materials')}</legend>
   <div data-lines>${parts.map((r) => line(ctx, ...r)).join('')}</div>
   <div class="small-pair">${
     ctx.s.items.length
       ? button('add-line', t('Pridať riadok', 'Add line'), 'add', '', 'text-btn')
       : t('Položky môžeš neskôr pridať v sklade.', 'You can add inventory later.')
   }
   <span data-total></span></div></fieldset>`;
}
export function feedback(ctx, form) {
  if (!form?.querySelector('[data-lines]')) return;
  const id = Number(form.dataset.id || 0);
  const free = inventory(ctx.s, id);
  const chosen = new Set();
  let sum = 0;
  for (const el of form.querySelectorAll('[data-entry]')) {
    const itemId = Number(el.querySelector('select').value);
    const item = free.get(itemId);
    const n = el.querySelector('input').valueAsNumber;
    const info = el.querySelector('[data-free]');
    const already = chosen.has(itemId);
    const missing = item.free < n;
    info.classList.toggle('bad', already || missing);
    info.textContent = already
      ? t('Tento materiál už je na zozname.', 'This item is already in the list.')
      : t('Voľné', 'Available') +
        ' ' +
        item.free +
        ' ' +
        unit(ctx, item.unit) +
        ' · ' +
        money(item.price) +
        ' / ' +
        unit(ctx, item.unit);
    chosen.add(itemId);
    if (Number.isFinite(n)) sum += n * item.price;
  }
  const plus = form.querySelector('[data-cmd="add-line"]');
  if (plus)
    plus.disabled =
      chosen.size >= ctx.s.items.length || form.querySelectorAll('[data-entry]').length >= 12;
  form.querySelector('[data-total]').textContent = money(sum);
}
function windowFields(ctx, j) {
  return `<div class="fields-grid four">
  ${field(t('Deň', 'Day'), `<input type="date" name="date" value="${j.date}" required ${dayLimits(ctx)}>`, 'wide')}
  ${field(t('Priorita', 'Priority'), select('priority', [1, 2, 3].map((n) => option(n, n + ' · ' + level(n), j.priority)).join('')), 'wide')}
  ${field(t('Najskôr', 'Earliest'), select('earliest', times(j.earliest, 360, 1125)))}
  ${field(t('Do', 'Latest finish'), select('latest', times(j.latest, 375, 1140)))}
  ${field(t('Trvanie', 'Duration'), select('duration', Array.from({ length: 16 }, (_, i) => option(15 * (i + 1), duration(15 * (i + 1)), j.duration)).join('')), 'wide')}
 </div>`;
}
function jobForm(ctx, j) {
  if (j && ctx.s.book === 'own') {
    const places = ctx.s.stops.map((r) => option(r.id, label(r), j.site)).join('');
    const tasks = ctx.cat.issues
      .map((r) => option(r.id, label(r) + ' · ' + skill(ctx, r.skill), j.issue))
      .join('');
    return form(
      'revise',
      `
    ${field(t('Miesto', 'Site'), select('site', places))}
    ${field(t('Typ zásahu', 'Work type'), select('issue', tasks))}
    ${field(t('Označenie zariadenia', 'Asset reference'), `<input name="asset" value="${esc(j.asset)}" maxlength="32">`)}
    ${field(t('Poznámka k práci', 'Work note'), `<input name="note" value="${esc(j.note)}" maxlength="320">`)}
    ${windowFields(ctx, j)}
    <p class="fineprint">${t(
      'Po zmene typu zásahu skontroluj trvanie a materiál. Položky upravíš osobitne v pracovnom liste.',
      'When changing work type, review duration and parts. Use the job materials panel to update quantities separately.',
    )}</p>`,
      t('Uložiť zmeny', 'Save changes'),
      j.id,
    );
  }
  if (j)
    return form(
      'window',
      `<p>${issue(ctx, j)} · ${place(ctx, j.site)}</p>
  ${windowFields(ctx, j)}`,
      t('Upraviť okno', 'Update window'),
      j.id,
    );
  const { s } = ctx;
  const own = s.book === 'own';
  const first = ctx.cat.issues[0];
  const data = {
    date: ctx.date,
    priority: 2,
    earliest: 480,
    latest: 960,
    duration: first.duration,
  };
  const places = s.stops
    .map((r) => option(r.id, label(r), own ? s.stops[1]?.id || 1 : 12))
    .join('');
  const tasks = ctx.cat.issues
    .map((r) => option(r.id, label(r) + ' · ' + skill(ctx, r.skill), first.id))
    .join('');
  return form(
    'new',
    `
  ${field(t('Miesto', 'Site'), select('site', places))}
  ${field(t('Typ zásahu', 'Work type'), select('issue', tasks, 'data-change="issue"'))}
  ${
    own
      ? `<div class="fields-grid">${field(t('Označenie zariadenia', 'Asset reference'), input('asset', 32, false))}
    ${field(t('Poznámka k práci', 'Work note'), input('note', 320, false))}</div>
    <p class="fineprint">${t('Eviduj technické údaje bez mien a kontaktov.', 'Use technical information only. Omit names and contacts.')}</p>`
      : ''
  }
  ${windowFields(ctx, data)}
  ${partFields(ctx, own ? [] : first.parts)}
  <p class="fineprint">${t(
    'Zásah najprv pribudne do radu. Materiál sa vyhradí až pri priradení posádky.',
    'The job joins the waiting list. Material is held when you book a crew.',
  )}</p>`,
    t('Zaevidovať zásah', 'Create job'),
    0,
    'add',
  );
}
function materials(ctx, j, finish) {
  if (j.state === 'done') {
    return `<p>${jobId(j.id)} · ${result(j.result)}</p>
    <ul class="ledger-lines">${j.parts
      .map(([id, n]) => {
        const i = find(ctx.s.items, id);
        return `<li><span>${label(i)}<small>${n} ${unit(ctx, i.unit)} × ${money(i.price)}</small></span><b>${money(n * i.price)}</b></li>`;
      })
      .join('')}</ul>
    <div class="small-pair"><b>${t('Spolu', 'Total')}</b><b>${money(cost(ctx.s, j))}</b></div>
    <div class="foot-actions">${button('print-job', t('Tlačiť list', 'Print work order'), 'print', `data-id="${j.id}"`, 'main')}</div>`;
  }
  return form(
    finish ? 'finish' : 'parts',
    `<p>${jobId(j.id)} · ${issue(ctx, j)} · ${place(ctx, j.site)}</p>
 ${finish ? field(t('Výsledok', 'Result'), select('result', [1, 2, 3].map((n) => option(n, result(n), 1)).join(''))) : ''}
 ${partFields(ctx, j.parts)}
 <p class="fineprint">${
   finish
     ? t(
         'Ponechaj len spotrebovaný materiál. Potvrdením sa zaúčtuje výdaj, zvyšná rezervácia sa uvoľní a list sa uzavrie.',
         'Enter only what was used. Confirmation posts the issue, releases unused stock and closes this order.',
       )
     : j.state === 'waiting'
       ? t(
           'Na chýbajúci materiál ťa upozorní dispečing.',
           'Dispatch flags shortages before booking.',
         )
       : t('Po uložení sa prepočítajú rezervácie skladu.', 'Saving recalculates inventory holds.')
 }</p>`,
    finish ? t('Zaúčtovať a uzavrieť', 'Post and finish') : t('Uložiť materiál', 'Save parts'),
    j.id,
  );
}
function defer(ctx, j) {
  return form(
    'defer',
    `<p>${jobId(j.id)} · ${issue(ctx, j)}</p>
  ${field(t('Dôvod', 'Reason'), select('reason', [1, 2, 3].map((n) => option(n, delay(n), 1)).join('')))}
  <p class="fineprint">${t(
    'Zásah sa vráti medzi čakajúce. Uvoľní sa posádka aj materiál. Odklad zostane v denníku.',
    'The job returns to the queue. Both crew and parts become available. The journal keeps a record.',
  )}</p>`,
    t('Odložiť zásah', 'Defer job'),
    j.id,
  );
}
function movement(ctx, id) {
  if (!ctx.s.items.length)
    return `<p>${t('Najprv pridaj prvú položku do skladu.', 'Add an inventory item first.')}</p>${button('item-new', t('Nová položka', 'New item'), 'add', '', 'main')}`;
  return form(
    'stock',
    `${field(t('Materiál', 'Material'), select('item', ctx.s.items.map((i) => amountOption(ctx, i, id)).join(''), 'data-change="move-item"'))}
  <div class="summary-row" data-summary></div>
  <div class="fields-grid">${field(t('Pohyb', 'Movement'), select('reason', ['supply', 'return', 'loss'].map((a, i) => option(i + 1, moveReason(a), 1)).join('')))}
    ${field(t('Množstvo', 'Quantity'), integer('qty', 1, 999, 1))}</div>
  <p class="fineprint">${t(
    'Vyradiť môžeš iba voľné množstvo. Spotreba sa odpočíta uzavretím pracovného listu.',
    'Only available units may be written off. Parts used on a job are deducted at completion.',
  )}</p>`,
    t('Zapísať pohyb', 'Record movement'),
  );
}
export function movementSummary(ctx, form) {
  if (!form?.querySelector('[data-summary]')) return;
  const i = inventory(ctx.s).get(Number(form.elements.namedItem('item').value));
  form.querySelector('[data-summary]').innerHTML =
    `<div>${t('Fyzicky', 'On hand')}<strong>${i.onHand} ${unit(ctx, i.unit)}</strong></div>
  <div>${t('Viazané', 'Reserved')}<strong>${i.held}</strong></div><div>${t('Voľné', 'Free')}<strong>${i.free}</strong></div>`;
}
function newItem(ctx) {
  return form(
    'new_item',
    `${field(t('Názov materiálu', 'Item name'), input('name', 48))}
 <div class="fields-grid">${field(t('Regál', 'Bin'), input('bin', 14))}
 ${field(t('Jednotka', 'Unit'), select('unit', ctx.cat.units.map((_, i) => option(i + 1, unit(ctx, i + 1), 1)).join('')))}
 ${field(t('Cena za jednotku (€)', 'Price per unit (€)'), '<input type="number" name="price" value="0.00" min="0" max="99999.99" step="0.01" inputmode="decimal" required>')}
 ${field(t('Minimum', 'Low stock threshold'), integer('minimum', 0, 9999, 1))}
 ${field(t('Počiatočné množstvo', 'Initial quantity'), integer('opening', 0, 99999, 0), 'wide')}</div>
 <p class="fineprint">${t(
   'Cena sa používa pri výpočte spotreby. Pre novú cenu založ novú položku.',
   'Usage is calculated at this unit price. Add a new item for a different price.',
 )}</p>`,
    t('Uložiť položku', 'Save item'),
  );
}
function newCrew(ctx) {
  return form(
    'new_crew',
    `${field(t('Názov posádky', 'Crew label'), input('name', 26))}
 <fieldset><legend>${t('Odbornosť', 'Skills')}</legend>
 <div class="fields-grid">${ctx.cat.skills.map((_, i) => `<label class="check"><input name="skills" type="checkbox" value="${i + 1}" ${i ? '' : 'checked'}>${icon(i + 1, 16)}${skill(ctx, i + 1)}</label>`).join('')}</div>
 </fieldset>
 <div class="fields-grid">${field(t('Začiatok služby', 'Shift starts'), select('start', times(420)))}
 ${field(t('Koniec služby', 'Shift ends'), select('end', times(960)))}
 ${field(t('Prestávka (30 min)', 'Break (30 min)'), select('rest', option(0, t('Bez prestávky', 'No break'), 720) + times(720, 360, 1110)), 'wide')}</div>
 <p class="fineprint">${t(
   'Služba sa opakuje každý deň. Voľno sa vyznačuje na jednotlivé dni.',
   'These hours repeat daily. Mark individual days off on the crew page.',
 )}</p>`,
    t('Uložiť posádku', 'Save crew'),
  );
}
export function linkLine(ctx, id = 1, n = 10) {
  return `<div class="partline" data-link><select name="edge" aria-label="${t('Spojenie', 'Link')}">${ctx.s.stops.map((site) => option(site.id, label(site), id)).join('')}</select>
 <input type="number" inputmode="numeric" name="drive" min="1" max="240" step="1" value="${n}" required aria-label="${t('Minúty', 'Minutes')}">
 ${square('drop-link', t('Vynechať spojenie', 'Omit link'), 'minus')}</div>`;
}
function newStop(ctx) {
  let x = 180,
    y = 160;
  for (let n = 0; n < 100; n++) {
    x = 65 + ((n + 12) % 10) * 62;
    y = 55 + (Math.floor((n + 12) / 10) % 10) * 42;
    if (ctx.s.stops.every((p) => (p.x - x) ** 2 + (p.y - y) ** 2 >= 900)) break;
  }
  return form(
    'new_stop',
    `${field(t('Miesto alebo úsek', 'Site or section'), input('name', 42))}
  <div class="plot">
   <svg viewBox="0 0 720 480" data-grid role="img" aria-label="${t('Schéma miest', 'Site sketch')}">
     ${ctx.s.roads
       .map((r) => {
         const a = find(ctx.s.stops, r.a),
           b = find(ctx.s.stops, r.b);
         return `<path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="#597269" stroke-width="4"/>`;
       })
       .join('')}
     ${ctx.s.stops.map((site) => `<circle cx="${site.x}" cy="${site.y}" r="11" fill="#204b5a"><title>${label(site)}</title></circle>`).join('')}
     <path id="future" stroke="#cf4315" fill="none" stroke-width="4" stroke-dasharray="9,5"/>
     <circle id="spot" cx="${x}" cy="${y}" r="14" fill="#f46224" stroke="white" stroke-width="5"/>
   </svg>
   <div>${field(t('Poloha X', 'Position X'), integer('x', 40, 680, x))}
    ${field(t('Poloha Y', 'Position Y'), integer('y', 40, 440, y))}</div></div>
   <p class="fineprint">${t(
     'Ťukni do schémy alebo vyplň polohu. Čas jazdy zadaj v minútach pre každý úsek. Platí v oboch smeroch.',
     'Tap the sketch or enter a position. Drive times in minutes apply to each link in both directions.',
   )}</p>
   <fieldset><legend>${t('Spojenie a čas jazdy', 'Links and drive minutes')}</legend><div data-links>${linkLine(ctx)}</div>
     ${button('add-link', t('Pridať spojenie', 'Add link'), 'add', '', 'text-btn')}</fieldset>`,
    t('Uložiť miesto', 'Save site'),
  );
}
export function sketch(ctx, form) {
  const el = form?.querySelector('#spot');
  if (!el) return;
  const x = form.elements.x.valueAsNumber,
    y = form.elements.y.valueAsNumber;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return;
  el.setAttribute('cx', x);
  el.setAttribute('cy', y);
  form.querySelector('#future').setAttribute(
    'd',
    Array.from(form.querySelectorAll('[name=edge]'))
      .map((q) => {
        const neighbor = find(ctx.s.stops, q.value);
        return `M${neighbor.x} ${neighbor.y}L${x} ${y}`;
      })
      .join(' '),
  );
  const total = form.querySelectorAll('[data-link]').length;
  form.querySelector('[data-cmd="add-link"]').disabled = total >= Math.min(4, ctx.s.stops.length);
  for (const q of form.querySelectorAll('[data-cmd="drop-link"]')) q.disabled = total === 1;
}
function note(ctx) {
  const model = ctx.s.book === 'sample';
  const flow = model
    ? `<h3>${t('Prvá zmena', 'Your first shift')}</h3>
   <ol class="guide">
    <li>${t(
      'Na Podjazde stojí voda. Otvor V–241. Vodári sa sem z Tržnice dostanú za deväť minút.',
      'Start with the flooded underpass, V–241. The Waterworks crew needs nine minutes to get there from Market.',
    )}</li>
    <li>${t(
      'Zaraď zásah do plánu o 09:30. Potvrď odchod a príchod. Pri ukončení zníž spotrebu hadice zo štyroch na tri metre.',
      'Book the job at 09:30. Dispatch and confirm arrival. When finishing, change hose usage from four metres to three.',
    )}</li>
    <li>${t(
      'V sklade skontroluj výdaj. Pre V–243 chýba latka na lavičku. Prijmi ju a nájdi nový termín.',
      'Check the deduction in stock. V–243 needs a bench slat. Receive a delivery, then book that job.',
    )}</li>
   </ol>`
    : `<h3>${t('Vlastná prevádzka', 'Your own desk')}</h3><ol class="guide"><li>${t(
        'Pridaj posádku s odbornosťou a časom služby.',
        'Add a crew with skills and shift hours.',
      )}</li><li>${t(
        'V Posádkach vytvor miesta a zadaj dĺžky jázd. V sklade zaeviduj materiál.',
        'Use Crews to add sites and travel times. Then add inventory in Stock.',
      )}</li><li>${t(
        'V dispečingu otvor nový zásah. Termín sa počíta po štvrťhodinách.',
        'Create your first job from Dispatch. Bookings start on quarter hours.',
      )}</li></ol>`;
  return `<div class="guide-body">${flow}
 <h3>${t('Viac zásahov naraz', 'Several jobs at once')}</h3>
 <p>${t('V Plánovači porovnaj čas a cenu najviac šiestich čakajúcich zásahov. Limit B sa vzťahuje na jazdu navyše za všetky posádky. Pred potvrdením skontroluj aj nezaradené zásahy.', 'Use Planner to compare timing and materials for up to six waiting jobs. Cap B applies to extra driving across all crews. Check unplaced jobs before confirming.')}</p>
 <h3>${t('Ako sa počíta presun', 'How travel works')}</h3>
 <p>${t(
   'Posádky začínajú aj končia v dielňach. Overuje sa odbornosť, okno práce, prestávka, cesta z predchádzajúceho zásahu aj presun na ďalší. Návrh uprednostní prvý možný termín, potom kratšiu jazdu.',
   'Crews start and finish at the depot. Each booking checks skills, work windows, breaks and travel to and from adjacent jobs. Suggestions prefer the earliest slot, then the smaller increase in drive time.',
 )}</p>
 <p>${t(
   'Časy sú odhady v zadanej sieti, bez merania polohy a premávky. Časy zápisov v denníku sú oddelené od plánu. Posádky sa nekontaktujú.',
   'Estimates use the configured network without live vehicle positions or traffic. Journal timestamps are independent of planned shifts. No crew is contacted.',
 )}</p>
 <h3>${t('Uloženie', 'Storage')}</h3><p>${
   ctx.local
     ? t(
         'Dve knihy sú v oddelených databázach v tomto počítači. Záloha zahŕňa otvorenú knihu.',
         'Two separate databases store the books on this computer. A backup contains the current book.',
       )
     : ctx.sandbox
       ? t(
           'Spojenie so serverom nie je dostupné. Zmeny zostanú len v pamäti do obnovenia stránky.',
           'The server is unavailable. Changes last only until you reload this page.',
         )
       : t(
           'Ukážka pracuje s vymyslenými údajmi. Identifikátor je uložený v relácii prehliadača. Prístup k zmene vyprší šesť hodín od posledného zápisu. Uvoľnené miesto sa znovu použije.',
           'The sample uses fictional records. The browser session holds a random workspace ID. Access expires six hours after the last edit. Expired slots can be reused.',
         )
 }</p>
 ${model ? `<p>${t('Úpravy ukážky', 'Sample edits')} · ${ctx.s.rev}/${ctx.limit}</p>` : ''}
 <div class="foot-actions">${button('close', t('Rozumiem', 'Got it'), 'tick', '', 'main')}${ctx.local ? button('books', t('Otvoriť knihu', 'Open book'), 'book') : ''}</div></div>`;
}
function books(ctx) {
  return `<p>${t(
    'Vyber samostatnú knihu na tomto počítači. Prepnutie ponechá obe knihy uložené.',
    'Choose a book on this computer. Switching keeps both books intact.',
  )}</p>
 <div class="books">${['sample', 'own']
   .map(
     (
       k,
     ) => `<button type="button" class="book" data-cmd="switch" data-to="${k}" aria-pressed="${ctx.s.book === k}">
 ${icon(k === 'sample' ? 'map' : 'book', 24)} <span><b>${k === 'sample' ? t('Cvičná zmena', 'Practice shift') : t('Vlastná prevádzka', 'Own desk')}</b>
 <small>${k === 'sample' ? t('Javorov a štyri posádky', 'Javorov with four crews') : t('Začni prázdnou knihou alebo pokračuj v práci.', 'Start with an empty book or continue working.')}</small></span>${ctx.s.book === k ? icon('tick') : icon('next')}</button>`,
   )
   .join('')}</div>
 <p class="fineprint">${t(
   'Záloha je čitateľná databáza SQLite. Ulož ju na miesto, ku ktorému majú prístup len oprávnené osoby.',
   'A backup is a readable SQLite database. Save it where only authorised users have access.',
 )}</p>
 <div class="foot-actions">${button('backup', t('Zálohovať aktuálnu knihu', 'Back up current book'), 'save')}</div>`;
}
export function dialogContent(ctx, kind, id) {
  const j = find(ctx.s.jobs, id) || readyJob(ctx);
  const current =
    ctx.s.book === 'sample'
      ? t('Cvičná zmena', 'Practice shift')
      : t('Vlastná prevádzka', 'Own desk');
  let heading, body;
  switch (kind) {
    case 'shift-diff':
      heading = t('Rozdiely A a B', 'Compare A and B');
      body = comparisonSheet(ctx, batch(ctx));
      break;
    case 'shift-check':
      heading = t('Kontrola plánu', 'Review shift');
      body = checkSheet(ctx);
      break;
    case 'shift-rules':
      heading = t('Ako porovnať plány', 'Comparing plans');
      body = rulesSheet();
      break;
    case 'shift-map':
      heading = t('Porovnanie trás', 'Route comparison');
      body = shiftMap(ctx, true);
      break;
    case 'replenish':
      heading = t('Čo doplniť do skladu', 'Restock list');
      body = replenishmentSheet(ctx);
      break;
    case 'slots':
      heading = t('Voľné termíny', 'Available slots') + ' · ' + jobId(j.id);
      body = scheduleOptions(ctx, j);
      break;
    case 'new':
      heading = t('Nový zásah', 'New job');
      body = jobForm(ctx, null);
      break;
    case 'window':
      heading =
        ctx.s.book === 'own'
          ? t('Upraviť zásah', 'Edit job')
          : t('Upraviť časové okno', 'Edit work window');
      body = jobForm(ctx, j);
      break;
    case 'parts':
      heading = t('Materiál zásahu', 'Job materials');
      body = materials(ctx, j, false);
      break;
    case 'finish':
      heading = t('Dokončiť zásah', 'Finish job');
      body = materials(ctx, j, true);
      break;
    case 'defer':
      heading = t('Odložiť zásah', 'Defer job');
      body = defer(ctx, j);
      break;
    case 'stock':
      heading = t('Pohyb v sklade', 'Stock movement');
      body = movement(ctx, id);
      break;
    case 'crew-new':
      heading = t('Nová posádka', 'New crew');
      body = newCrew(ctx);
      break;
    case 'item-new':
      heading = t('Nová položka', 'New item');
      body = newItem(ctx);
      break;
    case 'site-new':
      heading = t('Nové miesto', 'New site');
      body = newStop(ctx);
      break;
    case 'help':
      heading = t('Ako funguje Výjazd', 'How Výjazd works');
      body = note(ctx);
      break;
    case 'books':
      heading = t('Knihy a zálohy', 'Books and backups');
      body = books(ctx);
      break;
    case 'crew':
      heading = crewName(ctx, id);
      body = routeSheet(ctx, id);
      break;
    case 'map':
      heading = t('Mapa jázd', 'Route map');
      body = mapView(ctx, readyJob(ctx), tentative(ctx, readyJob(ctx)), true);
      break;
    case 'detail': {
      heading = t('Pracovný list', 'Work order') + ' · ' + jobId(j.id);
      const selected = {
        ...ctx,
        current: j.id,
        date: j.date,
        draft: ctx.draft?.id === j.id ? ctx.draft : null,
      };
      const events = ctx.s.events
        .filter((e) => e.job === j.id || e.slots?.some(([key]) => key === j.id))
        .slice(-5)
        .reverse();
      body = `<div class="work-detail"><div>${detail(selected, j, tentative(selected, j), true)}</div>
     <section><p class="eyebrow">${daystring(j.date)}</p><h3>${t('Posledné zápisy', 'Recent entries')}</h3>
     <ul class="ledger-lines">${
       events
         .map(
           (e) => `<li><div><b>${eventName(e.op)}</b><small>${stamp(e.at, true)}</small>
      <span>${esc(eventDescription(ctx, e))}</span></div></li>`,
         )
         .join('') || `<li>${t('Bez ďalších zápisov.', 'No additional entries.')}</li>`
     }</ul>
     ${button('job', t('Zobraziť v pláne', 'View in schedule'), 'plan', `data-id="${j.id}"`, 'text-btn')}
     ${button('history-job', t('Celý denník', 'All entries'), 'history', `data-id="${j.id}"`, 'text-btn')}</section></div>`;
      break;
    }
    default:
      throw Error('dialog');
  }
  return `<header><div><small>${current}</small><h2 id="modal-heading" tabindex="-1">${heading}</h2></div>
 ${square('close', t('Zavrieť', 'Close'), 'close')}</header>
 <div class="sheet-inner">${body}</div><div id="form-error" role="alert"></div>`;
}

export function asCommand(ctx, form) {
  const values = new FormData(form);
  const op = form.dataset.form;
  const id = Number(form.dataset.id);
  const n = (key) => Number(values.get(key));
  const raw = (key) => String(values.get(key) || '').trim();
  const pairs = (a, b) => {
    const all = values.getAll(b);
    return values.getAll(a).map((value, i) => [+value, +all[i]]);
  };
  const work = () => ({
    date: raw('date'),
    priority: n('priority'),
    duration: n('duration'),
    earliest: n('earliest'),
    latest: n('latest'),
  });
  switch (op) {
    case 'plan':
      return { op, id, crew: n('crew'), at: n('at') };
    case 'new':
      return {
        op,
        ...work(),
        site: n('site'),
        issue: n('issue'),
        parts: pairs('item', 'qty'),
        ...(ctx.s.book === 'own' ? { asset: raw('asset'), note: raw('note') } : {}),
      };
    case 'window':
      return { op, id, ...work() };
    case 'revise':
      return {
        op,
        id,
        ...work(),
        site: n('site'),
        issue: n('issue'),
        asset: raw('asset'),
        note: raw('note'),
      };
    case 'parts':
      return { op, id, parts: pairs('item', 'qty') };
    case 'finish':
      return { op, id, result: n('result'), parts: pairs('item', 'qty') };
    case 'defer':
      return { op, id, reason: n('reason') };
    case 'stock':
      return { op, item: n('item'), qty: n('qty'), reason: n('reason') };
    case 'new_crew':
      return {
        op,
        name: raw('name'),
        start: n('start'),
        end: n('end'),
        rest: n('rest'),
        skills: values.getAll('skills').map(Number),
      };
    case 'new_item':
      return {
        op,
        name: raw('name'),
        bin: raw('bin'),
        unit: n('unit'),
        minimum: n('minimum'),
        opening: n('opening'),
        price: Math.round(n('price') * 100),
      };
    case 'new_stop':
      return { op, name: raw('name'), x: n('x'), y: n('y'), links: pairs('edge', 'drive') };
    default:
      throw Error(op);
  }
}
