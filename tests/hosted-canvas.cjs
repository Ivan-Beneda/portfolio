// Play the real Unity player inside the portfolio. No server save or score submission.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const test = require('node:test');
const base = process.env.QA_BASE || 'http://127.0.0.1:5173/';
test('Vetrisko holds the host viewport after a portrait start, repeated turns and fullscreen', async () => {
  const b = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
  try {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 2,
      reducedMotion: 'reduce',
    });
    p.setDefaultTimeout(105000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(new URL('/?p=vetrisko', base).href, { waitUntil: 'domcontentloaded' });
    const frame = p.locator('.labStage iframe');
    await frame.waitFor();
    const game = p.frameLocator('.labStage iframe');
    const panel = async (name) =>
      game.locator('body[data-ready=true][data-panel=' + name + ']').waitFor({ state: 'attached' });
    await panel('Cover');
    await frame.evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
    await p.waitForTimeout(500);
    const r = await frame.boundingBox();
    await p.touchscreen.tap(r.x + r.width * 0.5, r.y + r.height * 0.639);
    await panel('Walk');
    const fits = async (w, h, full) => {
      await p.setViewportSize({ width: w, height: h });
      await p.waitForTimeout(250);
      const metrics = await frame.evaluate((el) => {
        const page = el.getBoundingClientRect(),
          ctx = el.contentWindow;
        const canvas = el.contentDocument.querySelector('#valley').getBoundingClientRect();
        return {
          top: page.top,
          bottom: page.bottom,
          width: page.width,
          height: page.height,
          edges: [canvas.left, canvas.top, canvas.right, canvas.bottom],
          viewport: [ctx.innerWidth, ctx.innerHeight],
          visible: Math.max(0, Math.min(innerHeight, page.bottom) - Math.max(0, page.top)),
          full: document.fullscreenElement === el,
          focused: el.contentDocument.activeElement?.tagName,
        };
      });
      const v = metrics.viewport;
      assert.deepEqual(metrics.edges, [0, 0, ...v]);
      assert.ok(metrics.height <= h + 0.5 && metrics.width <= w + 0.5, JSON.stringify(metrics));
      assert.equal(metrics.full, full);
      if (full) {
        assert.deepEqual(v, [w, h]);
        assert.equal(metrics.focused, 'CANVAS');
      } else assert.ok(metrics.height - metrics.visible < 2, JSON.stringify(metrics));
    };
    for (const size of [
      [568, 320],
      [844, 390],
      [568, 320],
      [640, 360],
      [320, 568],
      [540, 320],
      [390, 844],
    ])
      await fits(...size, false);
    await p.locator('.labBand button').filter({ hasText: 'Celá obrazovka' }).tap();
    await p.waitForFunction(() => document.fullscreenElement?.tagName === 'IFRAME');
    for (const size of [
      [390, 844],
      [568, 320],
      [844, 390],
      [568, 320],
      [390, 844],
    ])
      await fits(...size, true);
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
});
