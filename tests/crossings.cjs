// Real detail links open a separate experiment without changing the embedded app.
// These examples run on local sample data. No feed download or public POST.
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium } = require('playwright');
const base = new URL(process.env.QA_BASE || 'http://127.0.0.1:8793/');
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => {
  await browser?.close();
});
const cases = [
  [
    'vydajna',
    '&demo=return',
    'body[data-ready=true] select[data-input="condition:KAM-01"]',
    async (p, act) => {
      const action = (key) => act('button[data-cmd="' + key + '"]:visible');
      const pick = (code, value) =>
        p.selectOption('select[data-input="condition:' + code + '"]', value);
      assert.equal(await p.locator('.condition select').count(), 4);
      await pick('KAM-01', 'signal');
      await pick('STA-01', 'ok');
      await action('sheet:intake');
      await p.locator('#panel').filter({ hasText: 'V-206' }).waitFor();
      await action('receive');
      assert.equal(await p.locator('.condition select').count(), 2);
      assert.equal(await p.locator('.related .blocked').count(), 1);
      await act('button.link-row[data-cmd="ticket:V-206"]:visible');
      await act('button.primary[data-cmd="edit"]:visible');
      assert.match(await p.textContent('#panel .proposal'), /KAM-02/);
      assert.ok(await p.isDisabled('#panel button[data-cmd="commit"]'));
      await action('substitute');
      await action('commit');
      assert.match(await p.textContent('.units'), /KAM-02/);
      for (const key of [
        'tab:service',
        'service:KAM-01',
        'start:KAM-01',
        'test:KAM-01',
        'fail:KAM-01',
      ])
        await action(key);
      assert.equal(await p.locator('[data-cmd="pass:KAM-01"]').count(), 0);
      await action('test:KAM-01');
      await action('pass:KAM-01');
      assert.equal(await p.locator('.stock-item[aria-pressed=true] .free').count(), 1);
      await p.reload({ waitUntil: 'domcontentloaded' });
      await p.locator('body[data-ready=true] .condition select').first().waitFor();
      assert.equal(await p.locator('.condition select').count(), 4);
    },
  ],
  [
    'economy-lab',
    '&view=deadline',
    '#deadline[data-ready=true]',
    async (p, act) => {
      await p.selectOption('#preset', '2');
      await p.locator('#deadline[data-ready=true]').waitFor();
      await act('[data-cap="2"]');
      assert.match(await p.textContent('#cap-title'), /959/);
      assert.match(await p.textContent('#control-seed'), /428.*988/);
      assert.equal(await p.getAttribute('#batch-note', 'data-diff'), 'true');
      await act('[data-witness=buy]');
      assert.equal(await p.inputValue('#pair'), '1');
      assert.equal(await p.getAttribute('#trace-plot', 'aria-valuenow'), '60');
    },
  ],
  [
    'prestup-bk',
    '&view=delay',
    '#delay-heading',
    async (p, act) => {
      const chosen = () => p.inputValue('#delay-range');
      await act('[data-window="181"]');
      assert.equal(await chosen(), '181');
      assert.match(await p.innerText('#ride-title'), /07:58/);
      await act('[data-shift="-1"]');
      assert.equal(await chosen(), '180');
      await p.locator('#delay-range').press('ArrowRight');
      assert.equal(await chosen(), '181');
      assert.equal(await p.getAttribute('[data-window="181"]', 'aria-pressed'), 'true');
    },
  ],
  [
    'rozpocet-trnavy',
    '&view=changes&year=2025&group=programme&focus=transport',
    '#ledger-heading',
    async (p, act) => {
      assert.deepEqual(await p.locator('.entry-count b').allTextContents(), ['174', '8']);
      assert.match(await p.getAttribute('.programme-ref a', 'href'), /#page=90$/);
      await act('[data-do="step:overall"]');
      assert.match(await p.innerText('.group-id'), /V\/B\/04\/640\/transport/);
      await act('[data-do="part:V/B/04/630/transport"]');
      assert.equal(new URL(p.url()).searchParams.get('part'), 'V/B/04/630/transport');
      assert.match(await p.innerText('#reading'), /630/);
    },
  ],
  [
    'pathsmith',
    '&view=convoy',
    '#mill',
    async (p, act) => {
      const pair = async (id) => (await p.locator('#' + id + ' td').allTextContents()).slice(0, 2);
      await act('#mill');
      assert.deepEqual(await pair('total-cost'), ['320', '430']);
      assert.deepEqual(await pair('waits'), ['34', '44']);
      assert.deepEqual(await pair('last-arrival'), ['35', '45']);
      await p.selectOption('#duration', '8');
      assert.deepEqual(await pair('total-cost'), ['320', '388']);
      assert.deepEqual(await pair('waits'), ['34', '86']);
      await act('#convoy-end');
      assert.equal(await p.inputValue('#trace-time'), '45');
    },
  ],
  [
    'orbit-workshop',
    '&view=transfer',
    '#synchronise',
    async (p, act) => {
      await act('#synchronise');
      await act('#at-gate');
      assert.equal(await p.getAttribute('#transfer', 'data-outcome'), 'lock');
      assert.match(await p.innerText('#wait-val'), /^1[.,]394 t$/);
      assert.match(await p.innerText('#live-speed'), /^0[.,]000 u\/t$/);
      await p.selectOption('#experiment', '1');
      assert.match(await p.innerText('#live-distance'), /^0[.,]000 u$/);
      assert.match(await p.innerText('#live-speed'), /^0[.,]364 u\/t$/);
    },
  ],
];
for (const [id, query, selector, exercise] of cases)
  for (const lang of ['sk', 'en'])
    test(id + ' / ' + lang + ' opens and completes its linked exercise', async (t) => {
      const phone = lang === 'en';
      const context = await browser.newContext({
        viewport: phone ? { width: 360, height: 800 } : { width: 1400, height: 920 },
        isMobile: phone,
        hasTouch: phone,
        reducedMotion: 'reduce',
      });
      context.setDefaultTimeout(22000);
      const errors = [];
      context.on('page', (p) => p.on('pageerror', (err) => errors.push(err.message)));
      context.on('request', (req) => {
        if (new URL(req.url()).pathname.startsWith('/api/') && req.method() !== 'GET')
          errors.push('Unexpected API mutation');
      });
      t.after(async () => {
        await context.close();
        assert.deepEqual(errors, []);
      });
      const page = await context.newPage();
      await page.goto(new URL('/?p=' + id + '&lang=' + lang, base).href, {
        waitUntil: 'domcontentloaded',
      });
      const path = '/play/' + id + '/?lang=' + lang;
      const frame = page.locator('.labStage iframe');
      await frame.scrollIntoViewIfNeeded();
      await page
        .frameLocator('.labStage iframe')
        .locator('#app > *')
        .first()
        .waitFor({ state: 'attached' });
      const embedded = await frame.evaluate((f) => f.contentWindow.location.href);
      const anchor = page.locator('.labShortcut[href="' + path + query + '"]');
      assert.equal(await anchor.getAttribute('target'), '_blank');
      if (id === 'rozpocet-trnavy')
        assert.equal(
          await page.locator('.labShortcut[href="' + path + '&year=2025&basis=plan"]').count(),
          1,
        );
      const [p] = await Promise.all([
        context.waitForEvent('page'),
        phone ? anchor.tap() : anchor.press('Enter'),
      ]);
      await p.locator(selector).waitFor();
      assert.equal(new URL(p.url()).pathname, new URL(path, base).pathname);
      assert.deepEqual(
        await p.evaluate(() => [
          document.referrer,
          window.opener === null,
          document.documentElement.lang,
        ]),
        ['', true, lang],
      );
      await exercise(p, async (s) => (phone ? p.locator(s).tap() : p.locator(s).press('Enter')));
      assert.ok(
        await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        'experiment fits the screen',
      );
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        'project detail fits the screen',
      );
      assert.equal(await frame.evaluate((f) => f.contentWindow.location.href), embedded);
      assert.ok(
        await frame.evaluate(
          (f) => f.contentDocument.documentElement.scrollWidth <= f.contentWindow.innerWidth + 1,
        ),
        'embedded project fits its frame',
      );
    });
