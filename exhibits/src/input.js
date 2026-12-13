import { clamp, direction } from './catalog.js';

export function input(canvas, item, state, actions) {
  const pointers = new Map();
  let dragged = false, start;

  function pan(dx, dy) {
    const limit = Math.max(0, (state.zoom - 1) * .5);
    state.panX = clamp(state.panX + dx, -limit, limit);
    state.panY = clamp(state.panY + dy, -limit, limit);
    actions.draw();
  }
  function zoom(amount) {
    state.zoom = clamp(state.zoom * amount, .5, 5);
    pan(0, 0);
    actions.zoom();
  }
  function orbit(dx, dy) {
    const initial = direction(item.views[state.view], canvas.clientWidth / canvas.clientHeight).pitch;
    state.orbitX = (state.orbitX + dx) % 360;
    state.orbitY = clamp(state.orbitY + dy, -89.9 - initial, 89.9 - initial);
    actions.draw();
  }

  canvas.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toLowerCase();
    const arrows = {
      arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1],
    };
    if (Object.hasOwn(arrows, key)) {
      const [x, y] = arrows[key];
      if (event.shiftKey && state.zoom > 1) pan(x * .075, y * .075);
      else orbit(-x * 12, y * 9);
    } else if (['=', '+'].includes(key)) zoom(1.2);
    else if (['-', '_'].includes(key)) zoom(1 / 1.2);
    else if (key === 'home' || key === 'r') actions.reset();
    else if (key === 'w') actions.wire();
    else if (key === 'i') actions.info();
    else if (key === ' ') actions.play();
    else return;
    event.preventDefault();
  });

  // Wheel zoom is opt-in through focus. Scrolling over an inactive embedded
  // exhibit still moves the surrounding portfolio page.
  canvas.addEventListener('wheel', event => {
    if (document.activeElement !== canvas || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    const step = event.deltaMode === 1 ? 14 : event.deltaMode === 2 ? canvas.clientHeight : 1;
    zoom(Math.exp(-clamp(event.deltaY * step, -260, 260) * .0016));
  }, { passive: false });

  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0 || pointers.size >= 2) return;
    canvas.focus({ preventScroll: true });
    canvas.setPointerCapture(event.pointerId);
    if (!pointers.size) {
      start = event;
      dragged = false;
    } else dragged = true;
    pointers.set(event.pointerId, event);
    canvas.classList.add('engaged');
  });
  const gap = (one, two) => Math.hypot(one.clientX - two.clientX, one.clientY - two.clientY);
  canvas.addEventListener('pointermove', event => {
    let last = pointers.get(event.pointerId);
    if (!last) return;
    if (!dragged && gap(start, event) < 5) return;
    dragged = true;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const dx = event.clientX - last.clientX, dy = event.clientY - last.clientY;
    if (pointers.size === 2) {
      const other = [...pointers.values()].find(e => e.pointerId !== event.pointerId);
      zoom(Math.max(8, gap(event, other)) / Math.max(8, gap(last, other)));
      pan(.5 * dx / w, .5 * dy / h);
    } else if (event.shiftKey && state.zoom > 1) {
      pan(dx / w, dy / h);
    } else {
      const rate = 175 / Math.max(230, Math.min(w, h));
      orbit(-dx * rate, dy * rate);
    }
    pointers.set(event.pointerId, event);
  });
  function release(event) {
    if (!pointers.delete(event.pointerId)) return;
    if (!pointers.size) {
      canvas.classList.remove('engaged');
      if (!dragged && event.type === 'pointerup' && gap(start, event) < 5) {
        actions.inspect(event.clientX, event.clientY);
      }
    }
  }
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(name, release);
  }
  return zoom;
}
