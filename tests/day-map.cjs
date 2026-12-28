// Read-only end-to-end pass. Requires the public market adapter and upstream connectivity.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const test = require('node:test');
const base = (process.env.QA_BASE || 'http://127.0.0.1:8793/').replace(/\/$/, '');
for (const [width, height, lang] of [
  [1440, 940, 'sk'],
  [390, 844, 'en'],
])
  test('Open the current 24-hour market table from the project · ' + lang, async (t) => {
    const b = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
    t.after(() => b.close());
    const phone = width < 500;
    const p = await b.newPage({
      viewport: { width, height },
      isMobile: phone,
      hasTouch: true,
      reducedMotion: 'reduce',
    });
    const errors = [];
    const watch = (page) => {
      page.setDefaultTimeout(58000);
      page.on('pageerror', (err) => errors.push(err.message));
      page.on('request', (r) => {
        if (r.url().includes('/api/market') && r.method() !== 'GET')
          errors.push('method ' + r.method());
      });
    };
    watch(p);
    await p.goto(base + '/?p=kurzovna&lang=' + lang, { waitUntil: 'domcontentloaded' });
    await p.locator('[data-ready=yes]').waitFor();
    const a = p.locator('.labBand a[href*="view=day"]');
    assert.equal(
      await a.getAttribute('href'),
      '/play/kurzovna/?lang=' + lang + '&view=day&currency=EUR',
    );
    assert.equal(await p.locator('.labBand a[href*="asset=BTC"]').count(), 1);
    assert.equal(await p.locator('.watchThis').count(), 1);
    const [page] = await Promise.all([p.waitForEvent('popup'), phone ? a.tap() : a.press('Enter')]);
    watch(page);
    await page.waitForFunction(
      (n) =>
        document.querySelectorAll('#dayGrid button').length === n &&
        document.querySelector('main')?.getAttribute('aria-busy') === 'false',
      phone ? 48 : 192,
    );
    if (await page.isChecked('#auto')) await page.locator('.auto').click();
    assert.equal(await page.locator('html').getAttribute('lang'), lang);
    assert.equal(await page.locator('#dayGrid button[tabindex="0"]').count(), 1);
    assert.equal(await page.locator('#hourDetail svg[data-tape]').count(), 2);
    assert.equal(await page.locator('#dayPeriod option').count(), 30);
    assert(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth));
    for (const key of ['range', 'trades', 'change']) {
      const option = page.locator('[data-scale="' + key + '"]');
      await option.click();
      assert.equal(await option.getAttribute('aria-pressed'), 'true');
    }
    const slot = phone ? 20 : 10;
    await page.locator('[data-symbol="DOGE"][data-slot="' + slot + '"]').tap();
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowLeft');
    assert.equal(
      await page.locator('#dayGrid td[aria-selected=true] button').getAttribute('data-symbol'),
      'ADA',
    );
    assert.equal(
      await page.locator('#dayGrid td[aria-selected=true] button').getAttribute('data-slot'),
      String(slot - 1),
    );
    if (phone) {
      await page.keyboard.press('Home');
      assert.equal(
        await page.locator('#dayGrid td[aria-selected=true] button').getAttribute('data-slot'),
        '0',
      );
      await page.locator('[data-act=next]').tap();
      assert.equal(
        await page.locator('#dayGrid td[aria-selected=true] button').getAttribute('data-slot'),
        '6',
      );
    }
    const file = page.waitForEvent('download');
    await page.locator('[data-act=csv]').click();
    const download = await file;
    const bytes = await fs.readFile(await download.path());
    const rows = bytes
      .toString()
      .trimEnd()
      .split(/\r?\n/)
      .map((x) => x.split(','));
    assert.equal(rows.length, 193);
    assert.ok(rows.every((r) => r.length === 16));
    const hours = rows.slice(1);
    assert.equal(new Set(hours.map((h) => h[0])).size, 24);
    assert(hours.every((h) => ['missing', 'closed'].includes(h[3])));
    assert(hours.some((h) => h[3] === 'closed'));
    t.diagnostic(
      'Closed ' + hours.filter((h) => h[3] === 'closed').length + ' of 192 hourly slots',
    );
    assert.deepEqual(errors, []);
  });
