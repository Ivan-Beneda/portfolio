// Real Unity load from the portfolio. No command receiver or pre-populated save.
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { createHash } = require('node:crypto');
const base = new URL(process.env.QA_BASE || 'http://127.0.0.1:5173/');
const digest = (data) => createHash('sha256').update(data).digest('hex');
const build = '/play/vetrisko/';
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => browser?.close());

test('The actual Unity scene, player and runtime match the checked-in web release', async () => {
  const agent = await browser.newContext();
  try {
    for (const name of [
      'Browser.loader.js',
      'Browser.data.unityweb',
      'Browser.framework.js.unityweb',
      'Browser.wasm.unityweb',
      'Waypoint.png',
    ]) {
      const original = readFileSync(join(__dirname, '../public', build, name));
      const response = await agent.request.get(new URL(build + name, base).href, {
        timeout: 85000,
        maxRedirects: 0,
      });
      assert.equal(response.status(), 200, name);
      assert.equal(digest(await response.body()), digest(original), name);
      await response.dispose();
    }
  } finally {
    await agent.close();
  }
});

function checkPage(page, errors) {
  page.setDefaultTimeout(90000);
  page.on('pageerror', (err) => errors.push(err.message.slice(0, 100)));
  page.on('console', (msg) => {
    if (/Exception:|SuspendError|shader is not supported/.test(msg.text()))
      errors.push(msg.text().slice(0, 100));
  });
  page.on('response', (response) => {
    const url = new URL(response.url());
    if (url.pathname.startsWith(build) && response.status() >= 400)
      errors.push(url.pathname + ' HTTP ' + response.status());
  });
}

async function panel(page, scope, name, text) {
  await scope
    .locator('body[data-ready="true"][data-panel="' + name + '"]')
    .waitFor({ state: 'attached' });
  // Wait through Unity's input transition before reusing a held key or finger.
  await page.waitForTimeout(475);
  const size = await scope.locator('#valley').evaluate((c) => {
    const b = c.getBoundingClientRect();
    return [b.width, b.height, innerWidth, innerHeight, c.width, c.height];
  });
  assert.deepEqual(size.slice(0, 2), size.slice(2, 4));
  assert.ok(size[4] >= 250 && size[5] >= 220, name);
  if (text) assert.match(await scope.locator('#valley-news').innerText(), text);
}

for (const en of [false, true])
  test(
    en
      ? 'English story shortcut, portrait inventory, rotation and continue'
      : 'The embedded game in Slovak accepts keyboard input and restores progress',
    async () => {
      const context = await browser.newContext({
        viewport: en ? { width: 390, height: 844 } : { width: 1366, height: 880 },
        isMobile: en,
        hasTouch: en,
        reducedMotion: 'reduce',
        deviceScaleFactor: en ? 2 : 1,
      });
      const errors = [];
      context.on('page', (p) => checkPage(p, errors));
      const p = await context.newPage(),
        lang = en ? 'en' : 'sk';
      try {
        await p.goto(new URL('?p=vetrisko&lang=' + lang, base).href, {
          waitUntil: 'domcontentloaded',
        });
        await p.locator('[data-ready=yes]').waitFor();
        assert.equal(
          await p.locator('.labStage iframe').getAttribute('src'),
          build + '?lang=' + lang + '&fit=host',
        );
        const shortcut = p.locator('.labShortcut');
        const link = build + '?lang=' + lang + '&story=1';
        assert.equal(await shortcut.getAttribute('href'), link);
        assert.ok(
          await p
            .locator('a[href="https://github.com/Ivan-Beneda/vetrisko/releases/latest"]')
            .count(),
        );
        assert.match(await p.locator('body').innerText(), /13 (quests|úloh)/u);
        if (en) {
          const next = context.waitForEvent('page');
          await shortcut.tap();
          const page = await next;
          await page.waitForURL(new URL(link, base).href);
          await p.close();
          const expect = (name, pattern) => panel(page, page, name, pattern);
          const tap = async (x, y, name, text) => {
            await page.touchscreen.tap(x, y);
            await expect(name, text);
          };
          await expect('Cover', /New journey/u);
          assert.equal(await page.locator('body').getAttribute('data-controls'), 'touch');
          await tap(195, 610, 'Walk');
          await tap(310, 91, 'Bag', /Surveyor's blade.+Worn/u);
          await tap(235, 209, 'Bag', /Tonic\s+×3/u);
          await tap(151, 161, 'Journal', /Journal/u);
          await tap(334, 80, 'Walk');
          await page.setViewportSize({ width: 844, height: 390 });
          await page.waitForFunction(
            () =>
              document.querySelector('#valley').width > document.querySelector('#valley').height,
          );
          await expect('Walk');
          await page.setViewportSize({ width: 390, height: 844 });
          await page.waitForFunction(
            () =>
              document.querySelector('#valley').width < document.querySelector('#valley').height,
          );
          await expect('Walk');
          await tap(358, 90, 'Pause');
          await page.waitForTimeout(1050);
          await page.reload({ waitUntil: 'domcontentloaded' });
          await expect('Cover', /Continue/u);
          await tap(195, 610, 'Walk');
        } else {
          const host = p.locator('.labStage iframe'),
            frame = p.frameLocator('.labStage iframe');
          const expect = (name, pattern) => panel(p, frame, name, pattern);
          const key = async (control, name, text) => {
            await p.keyboard.press(control, { delay: 120 });
            await expect(name, text);
          };
          await host.scrollIntoViewIfNeeded();
          await expect('Cover', /Nová cesta/u);
          assert.equal(await frame.locator('body').getAttribute('data-controls'), 'keyboard');
          await frame.locator('#valley').focus();
          await key('Enter', 'Walk');
          await key('i', 'Bag', /Meračská čepeľ/iu);
          await key('Escape', 'Walk');
          await key('j', 'Journal', /Denník/iu);
          await key('Escape', 'Walk');
          await key('m', 'Map');
          await key('Escape', 'Walk');
          await p.keyboard.press('w', { delay: 720 });
          await key('p', 'Pause');
          await p.waitForTimeout(1050);
          await p.reload({ waitUntil: 'domcontentloaded' });
          await p.locator('[data-ready=yes]').waitFor();
          await host.scrollIntoViewIfNeeded();
          await expect('Cover', /Pokračovať/u);
          await frame.locator('#valley').focus();
          await key('Enter', 'Walk');
          await key('F1', 'Guide');
          await key('Escape', 'Pause');
        }
        assert.deepEqual(errors, []);
      } finally {
        await context.close();
      }
    },
  );
