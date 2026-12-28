// Start the local production server, then run node scripts/record-frame-lab.cjs NEW_DIR.
// The optional second argument is a sampling interval for checks. A recording uses 1.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const base = 'http://127.0.0.1:8793/',
  folder = path.resolve(process.argv[2]);
const fps = 24,
  seconds = 36,
  skip = Number(process.argv[3] || 1);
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
  await p.goto(base + '?p=frame', { waitUntil: 'networkidle' });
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
  press(1.05, 'run 1', '.runPicks button', 1);
  press(1.74, 'run 4', '.runPicks button', 4);
  press(2.4, 'five runs', '.runPicks button');
  add(3.18, 'GPU times', () => field(2, 'g'));
  add(3.86, 'inspect detail', async () =>
    assert.match(await find('.reading h3').innerText(), /17,8/),
  );
  press(5.1, 'leaf cards', '.scenarioMatrix button', 7);
  add(5.65, 'foliage', () => still('gpu'));
  press(6.7, 'Protisvit', '.benchModes button', 1);
  add(6.8, 'exposure', () => verify(248));
  add(7.46, 'atrium', () => section('cover', null, '.cursorStrip'));
  add(9.12, 'advance', async () => {
    await slider.press(']');
    await verify(251);
  });
  add(10.65, 'impact', async () => {
    await slider.press(']');
    await verify(267);
  });
  add(11.9, 'GPU', () => find('.optionalTrack select').selectOption('gpu', { force: true }));
  add(12.62, 'impact timing', () => section('impact', '.traceInputs', '.traceCommands'));
  press(13.45, 'no captures', '.runSlots button', 1);
  press(14.55, 'with captures', '.runSlots button', 0);
  add(15.15, 'full capture', () => slider.press('0'));
  add(15.95, 'all frames', () => section('route', null, '.traceStats'));
  add(16.85, 'room three', async () => {
    await find('.traceInputs select').first().selectOption('2', { force: true });
    await verify(779);
  });
  add(17.74, 'entry', async () => {
    await slider.press(']');
    await verify(804);
  });
  add(18.87, 'winter garden', async () => {
    await slider.press(']');
    await verify(838);
  });
  press(20, 'second pair', '.benchHero .runPicks button', 1);
  add(20.35, 'same position', () => verify(838, 'b'));
  add(21.22, 'compare', () => section('garden', null, '.traceCommands'));
  add(22.18, 'room six', async () => {
    await find('.traceInputs select').first().selectOption('5', { force: true });
    await verify(2441, 'b');
  });
  for (const [stamp, step] of [
    [22.92, 2466],
    [23.69, 2504],
    [24.46, 2516],
  ])
    add(stamp, 'step ' + step, async () => {
      await slider.press(']');
      await verify(step, 'b');
    });
  add(25.22, 'zoom', () => slider.press('+'));
  add(25.94, 'zoom closer', () => slider.press('+'));
  add(26.65, 'selected interval', () => section('dome', '.traceInputs', '.traceCommands'));
  press(29.6, 'episodes', '.deskIssues summary');
  add(30.22, 'ranked episodes', () => section('events', '.cursorStrip', null));
  press(31.7, 'open worst episode', '.deskIssues button', 0);
  add(33.9, 'frame detail', async () => {
    assert.equal(await find('.pairTrace tbody tr').count(), 2);
    await section('detail', '.traceInputs', '.traceCommands');
  });
  // Smooth camera moves are simple crops within the real application.
  const moves = [
    [0, 0],
    [7, 0],
    [8.4, 110],
    [13.2, 110],
    [14.5, 0],
    [20.7, 0],
    [21.9, 95],
    [26.8, 95],
    [28.65, 550],
    [30.4, 550],
    [31.45, 740],
    [31.9, 740],
    [33.5, 115],
    [36, 115],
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
  put('capture.json', JSON.stringify({ fps, seconds, skip, actions, faults }, null, 2));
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
  await p.goto(base + '?p=frame&lang=en', { waitUntil: 'networkidle' });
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
