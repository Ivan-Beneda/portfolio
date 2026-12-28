// End-to-end checks for the local production worker and the public portfolio.
// The Montio endpoint validates a fictitious in-memory journal. No identity or payment is used.
const { chromium } = require('playwright');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const base = (process.env.QA_BASE || 'http://127.0.0.1:8793/').replace(/\/$/, '');
let engine;
test.before(async () => {
  engine = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => {
  if (engine) await engine.close();
});
for (const [lang, width, touch] of [
  ['sk', 1366, false],
  ['en', 390, true],
]) {
  async function start(t, id) {
    const context = await engine.newContext({
      viewport: { width, height: 900 },
      isMobile: touch,
      hasTouch: touch,
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    const errors = [];
    context.on('page', (p) => p.on('pageerror', (e) => errors.push(e.message)));
    page.on('pageerror', (e) => errors.push(e.message));
    page.setDefaultTimeout(25000);
    t.after(async () => {
      await context.close();
      assert.deepEqual(errors, []);
    });
    await page.goto(base + '/?p=' + id + (lang === 'en' ? '&lang=en' : ''), {
      waitUntil: 'domcontentloaded',
    });
    await page.locator('[data-ready=yes]').waitFor();
    const frame = page.frameLocator('.labStage iframe');
    await page.locator('.labStage iframe').scrollIntoViewIfNeeded();
    await frame.locator('body[data-ready=true]').waitFor({ state: 'attached' });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    assert.ok(
      await frame
        .locator('body')
        .evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
    );
    const link = async (query) => {
      const a = page.locator('.labStage a[href$="' + query + '"]');
      assert.equal(await a.getAttribute('href'), '/play/' + id + '/?lang=' + lang + query);
      const [pop] = await Promise.all([context.waitForEvent('page'), a.click()]);
      pop.setDefaultTimeout(25000);
      await pop.locator('body[data-ready=true]').waitFor({ state: 'attached' });
      return pop;
    };
    return { page, frame, link };
  }
  test(
    'Stream the real Go engine, compare geometry, then inspect the two radio textures · ' + lang,
    async (t) => {
      const { frame, link } = await start(t, 'meshledger');
      const count = async (loc) => Number((await loc.textContent()).replace(/\D/g, ''));
      await frame.locator('#csv:enabled').waitFor();
      assert.equal(await count(frame.locator('#total1')), 36480);
      const p = await link('&example=relay');
      await p.locator('#csv:enabled').waitFor();
      assert.equal(await p.getAttribute('body', 'data-engine'), 'worker');
      assert.equal(await p.textContent('#name1'), 'relay-game.glb');
      assert.equal(await p.locator('#rows tr').count(), 19);
      for (const [index, n] of [4216180, 983064].entries()) {
        assert.equal(Number(await p.getAttribute('#meter' + index, 'value')), n);
        assert.equal(await count(p.locator('#total' + index)), 13422);
      }
      await p.locator('#levels summary').press('Enter');
      assert.equal(await p.locator('#levels-body tr').count(), 11);
      await p.locator('#levels summary').press('Enter');
      await p.locator('#find-copy').press('Enter');
      assert.equal(await p.inputValue('#image-select'), '2');
      const [file] = await Promise.all([p.waitForEvent('download'), p.locator('#csv').click()]);
      assert.equal(file.suggestedFilename(), 'meshledger-compare.csv');
      const csv = await fs.readFile(await file.path(), 'utf8');
      for (const n of [13422, 4216180, 983064]) assert.ok(csv.includes(String(n)));
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    },
  );

  test(
    'Correct two sample receipts, reconcile a faulty copy and preserve the original journal · ' +
      lang,
    async (t) => {
      const { page, frame: host, link } = await start(t, 'montio-workflow');
      const events = [];
      const p = await link('&view=documents');
      const frame = p;
      const use = (selector) =>
        touch ? p.locator(selector).tap() : p.locator(selector).press('Enter');
      const wait = async (n) => {
        await p
          .locator('#sync[data-state=ok]')
          .filter({ hasText: new RegExp(' ' + n + '$') })
          .waitFor();
        events.push(n);
      };
      const calls = [];
      p.on('response', (r) => {
        if (new URL(r.url()).pathname === '/api/montio' && r.request().method() === 'POST')
          calls.push(r.status());
      });
      await wait(7);
      assert.equal(await frame.locator('html').getAttribute('lang'), lang);
      assert.equal(await frame.locator('[aria-invalid=true]').count(), 2);
      await use('[data-copy=serial]');
      await use('[data-copy=amount]');
      await use('#file-paper');
      await use('#confirm-file');
      await wait(8);
      await use('[data-review=approve]');
      await use('#confirm');
      await wait(9);
      await use('.paired-case');
      await use('[data-copy=kind]');
      await use('[data-copy=amount]');
      await use('#file-paper');
      await use('#confirm-file');
      await wait(10);
      await use('[data-review=approve]');
      await use('#confirm');
      await wait(11);
      await use('#handoff');
      await use('#pay');
      await use('#confirm');
      await wait(12);
      await use('#detail [data-balance="2"]');
      await use('#practice');
      await use('[data-repair="6"]');
      await use('[data-repair="5"]');
      assert.equal(await frame.locator('.pair-row.problem').count(), 0);
      assert.equal(await frame.locator('.pair-row').count(), 2);

      assert.deepEqual(events, [7, 8, 9, 10, 11, 12]);
      assert.deepEqual(calls.slice(-5), [200, 200, 200, 200, 200]);
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      await p.close();
      await page.bringToFront();
      // Both tabs refer to one local demo journal. The old view must lock
      // before offering an explicit reload of the other tab's five updates.
      await host.locator('#warning:not([hidden]) #refresh').waitFor();
      assert.equal(await host.locator('#reset').isDisabled(), true);
      assert.equal(await host.locator('#new').isDisabled(), true);
      await host.locator('#refresh').click();
      await host.locator('#sync[data-state=ok]').filter({ hasText: / 12$/ }).waitFor();
      assert.equal(await host.locator('#warning').isVisible(), false);
    },
  );
}
