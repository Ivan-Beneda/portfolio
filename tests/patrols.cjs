const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { drive, advance } = require('./pilot.cjs');
const base = (process.env.QA_BASE || 'http://127.0.0.1:5173/').replace(/\/$/, '');
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => {
  await browser?.close();
});

for (const fly of [false, true])
  test(
    fly
      ? 'Luna Drift · six survey flights through the English controls'
      : 'Ember Run · seven patrols through the Slovak controls',
    { timeout: 600000 },
    async (t) => {
      const { postTape, approachTape } = await import('./campaign-inputs.mjs');
      const id = fly ? 'luna' : 'ember';
      const page = await browser.newPage({
        viewport: { width: 1250, height: 940 },
        reducedMotion: 'reduce',
      });
      page.setDefaultTimeout(13000);
      const errors = [],
        posts = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('request', (r) => {
        if (r.method() === 'POST' && r.url().includes('/api/'))
          posts.push(new URL(r.url()).pathname);
      });
      const selector = fly ? '.radioBank button' : '.postTracks button';
      const steps = fly ? 6 : 7;
      const medals = () =>
        page.evaluate((k) => JSON.parse(localStorage.getItem('ib.voyage.' + k)), id);
      const mode = () => page.locator('.dispatch').getAttribute('data-mode');
      const click = async (locator) => {
        await locator.evaluate((b) => {
          if (b.disabled) throw Error('Control disabled ' + b.textContent);
          b.click();
        });
        await page.clock.runFor(64);
      };
      try {
        const epoch = new Date('2026-01-01T12:00:00Z');
        await page.clock.install({ time: epoch });
        const addr = base + '/?p=' + id + (fly ? '&lang=en' : '');
        await page.goto(addr, { waitUntil: 'domcontentloaded' });
        await page.locator('[data-ready=yes] .dispatch canvas').waitFor();
        await page.clock.pauseAt(new Date(epoch.getTime() + 60000));
        await click(page.locator('.runChoice button').nth(1));
        const chapters = page.locator(selector);
        assert.equal(await chapters.count(), steps);
        for (let i = 0; i < steps; i++) {
          await click(chapters.nth(i));
          assert.equal(await mode(), 'ready');
          const tape = (fly ? approachTape : postTape)(i);
          await drive(page, tape, { fly });
          await advance(page, tape.length + 5, { fly });
          const report = await page.locator('.runReport').allTextContents();
          assert.equal(await mode(), 'over', id + ' ' + i + ' ' + report);
          assert.equal((await medals())?.[i], 3, id + ' ' + i + ' ' + report);
          assert.ok((await chapters.nth(i).getAttribute('aria-label')).includes('3/3'));
          t.diagnostic(
            id +
              ' ' +
              (i + 1) +
              ' · ' +
              tape.length +
              ' controls · ' +
              report.join(' ').slice(0, 86),
          );
          if (i + 1 < steps) assert.equal(await chapters.nth(i + 1).isDisabled(), false);
        }
        assert.deepEqual(await medals(), Array(steps).fill(3));
        await page.clock.resume();
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.locator('[data-ready=yes] .dispatch canvas').waitFor();
        await page.locator('.runChoice button').nth(1).click();
        await page.locator(selector).last().waitFor();
        assert.equal(await chapters.last().getAttribute('aria-pressed'), 'true');
        assert.equal(
          await chapters.evaluateAll(
            (bs) => bs.filter((b) => b.getAttribute('aria-label').includes('3/3')).length,
          ),
          steps,
        );
        assert.deepEqual(posts, []);
        assert.deepEqual(errors, []);
      } finally {
        await page.close();
      }
    },
  );
