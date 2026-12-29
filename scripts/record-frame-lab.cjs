// Start the local production server, then run node scripts/record-frame-lab.cjs NEW_DIR.
// A recording uses interval 1. Example: node scripts/record-frame-lab.cjs take-1 1 en
// The full cut is 48 s. Use a larger interval to check the stops and assertions.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const base = 'http://127.0.0.1:8793/',
  folder = path.resolve(process.argv[2]);
const fps = 24,
  seconds = 48,
  skip = Number(process.argv[3] || 1);
const lang = process.argv[4] || 'sk';
assert(['en', 'sk'].includes(lang));
assert(Number.isSafeInteger(skip) && skip > 0);
const address = base + '?p=frame' + (lang === 'en' ? '&lang=en' : '');
const local = (v) => v.replace('.', lang === 'sk' ? ',' : '.');
fs.mkdirSync(folder, { recursive: true });
assert.equal(fs.readdirSync(folder).length, 0);
function put(name, data) {
  const filename = path.join(folder, name);
  fs.writeFileSync(filename, data, { flag: 'wx' });
  assert.deepEqual(fs.readFileSync(filename), Buffer.from(data));
}
async function record(browser) {
  const p = await browser.newPage({
    viewport: { width: 1440, height: 2270 },
    deviceScaleFactor: 1.35,
  });
  const faults = [],
    actions = [],
    start = Date.now();
  p.on('pageerror', (e) => faults.push(e.message));
  p.on('response', (r) => {
    if (r.status() >= 400) faults.push([new URL(r.url()).pathname, r.status()]);
  });
  await p.route('**/*', (r) =>
    r.request().url().startsWith(base) && r.request().method() === 'GET' ? r.continue() : r.abort(),
  );
  const cdp = await p.context().newCDPSession(p);
  p.setDefaultTimeout(10500);
  await p.clock.install({ time: new Date(start) });
  await p.goto(address, { waitUntil: 'networkidle' });
  await p.locator('[data-ready=yes] .measureDesk').waitFor();
  await p.evaluate(() => document.fonts.ready);
  await p.clock.pauseAt(new Date(Math.max(start + 6200, Date.now() + 1500)));
  const root = p.locator('.measureDesk');
  const find = (s) => p.locator(s);
  const center = async (locator, fx = 0.5, fy = 0.5) => {
    const rect = await locator.boundingBox();
    assert.ok(rect);
    return { x: rect.x + rect.width * fx, y: rect.y + rect.height * fy };
  };
  const click = async (locator) => {
    const { x, y } = await center(locator);
    await p.mouse.click(x, y);
  };
  async function still(name, pad = 0, limit = 0, top = 0) {
    const b = await root.boundingBox();
    const clip = {
      x: Math.round(b.x - pad),
      y: Math.round(b.y - pad + top),
      width: b.width + 2 * pad,
      height: Math.round(limit || b.height + 2 * pad),
      scale: 1,
    };
    assert.equal(b.width, 1080);
    assert.ok(clip.y >= 0 && clip.y + clip.height <= 2270);
    const img = await cdp.send('Page.captureScreenshot', {
      format: 'png',
      fromSurface: true,
      clip,
    });
    put(name + '.png', Buffer.from(img.data, 'base64'));
  }
  async function section(name, from, through) {
    const b = await root.boundingBox();
    const first = from && (await find(from).boundingBox());
    const last = through && (await find(through).boundingBox());
    const top = first ? Math.max(0, Math.floor(first.y - b.y - 10)) : 0;
    const end = last ? Math.ceil(last.y + last.height - b.y + 10) : b.height;
    return still(name, 0, end - top, top);
  }
  const jobs = new Map(),
    add = (sec, label, fn) => {
      const at = Math.round(fps * sec);
      assert.ok(!jobs.has(at));
      jobs.set(at, async () => {
        await fn();
        actions.push([at, label]);
      });
    };
  const press = (sec, label, selector, index = 0) =>
    add(sec, label, () => click(find(selector).nth(index)));
  const slider = find('.readTrace input');
  const verify = async (step, letter = 'a') => {
    await find('.tracePhoto img[src="/timings/snap/' + letter + '-' + step + '.webp"]').evaluate(
      (img) => img.decode(),
    );
    assert.equal(await slider.inputValue(), String(step));
  };
  const field = (index, key) =>
    find('.benchFilters select').nth(index).selectOption(key, { force: true });
  add(0.35, 'medians', () => still('median'));
  add(0.7, 'frame time', async () => {
    assert.match(await find('.reading h3').innerText(), /42[,.]2/);
    assert.deepEqual(
      await find('.runRow b').allTextContents(),
      ['3.257', '2.290', '3.708'].map((v) => local(v) + ' ms'),
    );
  });
  press(1.42, 'run 1', '.runPicks button', 1);
  press(2.71, 'five runs', '.runPicks button');
  add(3.75, 'GPU times', () => field(2, 'g'));
  add(4.31, 'inspect detail', async () => {
    assert.match(await find('.reading h3').innerText(), /17[,.]8/);
    assert.deepEqual(
      await find('.runRow b').allTextContents(),
      ['1.274', '1.551', '3.406'].map((v) => local(v) + ' ms'),
    );
  });
  press(5.42, 'select run two', '.runPicks button', 2);
  press(6.14, 'show five means', '.benchBody summary');
  add(8.7, 'verify median ranks', async () => {
    const ledger = find('.benchBody .geometryLedger');
    assert.equal(new URL(p.url()).searchParams.get('point'), 'S1.1080.gpu.2');
    assert.deepEqual(
      await ledger.locator('tbody td strong').allTextContents(),
      ['3.406', '1.274', '1.551'].map(local),
    );
    assert.deepEqual(
      await ledger.locator('tfoot td').allTextContents(),
      ['1.274', '1.551', '3.406'].map(local),
    );
    await section('ledger', '.reading', '.benchBody .geometryLedger');
  });
  press(14.55, 'hide five means', '.benchBody summary');
  press(14.9, 'back to medians', '.runPicks button');
  press(15.42, 'leaf cards', '.scenarioMatrix button', 7);
  add(16.48, 'foliage', async () => {
    assert.equal(new URL(p.url()).searchParams.get('point'), 'S4.1440.gpu');
    assert.match(await find('.reading h3').innerText(), /25[,.]6/);
    await still('gpu');
  });
  add(18.7, 'Protisvit', async () => {
    await click(find('.benchModes button').nth(1));
    await verify(248);
  });
  add(18.8, 'exposure', () => verify(248));
  add(19.46, 'atrium', () => section('cover', null, '.cursorStrip'));
  add(21.12, 'advance', async () => {
    await slider.press(']');
    await verify(251);
  });
  add(22.65, 'impact', async () => {
    await slider.press(']');
    await verify(267);
  });
  add(23.9, 'GPU', () => find('.optionalTrack select').selectOption('gpu', { force: true }));
  add(24.62, 'impact timing', () => section('impact', '.traceInputs', '.traceCommands'));
  press(25.45, 'no captures', '.runSlots button', 1);
  press(26.55, 'with captures', '.runSlots button', 0);
  add(27.15, 'full capture', () => slider.press('0'));
  add(27.95, 'all frames', () => section('route', null, '.traceStats'));
  add(28.85, 'room three', async () => {
    await find('.traceInputs select').first().selectOption('2', { force: true });
    await verify(779);
  });
  add(29.74, 'entry', async () => {
    await slider.press(']');
    await verify(804);
  });
  add(30.87, 'winter garden', async () => {
    await slider.press(']');
    await verify(838);
  });
  add(32, 'second pair', async () => {
    await click(find('.benchHero .runPicks button').nth(1));
    await verify(838, 'b');
  });
  add(32.35, 'same position', () => verify(838, 'b'));
  add(33.22, 'compare', () => section('garden', null, '.traceCommands'));
  add(34.18, 'room six', async () => {
    await find('.traceInputs select').first().selectOption('5', { force: true });
    await verify(2441, 'b');
  });
  for (const [stamp, step] of [
    [34.92, 2466],
    [35.69, 2504],
    [36.46, 2516],
  ])
    add(stamp, 'step ' + step, async () => {
      await slider.press(']');
      await verify(step, 'b');
    });
  add(37.22, 'zoom', () => slider.press('+'));
  add(37.94, 'zoom closer', () => slider.press('+'));
  add(38.65, 'selected interval', () => section('dome', '.traceInputs', '.traceCommands'));
  press(41.6, 'episodes', '.deskIssues summary');
  add(42.22, 'ranked episodes', () => section('events', '.cursorStrip', null));
  add(43.7, 'open worst episode', async () => {
    await click(find('.deskIssues button').first());
    await verify(2466, 'b');
  });
  add(45.9, 'frame detail', async () => {
    assert.equal(await find('.pairTrace tbody tr').count(), 2);
    await section('detail', '.traceInputs', '.traceCommands');
  });
  // Smooth camera moves are simple crops within the real application.
  const moves = [
    [0, 0],
    [6.35, 0],
    [8.2, 484],
    [12.68, 484],
    [14.4, 0],
    [19, 0],
    [20.4, 110],
    [25.2, 110],
    [26.5, 0],
    [32.7, 0],
    [33.9, 95],
    [38.8, 95],
    [40.65, 550],
    [42.4, 550],
    [43.45, 740],
    [43.9, 740],
    [45.5, 115],
    [48, 115],
  ];
  function offset(time) {
    const i = moves.findIndex(([s]) => s >= time);
    if (i <= 0) return 0;
    const [s, a] = moves[i - 1],
      [e, b] = moves[i];
    const t = (time - s) / (e - s);
    return Math.round(a + (b - a) * t * t * (3 - 2 * t));
  }
  let previous = 0;
  for (let f = 0; f < seconds * fps; f++) {
    const now = Math.round((1000 * f) / fps);
    if (previous !== now) await p.clock.runFor(now - previous);
    previous = now;
    const op = jobs.get(f);
    if (op) await op();
    if (skip > 1 && f % skip && !op && f !== seconds * fps - 1) continue;
    const r = await root.boundingBox();
    const delta = offset(f / fps);
    const clip = {
      x: Math.round(r.x - 20),
      y: Math.round(r.y - 15 + delta),
      width: 1120,
      height: 840,
      scale: 1,
    };
    assert.equal(r.width, 1080);
    assert.ok(clip.y >= 0 && clip.y + 840 <= 2270);
    const raw = await cdp.send('Page.captureScreenshot', {
      format: 'jpeg',
      quality: 98,
      fromSurface: true,
      optimizeForSpeed: true,
      clip,
    });
    put('frame-' + String(f).padStart(4, '0') + '.jpg', Buffer.from(raw.data, 'base64'));
  }
  assert.deepEqual(faults, []);
  put('capture.json', JSON.stringify({ lang, fps, seconds, skip, actions, faults }, null, 2));
  console.log({ fps, seconds, actions: actions.length, skip });
  await p.close();
}
async function phone(browser) {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  await p.goto(address, { waitUntil: 'networkidle' });
  const root = p.locator('[data-ready=yes] .measureDesk');
  await root.waitFor();
  await p.evaluate(() => document.fonts.ready);
  put('phone.png', await root.screenshot());
  await p.locator('.benchModes button').nth(1).tap();
  await p.locator('.tracePhoto img').evaluate((a) => a.decode());
  await p.locator('.hop button').last().tap();
  await p.locator('.tracePhoto img[src$="a-251.webp"]').evaluate((a) => a.decode());
  put('phone-trace.png', await root.screenshot());
  await p.close();
}
(async () => {
  const browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
  try {
    await record(browser);
    await phone(browser);
  } finally {
    await browser.close();
  }
})();
