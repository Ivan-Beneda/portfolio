// Start the local production server, then run node scripts/record-pacing.cjs NEW_DIR.
// The optional second argument is a sampling interval for checks. A recording uses 1.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const base = process.env.QA_BASE || 'http://127.0.0.1:8793/',
  folder = path.resolve(process.argv[2]);
const fps = 24,
  seconds = 28,
  skip = Number(process.argv[3] || 1);
fs.mkdirSync(folder, { recursive: true });
assert.equal(fs.readdirSync(folder).length, 0);
function put(name, data) {
  const filename = path.join(folder, name);
  fs.writeFileSync(filename, data, { flag: 'wx' });
  assert.deepEqual(fs.readFileSync(filename), Buffer.from(data));
}
async function record(browser) {
  assert.ok(/^http:\/\/127\.0\.0\.1:\d+\/$/.test(base));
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
  await p.goto(base + '?p=frame&study=medznik', { waitUntil: 'networkidle' });
  await p.locator('[data-ready=yes] .measureDesk').waitFor();
  await p.evaluate(() => document.fonts.ready);
  await p.clock.pauseAt(new Date(Math.max(start + 6200, Date.now() + 1500)));
  const root = p.locator('.measureDesk');
  await p.locator('.expedition .expCsv').waitFor();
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
  const slider = find('.expSlider input');
  const current = async (id, frame) => {
    const src = find('.expAt img');
    await src.evaluate((image) => image.decode());
    const here = await find('.expAt strong').innerText();
    assert.equal(parseInt(here, 10), id);
    assert.ok((await slider.getAttribute('aria-valuetext')).includes('snímka ' + frame + ' ·'));
  };
  const threshold = async (n, a, b) => {
    await find('.expRead select').selectOption(String(n), { force: true });
    const numbers = (await find('.expCount td').allTextContents()).map(Number);
    assert.deepEqual(numbers, [a, b]);
  };
  /* One continuous session. All actions act on the displayed controls. */
  add(0.2, 'two readings', async () => {
    await current(11, 44);
    await section('pacing', null, '.expAt');
  });
  press(2.42, 'peak A', '.expGo button');
  add(2.7, 'station A', () => current(9, 158));
  press(4.6, 'following frame', '.expRangeEnds button', 1);
  add(5, 'short interval', async () => {
    await current(9, 159);
    await section('next', '.expCaption', '.expAt');
  });
  press(6.7, 'previous frame', '.expRangeEnds button', 0);
  press(7.5, 'isolate station A', '.expAt button');
  add(8, 'selected shot', async () => {
    await current(9, 158);
    assert.equal(await slider.inputValue(), '154');
    await section('single', null, '.expAt');
  });
  add(9.7, 'one step', async () => {
    await slider.press('ArrowRight');
    await current(9, 159);
  });
  add(11.25, 'back one step', () => slider.press('ArrowLeft'));
  press(12.05, 'whole route', '.expAt button');
  add(12.5, '40 ms risk', () => threshold(40, 6, 10));
  press(13.9, 'next coincidence', '.expJumps button', 1);
  add(14.2, 'station B', () => current(11, 44));
  press(15.5, 'restart at the first event', '.expJumps button', 1);
  add(15.8, 'at the door', () => current(3, 10));
  press(16.8, 'next event', '.expJumps button', 1);
  add(17, 'the case', () => current(4, 33));
  press(18, 'compare impressions', '.expJumps button', 1);
  add(18.35, 'boot print', () => current(5, 32));
  press(19.2, 'next landmark', '.expJumps button', 1);
  add(19.5, 'mountain animal', () => current(7, 82));
  add(20.35, '50 ms', () => threshold(50, 3, 2));
  press(21.3, 'only coincidence', '.expJumps button', 1);
  add(21.6, 'one match', async () => {
    await current(9, 158);
    await section('one', '.expTools', '.expAt');
  });
  press(23.4, 'isolate the match', '.expAt button');
  add(24.1, 'check segment export', async () => {
    const [download] = await Promise.all([p.waitForEvent('download'), click(find('.expCsv'))]);
    assert.equal(download.suggestedFilename(), 'medznik-take-9.csv');
    const rows = fs
      .readFileSync(await download.path(), 'utf8')
      .trimEnd()
      .split(/\r?\n/);
    assert.equal(rows.length, 182);
    assert.equal(rows[155], '9,158,52.6585,50.2384');
  });
  // Fixed camera includes both plots, controls, selected observation and table.
  // Leave the longer interpretation visible in the interactive page.
  let previous = 0;
  for (let f = 0; f < seconds * fps; f++) {
    const now = Math.round((1000 * f) / fps);
    if (previous !== now) await p.clock.runFor(now - previous);
    previous = now;
    const op = jobs.get(f);
    if (op) await op();
    if (skip > 1 && f % skip && !op && f !== seconds * fps - 1) continue;
    const r = await root.boundingBox();
    const clip = {
      x: Math.round(r.x),
      y: Math.round(r.y),
      width: 1080,
      height: 890,
      scale: 1,
    };
    assert.equal(r.width, 1080);
    assert.ok(clip.y >= 0 && clip.y + 890 <= 2270);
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
  await p.goto(base + '?p=frame&study=medznik&lang=en', { waitUntil: 'networkidle' });
  const root = p.locator('[data-ready=yes] .measureDesk');
  await root.waitFor();
  await p.evaluate(() => document.fonts.ready);
  await p.locator('.expAt img').evaluate((a) => a.decode());
  await p.locator('.expFinding button').tap();
  assert.equal(await p.locator('.expSlider input').inputValue(), '154');
  await p.locator('.expAt img').evaluate((a) => a.decode());
  put('phone-pace.png', await root.screenshot());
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
