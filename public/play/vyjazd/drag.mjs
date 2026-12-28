import { preview, GRID } from './dispatch.mjs';
import { find, clock, jobId, readyJob, t, textFor } from './ui.mjs';

const slot = (el, x) => {
  const box = el.getBoundingClientRect();
  const raw = ((x - box.left) / box.width) * (GRID.end - GRID.start);
  return Math.max(
    GRID.start,
    Math.min(GRID.end - GRID.step, GRID.start + Math.round(raw / GRID.step) * GRID.step),
  );
};

export function linkRoster(app, ctx, choose, act, notify) {
  let active = 0,
    previewed = '';
  function clear() {
    const readout = app.querySelector('.drag-readout');
    if (readout) readout.hidden = true;
    app
      .querySelectorAll('.dropping,.moving')
      .forEach((el) => el.classList.remove('dropping', 'moving', 'blocked'));
    active = 0;
    previewed = '';
  }
  function proposal(e) {
    const lane = e.target.closest('.lane');
    if (!active || !lane) return null;
    const j = find(ctx.s.jobs, active);
    const crew = Number(lane.dataset.row);
    const at = slot(lane, e.clientX);
    const { error, detail } = preview(ctx.cat, ctx.s, j, crew, at);
    const reason = error
      ? textFor(ctx, error, detail, j)
      : j.crew === crew && j.at === at
        ? textFor(ctx, 'unchanged')
        : '';
    return { id: j.id, crew, at, reason, lane };
  }
  app.addEventListener('dragstart', (e) => {
    const row = e.target.closest('[draggable=true]');
    if (!row || ctx.busy) {
      e.preventDefault();
      return;
    }
    active = Number(row.dataset.id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', jobId(active));
    row.classList.add('moving');
  });
  app.addEventListener('dragend', clear);
  app.addEventListener('dragover', (e) => {
    const p = proposal(e);
    if (!p) {
      if (active) {
        app.querySelectorAll('.dropping').forEach((el) => el.classList.remove('dropping', 'blocked'));
        app.querySelector('.drag-readout').hidden = true;
        previewed = '';
      }
      return;
    }
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const { lane, at, id, crew, reason } = p;
    const readout = app.querySelector('.drag-readout');
    readout.style.left = Math.max(8, Math.min(innerWidth - 300, e.clientX - 25)) + 'px';
    readout.style.top = Math.max(8, e.clientY - 80) + 'px';
    const label = id + '-' + crew + '-' + at;
    if (label === previewed) return;
    previewed = label;
    app.querySelectorAll('.dropping').forEach((el) => el.classList.remove('dropping', 'blocked'));
    lane.classList.add('dropping');
    lane.classList.toggle('blocked', Boolean(reason));
    lane.style.setProperty('--pos', ((at - GRID.start) * 100) / (GRID.end - GRID.start) + '%');
    readout.hidden = false;
    readout.classList.toggle('blocked', !!reason);
    readout.innerHTML = `<b>${jobId(id)} · ${clock(at)}</b> ${reason || t('Zaradiť do plánu', 'Book job')}`;
  });
  app.addEventListener('drop', (e) => {
    const p = proposal(e);
    clear();
    if (!p) return;
    e.preventDefault();
    const { id, crew, at, reason } = p;
    if (reason) {
      choose(id, { id, crew, at, editing: true });
      notify(reason, true);
    } else act({ op: 'plan', id, crew, at });
  });
  return (lane, x) => {
    const j = readyJob(ctx);
    if (!j || !['waiting', 'planned'].includes(j.state)) {
      notify(
        t('Najprv vyber čakajúci alebo naplánovaný zásah.', 'Select a waiting or booked job first.'),
      );
      return;
    }
    choose(j.id, { id: j.id, crew: +lane.dataset.row, at: slot(lane, x), editing: true });
  };
}
