const { chromium } = require('playwright');
const { labs } = require('../lib/labs.js');
const assert = require('node:assert/strict');
const test = require('node:test');
const base = new URL(process.env.QA_BASE || 'http://127.0.0.1:5173/');
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => {
  await browser?.close();
});
for (const lang of ['sk', 'en']) {
  test('Embedded applications load in the catalogue · ' + lang, async (t) => {
    const phone = lang === 'en';
    const list = labs((a, b) => (phone ? b : a)).filter((p) => p.embed);
    const failed = [];
    let shortcuts = 0;
    for (const project of list) {
      const p = await browser.newPage({
        viewport: phone ? { width: 360, height: 800 } : { width: 1366, height: 900 },
        hasTouch: phone,
        isMobile: phone,
        reducedMotion: 'reduce',
      });
      const issues = [];
      p.setDefaultTimeout(50000);
      p.on('pageerror', (e) => issues.push(e.message.slice(0, 110)));
      p.on('response', (r) => {
        const url = new URL(r.url());
        if (url.origin === base.origin && r.status() >= 400)
          issues.push(url.pathname + ' HTTP ' + r.status());
      });
      try {
        const route = '?p=' + project.id + '&lang=' + lang;
        const path = '/play/' + project.id + '/?lang=' + lang;
        const res = await p.goto(new URL(route, base).href, { waitUntil: 'domcontentloaded' });
        assert.equal(res.status(), 200);
        await p.locator('[data-ready=yes]').waitFor();
        const iframe = p.locator('.labStage iframe');
        assert.equal(
          await iframe.getAttribute('src'),
          project.id === 'vetrisko' ? path + '&fit=host' : path,
        );
        await iframe.scrollIntoViewIfNeeded();
        await p
          .frameLocator('.labStage iframe')
          .locator('body[data-ready=true]')
          .waitFor({ state: 'attached', timeout: 85000 });
        const data = await iframe.evaluate(async (frame) => {
          const doc = frame.contentDocument;
          await doc.fonts.ready;
          await new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          );
          const rect = frame.getBoundingClientRect();
          return {
            lang: doc.documentElement.lang,
            view: [frame.contentWindow.innerWidth, frame.contentWindow.innerHeight],
            over: [
              doc.documentElement.scrollWidth - frame.contentWindow.innerWidth,
              document.documentElement.scrollWidth - innerWidth,
              rect.right - innerWidth,
            ],
            body: doc.body.getBoundingClientRect().height,
            drawings: doc.querySelectorAll('svg,canvas,img').length,
            copy: doc.body.innerText.trim().length,
          };
        });
        assert.ok(
          data.view[0] >= 250 && data.view[1] >= 220 && data.body >= 150,
          JSON.stringify(data),
        );
        assert.ok(
          data.over.every((pixels) => pixels <= 2),
          JSON.stringify(data),
        );
        assert.ok(data.copy > 25 || data.drawings, JSON.stringify(data));
        assert.equal(data.lang, lang);
        const links = await p
          .locator('.labBand a')
          .evaluateAll((nodes) => nodes.map((a) => [a.getAttribute('href'), a.target, a.rel]));
        assert.ok(links.some(([href]) => href === path));
        for (const [href, target, rel] of links) {
          assert.ok(href.startsWith(path) && target === '_blank' && rel.includes('noreferrer'));
          if (href !== path) shortcuts++;
        }
        assert.deepEqual(issues, []);
      } catch (err) {
        const issue =
          project.id +
          ' ' +
          lang +
          ' ' +
          err.message.slice(0, 280) +
          ' ' +
          JSON.stringify(issues.slice(0, 2));
        t.diagnostic(issue);
        failed.push(issue);
      } finally {
        await p.close();
      }
    }
    t.diagnostic(list.length + ' embedded projects and ' + shortcuts + ' shortcuts');
    assert.deepEqual(failed, []);
  });
}

// The timetable loads after the host. A walkthrough below it must remain
// under the pointer if data arrives between the press and the release.
for (const [width, lang] of [
  [320, 'en'],
  [768, 'sk'],
  [1440, 'sk'],
]) {
  test('Semester FPV keeps a pending press on the film at ' + width + ' px', async () => {
    const phone = width < 600;
    const p = await browser.newPage({
      viewport: { width, height: phone ? 800 : 912 },
      reducedMotion: 'reduce',
      isMobile: phone,
      hasTouch: phone,
    });
    const { promise, resolve } = Promise.withResolvers();
    try {
      p.setDefaultTimeout(25000);
      await p.route('**/play/semester-fpv/plans.json', async (route) => {
        await promise;
        await route.continue();
      });
      const held = p.waitForRequest('**/play/semester-fpv/plans.json');
      await Promise.all([
        held,
        p.goto(new URL('/?p=semester-fpv&lang=' + lang, base).href, {
          waitUntil: 'domcontentloaded',
        }),
      ]);
      await p.locator('[data-ready=yes]').waitFor();
      const panel = p.locator('details.nativeClip > summary');
      await panel.evaluate(async (el) => {
        await document.fonts.ready;
        el.scrollIntoView({ block: 'center', behavior: 'instant' });
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      });
      const box = await panel.boundingBox();
      assert.ok(box);
      await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await p.mouse.down();
      resolve();
      await p
        .frameLocator('.labStage iframe')
        .locator('body[data-ready=true]')
        .waitFor({ state: 'attached' });
      await p.locator('.labStage:not([data-initial])').waitFor();
      await p.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
      );
      const after = await panel.boundingBox();
      await p.mouse.up();
      assert.ok(after && Math.abs(after.y - box.y) <= 2, JSON.stringify({ box, after }));
      await p.locator('details.nativeClip[open] .filmStart').waitFor();
    } finally {
      resolve();
      await p.close();
    }
  });
}
