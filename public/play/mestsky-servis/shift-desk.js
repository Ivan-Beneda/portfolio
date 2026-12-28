// UI-only state. Commit exactly one of the existing finite commands after
// review. No new browser storage, user text fields or network routes.
import { t, sk, csv } from './client.js';
import { badge, phases } from './data.js';
import { command, handover, sheetRows, shiftClock, shiftDay } from './shift.js';
import { paintShift, queueItems, suggested, pageSize, updateSearch } from './shift-view.js';

const fresh = () => ({
  mode: 'desk',
  filter: 'open',
  query: '',
  page: 0,
  day: null,
  choice: null,
  preview: null,
  offline: false,
  message: '',
  error: false,
  rules: false,
});
const ev = (op) => '[data-shift="' + op + '"]';
const when = (n) => shiftClock(n, sk);

export function createShift(root, ctx) {
  let model = fresh(),
    revision = -1,
    sending = false;
  const get = (q) => root.querySelector(q);
  const select = (q, scroll = true) => {
    const el = get(q);
    if (!el) return;
    el.focus({ preventScroll: true });
    if (scroll) el.scrollIntoView({ block: 'nearest' });
  };
  const message = (text = '', error = false) => {
    model.message = text;
    model.error = error;
  };
  const clear = () => {
    model.preview = null;
    if (!model.offline) message();
  };
  function refreshView(q, scroll = true) {
    if (!ctx.active()) return;
    ctx.draw();
    if (q) select(q, scroll);
  }
  function enter() {
    model = {
      ...fresh(),
      offline: model.offline,
      message: model.offline ? model.message : '',
      error: model.offline,
    };
    const c = ctx.ticket();
    if (c?.status === 4) model.filter = 'all';
    if (c) {
      const n = queueItems(ctx.city(), model).hits.findIndex((x) => x.c.id === c.id);
      model.page = Math.max(0, Math.floor(n / pageSize));
    }
  }
  function receive(next) {
    // An expired simulation can return to the first shift on a later read.
    if (model.day !== null && model.day > shiftDay(ctx.city().hour)) model.day = null;
    if (!sending && revision !== next && (model.preview || model.choice)) {
      message(
        t(
          'Stav sa zmenil v inom okne. Skontroluj nový stav a vyber krok znova.',
          'Another tab changed the case data. Review the current state and choose again.'
        ),
        true
      );
    } else if (model.offline && !sending) {
      message(
        t(
          'Spojenie obnovené. Skontroluj aktuálny stav.',
          'Connection restored. Review the current state.'
        )
      );
    } else if (!sending) message();
    revision = next;
    model.offline = false;
    model.preview = null;
    model.choice = null;
  }
  function failure(key, text) {
    model.preview = null;
    model.choice = null;
    model.offline = key === 'offline' || key === 'busy';
    message(text, true);
    if (ctx.active() && ctx.city()) refreshView('#sh-message');
  }
  function selectCase(id, reset = false) {
    const c = ctx.city().cases.find((x) => x.id === id);
    if (!c) return;
    clear();
    model.mode = 'desk';
    model.choice = null;
    if (reset) {
      model.filter = c.status === 4 ? 'all' : 'open';
      model.query = '';
      const n = queueItems(ctx.city(), model).hits.findIndex((x) => x.c.id === id);
      model.page = Math.max(0, Math.floor(n / pageSize));
    }
    ctx.select(id);
    refreshView('#sh-case');
  }
  function openPreview(op) {
    const city = ctx.city(),
      c = ctx.ticket();
    if (model.offline || ctx.busy()) return;
    const action = command(city, c, op, op === 'assign' ? suggested(city, c, model) : null);
    if (!action) return;
    model.preview = { action, revision, selected: c.id, op };
    message();
    refreshView('#sh-review');
  }
  const cancel = () => {
    const p = model.preview;
    clear();
    if (p) refreshView(ev('preview:' + p.op));
  };
  async function confirm() {
    if (sending || ctx.busy() || model.offline || !model.preview) return;
    const plan = model.preview,
      c = ctx.ticket(),
      city = ctx.city();
    const action = command(city, c, plan.op, { team: plan.action[2], hour: plan.action[3] });
    if (
      plan.selected !== c.id ||
      plan.revision !== revision ||
      !action ||
      !action.every((x, i) => x === plan.action[i])
    ) {
      failure(
        'changed',
        t(
          'Voľba už neplatí. Skontroluj údaje a vyber ju znova.',
          'That choice is no longer available. Review the details and choose again.'
        )
      );
      return;
    }
    sending = true;
    const button = get(ev('confirm'));
    button.disabled = true;
    button.textContent = t('Ukladám…', 'Saving…');
    let ok;
    try {
      ok = await ctx.send(...action);
    } finally {
      sending = false;
    }
    if (!ok || !ctx.active() || ctx.ticket()?.id !== c.id) return;
    const now = ctx.ticket();
    if (plan.op === 'tick')
      message(t('Modelový čas', 'Model clock') + ' · ' + when(ctx.city().hour));
    else
      message(
        badge(now.id) +
          ' · ' +
          (plan.op === 'reopen'
            ? t('Vrátené na opravu', 'Reopened for rework')
            : t(...phases[now.status]))
      );
    model.preview = null;
    model.choice = null;
    if (!queueItems(ctx.city(), model).hits.some((x) => x.c.id === c.id)) {
      model.query = '';
      model.filter = now.status === 4 ? 'all' : 'open';
    }
    const n = queueItems(ctx.city(), model).hits.findIndex((x) => x.c.id === c.id);
    model.page = Math.max(0, Math.floor(n / pageSize));
    refreshView('#sh-case');
  }
  async function refresh() {
    if (ctx.busy()) return;
    clear();
    model.choice = null;
    if (await ctx.read()) {
      model.offline = false;
      message(t('Stav podnetov je aktuálny.', 'Case data is up to date.'));
      refreshView('#sh-message');
    }
  }
  function changePage(step) {
    const { page, pages } = queueItems(ctx.city(), model);
    model.page = Math.min(pages - 1, Math.max(0, page + step));
    clear();
    refreshView('#sh-list-heading');
  }
  root.addEventListener('click', async (e) => {
    const el = e.target.closest('button[data-shift]');
    if (!el || el.disabled || sending || !ctx.active() || !ctx.city()) return;
    const [key, id] = el.dataset.shift.split(':');
    const c = ctx.ticket();
    switch (key) {
      case 'pick':
        selectCase(Number(id));
        break;
      case 'another':
      case 'handoffCase':
        selectCase(Number(id), true);
        break;
      case 'clear':
        clear();
        model.query = '';
        model.filter = 'all';
        model.page = 0;
        refreshView('#sh-list-heading');
        break;
      case 'detail':
        select('#sh-case');
        break;
      case 'queue':
        select('#sh-list-heading');
        break;
      case 'next':
        changePage(1);
        break;
      case 'prev':
        changePage(-1);
        break;
      case 'dispatch':
      case 'case':
        clear();
        ctx.detail(c.id, key === 'dispatch' ? 2 : 1);
        break;
      case 'map':
        clear();
        ctx.map(c.point);
        break;
      case 'preview':
        openPreview(id);
        break;
      case 'confirm':
        await confirm();
        break;
      case 'cancel':
        cancel();
        break;
      case 'refresh':
        await refresh();
        break;
      case 'handover':
        clear();
        model.choice = null;
        model.mode = 'handover';
        model.day = null;
        refreshView('#sh-top');
        break;
      case 'desk':
        clear();
        model.mode = 'desk';
        refreshView('#sh-top');
        break;
      case 'csv': {
        const city = ctx.city();
        const report = handover(city, model.day ?? shiftDay(city.hour));
        csv(
          'mestsky-servis-' + (sk ? 'zmena-' : 'shift-') + (report.day + 1) + '.csv',
          sheetRows(report, sk)
        );
        break;
      }
      case 'print':
        window.print();
        break;
    }
  });
  root.addEventListener('change', (e) => {
    const id = e.target.id,
      v = e.target.value;
    if (!ctx.active() || sending) return;
    if (id === 'sh-day') {
      const n = Number(v);
      if (!Number.isInteger(n) || n < 0 || n > shiftDay(ctx.city().hour)) return;
      model.day = n;
    } else if (id === 'sh-filter') {
      model.filter = v;
      model.page = 0;
    } else if (id === 'sh-slot') {
      const [team, hour] = v.split('-').map(Number);
      model.choice = { team, hour };
    } else return;
    clear();
    refreshView('#' + id, false);
  });
  root.addEventListener('input', (e) => {
    if (e.target.id !== 'sh-query' || !ctx.active() || sending || e.isComposing) return;
    clear();
    model.query = e.target.value;
    model.page = 0;
    updateSearch(root, ctx.city(), ctx.ticket(), model);
  });
  root.addEventListener('keydown', (e) => {
    if (!ctx.active() || sending || !ctx.city() || document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape' && model.preview) {
      e.preventDefault();
      cancel();
    } else if (e.key === 'Enter' && e.target.id === 'sh-query' && !e.isComposing) {
      e.preventDefault();
      const [item] = queueItems(ctx.city(), model).hits;
      if (item) selectCase(item.c.id);
    }
  });
  root.addEventListener(
    'toggle',
    (e) => {
      if (e.target.id === 'sh-rules') model.rules = e.target.open;
    },
    true
  );
  return {
    enter,
    receive,
    failure,
    view: () => paintShift(ctx.city(), ctx.ticket(), model),
  };
}
