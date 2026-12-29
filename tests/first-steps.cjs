// Start the public detail directly. Opening a hint must leave the game mounted.
const { chromium } = require('playwright');
const { collection } = require('../lib/projects.js');
const { starts } = require('../lib/first-steps.js');
const assert = require('node:assert/strict');
const test = require('node:test');
const base = new URL(process.env.QA_BASE || 'http://127.0.0.1:5173/');
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => browser?.close());
const plain = (text) => text.replace(/[\x60*]/g, '').trim();
for (const en of [false, true]) {
  const language = en ? 'en' : 'sk';
  test('First steps · ' + language + ' · ' + (en ? 'touch' : 'keyboard'), async (t) => {
    const p = await browser.newPage({
      viewport: en ? { width: 390, height: 844 } : { width: 1366, height: 840 },
      reducedMotion: 'reduce',
      isMobile: en,
      hasTouch: en,
    });
    p.setDefaultTimeout(20000);
    const errors = [];
    p.on('pageerror', (e) => errors.push([new URL(p.url()).search, e.message]));
    t.after(async () => await p.close());
    const all = collection((a, b) => (en ? b : a)).filter((x) => x.type === 1);
    let count = 0,
      steps = 0;
    for (const game of all) {
      const { id } = game;
      let url = new URL('?p=' + id + (en ? '&lang=en' : ''), base).href;
      const response = await p.goto(url, { waitUntil: 'domcontentloaded' });
      assert.equal(response.status(), 200, id);
      await p.locator('[data-ready=yes]').waitFor();
      const guide = p.locator('details.gameLead'),
        summary = guide.locator('summary');
      assert.equal(await guide.count(), 1, id);
      const note = starts[id][Number(en)];
      assert.equal(await guide.getAttribute('data-for'), id);
      assert.equal(await guide.getAttribute('open'), null);
      assert.ok((await summary.innerText()).includes(note.goal), id);
      if (game.companion) assert.ok((await summary.innerText()).includes(game.companion.title), id);
      const iframe = game.embed ? await p.locator('.labStage iframe').elementHandle() : null;
      const before = await p.evaluate(() => history.length);
      if (en) {
        // The host can hydrate before the action labels have their final widths.
        await p.evaluate(() => document.fonts.ready.then(() => true));
        await summary.tap();
      } else await summary.press('Enter');
      await p.locator('details.gameLead[data-for="' + id + '"] ol').waitFor();
      const copy = await guide.locator('li').allTextContents();
      assert.deepEqual(copy, note.steps.map(plain), id);
      if (note.setup)
        assert.match(await guide.locator('div > p').first().textContent(), /Windows x64/);
      if (game.embed)
        assert.ok(
          (await guide.locator('.gameControls').innerText()).includes(plain(game.guide)),
          id,
        );
      if (id === 'medznik')
        assert.ok((await guide.innerText()).includes(en ? 'Continue' : 'Pokračovať'));
      const bounds = await guide.evaluate((node) =>
        [node, ...node.querySelectorAll('li,summary,ol,p,kbd')]
          .filter(
            (el) =>
              (el.scrollWidth > el.clientWidth + 1 && el.clientWidth) ||
              el.getBoundingClientRect().right > innerWidth + 1,
          )
          .map((el) => el.tagName),
      );
      assert.deepEqual(bounds, [], id);
      if (en) await summary.tap();
      else await summary.press('Space');
      assert.equal(await guide.getAttribute('open'), null, id);
      if (!en) assert.ok(await summary.evaluate((el) => el === document.activeElement), id);
      if (iframe)
        assert.ok(
          await iframe.evaluate((el) => el === document.querySelector('.labStage iframe')),
          id,
        );
      assert.equal(await p.evaluate(() => history.length), before, id);
      assert.equal(p.url(), url, id);
      count++;
      steps += copy.length;
    }
    assert.equal(count, 22);
    assert.equal(steps, 66);
    assert.deepEqual(errors, []);
    t.diagnostic(count + ' titles · ' + steps + ' steps');
  });
}

// Same point before and after the web fonts arrive. A fresh locator after
// fonts.ready alone would conceal a line wrap underneath an incoming tap.
test('A tap on First steps survives a delayed font swap', async (t) => {
  for (const [id, width, en] of [
    ['crates', 390, true],
    ['skyweave', 390, true],
    ['minitrnava-lab', 320, false],
    ['medznik', 320, false],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height: 844 },
      hasTouch: true,
      isMobile: true,
      reducedMotion: 'reduce',
    });
    let unblock;
    const pending = new Promise((resolve) => {
      unblock = resolve;
    });
    let fonts = 0;
    try {
      await p.route('**/*', async (route) => {
        const req = route.request();
        if (req.resourceType() === 'font' && req.frame() === p.mainFrame()) {
          fonts++;
          await pending;
        }
        await route.continue();
      });
      const url = new URL('?p=' + id + (en ? '&lang=en' : ''), base).href;
      await p.goto(url, { waitUntil: 'domcontentloaded' });
      await p.locator('[data-ready=yes]').waitFor();
      const summary = p.locator('details.gameLead summary');
      await summary.scrollIntoViewIfNeeded();
      await p.waitForFunction(() => document.fonts.status === 'loading');
      const box = await summary.boundingBox();
      const x = box.x + box.width / 2,
        y = box.y + box.height / 2;
      unblock();
      await p.evaluate(async () => {
        await document.fonts.ready;
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      });
      assert.ok(fonts > 0);
      assert.ok(
        await summary.evaluate(
          (el, { x, y }) => el.contains(document.elementFromPoint(x, y)),
          { x, y },
        ),
        id + ' kept its original tap target',
      );
      await p.touchscreen.tap(x, y);
      await p.locator('details.gameLead[open] ol').waitFor({ timeout: 5000 });
      assert.equal(p.url(), url, id);
      t.diagnostic(id + ' at ' + width + ' px');
    } finally {
      unblock();
      await p.close();
    }
  }
});
