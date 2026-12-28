import {
  readPlans,
  blank,
  normalize,
  totals,
  suggest,
  inTerm,
  validate,
  tracks,
  semesters,
  isTerm,
  clock,
  time,
  collisions,
  dayTimeline,
  alternatives,
  exportCSV,
} from './plan.js';
import { calendar, milestones, occurrences, formatDay, links } from './calendar.js';
import { h, icon, btn, select, upper, saveFile, link, currentDay } from './ui.js';
import { defaults, roomCodes, sample, transfers } from './transfers.js';
import { transferPage, transferNote, slotNote, exampleEditor } from './transfer-view.js';

const $ = (s) => document.querySelector(s),
  root = $('#app'),
  modal = $('#modal');
const qs = new URLSearchParams(location.search);
const en = qs.get('lang') === 'en',
  lang = en ? 'en' : 'sk';
const t = (sk, eng) => (en ? eng : sk);
const pages = {
  courses: t('Predmety', 'Courses'),
  timetable: t('Týždeň', 'Week'),
  transfers: t('Presuny', 'Transfers'),
  calendar: t('Termíny', 'Dates'),
};
const groups = {
  core: t('Povinné', 'Required'),
  option: t('Povinne voliteľné', 'Required electives'),
  extra: t('Výberové', 'Optional'),
  exam: t('Štátne skúšky', 'State exams'),
};
const focuses = [
  t('Bez preferencie', 'No preference'),
  t('Hry a grafika', 'Games and graphics'),
  t('Dáta a algoritmy', 'Data and algorithms'),
  t('Siete a systémy', 'Networks and systems'),
];
const modes = [
  t('Bežný ročník', 'Regular year'),
  t('Končiaci · 1. termín', 'Final year · 1st sitting'),
  t('Končiaci · 2. termín', 'Final year · 2nd sitting'),
  t('Končiaci · 3. termín', 'Final year · 3rd sitting'),
];
const weekdays = t(
  'Pondelok Utorok Streda Štvrtok Piatok Sobota Nedeľa',
  'Monday Tuesday Wednesday Thursday Friday Saturday Sunday'
).split(' ');
const weeks = {
  all: t('Každý týždeň', 'Every week'),
  odd: t('Nepárny týždeň', 'Odd week'),
  even: t('Párny týždeň', 'Even week'),
};
const API = '/api/semester?',
  defaultPlan = 'APIN-BcD19';
const yearName = (y) => t(y + '. ročník', 'Year ' + y);
const termName = (n) =>
  n === 7
    ? groups.exam
    : yearName(Math.ceil(n / 2)) + ' · ' + (n % 2 ? t('Zima', 'Winter') : t('Leto', 'Summer'));
const shortTerm = (n) =>
  n === 7 ? t('ŠS', 'Exams') : Math.ceil(n / 2) + ' ' + (n % 2 ? t('ZS', 'W') : t('LS', 'S'));
const programName = (p) =>
  (p.bachelor ? 'Bc.' : 'Mgr.') +
  ' · ' +
  (p.external ? t('externé', 'part-time') : t('denné', 'full-time'));
const key = () => 'semester.26.' + plan.code;
const active = (on) => 'aria-pressed="' + on + '"';
const status = (on) => (on ? t('Splnené', 'Completed') : t('V pláne', 'Planned'));
const noOffer = (c) =>
  c.flag === '+'
    ? t('Najskôr budúci rok', 'Next year at earliest')
    : t('Tento rok sa neotvára', 'Unavailable this year');
const tag = (text, cl = '') => '<span class="tag ' + cl + '">' + h(text) + '</span>';
const validPage = (v) => (Object.hasOwn(pages, v) ? v : 'courses');
let plans,
  plan,
  state,
  term = 1,
  page = validPage(qs.get('view')),
  mode = 'regular',
  focus = 'general',
  parity = 'odd',
  filter = '',
  search = '',
  preview,
  toastTimer,
  snapshot = null,
  saving = false,
  temporary = false,
  blocked = false;
// The example, settings and selected transfer stay in memory only.
const trip = { ...defaults, demo: true, day: 1, index: 0, example: sample };
const tripSettings = () => ({ ...trip, lang, parity });
const tripContext = {
  t, lang, weeks, weekdays, termSwitch: switchTerm, where: location,
  name: (block) => upper(plan.items.get(block.code).name),
};
function showTransfers(announce = false) {
  const section = $('#transfers');
  const settings = tripSettings();
  section.innerHTML = transferPage(tripContext, settings, inTerm(state, term));
  trip.index = settings.index;
  trip.day = settings.day;
  if (announce) {
    const status = $('#trip-status');
    $('#trip-announcer').textContent = status ? status.textContent : $('#transfers .trip-empty h2').textContent;
  }
  resize();
}
function exampleDraft() {
  const form = $('#example-form');
  const b = trip.example.find(slot => slot.id === form?.dataset.id);
  if (!form || !b || !trip.demo) return;
  const draft = { ...b, start: time($('#example-start').value), end: time($('#example-end').value),
    room: $('#example-room').value };
  const hints = $('#example-hints');
  if (!roomCodes.includes(draft.room) || !alternatives([], draft)) {
    hints.textContent = t('Over časy od 6.00 do 22.00. Koniec musí byť po začiatku.',
      'Check times from 06:00 to 22:00. End must be after start.');
    return;
  }
  hints.innerHTML = slotNote(tripContext, trip.example, draft, tripSettings());
  return draft;
}
function resize() {
  if (window.parent !== window)
    window.parent.postMessage(
      { kind: 'lab-height', value: Math.ceil(root.getBoundingClientRect().height) },
      location.origin
    );
}
function notice(message) {
  const box = $('#toast');
  box.hidden = false;
  box.textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    box.hidden = true;
  }, 3800);
}
function choose(code, n, selectionMode) {
  plan = plans.get(code) || plans.get(defaultPlan);
  term = isTerm(plan, n) ? n : 1;
  if (['timetable', 'transfers'].includes(page) && term === 7) term = plan.quota.length;
  mode = semesters.includes(selectionMode) ? selectionMode : 'regular';
  state = blank();
  snapshot = null;
  temporary = false;
  blocked = false;
  try {
    const value = localStorage.getItem(key());
    snapshot = value;
    if (value !== null)
      try {
        state = validate(plan, JSON.parse(value));
      } catch {
        blocked = true;
      }
  } catch {
    temporary = true;
  }
  search = '';
  filter = '';
}
const changedPlan = () => t(
  'Plán sa zmenil v inej karte. Skontroluj nový výber.',
  'Another tab changed this plan. Review the updated selection.'
);

// Refresh only the course options, leaving the room, dates and times in place.
// A changed or removed original cannot be silently replaced by the old draft.
function reconcileEditor(form, previous) {
  const selector = $('#code'),
    code = selector.value,
    id = form.dataset.id;
  const original = previous.blocks.find((b) => b.id === id);
  const latest = state.blocks.find((b) => b.id === id);
  if (id && (!latest || JSON.stringify(latest) !== JSON.stringify(original) ||
      state.picks[latest.code]?.term !== term)) {
    form.dataset.id = '';
    form.dataset.copy = 'true';
    form.querySelector('[data-action="askDelete"]')?.remove();
    $('#modalTitle').textContent = t('Nová hodina', 'New class');
    form.querySelector('[type="submit"]').innerHTML =
      icon('plus') + t('Uložiť ako novú hodinu', 'Save as a new class');
  }
  const courses = available();
  const present = courses.some((c) => c.code === code);
  const options = courses.map((c) => new Option(upper(c.name) + ' · ' + c.code, c.code));
  if (!present) {
    const old = new Option(code + t(' · mimo výberu', ' · no longer selected'), code);
    old.disabled = true;
    options.unshift(old);
  }
  selector.replaceChildren(...options);
  selector.value = code;
  checkTime();
  const message = form.dataset.copy
    ? t(
        'Pôvodná hodina sa zmenila v inej karte. Rozpísané údaje môžeš uložiť ako novú hodinu.',
        'Another tab changed the original class. You can save this draft as a new class.'
      )
    : changedPlan() + ' ' + t('Rozpísané údaje zostali vo formulári.', 'Your draft is still in the form.');
  form.querySelector('.feedback').textContent = message + (present ? '' : ' ' + chooseAvailable());
}
const chooseAvailable = () => t(
  'Vyber predmet zaradený do tohto semestra.',
  'Choose a course assigned to this term.'
);

function syncSelection() {
  if (!plan || saving || temporary || blocked) return;
  const previous = state;
  try {
    const value = localStorage.getItem(key());
    if (value === snapshot) return;
    state = value === null ? blank() : validate(plan, JSON.parse(value));
    snapshot = value;
  } catch {
    // Preserve this tab's work and leave unreadable stored data untouched.
    blocked = true;
    render();
    return;
  }
  const active = document.activeElement;
  const caret = active.id === 'query' ? [active.selectionStart, active.selectionEnd] : null;
  render();
  if (modal.open && $('#slotForm')) return reconcileEditor($('#slotForm'), previous);
  if (modal.open && $('#example-form')) return;
  if (modal.open && $('#proposal')) {
    propose();
    $('#proposal').insertAdjacentHTML('afterbegin', '<p class="note" role="status">' + changedPlan() + '</p>');
    return;
  }
  // Old confirmations such as "Remove course" no longer describe the plan.
  if (modal.open) modal.close();
  if (active.id) {
    const next = document.getElementById(active.id);
    next?.focus({ preventScroll: true });
    if (caret) next?.setSelectionRange(...caret);
  }
  notice(changedPlan());
}
window.addEventListener('storage', (event) => {
  if (plan && (event.key === key() || event.key === null)) syncSelection();
});
window.addEventListener('pageshow', syncSelection);

// The lock serialises writers, but rendering processes may cache Web
// Storage separately. Allow time for other tabs to receive the change
// before the next writer re-reads it. Update this UI without that wait.
// This reduces races. Web Storage is not a transactional database.
function editLocal(storage, write) {
  if (!navigator.locks?.request) return write();
  return new Promise((resolve, reject) => {
    navigator.locks.request(storage, async () => {
      resolve(write());
      await new Promise((release) => setTimeout(release, 100));
    }).catch(reject);
  });
}

async function storeSelection(update) {
  if (saving) return false;
  const next = validate(plan, update);
  const current = state, storage = key(), expected = snapshot;
  const editor = modal.open ? modal.querySelector('.dialogBody') : null;
  saving = true;
  document.body.dataset.saving = 'true';
  try {
    // Recheck inside the lock. A storage event can arrive after this click.
    const write = () => {
      if (state !== current || (editor && (!modal.open || !editor.isConnected))) return false;
      if (!blocked && !temporary) {
        try {
          if (localStorage.getItem(storage) !== expected) return false;
          const encoded = JSON.stringify(next);
          localStorage.setItem(storage, encoded);
          snapshot = encoded;
        } catch {
          temporary = true;
        }
      }
      return true;
    };
    let applied;
    try {
      applied = await editLocal(storage, write);
    } catch {
      temporary = true;
      applied = write();
    }
    if (!applied) return false;
    state = next;
    if (editor) modal.close();
    render();
    return true;
  } finally {
    saving = false;
    delete document.body.dataset.saving;
    syncSelection();
  }
}
function updateCourse(code, operation) {
  const c = plan.items.get(code),
    pick = state.picks[code];
  if (!c || !c.terms.includes(term)) return;
  const next = structuredClone(state);
  if (operation === 'remove') {
    if (!pick) return;
    next.blocks = next.blocks.filter((b) => b.code !== code);
    delete next.picks[code];
  } else if (operation === 'done') {
    next.picks[code] = { term: pick?.term || term, done: true };
  } else if (operation === 'assign' && !c.flag) {
    // A move keeps the associated weekly slots and completion state.
    next.picks[code] = { term, done: pick?.done || false };
  } else if (operation === 'planned' && !c.flag) {
    next.picks[code] = { term: pick?.term || term, done: false };
  } else return;
  return storeSelection(next);
}
function render() {
  const u = new URL(location.href);
  u.searchParams.set('lang', lang);
  u.searchParams.set('plan', plan.code);
  u.searchParams.set('term', term);
  u.searchParams.set('view', page);
  u.searchParams.set('mode', mode);
  history.replaceState(null, '', u);
  const pageLinks = Object.entries(pages)
    .map(([v, label]) => btn(v, label, v, 'navBtn', '', active(page === v)))
    .join('');
  $('#nav').innerHTML = pageLinks;
  $('.config').hidden = page === 'transfers' && trip.demo;
  $('#actions').innerHTML =
    btn('print', t('Tlačiť', 'Print'), 'print', 'square') +
    btn('help', t('Ako to funguje', 'Help'), 'info', 'square') +
    btn('lang', en ? 'SK' : 'EN', '', 'language');
  $('#program').innerHTML =
    '<div><small>FPV UCM &nbsp; / &nbsp; 2026 – 2027</small><strong>' +
    t('Aplikovaná informatika', 'Applied Computer Science') +
    '</strong></div>' +
    select(
      'degree',
      t('Študijný plán', 'Study plan'),
      [...plans.values()].map((p) => [p.code, programName(p) + '  ·  ' + p.code]),
      plan.code
    );
  $('#years').innerHTML =
    page === 'calendar'
      ? modeSelect()
      : Array.from({ length: plan.quota.length / 2 }, (_, i) =>
          btn('year', yearName(i + 1), '', 'year', i + 1, active(Math.ceil(term / 2) === i + 1))
        ).join('') +
        (page === 'courses'
          ? btn('period', t('Štátnice', 'Finals'), '', 'year', 7, active(term === 7))
          : '');
  for (const name in pages) {
    const area = $('#' + name);
    area.hidden = page !== name;
    if (area.hidden && name !== 'courses') area.replaceChildren();
  }
  if (page === 'courses') subjects();
  if (page === 'timetable') timetable();
  if (page === 'transfers') showTransfers();
  if (page === 'calendar') dates();
  const storage = blocked
    ? t(
        'Uložené dáta sa nepodarilo overiť. Zostávajú nedotknuté. Zmeny platia len do zatvorenia plánu.',
        'Stored data could not be verified and is left untouched. Changes last only until you close this plan.'
      )
    : temporary
      ? t(
          'Úložisko prehliadača je nedostupné. Zmeny sa neuložia.',
          'Browser storage unavailable. Changes will not persist.'
        )
      : t('Tvoj výber zostáva len v tomto prehliadači.', 'Your choices stay in this browser.');
  $('footer').innerHTML =
    '<div><strong>' +
    t('Neoficiálny plánovač pre FPV UCM', 'Independent FPV UCM planner') +
    '</strong><p>' +
    t(
      'Zápis, prerekvizity a rozvrh si over v AIS2. Údaje z 12. 12. 2026.',
      'Check enrollment, prerequisites and times in AIS2. Data checked 12 Dec 2026.'
    ) +
    '</p><p class="' +
    (blocked || temporary ? 'alert' : '') +
    '">' +
    storage +
    '</p></div><div class="sources">' +
    link(plan.url, plan.code + ' · PDF') +
    link(links.calendar, t('Harmonogram', 'Calendar')) +
    link(links.student, t('Študijné oddelenie', 'Student resources')) +
    '</div>';
  resize();
}
function switchTerm() {
  if (term === 7)
    return (
      '<div class="examtag">' + icon('plan') + ' ' + t('Záver štúdia', 'Graduation') + '</div>'
    );
  const start = Math.ceil(term / 2) * 2 - 1;
  return (
    '<div class="segment">' +
    [t('Zimný semester', 'Winter semester'), t('Letný semester', 'Summer semester')]
      .map((label, i) => btn('period', label, '', '', start + i, active(term === start + i)))
      .join('') +
    '</div>'
  );
}
const count = (n) =>
  en
    ? n === 1
      ? '1 course'
      : n + ' courses'
    : n + (n === 1 ? ' predmet' : n >= 2 && n <= 4 ? ' predmety' : ' predmetov');
function subjects() {
  const score = totals(plan, state);
  const sem = score.terms[term];
  const list = plan.courses.filter((c) => c.terms.includes(term));
  const title =
    term === 7
      ? groups.exam
      : yearName(Math.ceil(term / 2)) +
        '<em> · </em>' +
        (term % 2 ? t('Zima', 'Winter') : t('Leto', 'Summer'));
  $('#terms').innerHTML =
    switchTerm() + btn('suggest', t('Navrhnúť plán', 'Draft a plan'), 'plan', 'primary');
  $('#headline').innerHTML =
    '<div><h1>' +
    title +
    '</h1><p>' +
    count(list.length) +
    ' &nbsp; / &nbsp; ' +
    t('aktuálny výber', 'current selection') +
    ' <b>' +
    sem.selected +
    ' ECTS</b></p></div><div class="compact">' +
    btn('summary', t('Celý plán', 'Overview'), 'courses', 'secondary') +
    '</div>';
  const filters = [
    ['', t('Všetky', 'All')],
    ['selected', t('Zaradené', 'Selected')],
    ['done', t('Splnené', 'Completed')],
    ...(term === 7 ? [] : [
      ['missing', t('Chýbajúce povinné', 'Missing core')],
      ['noTime', t('Bez rozvrhu', 'Unscheduled')],
    ]),
    ...Object.entries(groups).filter(([g]) => list.some((c) => g === c.group)),
    ['free', t('Dostupné', 'Available')],
  ];
  $('#filter').innerHTML =
    '<label class="search">' +
    icon('search') +
    '<input id="query" type="search" value="' +
    h(search) +
    '" placeholder="' +
    t('Hľadať názov alebo kód', 'Search by course or code') +
    '" aria-label="' +
    t('Hľadať v semestri', 'Search term') +
    '"></label>' +
    select('group', t('Filter predmetov', 'Filter courses'), filters, filter, 'group');
  entries();
  $('#progress').innerHTML = overview(score, sem);
}
function entries() {
  const all = plan.courses.filter((c) => {
    const pick = state.picks[c.code];
    if (!c.terms.includes(term) || !c.search.includes(normalize(search))) return false;
    if (filter === 'selected') return pick?.term === term;
    if (filter === 'done') return pick?.term === term && pick.done;
    if (filter === 'missing') return c.group === 'core' && !pick;
    if (filter === 'noTime') return pick?.term === term && !pick.done && !c.flag &&
      !state.blocks.some(b => b.code === c.code);
    if (filter === 'free') return !pick && !c.flag;
    return !filter || c.group === filter;
  });
  let html = '';
  for (const [group, label] of Object.entries(groups)) {
    const rows = all.filter((c) => c.group === group);
    if (!rows.length) continue;
    const min =
      group === 'option' && plan.quota[term - 1]
        ? '<span>' + t('minimálne', 'at least') + ' ' + count(plan.quota[term - 1]) + '</span>'
        : '';
    html +=
      '<div class="sectionTitle"><h2>' +
      label +
      ' <b>' +
      rows.length +
      '</b></h2>' +
      min +
      '</div>';
    for (const c of rows) {
      const pick = state.picks[c.code],
        other = pick && pick.term !== term;
      const cn = !pick ? '' : other ? 'other' : pick.done ? 'earned' : 'chosen';
      const details = [c.code, c.hours, c.method].filter(Boolean).join('   ·   ');
      const credit = '<div class="points"><b>' + c.credits + '</b><small>ECTS</small></div>';
      const action = pick
        ? btn(
            'info',
            other ? shortTerm(pick.term) : status(pick.done),
            other ? 'next' : pick.done ? 'check' : 'plan',
            'pick',
            c.code
          )
        : c.flag
          ? btn('info', t('Mimo ponuky', 'Unavailable'), 'info', 'pick out', c.code)
          : btn('assign', t('Pridať', 'Add'), 'plus', 'pick', c.code);
      html +=
        '<article class="row ' +
        cn +
        '" data-code="' +
        h(c.code) +
        '"><button class="course" data-action="info" data-id="' +
        h(c.code) +
        '"><strong>' +
        h(upper(c.name)) +
        '</strong><small>' +
        h(details) +
        '</small>' +
        (c.flag ? tag(c.flag + ' ' + noOffer(c), 'orange') : '') +
        '</button>' +
        credit +
        action +
        '</article>';
    }
  }
  $('#entries').innerHTML =
    html ||
    '<div class="empty"><p>' +
      t('V tomto období nič nevyhovuje filtru.', 'No courses in this term match.') +
      '</p>' +
      btn('reset', t('Zobraziť všetky', 'Show all'), 'undo', 'secondary') +
      '</div>';
}
const meter = (label, n, d, done) =>
  '<div class="measure"><div><span>' +
  h(label) +
  '</span><b>' +
  n +
  ' / ' +
  d +
  '</b></div><div class="bar"><i style="width:' +
  Math.min(100, (n * 100) / d) +
  '%"></i><b style="width:' +
  Math.min(100, (done * 100) / d) +
  '%"></b></div></div>';
function termChecklist(score) {
  const title = t('Povinné a minimum povinne voliteľných', 'Core courses and minimum electives');
  const rows = plan.quota.map((_, i) => {
    const n = i + 1;
    const r = score.terms[n];
    const total = r.coreAvailable + r.needed;
    const picked = r.core + Math.min(r.options, r.needed);
    const earned = r.coreDone + Math.min(r.optionsDone, r.needed);
    const name = termName(n) + ' · ' + title + ' · ' +
      t('vybrané ', 'selected ') + picked + ' / ' + total + ' · ' +
      t('splnené ', 'completed ') + earned;
    return `<button type="button" data-action="checkTerm" data-id="${n}" ${active(term === n)}
      aria-label="${shortTerm(n)} · ${picked}/${total} · ${name}" title="${name}">
      <span>${shortTerm(n)}</span>
      <b>${picked}/${total}</b>
      <i aria-hidden="true">${Array.from({ length: total }, (_, k) =>
        '<em class="' + (k < earned ? 'passed' : k < picked ? 'picked' : '') + '"></em>'
      ).join('')}</i></button>`;
  }).join('');
  return '<h3 class="panelLabel">' + title + '</h3><div class="termChecklist">' + rows + '</div>';
}

function checkpoint(title, planned, earned, min) {
  const settled = earned >= min;
  const enough = planned >= min;
  const detail = settled ? t('Získané', 'Earned') + ' · ' + earned :
    enough ? t('Získať ešte ', 'Still to earn ') + (min - earned) :
    t('Do plánu pridať ', 'Add to plan ') + (min - planned);
  return `<li class="${settled ? 'ok' : enough ? 'ready' : ''}">
    ${icon(settled ? 'check' : enough ? 'plan' : 'clock')}
    <span>${title}<small>${detail} ECTS</small></span><b>${min} ECTS</b></li>`;
}

function overview(score, sem) {
  const pct = Math.min(100, (score.selected * 100) / plan.total),
    green = Math.min(100, (score.complete * 100) / plan.total);
  const need =
    term === 7 ? plan.courses.filter((c) => c.group === 'exam').length : sem.coreAvailable;
  const selected = term === 7 ? Object.values(state.picks).filter((p) => p.term === 7) : [];
  const checks = score.checkpoints.map(({ semester, min, earned, planned }) =>
    checkpoint(t('Po ' + semester + '. semestri', 'After term ' + semester), planned, earned, min)
  ).join('');
  return (
    '<div class="panel"><div class="panelHead"><h2>' +
    t('Môj plán', 'My plan') +
    '</h2>' +
    btn('summary', t('Detail', 'Details'), 'next', 'square') +
    '</div>' +
    '<div class="credits"><div class="ring" style="--pct:' +
    pct +
    '%;--done:' +
    green +
    '%"><div><strong>' +
    score.selected +
    '</strong><small>/ ' +
    plan.total +
    ' ECTS</small></div></div><div class="key"><div>' +
    tag('', 'swatch light') +
    t('V pláne', 'Planned') +
    ' <b>' +
    (score.selected - score.complete) +
    '</b></div><div>' +
    tag('', 'swatch dark') +
    t('Splnené', 'Completed') +
    ' <b>' +
    score.complete +
    '</b></div></div></div>' +
    termChecklist(score) +
    '<h3 class="panelLabel">' +
    termName(term) +
    '</h3>' +
    meter(
      term === 7 ? groups.exam : groups.core,
      term === 7 ? selected.length : sem.core,
      need,
      term === 7 ? selected.filter((p) => p.done).length : sem.coreDone
    ) +
    (sem.needed ? meter(groups.option, sem.options, sem.needed, sem.optionsDone) : '') +
    '<h3 class="panelLabel">' +
    t('Podmienky postupu', 'Progress thresholds') +
    '</h3><ul class="checks">' +
    checks +
    checkpoint(t('Pred štátnicami', 'Before finals'), score.before, score.earnedBefore, plan.minimum) +
    '</ul>' +
    btn('summary', t('Skontrolovať celý plán', 'Check all terms'), 'courses', 'secondary full') +
    '</div>' +
    '<div class="exports">' +
    btn(
      'csv',
      t('Výber CSV', 'Courses CSV'),
      'download',
      'flat',
      '',
      score.selected ? '' : 'disabled'
    ) +
    btn('timetable', t('Rozvrh', 'Timetable'), 'timetable', 'flat') +
    '</div>' +
    '<div class="paperNote">' +
    icon('info') +
    '<p>' +
    t(
      'Kredity si označ ako splnené v detaile predmetu. Samotné pridanie ťa na predmet nezapíše.',
      'Mark earned credits in the course details. Adding a course does not enroll you.'
    ) +
    '</p></div>'
  );
}

function modeSelect() {
  return select(
    'mode',
    t('Priebeh roka', 'Academic schedule'),
    semesters.map((v, i) => [v, modes[i]]),
    mode
  );
}
function available() {
  return plan.courses.filter((c) => state.picks[c.code]?.term === term && !c.flag);
}
// Only catalogue entries become links. An arbitrary room name stays plain text.
// The fragment is interpreted by the guide in the new tab.
const publicRooms = new Set(roomCodes);
function guideUrl(code) {
  const base = location.pathname.startsWith('/play/semester-fpv/')
    ? location.origin
    : 'https://ivan-beneda.vezen.chatgpt.site';
  const url = new URL('/play/kompas-ucm/', base);
  url.searchParams.set('lang', lang);
  if (publicRooms.has(code)) url.hash = 'room=' + encodeURIComponent(code);
  return url.href;
}
function roomLink(room) {
  if (!room) return '';
  if (!publicRooms.has(room)) return icon('pin') + h(room);
  const title = t('Otvoriť budovu v Kompase UCM', 'Show building in Kompas UCM');
  return (
    '<a class="toMap" title="' +
    h(title) +
    '" aria-label="' +
    h(room + ' · ' + title) +
    '" target="_blank" rel="noopener noreferrer" href="' +
    h(guideUrl(room)) +
    '">' +
    icon('pin') +
    h(room) +
    icon('link') +
    '</a>'
  );
}
function hourLabel(mins) {
  const hours = Math.floor(mins / 60), part = mins % 60;
  return (hours ? hours + ' h' : '') + (hours && part ? ' ' : '') +
    (part || !hours ? part + ' min' : '');
}

function weekChart(blocks) {
  const days = blocks.some(b => b.day > 5) ? 7 : 5;
  let total = 0, overlap = 0;
  const grid = Array.from({ length: days }, (_, i) => {
    const day = i + 1;
    const info = dayTimeline(blocks, day, parity);
    total += info.busy;
    overlap += info.overlap;
    const ranges = predicate => info.spans.filter(predicate)
      .map(s => clock(s.start) + '–' + clock(s.end)).join(', ') || '—';
    const shapes = info.spans.filter(s => s.depth > 0).map(s =>
      `<rect x="${s.start - 360}" width="${s.end - s.start}" height="12"
      fill="${s.depth > 1 ? '#a64819' : '#15674d'}"><title>${clock(s.start)}–${clock(s.end)}</title></rect>`
    ).join('');
    return `<details data-weekday="${day}"><summary>
      <span>${weekdays[i]}</span>
      <svg viewBox="0 0 960 12" preserveAspectRatio="none" aria-hidden="true">
        <rect width="960" height="12" fill="#e1ebe4"/>
        <path d="M120 0v12 M240 0v12 M360 0v12 M480 0v12 M600 0v12 M720 0v12 M840 0v12"
          stroke="#adc4b7" vector-effect="non-scaling-stroke"/>${shapes}
      </svg><b>${hourLabel(info.busy)}</b>${icon('next')}</summary>
      <p>${t('Výučba', 'In class')} · ${ranges(s => s.depth > 0)}<br>
      ${t('Voľno', 'Free')} · ${ranges(s => s.depth === 0)}
      ${info.overlap ? '<br><strong>' + t('Kolízie', 'Overlaps') + ' · ' + ranges(s => s.depth > 1) + '</strong>' : ''}</p>
    </details>`;
  }).join('');
  return `<div class="weekTop"><div>
    <h2>${t('Čas vo výučbe', 'Class time')} · ${hourLabel(total)}</h2>
    <p>${t('Otvor deň a pozri si voľné časy.', 'Open a day to see free intervals.')}
    ${overlap ? '<strong>' + t('Prekrytie', 'Overlap') + ' · ' + hourLabel(overlap) + '</strong>' : ''}</p>
    </div><div class="parities" role="group" aria-label="${t('Týždeň pre výpočet', 'Week to measure')}">
    ${['odd', 'even'].map(key => btn('parity', weeks[key], '', 'weekPick', key, active(key === parity))).join('')}
    </div></div><div class="scale" aria-hidden="true"><span>06</span><span>10</span><span>14</span><span>18</span><span>22</span></div>
    ${grid}`;
}

function timetable() {
  const blocks = inTerm(state, term),
    pairs = collisions(blocks),
    conflict = new Set(pairs.flat().map((b) => b.id));
  const options = available(),
    hasTimes = occurrences(plan, state, term, mode).length > 0;
  let html =
    '<div class="pageTop">' +
    switchTerm() +
    modeSelect() +
    '</div><div class="heading"><div><h1>' +
    t('Môj týždeň', 'My week') +
    '</h1><p>' +
    termName(term) +
    ' &nbsp; / &nbsp; ' +
    t('Ručne zostavený rozvrh', 'Manually entered schedule') +
    '</p></div><div class="buttons">' +
    btn(
      'ical',
      t('Rozvrh ICS', 'Classes ICS'),
      'download',
      'secondary',
      '',
      hasTimes ? '' : 'disabled'
    ) +
    btn(
      'addSlot',
      t('Pridať hodinu', 'Add class'),
      'plus',
      'primary',
      '',
      options.length ? '' : 'disabled'
    ) +
    '</div></div>';
  if (mode === 'winter' && term % 2 === 0)
    html +=
      '<p class="note">' +
      t(
        'Harmonogram tretieho termínu pokrýva len zimný semester. Pre letný export vyber iný termín.',
        'The third sitting covers only the winter term. Choose another period to export summer classes.'
      ) +
      '</p>';
  if (pairs.length)
    html +=
      '<div class="note warning" role="status">' +
      icon('warning') +
      '<div><strong>' +
      t('Prekrývanie hodín', 'Scheduling conflicts') +
      ' · ' +
      pairs.length +
      '</strong><p>' +
      pairs
        .slice(0, 6)
        .map(
          ([a, b]) =>
            weekdays[a.day - 1] +
            ' ' +
            clock(Math.max(a.start, b.start)) +
            ' · ' +
            h(a.code) +
            ' / ' +
            h(b.code)
        )
        .join('<br>') +
      '</p></div></div>';
  html += '<div id="week-transfers">' + transferNote(tripContext, blocks, tripSettings()) + '</div>';
  if (!blocks.length) {
    html +=
      '<div class="empty big"><div class="bookDrawing"><i></i><i></i><i></i><i></i><i></i></div><h2>' +
      t('Kedy máš prvú hodinu?', 'When is your first class?') +
      '</h2><p>' +
      (options.length
        ? t(
            'Zadaj údaje z aktuálneho rozvrhu v AIS2. Skontrolujem, ktoré hodiny sa prekrývajú.',
            'Add class times from AIS2 to check for conflicts.'
          )
        : t(
            'Najprv pridaj aspoň jeden dostupný predmet na tento semester. Potom mu priraď deň, čas a učebňu.',
            'First choose an available course for this term. Then add its day, time and room.'
          )) +
      '</p>' +
      (options.length
        ? btn('addSlot', t('Vložiť čas', 'Enter time'), 'clock', 'primary')
        : btn('courses', t('Vybrať predmety', 'Choose courses'), 'courses', 'primary')) +
      '</div>';
  } else {
    html += '<section id="weekChart" class="weekChart">' + weekChart(blocks) +
      '</section><div class="week"><h2 class="weekListTitle">' +
      t('Všetky hodiny', 'All classes') + '</h2>';
    for (let i = 1; i <= 7; i++) {
      const list = blocks.filter((b) => b.day === i);
      if (!list.length) continue;
      html +=
        '<section class="day"><h3>' +
        weekdays[i - 1] +
        '</h3><div>' +
        list
          .map(
            (b) =>
              '<article class="lesson ' +
              (conflict.has(b.id) ? 'conflict' : '') +
              '"><div class="when"><strong>' +
              clock(b.start) +
              ' – ' +
              clock(b.end) +
              '</strong><small>' +
              weeks[b.week] +
              '</small></div><div class="what"><b>' +
              h(upper(plan.items.get(b.code).name)) +
              '</b><small>' +
              h(b.code) +
              '</small></div><div class="room">' +
              (conflict.has(b.id) ? tag(t('Kolízia', 'Conflict'), 'orange') : '') +
              roomLink(b.room) +
              '</div>' +
              btn('editSlot', t('Upraviť', 'Edit'), 'edit', 'square', b.id) +
              '</article>'
          )
          .join('') +
        '</div></section>';
    }
    html += '</div>';
  }
  const count = occurrences(plan, state, term, mode).length;
  html +=
    '<div class="footnote"><div><h2>' +
    t('Kalendár hodín', 'Class calendar') +
    ' · ' +
    count +
    '</h2><p>' +
    t(
      'Párnosť sa počíta podľa ISO týždňov. Export vynechá veľkonočné prázdniny. Voľné dni, sviatky a zmeny výučby skontroluj v AIS2.',
      'Parity uses ISO weeks. The export excludes the spring break. Check holidays, days off and schedule changes in AIS2.'
    ) +
    '</p></div>' +
    '<div class="roomTools">' +
    link(links.places, t('Legenda učební', 'Room codes')) +
    link(guideUrl('SMS35'), t('Ukázať SMS35 na mape', 'Find SMS35 on the map')) +
    '</div>' +
    '</div>';
  $('#timetable').innerHTML = html;
}
function dates() {
  const today = currentDay(),
    agenda = milestones(plan, mode, en);
  const color = {
    event: t('Udalosť', 'Event'),
    teaching: t('Výučba', 'Classes'),
    exam: t('Skúšky', 'Exams'),
    deadline: t('Termín', 'Deadline'),
    state: t('Štátnice', 'Finals'),
    break: t('Voľno', 'Break'),
  };
  let html =
    '<div class="heading"><div><h1>' +
    t('Akademický rok', 'Academic year') +
    ' <em>26/27</em></h1><p>' +
    h(programName(plan)) +
    ' &nbsp; / &nbsp; ' +
    modes[semesters.indexOf(mode)] +
    '</p></div><div class="buttons">' +
    btn('academic', t('Stiahnuť termíny ICS', 'Dates ICS'), 'download', 'primary') +
    '</div></div>';
  html +=
    '<div class="agenda">' +
    agenda
      .map((e) => {
        const live = e.start <= today && e.end >= today;
        const source =
          e.source === links.finals
            ? t('Štátne skúšky', 'State exams')
            : t('Harmonogram', 'Calendar');
        return (
          '<div class="event ' +
          (live ? 'live' : '') +
          '"><div class="date"><b>' +
          formatDay(e.start) +
          '</b>' +
          (e.end === e.start ? '' : '<span> – ' + formatDay(e.end) + '</span>') +
          '</div><div class="name">' +
          (live ? tag(t('Dnes', 'Today'), 'today') : tag(color[e.kind], e.kind)) +
          '<strong>' +
          h(e.title) +
          '</strong></div>' +
          link(e.source, source) +
          '</div>'
        );
      })
      .join('') +
    '</div>';
  html +=
    '<div class="footnote"><div><h2>' +
    t('Pred podaním prihlášky', 'Before applying') +
    '</h2><p>' +
    t(
      'Riaď sa aktuálnymi pokynmi fakulty a termínom prideleným v AIS2. Skontroluj aj doklady k štátnej skúške a lehotu ich doručenia.',
      'Use current faculty instructions and your assigned exam slot in AIS2. Check any required documents and their submission deadlines.'
    ) +
    '</p></div>' +
    link(links.finals, t('Pokyny k štátniciam', 'Exam instructions')) +
    '</div>';
  $('#calendar').innerHTML = html;
}
// The portfolio uses a content-height iframe. Keep native modal windows in
// the visible slice of that iframe, including when a long list is scrolled.
function positionDialog(reveal = false) {
  const frame = window.frameElement;
  if (!frame || !modal.open) return;
  const viewport = window.parent.innerHeight;
  let bounds = frame.getBoundingClientRect();
  const target = Math.min(viewport - 28, innerHeight - 28, modal.scrollHeight);
  if (reveal) {
    const shift = Math.max(0, bounds.top + target + 16 - viewport);
    const back = Math.max(0, target + 16 - bounds.bottom);
    if (shift || back) {
      window.parent.scrollBy({ top: shift - back, behavior: 'instant' });
      bounds = frame.getBoundingClientRect();
    }
  }
  const first = Math.max(0, -bounds.top),
    last = Math.min(innerHeight, viewport - bounds.top);
  const room = Math.max(215, last - first - 24);
  modal.style.maxHeight = Math.min(innerHeight - 24, room) + 'px';
  const top = Math.max(
    10,
    Math.min(innerHeight - modal.offsetHeight - 10, (first + last - modal.offsetHeight) / 2)
  );
  modal.style.inset = top + 'px 0 auto';
  modal.style.margin = '0 auto';
}
if (window.frameElement) {
  let queued = false;
  const update = () => {
    if (modal.open && !queued) {
      queued = true;
      requestAnimationFrame(() => {
        positionDialog();
        queued = false;
      });
    }
  };
  window.parent.addEventListener('scroll', update, { passive: true });
  window.parent.addEventListener('resize', update);
  window.addEventListener(
    'pagehide',
    () => {
      window.parent.removeEventListener('scroll', update);
      window.parent.removeEventListener('resize', update);
    },
    { once: true }
  );
  new ResizeObserver(update).observe(modal);
}
function dialog(title, content, wide = false) {
  modal.className = wide ? 'wide' : '';
  modal.innerHTML =
    '<div class="dialogHead"><h2 id="modalTitle">' +
    h(title) +
    '</h2>' +
    btn('close', t('Zavrieť', 'Close'), 'clear', 'square') +
    '</div><div class="dialogBody">' +
    content +
    '</div>';
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  positionDialog(true);
}
function showCourse(code) {
  const c = plan.items.get(code),
    pick = state.picks[code];
  const title = upper(c.name);
  const props = [
    [t('Predmet', 'Course'), c.code],
    [t('Kredity', 'Credits'), c.credits + ' ECTS'],
    [t('Rozsah', 'Hours'), c.hours],
    [t('Ukončenie', 'Assessment'), c.method],
    [t('Zaradenie', 'Group'), groups[c.group]],
    [t('Ponuka', 'Offered'), c.terms.map(shortTerm).join(' / ')],
  ];
  let html =
    '<div class="tags">' +
    (c.profile ? tag(t('Profilový', 'Profile course')) : '') +
    (pick ? tag(status(pick.done) + ' · ' + shortTerm(pick.term), pick.done ? 'today' : '') : '') +
    '</div><dl>' +
    props
      .filter(([, v]) => v)
      .map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + h(v) + '</dd></div>')
      .join('') +
    '</dl>' +
    link(plan.url + '#page=' + c.page, t('Otvoriť plán na strane ', 'Open plan on page ') + c.page);
  if (c.flag)
    html +=
      '<p class="note">' +
      h(c.flag) +
      ' &nbsp; ' +
      noOffer(c) +
      '. ' +
      t('Môžeš zaznačiť skoršie absolvovanie.', 'You can record earlier completion.') +
      '</p>';
  const others = pick && pick.term !== term;
  html += '<div class="dialogActions">';
  if (!pick?.done)
    html += btn('done', t('Označiť ako splnené', 'Mark completed'), 'check', 'primary', code);
  if (!c.flag && pick?.done)
    html += btn('planned', t('Vrátiť do plánu', 'Mark planned'), 'undo', 'secondary', code);
  if (!c.flag && (!pick || others))
    html += btn(
      'assign',
      others
        ? t('Presunúť do ', 'Move to ') + shortTerm(term)
        : t('Pridať do plánu', 'Add to plan'),
      'plus',
      'secondary',
      code
    );
  if (pick) html += btn('askRemove', t('Vyradiť', 'Remove'), 'clear', 'danger', code);
  if (pick && !others && !c.flag && term !== 7)
    html += btn('addSlot', t('Do rozvrhu', 'Add class'), 'timetable', 'secondary', code);
  html += '</div>';
  if (others)
    html +=
      '<p>' +
      t(
        'Tento predmet sa ráta len raz. Jeho presun zachová aj časy v rozvrhu.',
        'This course counts once. Moving it keeps any class times.'
      ) +
      '</p>';
  dialog(title, html);
}
function showSummary() {
  const score = totals(plan, state);
  const periods = [...plan.quota.map((_, i) => i + 1), 7];
  let html =
    '<p>' +
    t('Kredity pred štátnicami', 'Credits before finals') +
    ' <b>' +
    score.before +
    ' / ' +
    plan.minimum +
    '</b> &nbsp; · &nbsp; ' +
    t('spolu', 'total') +
    ' <b>' +
    score.selected +
    ' / ' +
    plan.total +
    '</b></p>';
  html +=
    '<div class="summaryTable"><div><span>' +
    t('Obdobie', 'Period') +
    '</span><span>' +
    t('Povinné', 'Core') +
    '</span><span>' +
    t('Pov. vol.', 'Electives') +
    '</span><span>ECTS</span><span>' +
    t('Hotové', 'Earned') +
    '</span></div>';
  for (const n of periods) {
    const r = score.terms[n];
    const fulfilled =
      r.core >= r.coreAvailable &&
      r.options >= r.needed &&
      (n !== 7 || r.selected === plan.total - plan.minimum);
    html +=
      '<button type="button" class="' +
      (fulfilled ? 'fulfilled' : '') +
      '" data-action="jump" data-id="' +
      n +
      '"><b>' +
      shortTerm(n) +
      '</b><span>' +
      (n === 7 ? '–' : r.core + '/' + r.coreAvailable) +
      '</span><span>' +
      (r.needed ? r.options + '/' + r.needed : '–') +
      '</span><b>' +
      r.selected +
      '</b><b>' +
      r.done +
      '</b></button>';
  }
  html += '</div><h3>' + t('Kontrolné body', 'Checkpoints') + '</h3>';
  for (const e of score.checkpoints)
    html += meter(
      t('Po ' + e.semester + '. semestri', 'After term ' + e.semester),
      e.planned,
      e.min,
      e.earned
    );
  html +=
    meter(t('Pred štátnicami', 'Before finals'), score.before, plan.minimum, score.earnedBefore) +
    meter(t('Spolu', 'Total'), score.selected, plan.total, score.complete);
  html +=
    '<p class="legend">' +
    t(
      'Svetlá časť zahŕňa výber, tmavá získané kredity. Ťuknutím na riadok otvoríš semester.',
      'Light green includes planned credits. Dark green marks earned credits. Select a row to open the term.'
    ) +
    '</p>';
  html +=
    '<div class="dialogActions">' +
    btn(
      'csv',
      t('Výber CSV', 'Courses CSV'),
      'download',
      'secondary',
      '',
      score.selected ? '' : 'disabled'
    ) +
    btn('suggest', t('Navrhnúť plán', 'Draft a plan'), 'plan', 'primary') +
    '</div>';
  dialog(t('Prehľad štúdia', 'Study overview'), html, true);
}
function showPreview() {
  dialog(
    t('Návrh štúdia', 'Draft study plan'),
    '<p>' +
      t(
        'Doplním povinné predmety, štátnice a minimálny počet povinne voliteľných predmetov. Svoj výber aj rozvrh si ponecháš.',
        'Fill in required courses, state exams and the minimum electives. Your picks and times are preserved.'
      ) +
      '</p><label class="field">' +
      t('Záujem pri výbere predmetov', 'Elective preference') +
      select(
        'focus',
        t('Záujem', 'Preference'),
        tracks.map((v, i) => [v, focuses[i]]),
        focus
      ) +
      '</label><div id="proposal"></div>',
    true
  );
  propose();
  positionDialog(true);
}
function propose() {
  preview = suggest(plan, state, focus);
  const score = totals(plan, preview.output);
  const choices = preview.added
    .map((code) => plan.items.get(code))
    .filter((c) => c.group === 'option')
    .sort((a, b) => preview.output.picks[a.code].term - preview.output.picks[b.code].term);
  const warning = preview.missing.some((n) => n > 0)
    ? '<p class="note warning">' +
      t(
        'Nedostatok dostupných predmetov v niektorom semestri.',
        'Some terms do not have enough available courses.'
      ) +
      '</p>'
    : '';
  $('#proposal').innerHTML =
    '<div class="proposed"><span>' +
    t('Nové predmety', 'New courses') +
    '<b>+' +
    preview.added.length +
    '</b></span><span>' +
    t('Pred štátnicami', 'Before finals') +
    '<b>' +
    score.before +
    '</b></span><span>' +
    t('ECTS spolu', 'Total ECTS') +
    '<b>' +
    score.selected +
    '</b></span></div>' +
    warning +
    (choices.length
      ? '<h3>' +
        t('Doplnené povinne voliteľné predmety', 'Suggested electives') +
        '</h3><ul class="choices">' +
        choices
          .map(
            (c) =>
              '<li><b>' +
              shortTerm(preview.output.picks[c.code].term) +
              '</b>' +
              h(upper(c.name)) +
              '</li>'
          )
          .join('') +
        '</ul>'
      : '') +
    '<p class="legend">' +
    t(
      'Poradie podľa kľúčových slov v názve. Over si prerekvizity, kapacity a kolízie rozvrhu v AIS2.',
      'Ranked by keywords in course titles. Check prerequisites, availability and schedule conflicts in AIS2.'
    ) +
    '</p><div class="dialogActions">' +
    btn(
      'apply',
      preview.added.length
        ? t('Použiť návrh', 'Apply draft')
        : t('Plán je doplnený', 'Nothing to add'),
      'check',
      'primary',
      '',
      preview.added.length ? '' : 'disabled'
    ) +
    btn('close', t('Späť', 'Back'), '', 'secondary') +
    '</div>';
}

function slotEditor(slot, code) {
  const courses = available();
  if (!courses.length) return;
  const b = slot || {
    code: code || courses[0].code,
    day: 1,
    start: 540,
    end: 630,
    room: '',
    week: 'all',
  };
  const picks = (key, label, values) =>
    '<label class="field">' + h(label) + select(key, label, values, b[key]) + '</label>';
  const input = (key, label, type, attrs = '') =>
    '<label class="field">' +
    h(label) +
    '<input type="' +
    type +
    '" id="' +
    key +
    '" value="' +
    h(type === 'time' ? clock(b[key]) : b[key]) +
    '" ' +
    attrs +
    '></label>';
  const timeProps = 'required step="60" min="06:00" max="22:00"';
  let content =
    '<form id="slotForm" data-id="' +
    h(slot?.id || '') +
    '">' +
    picks(
      'code',
      t('Predmet', 'Course'),
      courses.map((c) => [c.code, upper(c.name) + ' · ' + c.code])
    ) +
    '<div class="fieldGrid">' +
    picks(
      'day',
      t('Deň', 'Day'),
      weekdays.map((n, i) => [i + 1, n])
    ) +
    picks('week', t('Opakovanie', 'Frequency'), Object.entries(weeks)) +
    input('start', t('Od', 'From'), 'time', timeProps) +
    input('end', t('Do', 'To'), 'time', timeProps) +
    '</div>' +
    input(
      'room',
      t('Učebňa (nepovinné)', 'Room (optional)'),
      'text',
      'maxlength="26" autocomplete="off" placeholder="SMS35"'
    ) +
    '<div id="availability" class="availability" aria-live="polite"></div>' +
    '<div id="slot-transfers" aria-live="polite"></div>' +
    '<div class="feedback" aria-live="polite"></div><div class="dialogActions"><button type="submit" class="primary">' +
    icon('check') +
    t('Uložiť hodinu', 'Save class') +
    '</button>' +
    (slot ? btn('askDelete', t('Odstrániť', 'Remove'), 'clear', 'danger', slot.id) : '') +
    '</div></form>';
  dialog(slot ? t('Upraviť hodinu', 'Edit class') : t('Nová hodina', 'New class'), content);
  checkTime();
  positionDialog();
}
function checkTime() {
  const form = $('#slotForm');
  if (!form) return;
  const draft = {
    id: form.dataset.id,
    day: Number($('#day').value), week: $('#week').value,
    start: time($('#start').value), end: time($('#end').value),
    room: $('#room').value.trim(),
  };
  const blocks = inTerm(state, term);
  const result = alternatives(blocks, draft);
  $('#slot-transfers').innerHTML = result && !result.clashes.length
    ? slotNote(tripContext, blocks, draft, tripSettings()) : '';
  const target = $('#availability');
  target.classList.toggle('taken', !!result?.clashes.length);
  if (!result) {
    target.textContent = t('Zvoľ platný začiatok a koniec od 6.00 do 22.00.', 'Choose valid times from 06:00 to 22:00.');
  } else if (!result.clashes.length) {
    target.innerHTML = icon('check') + '<span>' +
      t('V tvojom rozvrhu je voľno', 'Free in your timetable') + ' · ' +
      hourLabel(draft.end - draft.start) + '</span>';
  } else {
    const { clashes, choices } = result;
    const rows = clashes.slice(0, 3).map(b =>
      `<li>${clock(b.start)}–${clock(b.end)} · ${h(b.code)} · ${weeks[b.week]}</li>`
    ).join('');
    const actions = choices.map(({ start, end }) =>
      btn('freeTime', clock(start) + '–' + clock(end), '', 'freeTime', start)
    ).join('');
    target.innerHTML = '<strong>' + t('Prekrývanie hodín', 'Scheduling conflicts') + ' · ' +
      clashes.length + '</strong><ul>' + rows + '</ul>' +
      (actions ? t('Voľný čas v ten istý deň', 'Free intervals on this day') +
        '<div>' + actions + '</div>' +
        t('Iný čas použi len po overení v AIS2.', 'Confirm a change in AIS2 before using it.')
        : t('Na rovnako dlhú hodinu skús iný deň.', 'Try a different day for a class of this length.'));
  }
}

async function saveSlot(form) {
  const id = form.dataset.id || crypto.randomUUID();
  const b = {
    id,
    code: $('#code').value,
    day: Number($('#day').value),
    start: time($('#start').value),
    end: time($('#end').value),
    room: $('#room').value.trim(),
    week: $('#week').value,
  };
  if (state.picks[b.code]?.term !== term) {
    $('.feedback').textContent = chooseAvailable();
    return;
  }
  const next = { picks: state.picks, blocks: [...state.blocks.filter((s) => s.id !== id), b] };
  try {
    validate(plan, next);
  } catch {
    $('.feedback').textContent =
      next.blocks.length > 144
        ? t('Najviac 144 hodín v pláne.', 'Limit of 144 classes per plan.')
        : t(
            'Skontroluj čas začiatku a konca (6.00 – 22.00) a názov miestnosti.',
            'Check start, end (06:00–22:00) and room name.'
          );
    return;
  }
  page = 'timetable';
  if (await storeSelection(next)) {
    const target = [...root.querySelectorAll('[data-action="editSlot"]')].find(e => e.dataset.id === id);
    target?.focus({ preventScroll: true });
    target?.closest('article')?.scrollIntoView({ block: 'nearest' });
  }
}
async function exportDates() {
  const options = { mode, en },
    activePlan = plan;
  const name = 'FPV-' + activePlan.code + '-' + mode + '.ics';
  const local = calendar(activePlan, options);
  let value = local;
  try {
    const res = await fetch(
      API +
        new URLSearchParams({ plan: activePlan.code, calendar: options.mode, lang, format: 'ics' }),
      { signal: AbortSignal.timeout(4200) }
    );
    if (res.ok && res.headers.get('content-type')?.includes('text/calendar')) {
      const remote = await res.text();
      const normalizeStamp = (s) => s.replace(/^DTSTAMP:\d{8}T\d{6}Z/gm, '');
      if (normalizeStamp(remote) === normalizeStamp(local)) value = remote;
    }
  } catch {
    /* A static copy can always produce the public dates locally. */
  }
  saveFile(value, name, 'text/calendar');
}
function help() {
  dialog(
    t('Ako pracovať s plánom', 'Using Semester'),
    '<h3>' +
      t('Výber predmetov', 'Choosing courses') +
      '</h3><p>' +
      t(
        'Skontroluj kód svojho plánu. Vyber ročník a semester alebo si nechaj doplniť návrh. V detaile označ získané kredity. Pri predmetoch s viacerými odporúčanými ročníkmi môžeš zmeniť semester.',
        'Check your programme code. Pick a year and term or build a draft. Open any course to mark it completed. For courses offered in multiple years, you can change the term.'
      ) +
      '</p>' +
      '<h3>' +
      t('Rozvrh a kalendár', 'Timetable and dates') +
      '</h3><p>' +
      t(
        'Na karte Týždeň doplň časy podľa AIS2. V Termínoch si vyber priebeh roka podľa termínu štátnej skúšky. Každý kalendár môžeš exportovať samostatne.',
        'Enter class times from AIS2 in Week. In Dates, choose the schedule that matches your exam sitting. Export each calendar separately.'
      ) +
      '</p>' +
      '<h3>' +
      t('Súkromie', 'Privacy') +
      '</h3><p>' +
      t(
        'Každý plán sa ukladá samostatne v tomto prehliadači. Nezadávaj osobné údaje. V odkaze sú len kód plánu, obdobie a zobrazenie. Počítač môže tvoje údaje sprístupniť ďalšiemu používateľovi rovnakého profilu.',
        'Each programme is saved separately in this browser. Omit personal details. URLs contain programme, term and view settings. Other people using the same browser profile can see your choices.'
      ) +
      '</p>' +
      '<div class="sources">' +
      link(plan.url, plan.code + ' · PDF') +
      link(links.welcome, t('Manuál pre prvákov', 'First-year guide')) +
      '</div>'
  );
}
async function action(key, id) {
  if (Object.hasOwn(pages, key)) {
    if (modal.open) modal.close();
    const wasTrip = page === 'transfers';
    page = key;
    if (['timetable', 'transfers'].includes(page) && term === 7) term = plan.quota.length;
    if (page === 'transfers' && !wasTrip) {
      trip.demo = inTerm(state, term).length === 0;
      trip.index = 0;
      trip.day = 1;
    }
    render();
    if (wasTrip && page !== 'transfers') $('header').scrollIntoView({ block: 'nearest' });
    return;
  }
  switch (key) {
    case 'year':
      term = (Number(id) - 1) * 2 + (term === 7 || term % 2 ? 1 : 2);
      search = '';
      filter = '';
      render();
      break;
    case 'checkTerm':
    case 'jump':
      if (modal.open) modal.close();
      page = 'courses';
      term = Number(id);
      search = filter = '';
      render();
      $('#headline h1').tabIndex = -1;
      $('#headline h1').focus({ preventScroll: true });
      $('#terms').scrollIntoView({ block: 'nearest' });
      break;
    case 'tripOpen':
    case 'tripSource':
      page = 'transfers';
      trip.demo = id === 'demo';
      trip.index = 0;
      trip.day = 1;
      render();
      if (key === 'tripOpen') $('#transfers h1').focus();
      break;
    case 'tripWeek':
      parity = id;
      trip.index = 0;
      showTransfers(true);
      break;
    case 'tripEdit': {
      const slot = trip.example.find(block => block.id === id);
      if (slot && trip.demo) {
        dialog(t('Hodina v ukážke', 'Example class'), exampleEditor(tripContext, slot));
        exampleDraft();
        positionDialog();
      }
      break;
    }
    case 'tripReset':
      Object.assign(trip, defaults);
      if (trip.demo) {
        trip.example = sample;
        trip.index = 0;
        parity = 'odd';
      }
      showTransfers(true);
      break;
    case 'tripRow':
      trip.index = Number(id);
      showTransfers();
      if (window.matchMedia('(max-width: 860px)').matches) {
        $('#trip-status')?.focus({ preventScroll: true });
        $('#trip-detail')?.scrollIntoView({ block: 'start' });
      } else {
        const status = $('#trip-status');
        if (status) $('#trip-announcer').textContent = status.textContent;
      }
      break;
    case 'parity': {
      const current = $('#weekChart');
      const opened = [...current.querySelectorAll('details[open]')].map(d => d.dataset.weekday);
      parity = id;
      current.innerHTML = weekChart(inTerm(state, term));
      $('#week-transfers').innerHTML = transferNote(tripContext, inTerm(state, term), tripSettings());
      for (const n of opened) current.querySelector('[data-weekday="' + n + '"]').open = true;
      resize();
      break;
    }
    case 'freeTime': {
      const length = time($('#end').value) - time($('#start').value);
      $('#start').value = clock(Number(id));
      $('#end').value = clock(Number(id) + length);
      checkTime();
      $('#slotForm [type="submit"]').focus();
      break;
    }
    case 'period':
      term = Number(id);
      search = '';
      filter = '';
      render();
      break;
    case 'help':
      help();
      break;
    case 'lang': {
      const u = new URL(location.href);
      u.searchParams.set('lang', en ? 'sk' : 'en');
      location.assign(u);
      break;
    }
    case 'print':
      window.print();
      break;
    case 'close':
      modal.close();
      break;
    case 'reset':
      search = '';
      filter = '';
      subjects();
      break;
    case 'info':
      showCourse(id);
      break;
    case 'summary':
      showSummary();
      break;
    case 'suggest':
      showPreview();
      break;
    case 'apply':
      if (preview?.added.length) {
        const n = preview.added.length;
        if (!(await storeSelection(preview.output))) return;
        preview = null;
        notice(t('Do plánu pribudlo ', 'Added to plan · ') + count(n) + '.');
      }
      break;
    case 'askRemove': {
      const n = state.blocks.filter((b) => b.code === id).length;
      dialog(
        t('Vyradiť predmet?', 'Remove course?'),
        '<p>' +
          h(upper(plan.items.get(id).name)) +
          '</p>' +
          (n
            ? '<p>' +
              t('Odstránia sa aj hodiny v rozvrhu', 'Scheduled classes that will be removed') +
              ' · ' +
              n +
              '</p>'
            : '') +
          '<div class="dialogActions">' +
          btn('close', t('Ponechať', 'Keep'), '', 'secondary') +
          btn('remove', t('Vyradiť predmet', 'Remove course'), 'clear', 'danger', id) +
          '</div>'
      );
      break;
    }
    case 'done':
    case 'planned':
    case 'remove':
    case 'assign':
      return updateCourse(id, key);
    case 'addSlot':
      slotEditor(null, id);
      break;
    case 'editSlot':
      slotEditor(state.blocks.find((b) => b.id === id));
      break;
    case 'askDelete':
      dialog(
        t('Odstrániť hodinu?', 'Remove class?'),
        '<p>' +
          t('Predmet zostane v pláne.', 'The course stays in your plan.') +
          '</p><div class="dialogActions">' +
          btn('close', t('Späť', 'Back'), '', 'secondary') +
          btn('deleteSlot', t('Odstrániť', 'Remove'), 'clear', 'danger', id) +
          '</div>'
      );
      break;
    case 'deleteSlot':
      return storeSelection({ picks: state.picks, blocks: state.blocks.filter((b) => b.id !== id) });
    case 'csv':
      saveFile(exportCSV(plan, state), 'Semester-' + plan.code + '.csv', 'text/csv');
      break;
    case 'ical':
      saveFile(
        calendar(plan, { mode, en, state, term }),
        'Rozvrh-' + plan.code + '-' + term + '.ics',
        'text/calendar'
      );
      break;
    case 'academic':
      await exportDates();
      break;
  }
}
root.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-action]');
  if (!b || b.disabled) return;
  const focusBack = document.activeElement === b;
  action(b.dataset.action, b.dataset.id)
    .then(() => {
      const focusedTrip = b.dataset.action === 'tripOpen' ||
        (b.dataset.action === 'tripRow' && document.activeElement?.id === 'trip-status');
      if (!modal.open && focusBack && !b.isConnected && !focusedTrip && !['checkTerm', 'jump'].includes(b.dataset.action)) {
        const code = b.dataset.id;
        const dest = [...root.querySelectorAll('button[data-action]')].find(
          (o) =>
            o.dataset.action === b.dataset.action &&
            o.dataset.id === code &&
            o.getClientRects().length
        );
        const item = [...root.querySelectorAll('.course')].find(
          (o) => o.dataset.id === code && o.getClientRects().length
        );
        (dest || item)?.focus({ preventScroll: true });
      }
    })
    .catch(() =>
      notice(
        t(
          'Tento krok sa nepodaril. Skontroluj údaje.',
          'Could not complete the action. Please check your input.'
        )
      )
    );
});
root.addEventListener('input', (e) => {
  if (['start', 'end', 'week', 'day', 'room'].includes(e.target.id)) checkTime();
  if (e.target.closest('#example-form')) exampleDraft();
  if (e.target.id === 'query') {
    search = e.target.value;
    entries();
  }
});
root.addEventListener('change', (e) => {
  const { id, value } = e.target;
  if (['trip-day', 'trip-speed', 'trip-reserve'].includes(id)) {
    if (id === 'trip-day') {
      trip.day = Number(value);
      trip.index = 0;
    } else if (id === 'trip-speed') trip.pace = Number(value);
    else trip.reserve = Number(value);
    showTransfers(true);
    $('#' + id)?.focus({ preventScroll: true });
  }
  if (id === 'degree') {
    choose(value, term, mode);
    render();
    $('#degree').focus({ preventScroll: true });
  }
  if (id === 'mode') {
    mode = value;
    render();
    $('#mode').focus({ preventScroll: true });
  }
  if (id === 'group') {
    filter = value;
    entries();
  }
  if (id === 'focus') {
    focus = value;
    propose();
  }
});
root.addEventListener('submit', (e) => {
  if (e.target.id === 'example-form') {
    e.preventDefault();
    const draft = exampleDraft();
    if (!draft) return;
    trip.example = trip.example.map(b => b.id === draft.id ? draft : b);
    const rows = transfers(trip.example, parity, tripSettings());
    if (![rows[trip.index]?.a.id, rows[trip.index]?.b.id].includes(draft.id)) {
      trip.index = Math.max(0, rows.findIndex(row => row.a.id === draft.id || row.b.id === draft.id));
    }
    modal.close();
    showTransfers();
    $('#trip-status')?.focus();
    return;
  }
  if (e.target.id === 'slotForm') {
    e.preventDefault();
    saveSlot(e.target).catch(() => notice(t('Hodinu sa nepodarilo uložiť.', 'Could not save this class.')));
  }
});
async function init() {
  document.documentElement.lang = lang;
  document.title = 'Semester · FPV UCM · 2026/27';
  const response = await fetch('./plans.json');
  if (!response.ok) throw Error('catalogue');
  plans = readPlans(await response.json());
  choose(qs.get('plan'), Number(qs.get('term')), qs.get('mode'));
  $('#loading').hidden = true;
  $('header').hidden = false;
  render();
  document.body.dataset.ready = 'true';
  new ResizeObserver(resize).observe(root);
  resize();
}
init().catch(() => {
  $('#loading').hidden = false;
  $('#loading').textContent = t(
    'Nedá sa načítať ponuka predmetov. Skús obnoviť stránku.',
    'Courses unavailable. Try reloading this page.'
  );
  resize();
});
