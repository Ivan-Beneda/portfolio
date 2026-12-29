// The same figures are used in the live announcement, the dispatch desk,
// review before booking and the field differences report.
import {
  t,
  esc,
  jobId,
  place,
  label,
  find,
  clock,
  z,
  button,
  crewName,
  money,
  unit,
  daystring,
  assignedWindow,
} from './ui.mjs';
import { capImpact, tradeFor, bookingImpact } from './comparison.mjs';

export const driveSentence = (delta) => {
  if (!delta) return t('Rovnaká dĺžka jazdy v oboch plánoch', 'Same driving time in both plans');
  const n = Math.abs(delta);
  return t(
    'Oproti plánu B o ' + n + ' min jazdy ' + (delta > 0 ? 'viac' : 'menej'),
    n + ' min ' + (delta > 0 ? 'more' : 'less') + ' driving than plan B',
  );
};
const min = (n) => n + ' min';
const seq = (ids) => ids.map(jobId).join(', ');
const shiftNote = (over) => t('Nad limitom o ' + min(over), min(over) + ' over the cap');
const overTitle = (id, impact) =>
  impact.group
    ? t('B po pridaní ' + jobId(id), 'B with ' + jobId(id) + ' added')
    : t('Minimum pre ' + jobId(id), 'Minimum for ' + jobId(id));
const capTitle = (d) => t('Limit B', 'Cap B') + ' +' + min(d.cap);
const drivePrefix = (n) => (n ? 'A · ' : '');
const fullLabel = (d) => drivePrefix(d.pair.drive) + driveSentence(d.pair.drive);
const draft = (d) =>
  d.saved
    ? t('Porovnanie pred potvrdením', 'Comparison before booking')
    : t('Návrh bez rezervácie', 'Preview only, no holds');

export function liveComparison(d) {
  const hit = d.focus ? capImpact(d.matrix, d.options[1], d.focus) : null;
  return [
    fullLabel(d),
    hit ? overTitle(d.focus, hit) + '. ' + shiftNote(hit.over) : '',
    d.trade ? t('Dočasne vyradené z výberu ', 'Temporarily excluded ') + seq(d.trade.omit) : '',
  ]
    .filter(Boolean)
    .join('. ');
}

export function fleetStrip(d) {
  const [a, b] = d.options,
    x = d.pair;
  const longest = Math.max(1, a.driving, b.driving);
  const arc = (p, key) => {
    const length = Math.round((160 * p.driving) / longest);
    const base = Math.round((160 * x.original) / longest);
    return `<div class="fleet-row"><b>${key}</b>
  <svg aria-hidden="true" focusable="false" viewBox="0 0 160 10" preserveAspectRatio="none">
   <path d="M0 5H160" stroke="#d4dedd" stroke-width="2"/>
   <path d="M0 5H${base}" stroke="#6b8286" stroke-width="6"/>
   <path d="M${base} 5H${length}" stroke="currentColor" stroke-width="6"/>
   <path d="M${base} 0v10" stroke="#112d3b" stroke-width="1.5"/>
  </svg><strong>${min(p.driving)}</strong></div>`;
  };
  return `<section class="fleet-strip" aria-label="${t('Porovnanie jazdy', 'Driving comparison')}">
  <div class="fleet-label"><b>${t('Jazda posádok', 'Fleet driving')}</b>
  <small>${t('Pôvodne ', 'Originally ')}${min(x.original)} · ${t('aj s návratmi', 'including returns')}</small></div>
  <div class="fleet-traces">${arc(a, 'A')}${arc(b, 'B')}</div>
  <div class="fleet-caption"><b>${fullLabel(d)}</b><small>${d.saved ? draft(d) : x.materials === 0 ? t('Rovnaká cena materiálu', 'Same material cost') : t('Materiál v A o ', 'Materials in A cost ') + money(Math.abs(x.materials)) + (x.materials > 0 ? t(' drahší', ' more') : t(' lacnejší', ' less'))}</small></div>
  ${button('shift-diff', t('Rozdiely A a B', 'Compare A and B'), 'route', '', 'fleet-jump')}
  </section>`;
}

export function tradeStrip(d) {
  if (!d.trade || d.saved) return '';
  return `<section class="trade-strip"><b>${t('Skúška bez ', 'Trial without ')}${seq(d.trade.omit)}</b>
 <span>${t('Zásahy mimo výberu ostanú čakať.', 'Jobs outside the selection will remain in the queue.')}</span>
 ${button('shift-restore', t('Obnoviť pôvodný výber', 'Restore selection'), 'back', '', 'text-btn')}</section>`;
}

export function impactText(d, id) {
  const impact = capImpact(d.matrix, d.options[1], id);
  if (!impact) return '';
  return (
    overTitle(id, impact) +
    ' · +' +
    min(impact.required) +
    ' / ' +
    capTitle(d) +
    '. ' +
    shiftNote(impact.over) +
    '.'
  );
}

function advice(d, id) {
  const next = bookingImpact(d.matrix, d.options[1], id);
  if (next.first === null)
    return {
      next,
      tip: t(
        'Samotná zmena limitu tento zásah nezaradí.',
        'Changing only the cap will not place this job.',
      ),
    };
  const lost = next.dropped;
  let tip = '';
  if (lost.length) {
    tip =
      t('Pri +', 'At +') +
      min(next.first) +
      t(' by B vynechal ', ' B would leave out ') +
      seq(lost) +
      '. ';
    tip +=
      next.together === null
        ? t(
            'B pri žiadnom limite nevyberie všetky tieto zásahy spolu.',
            'No B cap selects all these jobs together.',
          )
        : t('Spolu ich B prvý raz vyberie pri +', 'B first selects them together at +') +
          min(next.together) +
          '.';
  } else if (next.first !== capImpact(d.matrix, d.options[1], id).required) {
    tip =
      t('B prvý raz zaradí zásah pri +', 'B first selects the job at +') + min(next.first) + '.';
  }
  return { next, tip };
}

export function budgetCase(d, id, impact) {
  const b = d.options[1],
    trial = tradeFor(d.matrix, b, id);
  const { next, tip } = advice(d, id);
  const capAction = (n, all) =>
    button(
      'shift-cap',
      (all ? t('Spolu pri +', 'Together at +') : t('Nastaviť B na +', 'Set B to +')) + min(n),
      'adjust',
      'data-id="' + n + '"',
      'text-btn',
    );
  const action = d.saved
    ? ''
    : [
        next.first === null ? '' : capAction(next.first, false),
        next.together !== null && next.together !== next.first
          ? capAction(next.together, true)
          : '',
        trial && !d.trade
          ? button(
              'shift-trade',
              t('Skúsiť bez ', 'Try without ') + seq(trial.omit),
              'back',
              'data-id="' + id + '"',
              'text-btn',
            )
          : '',
      ].join('');
  return `<div class="shift-finding budget-finding">
  <div><strong>${shiftNote(impact.over)}</strong><span>${capTitle(d)}</span></div>
  <p>${overTitle(id, impact)} · ${t('treba aspoň +', 'needs at least +')}${min(impact.required)}</p>
  ${tip ? `<p>${tip}</p>` : ''}
  <p class="case-travel">${fullLabel(d)}</p>
 </div>${action ? `<div class="budget-actions">${action}</div>` : ''}`;
}

export function reviewComparison(d) {
  const [a, b] = d.options;
  const hit = d.ids
    .map((id) => ({ id, impact: capImpact(d.matrix, b, id) }))
    .filter((c) => c.impact);
  return `<div class="shift-recap">
 <b>${fullLabel(d)}</b>
 <span>${t('Jazda spolu', 'Total driving')} · A ${min(a.driving)} · B ${min(b.driving)}</span>
 ${hit.map(({ id }) => `<span>${impactText(d, id)}</span>`).join('')}
 </div>`;
}

function table(title, kind, names, rows) {
  return `<table class="field-comparison ${kind}"><caption>${title}</caption>
 <thead><tr>${names.map((n) => `<th scope="col">${n}</th>`).join('')}</tr></thead>
 <tbody>${rows.join('')}</tbody></table>`;
}
const row = (label, a, b, extra = '') =>
  `<tr ${extra}><th scope="row">${label}</th><td>${a}</td><td>${b}</td></tr>`;
const details = (main, sub = '') => `<b>${main}</b>${sub ? `<small>${sub}</small>` : ''}`;

function fleetTable(d) {
  const [a, b] = d.options;
  const cell = (r) =>
    r.legs.length
      ? details(min(r.driving), t('návrat ', 'back ') + clock(r.back))
      : details(min(0), t('bez jazdy', 'no trip'));
  const crews = d.pair.crews.filter((r) => r.a.legs.length || r.b.legs.length);
  return table(
    t('Jazda aj s návratom', 'Driving including return'),
    'fleet-breakdown',
    [t('Posádka', 'Crew'), 'A', 'B'],
    [
      ...crews.map(({ crew, a, b, drive }) =>
        row(
          details(
            z(crew.id) + ' · ' + label(crew),
            drive ? 'A ' + (drive > 0 ? '+' : '−') + min(Math.abs(drive)) : '',
          ),
          cell(a),
          cell(b),
        ),
      ),
      row(
        t('Spolu', 'Total'),
        details(min(a.driving)),
        details(min(b.driving)),
        'class="field-total"',
      ),
      row(t('Navyše', 'Extra'), '+' + min(a.extra), '+' + min(b.extra)),
      row(t('Nové termíny', 'New slots'), a.slots.length, b.slots.length),
      row(t('Materiál', 'Materials'), money(a.cost), money(b.cost)),
    ],
  );
}

function changesTable(ctx, d, print) {
  const line = (m, key) => {
    if (!m) return t(key > 0 ? 'Nezaradené' : 'Bez jazdy', key > 0 ? 'Unplaced' : 'No trip');
    const when = key > 0 ? assignedWindow(m.job) : t('Návrat ', 'Back ') + clock(m.arrival);
    const origin = place(ctx, m.leg.from);
    const drive = m.leg.minutes
      ? t('Odchod ', 'Leave ') + clock(m.leg.leave) + ' · ' + min(m.leg.minutes)
      : t('Bez presunu', 'Same site');
    return details(when, crewName(ctx, m.crew) + ' · ' + origin + '<br>' + drive);
  };
  const rows = d.pair.jobs.map(({ key, job, fixed, shift, a, b }) => {
    const delta = shift
      ? t(
          'A o ' + min(Math.abs(shift)) + (shift > 0 ? ' neskôr' : ' skôr'),
          'A ' + min(Math.abs(shift)) + (shift > 0 ? ' later' : ' earlier'),
        )
      : '';
    const tag = job
      ? print
        ? jobId(key)
        : button('shift-step', jobId(key), 'link', 'data-id="' + key + '"', 'text-btn')
      : '';
    const title = job ? place(ctx, job.site) : t('Do dielní', 'To depot');
    const caption = [title, fixed ? t('Pevný termín', 'Fixed visit') : '', delta]
      .filter(Boolean)
      .join('<br>');
    return row(
      tag + '<small>' + caption + '</small>',
      line(a, key),
      line(b, key),
      'data-change-id="' + key + '"',
    );
  });
  return rows.length
    ? table(
        t('Zmenené výjazdy', 'Changed trips'),
        'field-changes',
        [t('Cieľ', 'Destination'), 'A', 'B'],
        rows,
      )
    : `<p class="diff-equal">${t('Oba plány majú rovnaké presuny a termíny.', 'Both plans have the same trips and appointments.')}</p>`;
}

function partsTable(ctx, d) {
  const rows = d.pair.loads.map(({ part, crew, a, b, delta }) => {
    const item = find(ctx.s.items, part),
      u = unit(ctx, item.unit);
    const change = (delta > 0 ? 'A' : 'B') + ' +' + Math.abs(delta) + ' ' + u;
    return row(
      details(label(item), esc(item.bin) + ' · ' + crewName(ctx, crew) + ' · ' + change),
      a + ' ' + u,
      b + ' ' + u,
    );
  });
  return rows.length
    ? table(
        t('Čo naložiť na nové zásahy', 'Pack for new visits'),
        'field-load',
        [t('Položka', 'Item'), 'A', 'B'],
        rows,
      )
    : `<p>${t('Materiál na nové termíny je pre každú posádku rovnaký.', 'Each crew needs the same materials for new visits in either plan.')}</p>`;
}

export function comparisonSheet(ctx, d, print = false) {
  const support = d.saved
    ? t('Potvrdený plán ', 'Booked plan ') +
      (d.mode === 1 ? 'A' : 'B') +
      ' · ' +
      t('Revízia ', 'Revision ') +
      d.matrix.s.rev +
      ' → ' +
      ctx.s.rev
    : t('Revízia ', 'Revision ') + ctx.s.rev;
  const summary = [draft(d), daystring(d.date), support].join(' · ');
  const marks = d.ids
    .map((id) => {
      const note = impactText(d, id);
      return note ? (note + ' ' + advice(d, id).tip).trim() : '';
    })
    .filter(Boolean);
  const over = d.pair.unused;
  const gap =
    over === 0
      ? t('B využíva celý limit.', 'B uses the full cap.')
      : t('Do limitu B ostáva ', 'B has ') + min(over) + t('.', ' left under the cap.');
  const buttons = print
    ? ''
    : `<div class="field-actions">
  ${button('print-diff', t('Rozdiely na A4', 'Print differences'), 'print', '', 'text-btn')}
  ${button('close', t('Späť na výber', 'Back to selection'), 'back', '', 'text-btn')}</div>`;
  return `<section class="field-sheet">
  <header class="field-head"><div><b>${fullLabel(d)}</b><small>${summary}</small></div>${buttons}</header>
  <div class="field-grid">
   <div class="field-fleet">${fleetTable(d)}
    <p>${t('Pôvodná jazda ', 'Original driving ')}${min(d.pair.original)} · ${capTitle(d)}<br>${gap}</p>
    ${marks.length ? `<div class="field-warnings">${marks.map((x) => `<p>${x}</p>`).join('')}</div>` : ''}
   </div>
   <div class="field-detail">${changesTable(ctx, d, print)}${partsTable(ctx, d)}</div>
  </div>
  <p class="field-note">${t('Časy pri cieli sú začiatok a koniec práce. Pod nimi je posádka, miesto odchodu a presun. Uvedené sú iba rozdiely. Posádke vydaj rozpis potvrdeného plánu.', 'Destination times show the start and end of work. Each lists the crew, starting point and drive. Only differences are shown. Give crews the confirmed schedule.')}</p>
 </section>`;
}
