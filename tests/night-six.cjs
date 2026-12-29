// Leave the score API untouched. Night Six saves only the current browser's best.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { screenshotUrl, screenshots } = require('../lib/screens.js');
const base = new URL(process.env.QA_BASE || 'http://127.0.0.1:5173/');
const id = 'amber-circuit';
let browser;

test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => browser?.close());

async function open(t, width, height, phone = false) {
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: phone,
    isMobile: phone,
    reducedMotion: 'reduce',
  });
  page.setDefaultTimeout(45000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => {
    const { origin, pathname } = new URL(r.url());
    if (origin === base.origin && r.status() >= 400) errors.push(pathname + ' ' + r.status());
  });
  await page.route('**/api/**', (route) => {
    const req = route.request();
    if (req.method() === 'GET') return route.continue();
    errors.push(req.method() + ' to API');
    return route.abort();
  });
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  return page;
}

for (const [lang, width, height] of [
  ['sk', 1366, 856],
  ['en', 390, 844],
  ['sk', 320, 640],
]) {
  test(
    'Night Six · gallery, real garage, race plan and shortcut · ' + lang + ' ' + width,
    async (t) => {
      const en = lang === 'en',
        phone = width < 500;
      const p = await open(t, width, height, phone);
      const use = (locator) => (phone ? locator.tap() : locator.click());
      const res = await p.goto(new URL('/?p=' + id + '&lang=' + lang, base).href, {
        waitUntil: 'domcontentloaded',
      });
      assert.equal(res.status(), 200);
      await p.locator('[data-ready=yes]').waitFor();
      assert.equal(
        await p.locator('.playback video').getAttribute('poster'),
        '/amber-endurance.webp',
      );
      assert.equal(
        await p.locator('.routeFilms [aria-pressed=true]').textContent(),
        en ? 'Night Six' : 'Nočná šestka',
      );
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      await use(p.locator('.proofJump'));
      const frames = screenshots[id];
      assert.equal(frames.length, 19);
      for (let i = 0; i < frames.length; i++) {
        const row = frames[i];
        if (i) {
          if (phone) await p.locator('.proofButtons button').last().tap();
          else await p.keyboard.press('ArrowRight');
        }
        const src = screenshotUrl(id, row[0], en);
        const img = p.locator('.proofSurface[aria-busy=false] .proofImage img[src="' + src + '"]');
        const [x, y] = await img.evaluate(async (q) => {
          await q.decode();
          return [q.naturalWidth, q.naturalHeight];
        });
        assert.ok(x >= 320 && y >= 300, src);
        assert.equal(await img.getAttribute('alt'), row[en ? 2 : 1]);
        if (i === 2) {
          if (phone) await img.locator('..').tap();
          else await p.keyboard.press('z');
          assert.equal(await p.locator('.proofScale').textContent(), '2×');
          await p.keyboard.press('z');
        }
      }
      await p.keyboard.press('Escape');
      await p.locator('.proofViewer').waitFor({ state: 'hidden' });
      const main = p.locator('.labStage iframe');
      const path = '/play/amber-circuit/?lang=' + lang;
      assert.equal(await main.getAttribute('src'), path);
      await main.scrollIntoViewIfNeeded();
      const f = main.contentFrame();
      await f.locator('body[data-ready=true]').waitFor();
      await use(f.locator('#endurance'));
      assert.equal(await f.locator('#app').getAttribute('data-state'), 'night');
      assert.equal(
        await f.locator('#nightHeading').textContent(),
        en ? 'Night Six' : 'Nočná šestka',
      );
      await use(f.locator('[data-choice="sky"][data-option="1"]'));
      assert.match(
        await f.locator('[data-choice="tyre"][aria-pressed=true]').textContent(),
        en ? /Wets/i : /dažďa/i,
      );
      await use(f.locator('#startNight'));
      const app = f.locator('#app');
      const render = await app.getAttribute('data-renderer');
      assert.ok(['2d', '3d'].includes(render));
      t.diagnostic('Garage to grid · ' + render);
      if (!phone) {
        await p.keyboard.down('w');
        await p.keyboard.down('Shift');
        try {
          await f.locator('#app[data-state=run]').waitFor();
          if (render === '3d') await f.locator('#app[data-cabin=true]').waitFor();
          await p.waitForFunction(
            () =>
              document
                .querySelector('.labStage iframe')
                .contentDocument.querySelector('#clock')
                .textContent.startsWith('0:01.'),
            null,
            { timeout: 15000 },
          );
        } finally {
          await p.keyboard.up('Shift');
          await p.keyboard.up('w');
        }
      } else await f.locator('[data-key="gas"]').tap();
      await use(f.locator('#pause'));
      await f.locator('#pitWall').waitFor();
      assert.ok(
        await main.evaluate(
          (frame) =>
            frame.contentDocument.documentElement.scrollWidth <= frame.contentWindow.innerWidth + 1,
        ),
      );
      const direct = p.locator('.labShortcut[href*="mode=endurance"]');
      assert.equal(await direct.getAttribute('href'), path + '&mode=endurance');
      const [target] = await Promise.all([p.context().waitForEvent('page'), use(direct)]);
      try {
        await target.locator('body[data-ready=true]').waitFor();
        assert.equal(target.url(), new URL(path + '&mode=endurance', base).href);
        assert.equal(await target.locator('#app').getAttribute('data-state'), 'night');
        assert.ok(
          await target.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        );
        assert.ok(await target.evaluate(() => !window.opener));
      } finally {
        await target.close();
      }
      assert.ok(await f.locator('#pitWall').isVisible());
    },
  );
}

// Drive the real 2D entry with keyboard events and a deterministic frame clock.
// Neither the course simulation nor the player's recorded best is injected.
function raceClock() {
  const original = window.requestAnimationFrame.bind(window);
  let tick = 0,
    callbacks = [];
  const now = () => 10000 + (tick * 1000) / 60;
  Object.defineProperty(performance, 'now', { value: now });
  window.requestAnimationFrame = (fn) =>
    fn.name.includes('Injected') ? original(fn) : callbacks.push(fn);
  window.nextFrames = (ticks) => {
    while (ticks > 0) {
      const n = Math.min(ticks, 11);
      tick += n;
      ticks -= n;
      const frame = callbacks;
      callbacks = [];
      frame.forEach((f) => f(now() + 0.00001));
    }
  };
}

test('Night Six · six laps, fuel trade-off, pit crew, finish and local best on the published entry', async (t) => {
  const p = await open(t, 900, 740);
  await p.addInitScript(raceClock);
  await p.goto(new URL('/play/amber-circuit/?lang=sk&mode=endurance&view=2d', base).href, {
    waitUntil: 'domcontentloaded',
  });
  const advance = (n) => p.evaluate((d) => nextFrames(d), n);
  const state = (k) => p.locator('#app').getAttribute('data-' + k);
  const get = (k) => p.locator('#' + k).textContent();
  await p.locator('body[data-ready=true]').waitFor();
  assert.equal(await state('renderer'), '2d');
  await p.locator('#startNight').click();
  await advance(120);
  assert.equal(await get('clock'), '0:00.00');
  await p.keyboard.down('w');
  await p.keyboard.down('Shift');
  await advance(5500);
  await p.keyboard.press('p');
  await p.keyboard.press('Space');
  assert.equal(await state('box'), '3');
  assert.equal(await get('wallTarget'), 'BOX · L3');
  assert.match(await get('wallMargin'), /^\+/);
  await p.keyboard.press('Period');
  assert.equal(await get('choice-fuel'), '+12 L');
  assert.match(await get('wallMargin'), /^−/);
  for (let i = 1; i < 6; i++) await p.keyboard.press('Period');
  assert.match(await get('wallMargin'), /^\+/);
  await p.keyboard.press('p');
  for (const [delta, stage] of [
    [2500, 'in'],
    [300, 'fuel'],
    [200, 'tyre'],
    [200, 'out'],
  ]) {
    await advance(delta);
    assert.equal(await state('pit'), stage);
  }
  assert.equal(await state('stops'), '1');
  await advance(8000);
  await p.keyboard.up('Shift');
  await p.keyboard.up('w');
  assert.equal(await get('nightFlag'), 'P1 / 3');
  assert.equal(await get('nightClock'), '4:36.03');
  assert.equal(await p.locator('#nightLaps>div').count(), 6);
  assert.match(await get('nightWork'), /Do dažďa/i);
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.locator('body[data-ready=true]').waitFor();
  assert.match(await get('nightBest'), /4:36.03/);
});
