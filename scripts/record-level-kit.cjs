// Start the local production server, then run node scripts/record-level-kit.cjs NEW_DIR.
// The optional second argument is a sampling interval for checks. A recording uses 1.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const base = process.env.QA_BASE || 'http://127.0.0.1:8793/',
  folder = path.resolve(process.argv[2]);
const fps = 24,
  seconds = 25,
  skip = Number(process.argv[3] || 1);
assert.ok(['127.0.0.1', 'localhost'].includes(new URL(base).hostname));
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
    r.request().url().startsWith(base) &&
    (r.request().method() === 'GET' ||
      (r.request().url() === base + 'api/arcade' && r.request().postDataJSON().action === 'solve'))
      ? r.continue()
      : r.abort(),
  );
  const cdp = await p.context().newCDPSession(p);
  p.setDefaultTimeout(10500);
  await p.clock.install({ time: new Date(start) });
  await p.goto(base + '?p=editor', { waitUntil: 'networkidle' });
  await p.locator('[data-ready=yes] .levelKit').waitFor();
  await p.evaluate(() => document.fonts.ready);
  await p.clock.pauseAt(new Date(Math.max(start + 6200, Date.now() + 1500)));
  const root = p.locator('.levelKit');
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
    const last = through && (await find(through).first().boundingBox());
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
  // A local validated depot, then one of the bundled four-route experiments.
  const blur = async () => {
    await p.mouse.move(2, 2);
    await p.evaluate(() => document.activeElement?.blur());
  };
  await still('start');
  await click(find('.kitRun'));
  await find('.kitCode').waitFor();
  await blur();
  assert.equal((await find('.kitCode').textContent()).length, 8);
  await still('lesson');
  await find('.kitPlayer input').press('End');
  assert.equal(await find('.tiles .tile-B').count(), 1);
  await blur();
  await section('solution', '.kitWorkbench', '.kitSends');
  await click(find('.kitReturn'));
  await blur();
  await p.clock.runFor(180);
  press(1.7, 'three crates', '.kitExample');
  add(2.16, 'seventeen moves', async () => {
    assert.equal(await find('.kitChoiceList button').count(), 4);
    await blur();
    await section('compare', '.kitWorkbench', '.kitSends');
  });
  press(3.2, 'walk the short route', '.kitPlay');
  add(6.7, 'watch the push', async () => {
    await blur();
  });
  add(9.86, 'the first result', async () => {
    assert.equal(await find('.tiles .tile-B').count(), 3);
    await section('short', '.kitWorkbench', '.kitSends');
  });
  press(10.98, 'trade steps for fewer pushes', '.kitChoiceList button', 3);
  add(11.6, 'the long route', async () => {
    await blur();
    assert.equal(await find('.kitLegend select').inputValue(), '3');
    await section('plan', '.kitWorkbench', '.kitSends');
  });
  press(12.68, 'trace the lower bound', '.kitFold summary');
  press(13.45, 'goal B', '.kitDistance button', 1);
  add(15.65, 'reachable squares', async () => {
    await blur();
    await section('reach', '.kitWorkbench', '.kitFold');
  });
  press(16.55, 'leave the field', '.kitLegend .kitReturn');
  press(17.16, 'close table', '.kitFold summary');
  press(17.85, 'preview the miniature', '.kitPlateHeader > div:first-child button', 1);
  add(18.45, 'the miniature', async () => {
    await p.evaluate(async () => {
      for (const n of ['classic', 'pieces']) {
        const i = new Image();
        i.src = '/freight/' + n + '.webp';
        await i.decode();
      }
    });
    await blur();
    await section('cover', '.kitWorkbench', '.kitSends');
  });
  press(19.05, 'start route four', '.kitPlay');
  press(21.3, 'pause at step six', '.kitPlay');
  add(21.5, 'review the last push', async () => {
    const scrub = find('.kitPlayer input');
    await scrub.press('End');
    await scrub.press('ArrowLeft');
    await blur();
    await section('model', '.kitWorkbench', '.kitSends');
  });
  add(22.8, 'download the project', async () => {
    const [download] = await Promise.all([p.waitForEvent('download'), click(find('.kitPack'))]);
    await find('.kitFeedback').filter({ hasText: 'Rozbaľ ZIP' }).waitFor();
    assert.equal(download.suggestedFilename(), 'Crate-Trail-Godot.zip');
    put('project.zip', fs.readFileSync(await download.path()));
    await blur();
    await section('export', '.kitWorkbench', '.kitFeedback');
  });
  const moves = [
    [0, 0],
    [1.9, 0],
    [3.1, 116],
    [11.3, 116],
    [12.68, 185],
    [13.2, 277],
    [14.2, 277],
    [15.4, 129],
    [16.4, 129],
    [17.22, 129],
    [18.7, 143],
    [21.4, 143],
    [22.75, 203],
    [25, 203],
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
      height: 772,
      scale: 1,
    };
    assert.equal(r.width, 1080);
    assert.ok(clip.y >= 0 && clip.y + 772 <= 2270);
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
  await p.goto(base + '?p=editor&lang=en', { waitUntil: 'networkidle' });
  const root = p.locator('[data-ready=yes] .levelKit');
  await root.waitFor();
  await p.evaluate(() => document.fonts.ready);
  await p.locator('.kitExample').tap();
  const b = await root.boundingBox();
  async function excerpt(n, y, h) {
    const cdp = await p.context().newCDPSession(p);
    const clip = {
      x: Math.round(b.x),
      y: Math.round(y),
      width: Math.round(b.width),
      height: Math.round(h),
      scale: 1,
    };
    const shot = await cdp.send('Page.captureScreenshot', {
      format: 'png',
      clip,
      captureBeyondViewport: true,
    });
    put(n + '.png', Buffer.from(shot.data, 'base64'));
    await cdp.detach();
  }
  await p.evaluate(() => scrollTo(0, 0));
  const plate = await p.locator('.kitPlate').boundingBox();
  await excerpt('touch', plate.y - 2, plate.height + 265);
  const ledger = await p.locator('.kitLedger').boundingBox();
  await excerpt('phone', ledger.y, ledger.height);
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
