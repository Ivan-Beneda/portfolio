// Real browser sessions against the local production worker. No live network or direct state mutation.
const { chromium } = require('playwright'),
  fs = require('node:fs'),
  path = require('node:path');
const assert = require('node:assert/strict');
const [batch, stepArg = '1', ...names] = process.argv.slice(2);
assert.ok(
  batch &&
    names.every((name) => ['atlas-forge', 'montio-workflow', 'rezia', 'vyjazd'].includes(name)),
);
const step = Number(stepArg),
  origin = 'http://127.0.0.1:8793';
const rows = {
  'atlas-forge': [1504, 854, 20],
  rezia: [1552, 970, 18],
  vyjazd: [1536, 1076, 20],
  'montio-workflow': [1552, 1120, 24],
};
const delay = (t) => new Promise((resolve) => setTimeout(resolve, t));
function put(dir, name, data) {
  const full = path.join(dir, name);
  fs.writeFileSync(full, data, { flag: 'wx' });
  assert(fs.readFileSync(full).equals(Buffer.from(data)));
}
async function one(b, id) {
  const [width, height, seconds] = rows[id],
    dir = path.join(batch, id);
  fs.mkdirSync(dir, { recursive: true });
  assert.equal(fs.readdirSync(dir).length, 0);
  const realtime = id !== 'atlas-forge',
    fps = realtime ? 12 : 30;
  const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  try {
    p.setDefaultTimeout(7500);
    const faults = [],
      replies = [],
      trace = [];
    await p.route('**/*', (r) =>
      new URL(r.request().url()).origin === origin ? r.continue() : r.abort(),
    );
    p.on('pageerror', (e) => faults.push(e.message));
    p.on('response', (r) => {
      if (r.url().includes('/api/')) replies.push([r.request().method(), r.status()]);
      if (r.status() >= 400) faults.push([new URL(r.url()).pathname, r.status()]);
    });
    const url = origin + '/play/' + id + '/?lang=sk' + (id === 'atlas-forge' ? '&mode=clips' : '');
    const start = Date.now();
    if (!realtime) await p.clock.install({ time: new Date(start) });
    await p.goto(url, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.mouse.move(2, 2);
    const session = await p.context().newCDPSession(p);
    if (!realtime) await p.clock.pauseAt(new Date(Math.max(start + 6800, Date.now() + 1400)));
    const queue = [];
    function add(at, sel, op, wait = 0) {
      queue.push([Math.round(at * fps), sel, op, wait]);
    }
    const get = (s) => p.locator(s).first();
    const key = (at, sel, k = 'Enter', wait = 0) => add(at, sel, () => get(sel).press(k), wait);
    const send = (at, sel) => key(at, sel, 'Enter', 170);
    const check = (at, sel, value) =>
      add(at, sel, async () => assert.equal(await get(sel).inputValue(), value));
    const pick = (at, sel, value) => add(at, sel, () => get(sel).selectOption(value));
    const clip = (at, n) =>
      add(at, 'clip-' + n, () =>
        p
          .locator('#cut-catalog button')
          .nth(n - 1)
          .press('Enter'),
      );
    const state = (at, s) => add(at, s, async () => assert.ok(await get(s).isVisible(), s));
    if (id === 'atlas-forge') {
      check(0, '#cut-hold', '2');
      key(0.9, '#cut-longer');
      check(1.05, '#cut-hold', '3');
      key(2.2, '#cut-play');
      key(6.05, '#cut-play');
      key(6.75, '#cut-ghost');
      key(7.7, '#cut-next');
      key(8.35, '#cut-next');
      clip(9.5, 2);
      key(10.4, '#cut-matte');
      key(11.1, '#cut-play');
      key(14, '#cut-play');
      clip(14.55, 4);
      key(15.15, '#cut-play');
      key(17, '#cut-unity');
      state(17.25, '#cut-guide');
    } else if (id === 'vyjazd') {
      check(0.1, '[name=crew]', '2');
      check(0.2, '[name=at]', '570');
      send(1.9, '.assign button[type=submit]');
      send(4, '[data-cmd=depart][data-id="241"]');
      send(6, '[data-cmd=begin][data-id="241"]');
      key(8.25, '[data-cmd=finish][data-id="241"]');
      add(10.2, 'qty', () => get('form[data-form=finish] [name=qty]').fill('3'));
      send(12, 'dialog button[type=submit]');
      key(14.3, 'nav [data-to=stock]');
      key(16, '[data-cmd=item][data-id="5"]');
      add(17, 'stock', async () => {
        assert.match(await get('.ledger-lines').innerText(), /V–241/);
        assert.match(await get('.ledger-side .summary-row').innerText(), /11 m/);
      });
    } else if (id === 'rezia') {
      key(0.9, '[data-do=recover]');
      send(2.75, 'dialog[open] [type=submit]');
      send(4.5, '[data-do=arm]');
      [1, 2, 4, 8].forEach((value, i) =>
        send(5.5 + 0.68 * i, '[data-do=ack][data-value="' + value + '"]'),
      );
      send(8.85, '[data-do=go]');
      state(9.12, 'body[data-state=live]');
      add(13, 'Hold', () => p.keyboard.press('Control+Space'), 170);
      state(13.45, 'body[data-state=hold]');
      add(15.15, 'Resume', () => p.keyboard.press('Control+Space'), 170);
      state(15.5, 'body[data-state=live]');
    } else if (id === 'montio-workflow') {
      state(0, '#sync[data-state=ok]');
      key(1, '#network');
      key(1.95, '#new');
      pick(3, '#serial', '1005');
      pick(3.75, '#model', '2');
      pick(4.5, '#kind', 'sale');
      key(5.45, '#claim [type=submit]');
      key(6.7, '[data-create=start]');
      check(7.3, '#serial', '1005');
      key(8.3, '#claim [type=submit]');
      send(9.65, '#network');
      state(10.2, '#sync[data-state=ok]');
      key(11, '[data-role=review]');
      key(12.5, '#select-page', 'Space');
      key(13.5, '[data-action=approve]');
      send(15, '#confirm');
      key(16.6, '[data-role=cash]');
      key(17.65, '#select-page', 'Space');
      key(18.65, '[name=payment][value="3"]', 'Space');
      key(19.6, '#pay');
      send(21.3, '#confirm');
      state(22, '#batch-csv');
    }
    let previous = 0,
      index = 0,
      bounds = new Set();
    const dims = await p.evaluate(() => [
      innerWidth,
      innerHeight,
      document.body.scrollWidth,
      document.body.scrollHeight,
    ]);
    console.log(id, dims.join('/'));
    const wall = performance.now(),
      counters = [],
      drifts = [];
    for (let frame = 0; frame < seconds * fps; frame++) {
      const now = Math.round((1000 * frame) / fps);
      if (realtime) {
        const sleep = wall + now - performance.now();
        if (sleep > 0) await delay(sleep);
      } else if (now > previous) await p.clock.runFor(now - previous);
      previous = now;
      let changed = false;
      while (index < queue.length && queue[index][0] === frame) {
        const [f, sel, op, wait] = queue[index++];
        try {
          await op();
          if (wait) await delay(realtime ? 34 : wait);
        } catch (e) {
          throw Error(id + ' ' + f + ' ' + sel + ' ' + e.message.slice(0, 320));
        }
        trace.push([f, sel]);
        changed = true;
      }
      if (step !== 1 && frame % step !== 0 && frame !== seconds * fps - 1 && !changed) continue;
      if (realtime) drifts.push(Math.round(performance.now() - wall - now));
      if (id === 'rezia') {
        const label = await get('[data-counter]').innerText();
        if (!counters.length || counters.at(-1)[1] !== label) counters.push([frame, label]);
      }
      const dim = await p.evaluate(() => [
        scrollX,
        scrollY,
        document.body.scrollHeight,
        document.body.scrollWidth,
      ]);
      bounds.add(dim.join('x'));
      const r = await session.send('Page.captureScreenshot', {
        format: 'jpeg',
        quality: 98,
        fromSurface: true,
        optimizeForSpeed: true,
      });
      put(dir, 'frame-' + String(frame).padStart(4, '0') + '.jpg', Buffer.from(r.data, 'base64'));
    }
    assert.equal(index, queue.length);
    assert.deepEqual(faults, []);
    assert.ok(
      id === 'atlas-forge' || replies.some(([verb, status]) => verb === 'POST' && status === 200),
      JSON.stringify(replies),
    );
    const log = {
      id,
      width,
      height,
      seconds,
      fps,
      step,
      counters,
      drift: Math.max(0, ...drifts),
      bounds: [...bounds],
      replies,
      trace,
    };
    put(dir, 'capture.json', JSON.stringify(log, null, 2));
    console.log('PASS', id, log.bounds, log.replies.length, trace.length, log.drift, log.counters);
  } finally {
    await p.close();
  }
}
(async () => {
  let b = await chromium.launch({ channel: 'msedge', args: ['--disable-background-networking'] });
  try {
    for (let n of names.length ? names : Object.keys(rows)) {
      try {
        await one(b, n);
      } catch (e) {
        console.error(e.message.slice(0, 460));
        process.exitCode = 1;
      }
    }
  } finally {
    await b.close();
  }
})();
