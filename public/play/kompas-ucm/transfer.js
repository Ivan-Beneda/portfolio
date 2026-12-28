import { placeIds } from './catalogue.js';
import { escape as esc, icon } from './glyphs.js';
import { $, external } from './interface.js';
import { buffers, minutes, pointAlong } from './walking.js';

// A gap is entered by the visitor, never inferred from a URL or a schedule.
// The rounded walking time and the per-minute progress use the same pace.
export function budget(route, pace, gap, reserve) {
  if (
    route?.kind !== 'walk' ||
    !Number.isInteger(gap) ||
    gap < 0 ||
    gap > 960 ||
    !buffers.includes(reserve)
  )
    return null;
  const walk = minutes(route.distance, pace);
  if (!walk) return null;
  const needed = walk + reserve;
  return {
    gap,
    walk,
    reserve,
    needed,
    slack: gap - needed,
    limit: Math.max(0, Math.min(gap - reserve, walk)),
  };
}

export function preview(route, pace, elapsed) {
  if (route?.kind !== 'walk' || !Number.isInteger(elapsed) || elapsed < 0) return null;
  const walk = minutes(route.distance, pace);
  if (!walk || elapsed > walk) return null;
  const metre = elapsed === walk ? route.distance : Math.round((elapsed * pace * 1000) / 60);
  // A rounded route length can differ from the final graph offset by ±0.5 m.
  const point = elapsed === walk ? [...route.points.at(-1)] : pointAlong(route, metre);
  return { elapsed, metre, point, remaining: route.distance - metre };
}

export function comparison(ui, settings, origin) {
  const { route, pace, avoidSteps, transfer, arrival } = settings;
  return placeIds
    .filter((id) => id !== origin && ui.get(id).kind === 'campus')
    .map((id) => {
      const path = route(origin, id, avoidSteps);
      return { id, path, result: budget(path, pace, transfer.gap, arrival.reserve) };
    })
    .filter((row) => row.result)
    .sort((a, b) => a.path.distance - b.path.distance || a.id.localeCompare(b.id));
}

function caption(t, value) {
  if (value === 0) return t('Presne na čas', 'No time to spare');
  const n = Math.abs(value) + ' min';
  const missing = value <= -2 && value >= -4 ? 'Chýbajú ' : 'Chýba ';
  return value < 0 ? t(missing, '') + n + t('', ' short') : t('Navyše ', '') + n + t('', ' spare');
}

const caveat = (t) =>
  t(
    'Model medzi bodmi na mape. Nezahŕňa hľadanie vstupu, presun po budove ani čakanie na priechodoch.',
    'Model between map points. Finding entrances, walking indoors and waiting at crossings take extra time.'
  );
const amount = (t, r) =>
  t('Chôdza ', 'Walk ') +
  r.walk +
  ' min + ' +
  t('rezerva ', 'buffer ') +
  r.reserve +
  ' min = ' +
  r.needed +
  ' min';
const checkGap = (t) => t('Zadaj celé minúty od 0 do 960.', 'Enter whole minutes from 0 to 960.');

export function paperTransfer({ t }, settings, route) {
  if (!settings.transfer?.expanded) return '';
  const r = budget(route, settings.pace, settings.transfer.gap, settings.arrival.reserve);
  if (!r) return '';
  return `<p class="timed-walk"><b>${t('Prestávka', 'Break')} ${r.gap} min · ${caption(t, r.slack)}</b>
    <br>${amount(t, r)}. ${caveat(t)}</p>`;
}

function comparePanel(ui, settings, route) {
  const { t, name, num, distance, get } = ui;
  const { pace, avoidSteps, transfer, arrival } = settings;
  const rows = comparison(ui, settings, route.from);
  return `<div class="compare-places">
    <p>${t('Zo štartu', 'From')} <b>${esc(name(route.from))}</b> · ${num(pace)} km/h${avoidSteps ? t(' · bez označených schodov', ' · mapped steps excluded') : ''}</p>
    <p>${t('Prestávka', 'Break')} <b>${transfer.gap} min</b> · ${t('rezerva', 'buffer')} <b>${arrival.reserve} min</b></p>
    <p>${t('Vyber cieľ a otvor trasu.', 'Choose a destination to map the walk.')}</p>
    <ol>${rows
      .map(
        ({ id, path, result: r }) => `<li>
      <button data-action="pick-campus" data-place="${id}"${id === route.to ? ' aria-current="true"' : ''}>
        <span><b>${esc(name(id))}</b><small>${distance(path.distance)} · ${r.walk} + ${r.reserve} min${path.steps ? t(' · schody', ' · steps') : ''}</small></span>
        <span class="time-balance" data-state="${Math.sign(r.slack)}"><b>${r.needed} min</b>
          <small>${caption(t, r.slack)}</small></span>${icon('next', 16)}
      </button></li>`
      )
      .join('')}</ol>
    <p>${caveat(t)} ${t('Iba dostupné pešie trasy do budov v Trnave. Bezbariérovosť nie je overená.', 'Only available walks to buildings in Trnava. Step-free access is unverified.')}</p>
    ${[route.from, ...rows.map((row) => row.id)]
      .filter((id) => get(id).warning)
      .map((id) => `<p><b>${esc(name(id))}</b> · ${esc(get(id).warning[ui.lang])}</p>`)
      .join('')}
    ${external('https://www.openstreetmap.org/copyright', '© OpenStreetMap contributors · ODbL 1.0')}
  </div>`;
}

// This instrument lives beside the real map. A preview is an explicit model
// timestamp, not a sensor reading. Rendering leaves the native inputs in place.
export function mountTransfer(root, { ui, settings, map, open, onReserve }) {
  const { t, get, distance } = ui;
  const local = (settings.transfer = { gap: 15, expanded: false });
  const title = t('Stíham presun?', 'Time between classes');
  const compareTitle = t('Porovnať ciele', 'Compare destinations');
  let route = null;
  let mode = null; // If untouched, open between two local campus buildings.
  let previousPair = '';

  function position(r, elapsed) {
    const sample = preview(route, settings.pace, elapsed);
    if (!sample) return;
    const label =
      elapsed +
      ' min · ' +
      distance(sample.metre) +
      ' · ' +
      t('zostáva ', '') +
      distance(sample.remaining) +
      t('', ' left');
    const dial = $('walk-minute');
    dial.value = elapsed;
    dial.setAttribute('aria-valuetext', label);
    dial.style.setProperty('--along', (100 * elapsed) / r.walk + '%');
    $('break-ahead').textContent = label;
    $('walk-limit').textContent =
      (r.slack < 0
        ? t('Po odpočítaní rezervy', 'After buffer')
        : t('Na konci trasy', 'At destination')) +
      ' · ' +
      r.limit +
      ' min';
    $('walk-limit').setAttribute('aria-pressed', String(elapsed === r.limit));
    map.preview(sample);
  }

  function shortcut(r) {
    const button = $('break-shortcut');
    const label = r ? t('Prestávka ', 'Break ') + r.gap + ' min' : title;
    button.innerHTML = `${icon('clock', 17)}${label}
      <b class="time-balance" data-state="${r ? Math.sign(r.slack) : ''}">${r ? caption(t, r.slack) : t('Nastaviť', 'Set time')}</b>${icon('down', 15)}`;
  }

  function update() {
    if (!route || !local.expanded) return;
    const r = budget(route, settings.pace, local.gap, settings.arrival.reserve);
    shortcut(r);
    const value = $('break-value');
    value.setAttribute('aria-invalid', String(!r));
    $('time-ruler').hidden = !r;
    $('break-compare').disabled = !r;
    const summary = $('break-result');
    summary.dataset.state = r ? Math.sign(r.slack) : -1;
    summary.innerHTML = r
      ? `<strong>${caption(t, r.slack)}</strong><span>${amount(t, r)}</span>`
      : `<span>${checkGap(t)}</span>`;
    if (!r) return map.preview(null);
    const dial = $('walk-minute');
    dial.max = r.walk;
    $('walk-total').textContent = 'B · ' + r.walk + ' min';
    position(r, r.limit);
  }

  function show(next) {
    route = next?.kind === 'walk' ? next : null;
    root.hidden = !route;
    if (!route) {
      local.expanded = false;
      previousPair = '';
      map?.preview(null);
      return root.replaceChildren();
    }
    const pair = route.from + '/' + route.to;
    if (previousPair !== pair) mode = null;
    previousPair = pair;
    local.expanded = mode ?? [route.from, route.to].every((id) => get(id).kind === 'campus');
    root.classList.toggle('open', local.expanded);
    if (!local.expanded && local.gap === null) local.gap = 15;
    root.innerHTML = `<div class="cross-head">
      <h2><button id="break-toggle" type="button" aria-expanded="${local.expanded}" aria-controls="cross-instrument">
        ${icon('clock', 20)}${title}${icon('down', 16)}</button></h2>
      <button id="break-compare" type="button">${compareTitle}${icon('next', 15)}</button>
    </div>
    <div id="cross-instrument" ${local.expanded ? '' : 'hidden'}>
      <div class="cross-meter">
        <label for="break-value">${t('Prestávka', 'Break')} (min)
          <input type="number" id="break-value" min="0" max="960" step="1" autocomplete="off" inputmode="numeric" value="${local.gap ?? ''}" aria-describedby="break-result"></label>
        <label for="break-reserve">${t('Rezerva', 'Buffer')}
          <select id="break-reserve">${buffers.map((n) => `<option value="${n}"${settings.arrival.reserve === n ? ' selected' : ''}>${n} min</option>`).join('')}</select></label>
        <div id="break-result" class="time-balance" role="status" aria-atomic="true"></div>
      </div>
      <div id="time-ruler">
        <div class="progress-readout"><label for="walk-minute">${t('Simulácia chôdze', 'Walk preview')}</label>
          <span id="break-ahead"></span></div>
        <div class="progress-dial"><span>A</span><input id="walk-minute" type="range" min="0" step="1" aria-describedby="break-note"><span id="walk-total"></span></div>
        <button id="walk-limit" type="button"></button>
      </div>
      <p id="break-note">${caveat(t)} ${t('Prestávku a rezervu nastav ručne.', 'Set the break and buffer manually.')}</p>
    </div>`;
    if (local.expanded) update();
    else {
      shortcut(null);
      map.preview(null);
    }
  }

  root.setAttribute('aria-label', title);
  root.addEventListener('click', (event) => {
    const id = event.target.closest('button')?.id;
    if (id === 'break-toggle') {
      mode = !local.expanded;
      show(route);
      $('break-toggle').focus({ preventScroll: true });
    } else if (id === 'break-compare' && local.gap !== null) {
      open(compareTitle, comparePanel(ui, settings, route));
    } else if (id === 'walk-limit') {
      update();
      map.frame(false);
    }
  });
  root.addEventListener('input', (event) => {
    const field = event.target;
    if (field.id === 'walk-minute') {
      const r = budget(route, settings.pace, local.gap, settings.arrival.reserve);
      if (r) position(r, field.valueAsNumber);
      return;
    }
    if (field.id === 'break-value') {
      local.gap = field.validity.valid && /^\d+$/.test(field.value) ? field.valueAsNumber : null;
    } else if (field.id === 'break-reserve') {
      settings.arrival.reserve = Number(field.value);
      onReserve();
    } else return;
    update();
  });
  return {
    show,
    refresh() {
      if (!local.expanded) return;
      $('break-reserve').value = settings.arrival.reserve;
      update();
    },
    expand() {
      if (!route) return;
      mode = true;
      show(route);
      $('break-toggle').focus({ preventScroll: true });
      root.scrollIntoView({ block: 'end' });
    },
  };
}
