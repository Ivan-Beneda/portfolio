import { connect } from './api.mjs';
import { routes, renderPage, failure } from './chrome.mjs';
import { absent, moveDate, Issue } from './dispatch.mjs';
import {
  t,
  jobId,
  daystring,
  language,
  viewLabel,
  find,
  status,
  byPriority,
  eventName,
  readyJob,
  icon,
  textFor,
} from './ui.mjs';
import {
  dialogContent,
  feedback,
  movementSummary,
  sketch,
  asCommand,
  linkLine,
  line,
} from './dialogs.mjs';
import { editBatch, selectedPlan, planStatus, sealBatch } from './shift.mjs';
import { report, exportCSV, exportBuyList, exportShift, download } from './reports.mjs';
import { linkRoster } from './drag.mjs';

const $ = (selector, parent = document) => parent.querySelector(selector);
const app = $('#app'),
  modal = $('#sheet'),
  printed = $('#printed');
const query = new URLSearchParams(location.search);
const ctx = { en: query.get('lang') === 'en', s: null, busy: false };
const embedded = window.parent !== window;
let api,
  backTo = '',
  noticeTimeout,
  mode = null;
function filters() {
  Object.assign(ctx, {
    query: '',
    page: 0,
    low: false,
    allDays: false,
    stage: '',
    crewFilter: 0,
    historyId: 0,
    moreMoves: false,
  });
}
const startingDay = (s) => {
  if (s.book === 'sample') return s.base;
  const now = new Date();
  const date = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  return date >= '2000-01-01' && date <= '2099-12-31' ? date : s.base;
};
function reset(s, view = 'plan') {
  Object.assign(ctx, {
    s,
    view: Object.hasOwn(routes, view) ? view : 'plan',
    date: startingDay(s),
    firstDay: startingDay(s),
    item: s.items[0]?.id || 0,
    list: 'waiting',
    searchOpen: false,
    search: '',
    draft: null,
    current: 0,
  });
  filters();
  selectJob(0);
}
function selectJob(id, draft = null) {
  const { s } = ctx;
  const candidate = find(s.jobs, id);
  if (candidate) ctx.date = candidate.date;
  const day = s.jobs.filter((j) => j.date === ctx.date);
  const first =
    day.filter((j) => j.state === 'waiting').sort(byPriority)[0] ||
    day.find((j) => j.state !== 'done') ||
    day[0];
  ctx.current = (candidate || first)?.id || 0;
  if (!day.some((j) => j.state === 'waiting')) ctx.list = 'all';
  ctx.draft = draft;
}
function changeLanguage() {
  language(ctx.en);
  document.documentElement.lang = ctx.en ? 'en' : 'sk';
  $('#skip').textContent = t('Preskočiť na zmenu', 'Skip to shift');
}
function remember() {
  const url = new URL(location.href);
  url.searchParams.set('lang', ctx.en ? 'en' : 'sk');
  if (ctx.local) url.searchParams.set('book', ctx.s.book);
  if (ctx.view === 'plan') url.searchParams.delete('view');
  else url.searchParams.set('view', ctx.view);
  if (url.href !== location.href) history.replaceState(null, '', url);
  document.title = 'Výjazd · ' + viewLabel(ctx.view);
}
function resize() {
  if (embedded) {
    const value = Math.ceil(app.getBoundingClientRect().height);
    window.parent.postMessage({ kind: 'lab-height', value: Math.max(300, value) }, location.origin);
  }
}
if (embedded) document.documentElement.classList.add('embedded');
new ResizeObserver(resize).observe(app);

function idFor(el = document.activeElement) {
  if (!el) return '';
  if (el.id && el.matches('[data-shift],#drive-cap')) return '#' + el.id;
  if (el.dataset.input) return `[data-input="${el.dataset.input}"]`;
  if (el.dataset.change) return `[data-change="${el.dataset.change}"]`;
  if (el.dataset.cmd)
    return ['cmd', 'id', 'to']
      .map((k) => (el.dataset[k] ? `[data-${k}="${el.dataset[k]}"]` : ''))
      .join('');
  if (el.matches('button[type=submit]')) return 'button[type=submit]';
  return '';
}
function focus(el, scroll = false) {
  if (!el) return;
  el.focus({ preventScroll: !scroll });
}
function refreshLayout(target = '', keep = true) {
  const saved = {};
  const active = document.activeElement;
  const selector = target || idFor(active);
  const caret = active?.matches('input[type=search]') ? active.selectionStart : null;
  if (keep) {
    for (const cls of [
      '.slips',
      '.gantt',
      '.queue',
      '.scroll-table',
      '.inspector',
      '.mast nav',
      '.matrix-list',
    ]) {
      const el = $(cls, app);
      if (el) saved[cls] = [el.scrollLeft, el.scrollTop];
    }
  }
  app.innerHTML = renderPage(ctx);
  remember();
  for (const [cls, xy] of Object.entries(saved)) $(cls, app)?.scrollTo(...xy);
  if (selector && !modal.open) {
    const el = $(selector, app);
    focus(el);
    if (el?.matches('input[type=search]') && caret != null) el.setSelectionRange(caret, caret);
  }
  const activeTab = $('nav [aria-current]', app);
  if (activeTab) {
    const nav = activeTab.parentElement;
    const x = activeTab.getBoundingClientRect().x - nav.getBoundingClientRect().x;
    if (x < 0 || x + activeTab.offsetWidth > nav.clientWidth) nav.scrollLeft += x;
  }
}
function bringSlotIntoView() {
  const strip = $('.gantt', app);
  const slot = $('.ghost,.bar-current', app);
  if (!strip || !slot || strip.scrollWidth <= strip.clientWidth) return;
  const aside = $('.time-axis>span', strip).offsetWidth;
  const xy = slot.getBoundingClientRect();
  const panel = strip.getBoundingClientRect();
  strip.scrollLeft += xy.x - panel.left - aside - (strip.clientWidth - aside - xy.width) / 2;
}
function closeSheet(restore = true) {
  if (!modal.open) return;
  modal.close();
  modal.innerHTML = '';
  modal.removeAttribute('data-kind');
  mode = null;
  if (restore && backTo) focus($(backTo, app));
}
function notify(text, bad = false) {
  const el = bad ? $('#banner') : $('#toast');
  clearTimeout(noticeTimeout);
  $('#toast').replaceChildren();
  $('#banner').replaceChildren();
  if (bad && modal.open) {
    $('#form-error', modal).innerHTML = icon('warning') + `<span>${text}</span>`;
    return;
  }
  el.innerHTML = icon(bad ? 'warning' : 'tick') + `<span>${text}</span>`;
  noticeTimeout = setTimeout(() => el.replaceChildren(), bad ? 6400 : 2800);
}
function fitSheet() {
  if (!embedded || !modal.open || !window.frameElement) return;
  // The embedded document can be much taller than the containing viewport.
  // Centre the dialog in the currently visible section of the same-origin frame.
  const frame = window.frameElement.getBoundingClientRect();
  const top = Math.max(0, Math.min(innerHeight, -frame.top));
  const bottom = Math.max(0, Math.min(innerHeight, frame.bottom - parent.innerHeight));
  const room = innerHeight - top - bottom;
  if (room < 275) {
    modal.style.removeProperty('--above');
    modal.style.removeProperty('--below');
    return;
  }
  modal.style.setProperty('--above', Math.ceil(top) + 'px');
  modal.style.setProperty('--below', Math.ceil(bottom) + 'px');
}
if (embedded && window.frameElement) {
  parent.addEventListener('scroll', fitSheet, { passive: true, capture: true });
  parent.addEventListener('resize', fitSheet, { passive: true });
  window.addEventListener(
    'pagehide',
    () => {
      parent.removeEventListener('scroll', fitSheet, true);
      parent.removeEventListener('resize', fitSheet);
    },
    { once: true },
  );
}
function drawSheet(kind, id = 0, maintain = false) {
  const started = modal.open;
  const offset = maintain ? $('.sheet-inner', modal)?.scrollTop || 0 : 0;
  const selector = maintain ? idFor() : '';
  if (!started) backTo = idFor();
  mode = { kind, id };
  modal.dataset.kind = kind;
  modal.innerHTML = dialogContent(ctx, kind, id);
  const form = $('form', modal);
  feedback(ctx, form);
  movementSummary(ctx, form);
  sketch(ctx, form);
  if (!started) modal.showModal();
  fitSheet();
  $('.sheet-inner', modal).scrollTop = offset;
  focus((selector && $(selector, modal)) || $('#modal-heading'));
}
modal.addEventListener('cancel', (e) => {
  e.preventDefault();
  if (!ctx.busy) closeSheet();
});
function selected(id, draft = null, focusTo = '') {
  selectJob(id, draft);
  refreshLayout(focusTo);
  bringSlotIntoView();
  const ticket = $('.ticket.selected');
  if (ticket) {
    const list = ticket.parentElement;
    const rect = ticket.getBoundingClientRect(),
      box = list.getBoundingClientRect();
    if (rect.left < box.left || rect.right > box.right) list.scrollLeft += rect.left - box.left;
    if (rect.top < box.top || rect.bottom > box.bottom) list.scrollTop += rect.top - box.top;
  }
}
function view(k, id = 0, job = 0) {
  closeSheet(false);
  filters();
  if (job) ctx.historyId = job;
  ctx.view = k;
  if (id) selectJob(id);
  refreshLayout(`nav [data-to="${k}"]`, false);
  if (!embedded) window.scrollTo(0, 0);
}

function moveDateTo(day) {
  const sample = ctx.s.book === 'sample';
  if (
    day < (sample ? ctx.s.base : '2000-01-01') ||
    day > (sample ? moveDate(ctx.s.base, ctx.cat.days - 1) : '2099-12-31')
  )
    return;
  ctx.date = day;
  ctx.page = 0;
  ctx.search = '';
  ctx.list = 'waiting';
  ctx.allDays = false;
  selectJob(0);
  refreshLayout('', false);
  notify(daystring(day));
}

async function commit(task) {
  if (ctx.busy) return;
  ctx.busy = true;
  app.setAttribute('aria-busy', 'true');
  modal.setAttribute('aria-busy', 'true');
  try {
    await task();
  } catch (err) {
    if (err instanceof Issue && err.code === 'stale' && err.state) {
      const key = backTo;
      closeSheet(false);
      ctx.s = err.state;
      selectJob(ctx.current);
      refreshLayout(key);
    }
    const message =
      err instanceof Issue
        ? textFor(ctx, err.code, err.detail, readyJob(ctx))
        : textFor(ctx, 'unavailable');
    notify(message, true);
    if (!(err instanceof Issue) && !(err instanceof TypeError) && err?.name !== 'AbortError')
      console.error(err);
  } finally {
    app.removeAttribute('aria-busy');
    modal.removeAttribute('aria-busy');
    ctx.busy = false;
  }
}
function act(command) {
  return commit(async () => {
    const state = await api.update(ctx.s, command);
    const { op } = command;
    const record = state.events.at(-1);
    const job = record.job && find(state.jobs, record.job);
    const previous = mode;
    const target = modal.open ? backTo : idFor();
    closeSheet(false);
    if (op === 'shift') sealBatch(ctx, state);
    ctx.s = state;
    ctx.draft = null;
    if (op === 'new') {
      ctx.view = 'plan';
      ctx.search = '';
      ctx.list = 'waiting';
    }
    if (op === 'new_item') {
      ctx.item = state.items.at(-1).id;
      ctx.query = '';
      ctx.low = false;
    }
    if (op === 'new_crew') ctx.query = '';
    if (op === 'stock') ctx.item = command.item;
    if (job && ctx.view === 'plan') selectJob(job.id);
    const follow =
      job && ctx.view === 'plan'
        ? {
            plan: '[data-cmd=depart]',
            depart: '[data-cmd=begin]',
            begin: '[data-cmd=finish]',
            finish: '[data-cmd=history-job]',
            defer: '.assign select',
            new: '.assign select',
            release: '.assign select',
          }[op]
        : null;
    refreshLayout(
      op === 'shift' ? '.settled [data-cmd=shift-reset]' : follow || target,
      op !== 'new',
    );
    if (op === 'shift') $('.settled')?.scrollIntoView({ block: 'nearest' });
    if (job) bringSlotIntoView();
    if (ctx.view === 'plan' && op === 'new' && !embedded) window.scrollTo(0, 0);
    if (previous?.kind === 'detail' && job && ctx.view !== 'plan') drawSheet('detail', job.id);
    else if (job && !modal.open && document.activeElement === document.body)
      focus($('.inspector button'));
    notify(job ? jobId(job.id) + ' · ' + eventName(op) + ' · ' + status(job.state) : eventName(op));
  });
}
async function reload(book) {
  return commit(async () => {
    const s = await api.read(ctx.s, book);
    closeSheet(false);
    if (book) reset(s);
    else {
      ctx.s = s;
      selectJob(ctx.current);
    }
    refreshLayout(book ? '[data-cmd=books]' : '', !book);
    notify(t('Kniha je aktuálna', 'Book refreshed'));
  });
}
function showReport(command, id) {
  closeSheet();
  printed.innerHTML = report(ctx, command, id);
  window.print();
}
window.addEventListener('beforeprint', () => {
  if (ctx.s && !printed.firstChild) {
    if (pendingLimit()) {
      printed.innerHTML =
        '<article><h1>' +
        t('Najprv použi nový limit pre B.', 'Apply the new cap for B first.') +
        '</h1></article>';
      return;
    }
    const kind =
      mode?.kind === 'shift-diff'
        ? 'print-diff'
        : ctx.view === 'shift'
          ? 'print-shift'
          : 'print-day';
    printed.innerHTML = report(ctx, kind);
  }
});
window.addEventListener('afterprint', () => printed.replaceChildren());
const laneClick = linkRoster(app, ctx, selected, act, notify);

function rows(el, drop, edge) {
  const form = el.closest('form');
  const attr = edge ? 'data-link' : 'data-entry';
  const holder = $(edge ? '[data-links]' : '[data-lines]', form);
  if (drop) {
    el.closest('[' + attr + ']').remove();
    focus($(edge ? '[data-cmd=add-link]' : '[data-cmd=add-line]', form));
  } else {
    const taken = Array.from(holder.querySelectorAll('select')).map((v) => +v.value);
    const source = edge ? ctx.s.stops : ctx.s.items;
    const item = source.find((i) => !taken.includes(i.id));
    if (!item) return;
    holder.insertAdjacentHTML('beforeend', edge ? linkLine(ctx, item.id) : line(ctx, item.id));
    focus($('select', holder.lastElementChild), true);
  }
  feedback(ctx, form);
  sketch(ctx, form);
}
function draftPlan(next) {
  if (modal.open) {
    ctx.draft = next;
    drawSheet('detail', next.id, true);
  } else selected(next.id, next);
}
function plot(grid, e) {
  const b = grid.getBoundingClientRect();
  const form = grid.closest('form');
  form.elements.x.value = Math.max(
    40,
    Math.min(680, Math.round(((e.clientX - b.left) / b.width) * 720)),
  );
  form.elements.y.value = Math.max(
    40,
    Math.min(440, Math.round(((e.clientY - b.top) / b.height) * 480)),
  );
  sketch(ctx, form);
}
function refreshBatch(action, id, target = '') {
  if (ctx.view !== 'shift' || ctx.busy) return;
  editBatch(ctx, action, id);
  refreshLayout(target);
  const el = document.activeElement;
  if (action === 'page' || action === 'reset') {
    const list = $('.matrix-list');
    if (list) list.scrollTop = 0;
  }
  if (action === 'focus') {
    const row = $('.matrix-row.on');
    const list = $('.matrix-list');
    if (row && list) {
      const r = row.getBoundingClientRect(),
        l = list.getBoundingClientRect();
      if (r.bottom > l.bottom) list.scrollTop += r.bottom - l.bottom;
      if (r.top < l.top) list.scrollTop -= l.top - r.top;
    }
  }
  const caseFile = $('.case-file');
  if (caseFile) caseFile.scrollTop = 0;
  if (target && el && el !== document.body)
    el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  $('#shift-status').textContent =
    action === 'focus' || action === 'crew' ? $('.case-file')?.innerText || '' : planStatus(ctx);
}
function pendingLimit() {
  const input = $('#drive-cap');
  if (!input || ctx.view !== 'shift') return false;
  return !input.checkValidity() || input.valueAsNumber !== ctx.batch.cap;
}
function discardLimit() {
  if (ctx.busy || ctx.view !== 'shift' || ctx.batch?.saved) return;
  const input = $('#drive-cap');
  if (!input) return;
  input.value = String(ctx.batch.cap);
  ctx.batch.input = null;
  input.form.classList.remove('pending');
  $('#applied-cap').hidden = true;
  input.removeAttribute('aria-describedby');
  focus(input, true);
  $('#shift-status').textContent =
    t('Platný limit B +', 'Current cap B +') + ctx.batch.cap + ' min';
}
function applyLimit(form) {
  if (ctx.busy || ctx.view !== 'shift' || !form?.reportValidity()) return;
  refreshBatch('cap', form.elements.cap.valueAsNumber, '#mode-2');
}
document.addEventListener('click', (event) => {
  if (ctx.busy) return;
  const grid = event.target.closest('[data-grid]');
  if (grid) return plot(grid, event);
  const el = event.target.closest('[data-cmd]');
  if (!el || el.disabled) return;
  const { cmd, to } = el.dataset,
    id = Number(el.dataset.id || 0);
  switch (cmd) {
    case 'shift-alert':
      return refreshBatch('focus', id, '.decision');
    case 'shift-page':
      return refreshBatch('page', id, '.matrix-list');
    case 'shift-clear':
      return refreshBatch('clear', 0, '[data-cmd=shift-select]');
    case 'shift-select':
      return refreshBatch('select', 0, '[data-cmd=shift-clear]');
    case 'shift-reset':
      return refreshBatch('reset', 0, '#mode-1');
    case 'shift-discard':
      return discardLimit();
    case 'shift-cap':
      return refreshBatch('cap', id, '#mode-2');
    case 'shift-focus':
    case 'shift-step':
    case 'shift-pin':
    case 'shift-bar': {
      const wasOpen = modal.open;
      if (wasOpen) closeSheet(false);
      return refreshBatch(
        'focus',
        id,
        wasOpen || cmd === 'shift-step' || (cmd === 'shift-bar' && innerWidth <= 845)
          ? '.decision'
          : '',
      );
    }
    case 'shift-crew':
      return refreshBatch('crew', id, innerWidth <= 845 ? '.decision' : '');
    case 'shift-map':
    case 'shift-rules':
      return drawSheet(cmd);
    case 'shift-write':
      if (
        mode?.kind === 'shift-check' &&
        ctx.batch?.source === ctx.s &&
        !ctx.batch.saved &&
        mode.command
      )
        return act(mode.command);
      return;
    case 'shift-trade':
    case 'shift-restore':
    case 'shift-diff':
    case 'print-diff':
    case 'shift-check':
    case 'shift-csv':
    case 'print-shift':
      if (pendingLimit()) {
        focus($('#drive-cap'), true);
        return notify(t('Najprv použi nový limit pre B.', 'Apply the new cap for B first.'), true);
      }
      if (cmd === 'shift-trade') return refreshBatch('trade', id, '[data-cmd=shift-restore]');
      if (cmd === 'shift-restore') return refreshBatch('restore', 0, '.decision');
      if (cmd === 'shift-diff') return drawSheet(cmd);
      if (cmd === 'print-diff') return showReport(cmd, 0);
      if (cmd === 'shift-csv') return exportShift(ctx);
      if (cmd === 'print-shift') return showReport(cmd, 0);
      if (!ctx.batch?.saved && selectedPlan(ctx).command) {
        drawSheet('shift-check');
        mode.command = selectedPlan(ctx).command;
      }
      return;
    case 'retry':
      return location.reload();
    case 'switch':
      return reload(to);
    case 'refresh':
      return reload();
    case 'lang':
      ctx.en = !ctx.en;
      changeLanguage();
      return refreshLayout();
    case 'view':
      return view(to);
    case 'view-crews':
      return view('crews');
    case 'base-day':
      return moveDateTo(ctx.firstDay);
    case 'prev-day':
      return moveDateTo(moveDate(ctx.date, -1));
    case 'next-day':
      return moveDateTo(moveDate(ctx.date, 1));
    case 'new':
    case 'replenish':
    case 'slots':
    case 'books':
    case 'help':
    case 'map':
    case 'detail':
    case 'crew':
    case 'crew-new':
    case 'site-new':
    case 'item-new':
    case 'parts':
    case 'window':
    case 'finish':
    case 'defer':
      return drawSheet(cmd, id);
    case 'close':
      return closeSheet();
    case 'stock-for':
      drawSheet('stock', id);
      if (el.dataset.qty) $('[name=qty]', modal).value = el.dataset.qty;
      return;
    case 'csv-buy':
      return exportBuyList(ctx);
    case 'pick-slot': {
      closeSheet(false);
      if (ctx.view !== 'plan') view('plan', id);
      return selected(
        id,
        { id, crew: +el.dataset.crew, at: +el.dataset.at, editing: true },
        '.assign select',
      );
    }
    case 'backup':
      return commit(async () => {
        const blob = await api.backup(ctx.s);
        download(blob, `Vyjazd-${ctx.s.book}-r${ctx.s.rev}.sqlite3`);
        closeSheet();
        notify(t('Záloha je pripravená na stiahnutie', 'Backup ready to download'));
      });
    case 'print-job':
    case 'print-day':
    case 'print-crew':
      return showReport(cmd, id);
    case 'waiting':
    case 'all':
      ctx.list = cmd;
      return refreshLayout('', false);
    case 'search':
      ctx.searchOpen = !ctx.searchOpen;
      ctx.search = '';
      return refreshLayout(ctx.searchOpen ? '[data-input=queue]' : '[data-cmd=search]');
    case 'pick':
      return selected(id);
    case 'pin':
    case 'job':
    case 'pick-step':
      if (ctx.view !== 'plan') return view('plan', id);
      closeSheet(false);
      return selected(id, null, cmd === 'pick-step' ? '.inspector .main' : idFor(el));
    case 'lane':
      return laneClick(el, event.clientX);
    case 'adjust': {
      const j = find(ctx.s.jobs, id);
      return draftPlan({ id, crew: j.crew, at: j.at, editing: true });
    }
    case 'suggest':
      return draftPlan({ id, crew: +el.dataset.crew, at: +el.dataset.at, editing: true });
    case 'begin':
    case 'depart':
    case 'release':
      return act({ op: cmd, id });
    case 'absence':
      return act({ op: cmd, date: ctx.date, crew: id, off: !absent(ctx.s, id, ctx.date) });
    case 'drop-line':
    case 'drop-link':
    case 'add-line':
    case 'add-link':
      return rows(el, cmd.startsWith('drop'), cmd.endsWith('link'));
    case 'item':
      ctx.item = id;
      ctx.moreMoves = false;
      refreshLayout();
      if (innerWidth < 900 && !embedded)
        $('.stock-layout aside')?.scrollIntoView({ block: 'nearest' });
      return;
    case 'moves':
      ctx.moreMoves = !ctx.moreMoves;
      return refreshLayout();
    case 'history-job':
      return view('history', 0, id);
    case 'history-all':
      return view('history');
    case 'csv':
    case 'csv-moves':
      return exportCSV(ctx, id);
    case 'prev-page':
    case 'next-page':
      ctx.page = Math.max(0, ctx.page + (cmd === 'prev-page' ? -1 : 1));
      refreshLayout('', false);
      if (!embedded) window.scrollTo(0, 0);
  }
});

document.addEventListener('submit', (e) => {
  e.preventDefault();
  if (e.target.hasAttribute('data-limit')) return applyLimit(e.target);
  if (!ctx.busy && e.target.checkValidity()) act(asCommand(ctx, e.target));
});
document.addEventListener('change', (e) => {
  const el = e.target;
  if (ctx.busy || !el.matches('select,input')) return;
  const { value, form } = el;
  if (el.dataset.shift) return refreshBatch(el.dataset.shift, Number(el.dataset.id || value));
  switch (el.dataset.change) {
    case 'date':
      if (el.checkValidity()) moveDateTo(value);
      else {
        el.value = ctx.date;
        notify(textFor(ctx, 'date'), true);
      }
      return;
    case 'crew':
    case 'time': {
      const { id, crew, at } = asCommand(ctx, form);
      return draftPlan({ id, crew, at, editing: true });
    }
    case 'stage':
      ctx.stage = value;
      break;
    case 'crew-filter':
      ctx.crewFilter = +value;
      break;
    case 'days':
      ctx.allDays = el.checked;
      break;
    case 'low':
      ctx.low = el.checked;
      break;
    case 'issue': {
      const issue = find(ctx.cat.issues, value);
      form.elements.duration.value = issue.duration;
      if (ctx.s.book === 'sample')
        $('[data-lines]', form).innerHTML = issue.parts.map((p) => line(ctx, ...p)).join('');
      return feedback(ctx, form);
    }
    default:
      return;
  }
  ctx.page = 0;
  refreshLayout('', false);
});
document.addEventListener('input', (e) => {
  const el = e.target;
  if (ctx.busy) return;
  if (el.id === 'drive-cap') {
    const pending = pendingLimit();
    if (ctx.batch) ctx.batch.input = pending ? el.value : null;
    el.form.classList.toggle('pending', pending);
    $('#applied-cap').hidden = !pending;
    if (pending) el.setAttribute('aria-describedby', 'applied-cap');
    else el.removeAttribute('aria-describedby');
    return;
  }
  if (el.dataset.input) {
    if (el.dataset.input === 'queue') ctx.search = el.value;
    else {
      ctx.query = el.value;
      ctx.page = 0;
    }
    refreshLayout();
  } else if (modal.open) {
    $('#form-error', modal).replaceChildren();
    const form = el.form;
    feedback(ctx, form);
    movementSummary(ctx, form);
    sketch(ctx, form);
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modal.open && e.target.id === 'drive-cap' && pendingLimit()) {
    e.preventDefault();
    return discardLimit();
  }
  if (e.key === 'Escape' && !modal.open && ctx.searchOpen && ctx.view === 'plan') {
    ctx.searchOpen = false;
    ctx.search = '';
    refreshLayout('[data-cmd=search]');
  }
});
changeLanguage();
try {
  api = await connect();
  Object.assign(ctx, { cat: api.cat, limit: api.limit, local: api.local, sandbox: api.sandbox });
  const book = ctx.local && query.get('book') === 'own' ? 'own' : 'sample';
  reset(await api.read(null, book), query.get('view') || 'plan');
  refreshLayout();
  bringSlotIntoView();
  document.body.dataset.ready = 'true';
} catch (error) {
  app.innerHTML = failure();
  if (!(error instanceof Issue) && !(error instanceof TypeError)) console.error(error);
}
resize();
