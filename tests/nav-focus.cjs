// Real route and focus tests. Only catalogues, films and the Windows detail are opened.
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = new URL(process.env.QA_BASE || 'http://127.0.0.1:5173/');
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => browser?.close());

async function open(t, path, width, height = 844) {
  const touch = width <= 680;
  const p = await browser.newPage({
    viewport: { width, height },
    hasTouch: touch,
    isMobile: touch,
    reducedMotion: 'reduce',
  });
  const errors = [];
  p.setDefaultTimeout(28000);
  p.on('pageerror', (err) => errors.push(err.message));
  t.after(async () => {
    await p.close();
    assert.deepEqual(errors, []);
  });
  const response = await p.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded' });
  assert.equal(response.status(), 200);
  await p.locator('[data-ready=yes]').waitFor();
  await p.evaluate(() => document.fonts.ready);
  return p;
}

const focused = (page, selector) =>
  page.evaluate((css) => document.activeElement?.matches(css), selector);
async function jump(page, id) {
  const old = page.url(),
    length = await page.evaluate(() => history.length);
  await page.keyboard.press('Tab');
  assert.ok(await focused(page, '.skipMain'));
  await page.keyboard.press('Enter');
  assert.ok(await focused(page, '#' + id), 'skip should move focus to ' + id);
  assert.equal(page.url(), old);
  assert.equal(await page.evaluate(() => history.length), length);
}

for (const en of [false, true]) {
  const locale = en ? 'English' : 'Slovak';
  const home = en ? '?lang=en' : '/';
  const prefix = en ? '?lang=en&' : '?';
  test(locale + ' navigation follows the phone menu button with no dead end', async (t) => {
    const page = await open(t, home, en ? 320 : 390);
    const menu = page.locator('.menu');
    const key = (name) => page.keyboard.press(name);
    for (let n = 0; n < 6 && !(await focused(page, '.menu')); n++) await key('Tab');
    assert.ok(await focused(page, '.menu'));
    await key('Enter');
    const links = page.locator('#site-nav a');
    assert.equal(await links.count(), 5);
    assert.equal(
      new URL(await links.nth(2).getAttribute('href'), base).searchParams.get('watch'),
      'vetrisko-light',
    );
    await key('Tab');
    assert.ok(await focused(page, '#site-nav a:first-child'));
    await key('Shift+Tab');
    assert.ok(await focused(page, '.menu'));
    await key('Tab');
    await key('Escape');
    assert.ok(await focused(page, '.menu'));
    assert.equal(await menu.getAttribute('aria-expanded'), 'false');
    await key('Space');
    for (let i = 0; i < 5; i++) {
      await key('Tab');
      assert.ok(await links.nth(i).evaluate((a) => document.activeElement === a));
    }
    await key('Tab');
    assert.ok(!(await focused(page, 'header *')));
    assert.equal(await menu.getAttribute('aria-expanded'), 'false');
  });
  test(
    locale + ' menu is fully visible at every tested width, including a short landscape viewport',
    async (t) => {
      const p = await open(t, home, 320);
      const menu = p.locator('.menu');
      for (const [width, height] of [
        [288, 650],
        [320, 660],
        [375, 780],
        [390, 844],
        [430, 800],
        [500, 320],
        [568, 320],
        [680, 320],
        [320, 284],
      ]) {
        await p.setViewportSize({ width, height });
        await menu.tap();
        await p.locator('#site-nav.open').waitFor();
        const data = await p.evaluate(() => {
          const links = [...document.querySelectorAll('#site-nav a')];
          return {
            over: document.documentElement.scrollWidth - innerWidth,
            hidden: links.filter((a) => {
              const r = a.getBoundingClientRect();
              return r.left < 0 || r.right > innerWidth + 0.1 || r.height < 42;
            }).length,
          };
        });
        assert.deepEqual(data, { over: 0, hidden: 0 }, width + 'px');
        await p.keyboard.press('Escape');
        await p.locator('#site-nav').waitFor({ state: 'hidden', timeout: 1450 });
      }
      await menu.tap();
      await p.setViewportSize({ width: 980, height: 700 });
      await p.locator('.menu[aria-expanded=false]').waitFor({ state: 'attached' });
      assert.equal(await p.locator('#site-nav:visible').count(), 1);
      await p.setViewportSize({ width: 390, height: 844 });
      await p.locator('#site-nav').waitFor({ state: 'hidden' });
      await menu.tap();
      await p.locator('#site-nav a').nth(3).tap();
      await p.waitForURL((u) => u.searchParams.get('view') === 'gamedev' && u.hash === '#projekty');
      await p.locator('[data-ready=yes]').waitFor();
      assert.equal(await p.locator('#site-nav').isVisible(), false);
    },
  );
  test(locale + ' studio heading and filters fit without splitting words', async (t) => {
    const p = await open(t, prefix + 'view=gamedev#projekty', 390);
    const widths = [
      288, 320, 343, 344, 360, 374, 375, 380, 381, 382, 389, 390, 391, 392, 399, 404, 411, 414, 418,
      419, 420, 425, 426, 430, 440, 460, 480, 500, 510, 520, 560, 680, 681, 700, 780, 844, 940, 1024, 1366,
    ];
    const bad = [];
    for (const width of widths) {
      await p.setViewportSize({ width, height: 844 });
      const issues = await p.evaluate(async () => {
        await document.fonts.ready;
        const h = document.querySelector('#galleryTitle'),
          r = h.getBoundingClientRect(),
          c = document.querySelector('.catalogueTools').getBoundingClientRect();
        const results = [];
        const label = document.querySelector('.topicToggle span');
        if (label.scrollWidth > label.clientWidth + 1) results.push('truncated filter');
        if (r.height > parseFloat(getComputedStyle(h).lineHeight) + 1)
          results.push('split heading');
        if (r.right > c.left + 1 && r.bottom > c.top + 1) results.push('overlap');
        if (document.documentElement.scrollWidth > innerWidth || c.right > innerWidth + 1)
          results.push('overflow');
        return results;
      });
      if (issues.length) bad.push([width, ...issues]);
    }
    assert.deepEqual(bad, []);
  });
  test(
    locale + ' skip link preserves the filtered return after one activation',
    async (t) => {
      const p = await open(t, home, en ? 390 : 1376);
      await p.keyboard.press('/');
      await p.locator('.selection input:focus').fill('medznik');
      await p.keyboard.press('Tab');
      assert.ok(await focused(p, '[data-slug=medznik]'));
      await p.keyboard.press('Enter');
      await p.waitForURL((u) => u.searchParams.get('p') === 'medznik');
      await p.locator('[data-ready=yes]').waitFor();
      await jump(p, 'detail-main');
      await p.keyboard.press('Tab');
      assert.ok(await focused(p, '.returnLink'));
      await p.keyboard.press('Enter');
      await p.waitForURL((u) => !u.searchParams.has('p'), { timeout: 8000 });
      await p.locator('.project[data-slug=medznik]:focus').waitFor({ timeout: 8000 });
      assert.equal(await p.locator('.selection input').inputValue(), 'medznik');
    },
  );
  test(
    locale + ' skip targets work from direct URLs without building up browser history',
    async (t) => {
      const p = await open(t, home, en ? 390 : 1376);
      await jump(p, 'projekty');
      for (const [suffix, id] of [
        ['watch=vetrisko-light', 'screening'],
        ['p=medznik', 'detail-main'],
      ]) {
        await p.goto(new URL(prefix + suffix, base).href, { waitUntil: 'domcontentloaded' });
        await p.locator('[data-ready=yes]').waitFor();
        await jump(p, id);
      }
      await p.keyboard.press('Tab');
      await p.keyboard.press('Enter');
      await p.waitForURL((u) => !u.searchParams.has('p') && u.hash === '#projekty');
    },
  );
}
