// The desk keeps a proposal in memory only. Any change of book, revision
// or day replaces it. The selected, reviewed command is the only one sent.
import { SHIFT_LIMIT, MAX_DRIVE, cost, absent, Issue } from './dispatch.mjs';
import { DEFAULT_CAP, waiting, search, proposal } from './optimizer.mjs';
import { comparePlans, capImpact, tradeFor } from './comparison.mjs';
import {
  fleetStrip,
  tradeStrip,
  liveComparison,
  budgetCase,
  reviewComparison,
} from './briefing.mjs';
import { mapView } from './atlas.mjs';
import { timeline } from './plan.mjs';
import {
  t,
  esc,
  icon,
  jobId,
  place,
  issue,
  label,
  find,
  clock,
  square,
  z,
  button,
  unit,
  crewName,
  jobWindow,
  assignedWindow,
  level,
  money,
  textFor,
  skill,
  daystring,
  status,
  range,
} from './ui.mjs';

export const letter = (mode) => (mode === 1 ? 'A' : 'B');
export const strategyName = (mode) =>
  mode === 1 ? t('Skoré termíny', 'Early starts') : t('Limit jazdy', 'Drive cap');
const slot = (plan, id) => plan.slots.find((a) => a[0] === id);
const PAGE = 24;
const badge = (mode) => `<b class="plan-letter">${letter(mode)}</b>`;
const sid = (id) => `data-id="${id}"`;
const totalWord = () => t('Materiál', 'Materials');
const extraWord = () => t('Jazda navyše', 'Extra driving');
const noRoom = () => t('Nezaradené', 'Unplaced');

function chooseFocus(desk) {
  const [a, b] = desk.options;
  const delta = desk.queue.find((j) => slot(a, j.id) && !slot(b, j.id));
  const changed = desk.queue.find(
    (j) => slot(a, j.id)?.[2] !== slot(b, j.id)?.[2] || slot(a, j.id)?.[1] !== slot(b, j.id)?.[1],
  );
  return (
    (delta || changed || desk.queue.find((j) => desk.ids.includes(j.id)) || desk.queue[0])?.id || 0
  );
}
function redraw(ctx, desk, rebuild = true) {
  if (rebuild) desk.matrix = search(ctx.cat, ctx.s, ctx.date, desk.ids);
  desk.options = [proposal(desk.matrix, 1), proposal(desk.matrix, 2, desk.cap)];
  desk.pair = comparePlans(...desk.options);
  if (!desk.focus && !desk.crew) desk.focus = chooseFocus(desk);
}
export function batch(ctx) {
  if (ctx.batch?.source !== ctx.s || ctx.batch?.date !== ctx.date) {
    const queue = waiting(ctx.s, ctx.date);
    const desk = {
      source: ctx.s,
      date: ctx.date,
      queue,
      ids: queue.slice(0, SHIFT_LIMIT).map((j) => j.id),
      mode: 1,
      cap: DEFAULT_CAP,
      focus: 0,
      crew: 0,
      offset: 0,
      saved: null,
      trade: null,
    };
    redraw(ctx, desk);
    ctx.batch = desk;
  }
  return ctx.batch;
}
export function selectedPlan(ctx) {
  const d = batch(ctx);
  return d.options[d.mode - 1];
}
function overlay(ctx) {
  const d = batch(ctx),
    now = selectedPlan(ctx),
    companion = d.options[2 - d.mode];
  const j = find(now.after.jobs, d.focus);
  const crew = d.crew || j?.crew || slot(companion, d.focus)?.[1] || 0;
  const row = now.routes.find((r) => r.crew.id === crew);
  const peer = companion.routes.find((r) => r.crew.id === crew);
  const letterNow = letter(now.strategy),
    letterPeer = letter(companion.strategy);
  const foot = row
    ? `<span>${icon('crews', 18)}<b>${z(row.crew.id)} · ${label(row.crew)}</b></span>
 <span class="route-key"><i></i>${letterNow} ${row.plan.driving} min</span>
 <span class="route-key peer"><i></i>${d.saved ? t('Predtým', 'Previous') : letterPeer} ${d.saved ? row.base.driving : peer.plan.driving} min</span>`
    : `<span>${icon('map', 16)} ${ctx.s.book === 'sample' ? t('Modelové mesto Javorov', 'Javorov sample town') : t('Sieť miest', 'Site network')}</span><span>${j ? noRoom() : t('Vyber posádku', 'Choose a crew')}</span>`;
  return {
    crew,
    letter: letterNow,
    peer: letterPeer,
    foot,
    companion,
    saved: d.saved,
    main: row?.plan,
    other: d.saved ? row?.base : peer?.plan,
    added: new Set(now.slots.map((a) => a[0])),
    pending: new Set(now.excluded.keys()),
  };
}
export function shiftMap(ctx, expanded = false) {
  const d = batch(ctx),
    s = selectedPlan(ctx).after;
  return mapView({ ...ctx, s }, find(s.jobs, d.focus), null, expanded, overlay(ctx));
}
export function editBatch(ctx, action, id) {
  const d = batch(ctx);
  if (action === 'reset') {
    ctx.batch = null;
    batch(ctx);
    return;
  }
  if (action === 'page') {
    d.offset = Math.max(0, Math.min(id, d.queue.length - 1));
    return;
  }
  if (action === 'focus' || action === 'crew') {
    d.focus = action === 'focus' ? id : 0;
    d.crew = action === 'crew' ? id : 0;
    if (d.focus) {
      const idx = d.queue.findIndex((j) => j.id === id);
      if (idx !== -1) d.offset = Math.floor(idx / PAGE) * PAGE;
    }
    return;
  }
  if (d.saved) return;
  if (action === 'strategy') {
    if (id !== 1 && id !== 2) return;
    d.mode = id;
    return;
  }
  if (action === 'cap') {
    if (!Number.isSafeInteger(id) || id < 0 || id > MAX_DRIVE) throw new Issue('invalid');
    d.input = null;
    d.cap = id;
    d.mode = 2;
    redraw(ctx, d, false);
    return;
  }
  if (action === 'trade' && !d.trade && id === d.focus) {
    const next = tradeFor(d.matrix, d.options[1], id);
    if (!next) return;
    d.trade = { ...next, ids: [...d.ids], mode: d.mode, cap: d.cap };
    d.ids = next.keep;
    d.mode = 2;
    d.crew = 0;
    redraw(ctx, d);
    return;
  }
  if (action === 'restore' && d.trade) {
    const v = d.trade;
    d.trade = null;
    d.ids = v.ids;
    d.mode = v.mode;
    d.cap = v.cap;
    d.focus = v.id;
    d.input = null;
    d.crew = 0;
    redraw(ctx, d);
    return;
  }
  if (!['clear', 'select', 'include'].includes(action)) return;
  d.trade = null;
  if (action === 'clear') d.ids = [];
  else if (action === 'select')
    d.ids = d.queue.slice(d.offset, d.offset + SHIFT_LIMIT).map((j) => j.id);
  else if (action === 'include') {
    if (d.ids.includes(id)) d.ids = d.ids.filter((n) => n !== id);
    else if (d.ids.length < SHIFT_LIMIT && d.queue.some((j) => j.id === id)) d.ids = [...d.ids, id];
    else return;
    d.crew = 0;
    d.focus = id;
  } else return;
  if (action !== 'include') {
    d.focus = 0;
    d.crew = 0;
  }
  redraw(ctx, d);
}
export function sealBatch(ctx, state) {
  const d = batch(ctx);
  d.source = state;
  d.saved = state.events.at(-1);
  d.trade = null;
  d.options[d.mode - 1].after = state;
}
export function planStatus(ctx) {
  const p = selectedPlan(ctx);
  return [
    letter(p.strategy),
    strategyName(p.strategy),
    t('Zaradené', 'Placed') + ' ' + p.slots.length,
    extraWord() + ' ' + p.extra + ' min',
    totalWord() + ' ' + money(p.cost),
    liveComparison(batch(ctx)),
  ].join(' · ');
}

function matrixHeader(ctx) {
  const d = batch(ctx),
    p = selectedPlan(ctx);
  if (d.saved)
    return `<header class="settled">
  <span>${icon('tick', 26)} <b>${t('Plán uložený', 'Plan saved')} · ${letter(p.strategy)}</b></span>
  <span>${t('Revízia', 'Revision')} ${ctx.s.rev} · ${t('Priradené', 'Booked')} ${p.slots.length} · +${p.extra} min · ${money(p.cost)}</span>
  ${button('shift-reset', t('Zostávajúce zásahy', 'Remaining jobs'), 'refresh')}
 </header>`;
  const option = (plan) => {
    const mode = plan.strategy;
    const sub =
      mode === 1 ? t('Menej čakania', 'Minimise waiting') : t('Kratšia jazda', 'Minimise driving');
    const group = `<span class="plan-mode"><strong>${strategyName(mode)}</strong><small>${sub}</small></span>`;
    return `<label class="plan-option ${d.mode === mode ? 'picked' : ''}">
    <input id="mode-${mode}" type="radio" name="strategy" data-shift="strategy" value="${mode}" ${d.mode === mode ? 'checked' : ''}>
    ${badge(mode)}${group}
    <span><small>${t('Zaradené', 'Placed')}</small><b>${plan.slots.length} / ${d.ids.length}</b></span>
    <span><small>${extraWord()}</small><b>+${plan.extra} min</b></span>
    <span><small>${totalWord()}</small><b>${money(plan.cost)}</b></span>
   </label>`;
  };
  const cap = t('Limit B', 'Cap B');
  const pending = d.input != null && String(d.cap) !== d.input;
  return `<div class="plan-pair"><fieldset class="plan-modes">
 <legend class="screen-label">${t('Stratégia plánovania', 'Planning strategy')}</legend>
 ${d.options.map(option).join('')}</fieldset>
 <form class="cap${pending ? ' pending' : ''}" data-limit>
   <label for="drive-cap">${cap} <span>· ${t('min navyše', 'extra min')}</span></label>
   <div><input id="drive-cap" ${pending ? 'aria-describedby="applied-cap"' : ''} name="cap" type="number" step="1" min="0" max="${MAX_DRIVE}" required inputmode="numeric" value="${esc(d.input ?? d.cap)}">
    <button class="btn" type="submit" aria-label="${t('Použiť limit jazdy pre B', 'Apply drive cap to B')}" title="${t('Nastaviť a zvoliť B', 'Set and select B')}">${icon('tick', 16)}<span>${t('Použiť', 'Apply')}</span></button>
   </div>
 </form></div>
 <div id="applied-cap" class="pending-note" role="status" ${pending ? '' : 'hidden'}>
   <span>${t('Stále platí limit B +', 'B still uses a cap of +')}${d.cap} min. ${t('Novú hodnotu treba použiť.', 'Apply the new value to update the routes.')}</span>
   ${button('shift-discard', t('Vrátiť hodnotu', 'Revert value'), 'back', '', 'text-btn')}
 </div>`;
}
function slotMark(plan, j, active, included) {
  const v = slot(plan, j.id),
    missing = plan.excluded.get(j.id);
  const word = v
    ? clock(v[2])
    : !included
      ? '·'
      : missing?.missing
        ? t('Sklad', 'Stock')
        : ['cap', 'together'].includes(missing?.code)
          ? t('Limit', 'Cap')
          : ['skill', 'absent'].includes(missing?.code)
            ? t('Tím', 'Crew')
            : t('Čas', 'Time');
  return `<span class="matrix-time ${active ? 'active' : ''} ${!v && included ? 'bad' : ''}"><span class="screen-label">${letter(plan.strategy)} </span>${word}</span>`;
}
function queue(ctx) {
  const d = batch(ctx),
    n = d.queue.length;
  const where = t('Výber zásahov', 'Job selection');
  const list = d.queue.slice(d.offset, d.offset + PAGE);
  const toggle = d.ids.length ? 'clear' : 'select',
    start = d.offset,
    end = start + list.length;
  return `<section class="shift-queue" aria-label="${where}">
  <header><h2>${where}</h2><span class="mono">${d.ids.length} / max. ${SHIFT_LIMIT}</span></header>
  <div class="matrix-head"><span>${t('Začiatok práce', 'Work starts')}</span><b>A</b><b>B</b></div>
  <div class="matrix-list" tabindex="0" role="region" aria-label="${t('Začiatky podľa stratégie', 'Starts by strategy')}">
  ${
    list
      .map((j) => {
        const yes = d.ids.includes(j.id),
          selected = d.focus === j.id;
        const label = jobId(j.id) + ' · ' + place(ctx, j.site) + ' · ' + issue(ctx, j);
        const blocked = d.ids.length >= SHIFT_LIMIT && !yes;
        const select = d.saved
          ? `<span class="saved-tick">${slot(selectedPlan(ctx), j.id) ? icon('tick') : ''}</span>`
          : `<label class="include-job"><input id="include-${j.id}" type="checkbox" data-shift="include" ${sid(j.id)} aria-label="${t('Zahrnúť ', 'Include ')}${label}" ${yes ? 'checked' : ''} ${blocked ? 'disabled' : ''}></label>`;
        return `<div data-job-row="${j.id}" class="matrix-row ${selected ? 'on' : ''}">
      ${select}<button type="button" class="matrix-job" data-cmd="shift-focus" ${sid(j.id)} aria-pressed="${selected}" title="${label}">
        <span class="matrix-job-site"><small><b class="priority grade-${j.priority}"><b>${j.priority}</b><span class="screen-label">${level(j.priority)}</span></b>${jobId(j.id)}</small><b>${place(ctx, j.site)}</b></span>
        ${d.options.map((p, i) => slotMark(p, j, i === d.mode - 1, yes)).join('')}
      </button></div>`;
      })
      .join('') ||
    `<p class="queue-empty">${t('Na tento deň nič nečaká. Pridaj zásah alebo vyber iný deň.', 'No waiting jobs for this day. Add a job or choose another date.')}</p>`
  }
 </div>
 <footer>${!d.saved && n ? button('shift-' + toggle, d.ids.length ? t('Zrušiť výber', 'Clear selection') : t('Vybrať prvé', 'Select first'), d.ids.length ? 'close' : 'tick', '', 'text-btn') : ''}
 ${n > PAGE ? `${square('shift-page', t('Späť', 'Previous'), 'left', sid(start - PAGE) + (start ? '' : ' disabled'))}<span>${start + 1}–${end} / ${n}</span>${square('shift-page', t('Ďalej', 'Next'), 'right', sid(end) + (end === n ? ' disabled' : ''))}` : `<span>${d.saved ? t('V pôvodnom výbere', 'Original selection') : t('Čakajúce', 'Waiting')} ${n}</span>`}</footer>
 ${!d.saved && n > SHIFT_LIMIT ? `<p class="matrix-tip">${t('Vyber najviac šesť. Ďalšie pridáš po potvrdení.', 'Pick up to six. Plan the next group after booking.')}</p>` : ''}
 </section>`;
}
export function reasonText(ctx, j, r) {
  if (!r) return '';
  switch (r.code) {
    case 'stock':
    case 'shared': {
      const notes = r.missing.map(({ item, need }) => {
        const row = find(ctx.s.items, item);
        return label(row) + ' · ' + t('chýba ', 'short by ') + need + ' ' + unit(ctx, row.unit);
      });
      return (
        (r.code === 'shared'
          ? t('Rezervujú iné zásahy v tomto návrhu. ', 'Reserved by other jobs in this proposal. ')
          : '') + notes.join(' / ')
      );
    }
    case 'skill':
      return textFor(ctx, 'skill', r, j);
    case 'absent':
      return (
        skill(ctx, r.skill) +
        ' · ' +
        t('Všetky vhodné posádky majú voľno.', 'All qualified crews are off duty.')
      );
    case 'time': {
      const v = r.trials[0];
      return (
        t('Bez voľného termínu. ', 'No feasible slot. ') +
        (v
          ? crewName(ctx, v.crew) + ' ' + clock(v.at) + ' · ' + textFor(ctx, v.error, v.detail, j)
          : '')
      );
    }
    case 'cap':
      return (
        t('Zaradenie potrebuje najmenej +', 'This job needs at least +') +
        r.minimum +
        t(' min jazdy, limit je +', ' min of driving, cap +') +
        batch(ctx).cap +
        ' min.'
      );
    case 'together':
      return (
        t('Na celú skupinu treba +', 'The group needs +') +
        r.all +
        t(' min, o ', ' min, ') +
        (r.all - batch(ctx).cap) +
        t(' min nad limit.', ' min over the cap.') +
        (r.swap.length
          ? ' ' + t('Možno nahradiť ', 'Could replace ') + r.swap.map(jobId).join(', ') + '.'
          : '')
      );
    case 'priority':
      return (
        t('Do vybraného poradia sa nezmestí. ', 'No space in this sequence. ') +
        (r.swap.length
          ? t('Pri zaradení by vypadlo ', 'An alternative would drop ') +
            r.swap.map(jobId).join(', ') +
            '.'
          : '')
      );
    default:
      return '';
  }
}
function slotLine(ctx, plan, j) {
  const place = slot(plan, j.id);
  if (!place) return noRoom();
  return clock(place[2]) + ' · ' + crewName(ctx, place[1]);
}
function evidence(ctx, j) {
  const d = batch(ctx),
    [a, b] = d.options,
    now = selectedPlan(ctx);
  const chosen = d.ids.includes(j.id),
    one = slot(a, j.id),
    two = slot(b, j.id);
  if (!chosen) {
    if (j.crew) {
      const route = now.routes.find((r) => r.crew.id === j.crew),
        leg = route?.plan.legs.find((l) => l.job === j.id);
      return `<p>${icon('lock', 15)} ${t('Pôvodný termín ostáva pevný.', 'Existing time stays fixed.')}</p>
      <p><b>${crewName(ctx, j.crew)} · ${assignedWindow(j)}</b></p>
      <p>${status(j.state)}${leg ? ' · ' + t('odchod ', 'leave ') + clock(leg.leave) + ' · ' + leg.minutes + ' min' : ''}</p>`;
    }
    return `<p>${t('Mimo výberu. Pre porovnanie zaškrtni tento zásah v zozname.', 'Not selected. Include this job in the list to compare it.')}</p>`;
  }
  const mark = (plan) =>
    `<div class="outcome ${plan === now ? 'chosen' : ''}">${badge(plan.strategy)}<b>${slotLine(ctx, plan, j)}</b></div>`;
  const failure = now.excluded.get(j.id) || d.options[2 - d.mode].excluded.get(j.id);
  let proof = '',
    action = '';
  if (failure) {
    const both = !one && !two;
    const title = both ? t('Oba plány', 'Both plans') : one ? 'B' : 'A';
    proof = `<b>${title} · </b>${reasonText(ctx, j, failure)}`;
    const impact = capImpact(d.matrix, b, j.id);
    if (impact) {
      const first = one ? '' : `<p><b>A · </b>${reasonText(ctx, j, a.excluded.get(j.id))}</p>`;
      return `<div class="outcomes">${mark(a)}${mark(b)}</div>${first}${budgetCase(d, j.id, impact)}`;
    }
    if (!d.saved && failure.code === 'stock') {
      const item = failure.missing[0];
      action = button(
        'stock-for',
        t('Doplniť materiál', 'Receive stock'),
        'stock',
        sid(item.item) + ' data-qty="' + Math.min(999, item.need) + '"',
        'text-btn',
      );
    }
  } else if (one && two) {
    if (one[2] !== two[2])
      proof =
        (one[2] < two[2] ? 'A' : 'B') +
        t(' začína o ', ' starts ') +
        Math.abs(one[2] - two[2]) +
        t(' min skôr.', ' min earlier.');
    else proof = t('Rovnaký čas v oboch plánoch.', 'Same start in both plans.');
    const v = slot(now, j.id);
    proof +=
      ' ' +
      t('Do konca okna ostáva po práci ', 'Slack after service ') +
      (j.latest - v[2] - j.duration) +
      ' min.';
  }
  return `<div class="outcomes">${mark(a)}${mark(b)}</div><p class="shift-finding">${proof}</p>${action}`;
}
function routeDetail(ctx, crew) {
  const d = batch(ctx),
    now = selectedPlan(ctx);
  const row = now.routes.find((r) => r.crew.id === crew);
  const c = row.crew;
  const rest = c.rest
    ? t('Prestávka ', 'Break ') + range(c.rest, c.rest + 30)
    : t('Bez prestávky', 'No break');
  return `<h2>${z(c.id)} · ${label(c)}</h2>
  <p>${range(c.start, c.end)} · ${rest}</p>
  <p>${absent(ctx.s, crew, d.date) ? t('Voľno', 'Off duty') : t('Jazda ', 'Driving ') + row.base.driving + ' → ' + row.plan.driving + ' min'}</p>
  <ol class="shift-legs">${row.plan.legs.map((l) => `<li><b>${clock(l.leave)}</b><span>${place(ctx, l.to)} · ${l.minutes} min</span>${l.job ? button('shift-step', jobId(l.job), '', sid(l.job), 'text-btn') : clock(row.plan.back)}</li>`).join('')}</ol>`;
}
function inspector(ctx) {
  const d = batch(ctx),
    now = selectedPlan(ctx);
  const j = find(now.after.jobs, d.focus);
  const picked = now.slots.length;
  const summary = `<div class="order-summary"><span>${badge(now.strategy)} <b>${d.saved ? t('Potvrdené', 'Confirmed') : t('Návrh', 'Preview')}</b></span>
 <span>${t('Jazda spolu', 'Total driving')} <b>${now.driving} min</b></span></div>`;
  let facts = '';
  if (d.crew) facts = routeDetail(ctx, d.crew);
  else if (j) {
    facts = `<div class="shift-number"><b>${jobId(j.id)}</b> · ${issue(ctx, j)} ${button('job', t('Ručne', 'Manual'), 'link', sid(j.id), 'text-btn')}</div>
    <h2>${place(ctx, j.site)}</h2>
    <p class="case-meta">${icon('clock', 15)} ${jobWindow(j)} · ${j.duration} min <b>${money(cost(ctx.s, j))}</b></p>
    ${evidence(ctx, j)}`;
  } else
    facts = `<h2>${t('Denný rozpis', 'Daily schedule')}</h2><p>${t('Vyber posádku v rozpise alebo zásah na mape.', 'Choose a crew in the schedule or a job on the map.')}</p>`;
  const action = d.saved
    ? button('view', t('Otvoriť dispečing', 'Open dispatch'), 'plan', 'data-to="plan"', 'main full')
    : button(
        'shift-check',
        t('Skontrolovať plán', 'Review plan') + ' · ' + picked,
        'next',
        picked ? '' : 'disabled',
        'main full',
      );
  const explanation = d.saved
    ? t('Zápis a rezervácie sú v denníku.', 'Booking and holds recorded in journal.')
    : picked
      ? t('Rezervácia až po potvrdení.', 'Stock held only on confirmation.')
      : t('Vyber uskutočniteľný zásah.', 'Select a feasible job.');
  return `<aside class="decision" tabindex="-1" aria-label="${t('Dôsledky voľby', 'Decision details')}">
 ${summary}<div class="case-file">${facts}</div>
 <footer><span>${explanation}</span>${action}</footer>
 </aside>`;
}
function urgent(ctx) {
  const d = batch(ctx),
    pending = selectedPlan(ctx).excluded;
  const skipped = d.queue.filter((j) => pending.has(j.id) && j.priority === 1);
  if (!skipped.length) return '';
  return `<div class="spare-urgent">${icon('warning', 16)} ${t('Súrne mimo plánu', 'Urgent jobs left out')} · ${skipped.length}
    ${button('shift-alert', jobId(skipped[0].id), '', sid(skipped[0].id), 'text-btn')}</div>`;
}
export function shift(ctx) {
  const d = batch(ctx),
    p = selectedPlan(ctx),
    now = overlay(ctx);
  return `<section class="shift-desk" aria-label="${t('Plánovač zmeny', 'Shift planner')}">
 ${matrixHeader(ctx)}${fleetStrip(d)}${tradeStrip(d)}${urgent(ctx)}
 <div class="shift-mid">${queue(ctx)}${shiftMap(ctx)}${inspector(ctx)}</div>
 ${timeline({ ...ctx, s: p.after }, find(p.after.jobs, d.focus), null, now)}
 <footer class="shift-summary-line">
  <b>${letter(d.mode)} · ${strategyName(d.mode)}</b>
  <span>${t('Pôvodná jazda', 'Original drive')} ${d.matrix.baseline} min</span>
  <span>${t('Čakanie od začiatkov okien', 'Wait from window starts')} ${p.wait} min</span>
  <span>${t('Zaradené podľa priority', 'Placed by priority')} 1 / 2 / 3 · <b>${p.rank.join(' / ')}</b></span>
 </footer></section>`;
}

export function checkSheet(ctx) {
  const d = batch(ctx),
    p = selectedPlan(ctx);
  const reserved = new Map();
  const list = p.slots
    .slice()
    .sort((a, b) => a[2] - b[2] || a[1] - b[1])
    .map(([id, crew]) => {
      const j = find(p.after.jobs, id);
      for (const [item, n] of j.parts) reserved.set(item, n + (reserved.get(item) || 0));
      return `<li><span><b>${jobId(id)} · ${place(ctx, j.site)}</b><small>${crewName(ctx, crew)} · ${assignedWindow(j)}</small></span><strong>${money(cost(ctx.s, j))}</strong></li>`;
    })
    .join('');
  const rows = [...reserved]
    .map(([key, n]) => ({ item: find(ctx.s.items, key), n }))
    .sort((a, b) => a.item.bin.localeCompare(b.item.bin));
  return `<section class="shift-review">
 <p>${daystring(d.date)} · ${t('Revízia', 'Revision')} ${d.source.rev}</p>
 <h3>${letter(d.mode)} · ${strategyName(d.mode)} ${p.strategy === 2 ? '(+' + p.cap + ' min)' : ''}</h3>
 <p>${extraWord()} +${p.extra} min · ${t('Spolu', 'Total')} ${p.driving} min</p>
 ${reviewComparison(d)}
 <ul>${list}</ul>
 <h3>${t('Rezervovať materiál', 'Reserve stock')} · ${money(p.cost)}</h3>
 <ul>${rows.map((r) => `<li><span>${esc(r.item.bin)} · ${label(r.item)}</span><b>${r.n} ${unit(ctx, r.item.unit)}</b></li>`).join('') || `<li>${t('Bez materiálu', 'No materials')}</li>`}</ul>
 ${d.queue.some((j) => j.priority === 1 && p.excluded.has(j.id)) ? `<p class="bad"><b>${t('Pozor, vo výbere ostal súrny zásah bez termínu.', 'An urgent job in your selection still has no slot.')}</b></p>` : ''}
 <p>${t('Zostane čakať', 'Still waiting')} · ${d.queue.length - p.slots.length}
  ${p.excluded.size ? '<br>' + t('Z výberu', 'From selection') + ' · ' + [...p.excluded.keys()].map(jobId).join(', ') : ''}
  ${d.queue.length > d.ids.length ? '<br>' + t('Mimo výberu', 'Outside selection') + ' · ' + (d.queue.length - d.ids.length) + (d.trade ? ' (' + d.trade.omit.map(jobId).join(', ') + ')' : '') : ''}</p>
 <p>${t('Jedným zápisom priradíš uvedené zásahy. Existujúce termíny sa nemenia, spotreba sa zaúčtuje až pri dokončení.', 'One entry books these jobs. Existing times stay fixed. Stock is issued only on completion.')}</p>
 <div>${button('close', t('Späť', 'Back'), 'back')}${button('shift-write', t('Potvrdiť plán', 'Confirm plan') + ' · ' + p.slots.length, 'tick', '', 'main')}</div></section>`;
}
export function rulesSheet() {
  return `<section class="shift-review">
 <h3>${t('Najprv vyber zásahy', 'First select jobs')}</h3>
 <p>${t('Označ najviac šesť čakajúcich zásahov jedného dňa. Neoznačené zásahy ostanú čakať. Pôvodné termíny, rozbehnutá práca, voľno, prestávky a návrat do dielní ostávajú záväzné.', 'Select up to six waiting jobs for one day. Others stay in the queue. Existing slots, work in progress, days off, breaks and return to depot are fixed constraints.')}</p>
 <p>${t('Každá posádka potrebuje správnu odbornosť, celú prácu v časovom okne a dosť času na každý súvislý presun. Rezervácie skladu platia aj naprieč dňami.', 'Each crew needs the right skills, enough time for the whole job inside the window and an uninterrupted drive for each leg. Holds also count on other days.')}</p>
 <h3>${t('Poradie rozhoduje', 'Priority order')}</h3>
 <p>${t('Oba plány najprv zaradia najviac súrnych zásahov, potom bežných a nakoniec plánovaných. Pri zhode počtov rozhodnú tieto pravidlá.', 'Both plans maximise urgent jobs first, then standard, then routine. When counts tie, the following rules apply.')}</p>
 <h3>A · ${strategyName(1)}</h3>
 <p>${t('Skráti súčet čakania od začiatku okien, najskôr pri súrnych, potom pri všetkých zaradených zásahoch. Pri zhode zvolí kratšiu jazdu.', 'Reduces waiting from window opening to start, first for urgent jobs and then across all placed jobs. Ties use less driving.')}</p>
 <h3>B · ${strategyName(2)}</h3>
 <p>${t('Pridá pevný strop minút jazdy navyše za všetky posádky spolu. V tomto limite pri rovnakých počtoch uprednostní kratšie trasy a až potom kratšie čakanie. Aj súrny zásah môže ostať mimo limitu.', 'Adds a firm cap on extra driving across all crews. Within that cap, equal counts favour less driving, then less waiting. Even an urgent job can exceed the cap.')}</p>
 <h3>${t('Rozdiely A a B', 'Compare A and B')}</h3>
 <p>${t('Limit B platí len na minúty navyše oproti pôvodnej jazde. Ak chceš ponechať skupinu B a pridať ďalší zásah, skontroluj potrebný limit. Rozdiel jazdy medzi A a B je samostatný údaj za všetky posádky aj s návratmi. Pri rovnakej jazde jednej posádky sa ešte môžu líšiť jej termíny a trasy.', 'The B cap only limits driving added to the original schedule. Check the cap needed to keep the B group and add a job. The driving difference between A and B is a separate figure for all crews including returns. A crew with the same driving time can have different appointments and routes.')}</p>
 <p>${t('Otvoriť môžeš aj zoznam zmien odchodov, termínov a nákladu. Skúška bez zásahu dočasne zmení výber. Vráť ju tlačidlom Obnoviť pôvodný výber ešte pred ďalšou úpravou zoznamu. Zásahy mimo výberu sa neobjednajú.', 'Open the list of changes to departures, visits and materials. A trial omits jobs temporarily. Restore the selection before editing the job list again. Unselected jobs will not be booked.')}</p>
 <h3>${t('Mapa a rozpis', 'Map and schedule')}</h3>
 <p>${t('Plná čiara sleduje vybranú posádku od dielní a späť. Prerušovaná ukazuje druhý plán, po potvrdení pôvodnú trasu. Značka + označuje nový termín, × nezaradený zásah. Zvoľ číslo zásahu alebo názov posádky.', 'The solid line tracks the crew out and back. Dashes show the alternative or, after booking, the original route. + marks a new slot, × an unplaced job. Select a job number or a crew name.')}</p>
 <p>${t('Cena zahŕňa len materiál nových termínov. Náhľad nič nerezervuje. Skontroluj súpis, potom potvrď. Časy sú odhady v zadanej sieti, bez živých dát.', 'Prices include new job materials only. Previewing makes no holds. Review the list before confirming. Times are estimates from the configured network with no live feeds.')}</p>
 <div>${button('close', t('Späť na porovnanie', 'Back to comparison'), 'back', '', 'main')}</div>
 </section>`;
}
