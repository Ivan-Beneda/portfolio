// Read-only exercise of the published game. The progress key is confined to a fresh browser context.
const { chromium } = require('playwright');
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs/promises');
const base = (process.env.QA_BASE || 'http://127.0.0.1:8793/').replace(/\/$/, '');
const photos = process.env.BENCH_SHOTS;
async function save(page, key) {
  if (!photos) return;
  await fs.mkdir(photos, { recursive: true });
  const data = await page.screenshot(),
    to = path.join(photos, key + '.png');
  await fs.writeFile(to, data, { flag: 'wx' });
  assert((await fs.readFile(to)).equals(data));
}
for (const [width, height, lang, flat] of [
  [1440, 975, 'sk', false],
  [390, 844, 'en', false],
  [320, 740, 'sk', true],
])
  test('SWITCHBOARD 07 · ' + lang + ' ' + width + ' px', async (t) => {
    const b = await chromium.launch({
      channel: process.env.CHANNEL || 'msedge',
      args: flat ? ['--disable-webgl'] : [],
    });
    t.after(() => b.close());
    const phone = width < 660;
    const page = await b.newPage({
      viewport: { width, height },
      hasTouch: phone,
      isMobile: phone,
      reducedMotion: 'reduce',
    });
    page.setDefaultTimeout(28000);
    const errors = [],
      writes = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => {
      if (r.status() >= 400)
        errors.push([r.status(), new URL(r.url()).pathname.split('/').slice(0, 4).join('/')]);
    });
    page.on('request', (r) => {
      // Site hosting can verify a browser separately. Count application writes
      // on every origin without logging request parameters from the provider.
      if (r.method() === 'POST') {
        const url = new URL(r.url());
        if (url.origin === new URL(base).origin && url.pathname.startsWith('/cdn-cgi/')) return;
        writes.push(url.origin + url.pathname);
      }
    });
    const iframe = page.locator('.switchboardStudy iframe'),
      stage = page.frameLocator('.switchboardStudy iframe');
    const q = (key) => stage.locator('[data-do="' + key + '"]').first();
    const act = async (node) => (phone ? node.tap() : node.press('Enter'));
    const go = (key) => act(q(key));
    const phase = (key) => stage.locator('#app[data-phase=' + key + ']').waitFor();
    async function fit() {
      await page.waitForFunction(() => {
        const f = document.querySelector('.switchboardStudy iframe');
        const doc = f?.contentDocument,
          box = doc?.querySelector('#app')?.getBoundingClientRect();
        return (
          box &&
          Math.abs(f.clientHeight - box.height) <= 1 &&
          doc.documentElement.scrollWidth <= f.clientWidth + 1 &&
          document.documentElement.scrollWidth <= innerWidth + 1
        );
      });
    }
    await page.goto(base + '/?p=clockwork&lang=' + lang, { waitUntil: 'domcontentloaded' });
    await page.locator('[data-ready=yes]').waitFor();
    await page.evaluate(() => document.fonts.ready);
    await stage.locator('body[data-ready=true]').waitFor();
    await fit();
    assert.equal(await iframe.getAttribute('title'), 'SWITCHBOARD 07');
    assert.equal(await iframe.getAttribute('src'), '/play/switchboard/?lang=' + lang);
    assert.equal(
      await stage.locator('body').getAttribute('data-graphics'),
      flat ? 'schematic' : 'webgl',
    );
    assert.equal(await stage.locator('html').getAttribute('lang'), lang);
    assert.equal(await page.locator('.workStudy .shotNav span').textContent(), '2 / 2');
    assert.match(
      await page.locator('.switchboardStudy header a').getAttribute('href'),
      /\/tree\/main\/projects\/switchboard$/,
    );
    const help = await page.locator('.switchboardStudy .labBand p').evaluate((p) => {
      const r = document.createRange();
      r.selectNodeContents(p);
      const rect = p.getBoundingClientRect();
      return rect.height - r.getBoundingClientRect().height;
    });
    assert.ok(help < 16, 'Controls must sit beside or below the guide with no empty column');
    if (phone) assert.ok((await iframe.boundingBox()).y < height - 90);
    await save(page, 'desk-' + width);
    await iframe.evaluate((f) => f.scrollIntoView({ block: 'start', behavior: 'instant' }));
    await go('power');
    await phase('halt');
    await fit();
    assert.equal(await stage.locator('.ledset>span.fail').count(), 1);
    await go('part:ram');
    assert.ok(await q('fit:ram:pair').isDisabled());
    await go('isolate');
    await phase('off');
    await go('fit:ram:pair');
    await go('dismiss');
    await go('power');
    await phase('ready');
    await go('load');
    await phase('passed');
    await go('closeJob');
    await phase('closed');
    assert.equal(await stage.locator('[data-value=grade]').innerText(), '100 / 100');
    assert.equal(await stage.locator('[data-value=total]').innerText(), '1 / 8');
    await fit();
    await save(page, 'accepted-' + width);
    await go('job:2');
    await phase('off');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await stage.locator('body[data-ready=true]').waitFor();
    await go('power');
    await phase('halt');
    assert.match(await stage.locator('.readout h3').innerText(), /CPU/);
    if (phone) {
      await page.setViewportSize({ width: 844, height: 390 });
      await fit();
      await page.setViewportSize({ width, height });
      await fit();
    }
    const link = page.locator('a[href*="&job=3"]');
    const [pop] = await Promise.all([page.waitForEvent('popup'), act(link)]);
    await pop.locator('body[data-ready=true]').waitFor();
    assert.equal(new URL(pop.url()).searchParams.get('job'), '3');
    await pop.locator('[data-do=power]').first().click();
    await pop.locator('#app[data-phase=halt]').waitFor();
    assert.match(await pop.locator('.readout h3').innerText(), /BOOT/);
    await pop.close();
    const fallback = page.locator('a[href*="&gpu=0"]');
    const [light] = await Promise.all([page.waitForEvent('popup'), act(fallback)]);
    await light.locator('body[data-ready=true][data-graphics=schematic]').waitFor();
    await light.close();
    assert.equal(await page.locator('.driveTasks button').count(), 4);
    assert.deepEqual(errors, []);
    assert.deepEqual(writes, []);
  });
