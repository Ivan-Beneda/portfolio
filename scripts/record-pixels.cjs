// Record the two public entry points from a local production build.
// node scripts/record-pixels.cjs <fresh directory> [sampling interval for checks]
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const origin = 'http://127.0.0.1:8793/',
  folder = path.resolve(process.argv[2]);
const fps = 24,
  seconds = 28,
  skip = Number(process.argv[3] || 1);
fs.mkdirSync(folder, { recursive: true });
assert.equal(fs.readdirSync(folder).length, 0);
function put(name, data) {
  const file = path.join(folder, name);
  fs.writeFileSync(file, data, { flag: 'wx' });
  assert.deepEqual(fs.readFileSync(file), Buffer.from(data));
}
async function capture(browser) {
  const p = await browser.newPage({
    viewport: { width: 1344, height: 1230 },
    deviceScaleFactor: 1.5,
  });
  p.setDefaultTimeout(7500);
  const errors = [],
    actions = [],
    dimensions = new Set();
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push([new URL(r.url()).pathname, r.status()]);
  });
  await p.route('**/*', (r) =>
    r.request().url().startsWith(origin) && r.request().method() === 'GET'
      ? r.continue()
      : r.abort(),
  );
  const session = await p.context().newCDPSession(p);
  const start = Date.now();
  await p.clock.install({ time: new Date(start) });
  await p.goto(origin + '?p=pixels', { waitUntil: 'networkidle' });
  await p.locator('[data-ready=yes]').waitFor();
  await p.evaluate(() => document.fonts.ready);
  await p.clock.pauseAt(new Date(Math.max(start + 5800, Date.now() + 1400)));
  const find = (name) => p.locator('.forge').getByRole('button', { name, exact: true });
  const game = (name) => p.getByRole('button', { name, exact: true });
  const pose = async (locator, click = true) => {
    const box = await locator.boundingBox();
    assert.ok(box);
    const x = box.x + box.width / 2,
      y = box.y + box.height / 2;
    await p.mouse.move(x, y);
    if (click) await p.mouse.click(x, y);
  };
  async function still(name, sel = '.forge') {
    const r = await p.locator(sel).boundingBox();
    const raw = await session.send('Page.captureScreenshot', {
      format: 'png',
      fromSurface: true,
      clip: { ...r, scale: 1 },
    });
    put(name + '.png', Buffer.from(raw.data, 'base64'));
  }
  const cell = async (x, y) => {
    const b = await p.locator('.pixelBoard canvas').boundingBox();
    await p.mouse.move(b.x + ((x + 0.5) * b.width) / 16, b.y + ((y + 0.5) * b.height) / 16);
  };
  const timeline = new Map();
  function at(t, label, op) {
    const n = Math.round(t * fps);
    assert.ok(!timeline.has(n), label);
    timeline.set(n, async () => {
      await op();
      actions.push([n, label]);
    });
  }
  const tap = (t, name) => at(t, name, () => pose(find(name)));
  at(0.25, 'initial', () => still('portrait'));
  tap(1, 'Medená mora');
  at(1.7, 'first pose', () => still('cover'));
  tap(2.5, 'Pauza');
  tap(3, 'Snímka 3');
  tap(3.5, 'Predošlá snímka');
  tap(4, 'Ďalšia snímka');
  at(4.5, 'trace', () => still('onion'));
  tap(5, 'Snímka 1 ×2');
  tap(5.5, 'Výber');
  at(6, 'choose wing', async () => {
    await cell(0, 2);
    await p.mouse.down();
  });
  for (let i = 1; i <= 12; i++)
    at(6 + i / fps, 'box ' + i, () => cell((6 * i) / 12, 2 + (9 * i) / 12));
  at(6.6, 'selection', () => p.mouse.up());
  tap(7, 'Kópia výberu');
  at(7.5, 'selection still', () => still('selection'));
  tap(8, 'Rybárik');
  tap(8.7, 'Pauza');
  tap(9, 'Ceruzka');
  tap(9.3, 'Predošlá snímka');
  tap(9.6, 'Ďalšia snímka');
  tap(10, 'Snímka 2');
  tap(10.5, 'Čiara');
  tap(11, '#ffd26a');
  at(11.45, 'start highlight', async () => {
    await cell(5, 5);
    await p.mouse.down();
  });
  for (let i = 1; i <= 10; i++) at(11.45 + i / fps, 'line ' + i, () => cell(5 + i * 0.2, 5));
  at(12, 'finish line', () => p.mouse.up());
  tap(12.5, 'Ceruzka');
  tap(13, 'Predĺžiť snímku');
  tap(13.45, 'Predĺžiť snímku');
  tap(14, 'Prehrať');
  at(14.8, 'timing', () => still('animation'));
  tap(16, 'Ember Run');
  at(16.6, 'scene', () => still('scene'));
  for (const [t, name] of [
    [17.4, 'APNG'],
    [18.5, 'Godot'],
  ]) {
    at(t, 'export ' + name, async () => {
      const [download] = await Promise.all([p.waitForEvent('download'), pose(find(name))]);
      const bytes = fs.readFileSync(await download.path());
      assert.ok(bytes.length > 200);
      put(download.suggestedFilename(), bytes);
    });
  }
  tap(19.4, 'Uložiť');
  at(20.3, 'go to Ember Run', async () => {
    const to = p.locator('.studioFoot a[href*="ember"]');
    assert.equal(await to.getAttribute('href'), '/?p=ember');
    await pose(to);
    await p.waitForURL(/p=ember/);
    await p.locator('[data-ready=yes]').waitFor();
    await p.evaluate(async () => {
      await document.fonts.ready;
      window.scrollTo(0, 0);
    });
    await game('Vlastná postava').waitFor();
    await p.clock.runFor(450);
  });
  at(21.3, 'custom character', () => pose(game('Vlastná postava')));
  at(22, 'start', async () => {
    assert.equal(await game('Vlastná postava').getAttribute('aria-pressed'), 'true');
    await pose(game('Štart'));
  });
  at(22.5, 'hide hover', () => p.mouse.move(2, 2));
  for (const sec of [23.96, 25.9]) at(sec, 'jump', () => p.keyboard.press('Space'));
  at(24.26, 'in game', () => still('flight', '.screen'));
  let last = 0;
  for (let f = 0; f < seconds * fps; f++) {
    const time = Math.round((f * 1000) / fps);
    if (time !== last) await p.clock.runFor(time - last);
    last = time;
    const op = timeline.get(f);
    if (op) await op();
    if (skip > 1 && f % skip && !op && f !== seconds * fps - 1) continue;
    const r = await p.locator(f >= Math.round(20.3 * fps) ? '.dispatch' : '.forge').boundingBox();
    const clip = {
      x: Math.round(r.x - 20),
      y: Math.round(r.y - 16),
      width: 1120,
      height: 840,
      scale: 1,
    };
    assert.equal(r.width, 1080);
    assert.ok(clip.y >= 0 && clip.y + clip.height <= 1230);
    dimensions.add([r.x, r.y, r.width, r.height].join(','));
    const raw = await session.send('Page.captureScreenshot', {
      format: 'jpeg',
      quality: 98,
      fromSurface: true,
      optimizeForSpeed: true,
      clip,
    });
    put('frame-' + String(f).padStart(4, '0') + '.jpg', Buffer.from(raw.data, 'base64'));
  }
  assert.equal(await p.locator('.dispatch').getAttribute('data-mode'), 'playing');
  assert.deepEqual(errors, []);
  const data = { fps, seconds, actions, skip, dimensions: [...dimensions], errors };
  put('capture.json', JSON.stringify(data, null, 2));
  console.log({ fps, seconds, skip, actions: actions.length, dimensions: [...dimensions] });
  await p.close();
}
async function phone(browser) {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  });
  await p.goto(origin + '?p=pixels&lang=en', { waitUntil: 'networkidle' });
  await p.locator('[data-ready=yes]').waitFor();
  await p.locator('.forge').getByRole('button', { name: 'Kingfisher' }).tap();
  await p.locator('.frames button').nth(7).waitFor();
  await p.locator('.forge').getByRole('button', { name: 'Ember Run' }).tap();
  await p.locator('.forge .pfMonitor[data-scene=true]').waitFor();
  const board = p.locator('.forge');
  put('phone.png', await board.screenshot({ animations: 'disabled' }));
  await p.close();
}
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  try {
    await capture(browser);
    await phone(browser);
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err.message.slice(0, 490), err.stack.split('\n')[1]);
  process.exitCode = 1;
});
