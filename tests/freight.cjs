// Play the public React entry point with real keyboard and touch events. The
// cableway must never send a high score or a copy of the user's saved routes.
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { crossings, dispatch } = require('../lib/funicular.ts');
const base = (process.env.QA_BASE || 'http://127.0.0.1:5173/').replace(/\/$/, '');
const book = 'ib.crates.waybills.2';
const keys = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', '1', '2'];
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => await browser?.close());
async function entry({ width = 1280, en = false, damage = false, deny = false } = {}) {
  const phone = width < 600;
  const p = await browser.newPage({
    viewport: { width, height: phone ? 800 : 960 },
    isMobile: phone,
    hasTouch: phone,
    reducedMotion: 'reduce',
  });
  const errors = [],
    posts = [];
  p.setDefaultTimeout(15500);
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('request', (req) => {
    if (req.url().includes('/api/arcade') && req.method() === 'POST')
      posts.push(req.postDataJSON());
  });
  if (damage)
    await p.addInitScript(
      (k) =>
        localStorage.setItem(
          k,
          JSON.stringify({
            current: 20,
            pages: { 20: { path: '04111?', saved: [2], best: '999999999' } },
            prefs: { sound: 'no' },
            selected: [-87, 1234],
          }),
        ),
      book,
    );
  if (deny)
    await p.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        configurable: true,
        get() {
          throw new DOMException('unavailable', 'SecurityError');
        },
      });
    });
  await p.goto(base + '/?p=crates' + (en ? '&lang=en' : ''), { waitUntil: 'domcontentloaded' });
  const game = p.locator('.railService[data-progress=ready]');
  await game.locator('.railView[data-loading=false]').waitFor();
  return { p, game, posts, errors };
}
const write = async (p, path) => {
  for (const c of path) await p.keyboard.press(keys[+c]);
};
const read = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), book);
const value = (g) => g.locator('.yardCounts b').first().innerText();
test('Ride all 16 cableways, review the final run and recover a completed book', async () => {
  const { p, game, errors, posts } = await entry();
  try {
    await game.locator('.routeToggle button').last().click();
    for (const [i, m] of crossings.entries()) {
      assert.equal(await game.locator('select').inputValue(), String(i + 16));
      assert.equal(await game.locator('.paperTitle h3').innerText(), m.title[0]);
      const path = dispatch(m);
      assert.equal(Number(await game.locator('.yardCounts b').last().innerText()), path.length);
      await write(p, path);
      await game.locator('[data-award=true]').waitFor();
      assert.equal(await value(game), String(path.length));
      if (i !== 15) await game.locator('.sentTray .ticketGo').click();
    }
    await game.locator('.postmarked').waitFor();
    const data = await read(p);
    assert.deepEqual(
      data.pages.slice(16).map((entry) => entry.best),
      crossings.map((m) => dispatch(m)),
    );
    await game.locator('.ticketReplay').click();
    await game.locator('.railReview button').nth(1).click();
    await game.locator('input[type=range]').press('End');
    assert.equal(await value(game), String(dispatch(crossings[15]).length));
    await p.keyboard.press('ArrowLeft');
    assert.equal(await value(game), String(dispatch(crossings[15]).length - 1));
    await p.keyboard.press('Escape');
    await game.locator('.postmarked').waitFor();
    await p.reload({ waitUntil: 'domcontentloaded' });
    await game.locator('.postmarked').waitFor();
    assert.equal(await game.locator('select').inputValue(), '31');
    assert.equal((await read(p)).pages[31].best, dispatch(crossings[15]));
    assert.deepEqual(errors, []);
    assert.deepEqual(posts, []);
  } finally {
    await p.close();
  }
});
test('320px touch. Hint, quick walk, both bells, safe bookmark and the settings dialog', async () => {
  const { p, game, posts, errors } = await entry({ width: 320, en: true });
  try {
    await game.locator('.routeToggle button').last().tap();
    const tap = async (what) => await game.getByRole('button', { name: what, exact: true }).tap();
    await tap('Hint');
    await game.locator('.notice').filter({ hasText: 'Right' }).waitFor();
    await game.locator('[data-square="F4"]').tap();
    assert.equal(await value(game), '4');
    await tap('Bookmark');
    await game.locator('.bellKeys button').first().tap();
    assert.equal(await value(game), '5');
    await tap('Move 4');
    assert.equal(await value(game), '4');
    await game.locator('.bellKeys button').first().tap();
    await tap('Up');
    await game.locator('[data-award=true]').waitFor();
    await game.locator('select').selectOption('18');
    for (const n of dispatch(crossings[2])) {
      if (+n >= 4)
        await game
          .locator('.bellKeys button')
          .nth(+n - 4)
          .tap();
      else await game.locator('.dpad button').nth(+n).tap();
    }
    await game.locator('[data-award=true]').waitFor();
    await tap('Rules and settings');
    await game.locator('dialog input').first().uncheck();
    await game.locator('dialog input').nth(2).check();
    await p.keyboard.press('r');
    await p.keyboard.press('Escape');
    await game.locator('[data-award=true]').waitFor();
    await p.reload({ waitUntil: 'domcontentloaded' });
    await game.locator('[data-award=true]').waitFor();
    assert.equal((await read(p)).prefs.sound, false);
    assert.equal(await game.getAttribute('data-high'), 'true');
    await p.setViewportSize({ width: 800, height: 320 });
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(errors, []);
    assert.deepEqual(posts, []);
  } finally {
    await p.close();
  }
});
test('Malformed saves, unknown layouts, disabled storage and modal keyboard ownership', async () => {
  for (const deny of [false, true]) {
    const { p, game, errors, posts } = await entry({ deny, damage: !deny });
    try {
      if (deny) {
        await game.locator('.paperWarning').waitFor();
        await game.locator('.routeToggle button').last().click();
      } else {
        assert.equal(await game.locator('select').inputValue(), '20');
        assert.equal(await value(game), '0');
        assert.equal(await game.locator('.postmarked').count(), 0);
        assert.deepEqual((await read(p)).pages[20], { path: '', saved: null, best: '' });
        await game.locator('select').selectOption('16');
      }
      await write(p, '1');
      await p.locator('.proofJump').click();
      await p.locator('dialog[open].proofViewer').waitFor();
      await p.keyboard.press('ArrowRight');
      await p.keyboard.press('r');
      await p.keyboard.press('Escape');
      assert.equal(await value(game), '1');
      await write(p, dispatch(crossings[0]).slice(1));
      await game.locator('[data-award=true]').waitFor();
      await p.keyboard.press('z');
      await game.locator('[data-award=false]').waitFor();
      await p.keyboard.press('y');
      await game.locator('[data-award=true]').waitFor();
      assert.deepEqual(errors, []);
      assert.deepEqual(posts, []);
    } finally {
      await p.close();
    }
  }
});
