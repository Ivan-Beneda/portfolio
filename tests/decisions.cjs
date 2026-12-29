// End-to-end examples from the portfolio. Submit the sample payout only to a local Worker.
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium } = require('playwright');
const base = new URL(process.env.QA_BASE || 'http://127.0.0.1:8793/');
const local = ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname);
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => {
  await browser?.close();
});
async function scenario(t, id, film, view, lang, width) {
  const touch = width < 600;
  const context = await browser.newContext({
    viewport: { width, height: touch ? 844 : 930 },
    isMobile: touch,
    hasTouch: touch,
    reducedMotion: 'reduce',
  });
  context.setDefaultTimeout(18000);
  const errors = [];
  context.on('page', (page) => page.on('pageerror', (e) => errors.push(e.name)));
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
  });
  const page = await context.newPage();
  const res = await page.goto(new URL('/?p=' + id + '&lang=' + lang, base).href, {
    waitUntil: 'domcontentloaded',
  });
  assert.equal(res.status(), 200);
  await page.locator('[data-ready=yes] .proofJump').waitFor();
  const clip = page.locator('.playback video');
  assert.equal(
    await clip.getAttribute('poster'),
    '/' + film + (lang === 'en' ? '-en' : '') + '.webp',
  );
  const iframe = page.locator('.labStage iframe');
  await iframe.scrollIntoViewIfNeeded();
  const f = page.frameLocator('.labStage iframe');
  await f.locator('body[data-ready=true]').waitFor({ state: 'attached' });
  await fits(page);
  const prev = await iframe.evaluate((el) => el.contentWindow.location.href);
  const target = '&view=' + view;
  const a = page.locator('.labShortcut[href$="' + target + '"]');
  const [p] = await Promise.all([context.waitForEvent('page'), touch ? a.tap() : a.press('Enter')]);
  await p.locator('body[data-ready=true]').waitFor({ state: 'attached' });
  assert.deepEqual(
    await p.evaluate(() => [location.search, document.referrer, window.opener === null]),
    ['?lang=' + lang + target, '', true],
  );
  await fits(p);
  const use = (sel) => (touch ? p.locator(sel).tap() : p.locator(sel).press('Enter'));
  const check = async () => {
    await fits(p);
    assert.equal(await iframe.evaluate((el) => el.contentWindow.location.href), prev);
    assert.ok(await f.locator('body[data-ready=true]').count());
  };
  return { p, touch, use, check };
}
async function fits(page) {
  const extra = await page.evaluate(async () => {
    await document.fonts.ready;
    return document.documentElement.scrollWidth - innerWidth;
  });
  assert.ok(extra <= 1, 'Overflow of ' + extra + 'px');
}
for (const [lang, width] of [
  ['sk', 1440],
  ['en', 390],
  ['sk', 320],
]) {
  const title = lang + ' · ' + width + ' px';
  test('Prestup BK · same delay, different connection · ' + title, async (t) => {
    const { p, touch, check } = await scenario(
      t,
      'prestup-bk',
      'prestup-choice',
      'compare',
      lang,
      width,
    );
    const lines = () =>
      p
        .locator('#ride .line-summary .badge')
        .evaluateAll((nodes) => nodes.map((el) => el.lastChild.textContent.trim()));
    const state = async (direct) => {
      const which = direct ? 'direct' : 'fast';
      assert.ok(await p.isChecked('#choice-' + which));
      assert.equal(await p.inputValue('#delay-range'), '1081');
      assert.equal(await p.inputValue('#delay-goal'), '50');
      assert.deepEqual(await lines(), direct ? ['D80'] : ['D12', 'D24']);
      assert.match(
        await p.innerText('.change-summary'),
        direct ? /1 (prestup|change|transfer)/i : /2 (prestup|change|transfer)/i,
      );
      await fits(p);
    };
    await state(false);
    assert.match(await p.innerText('#delay-comparison'), /10 min/);
    if (touch) await p.tap('#choice-direct');
    else await p.locator('#choice-fast').press('ArrowRight');
    await state(true);
    if (touch) await p.tap('#choice-fast');
    else await p.locator('#choice-direct').press('ArrowLeft');
    await state(false);
    await check();
  });
  test('Economy Lab · compare round 61 and reopen the same pair · ' + title, async (t) => {
    const { p, use, check } = await scenario(
      t,
      'economy-lab',
      'economy-limits',
      'deadline',
      lang,
      width,
    );
    const wait = () => p.waitForSelector('#deadline[data-ready=true]');
    const stored = () => p.evaluate(() => localStorage.getItem('ib.economy.v1'));
    await wait();
    await p.selectOption('#preset', '2');
    await wait();
    await use('[data-cap="2"]');
    const before = await stored();
    assert.ok(before);
    assert.equal(await p.inputValue('#due'), '60');
    await p.locator('#num-due').fill('61');
    await p.locator('#num-due').press('Enter');
    await use('#contrast summary');
    assert.match(await p.textContent('#contrast-summary'), /\+42.*\+382/);
    for (const [side, pair, win, short] of [
      ['b', '152', 'pick', 14],
      ['a', '18', 'preview', 10],
    ]) {
      await use('#contrast-' + side);
      const other = win === 'pick' ? 'preview' : 'pick';
      assert.equal(await p.inputValue('#pair'), pair);
      assert.equal(await p.getAttribute('#trace-plot', 'aria-valuenow'), '61');
      assert.equal(await p.getAttribute('#trial-' + win, 'aria-pressed'), 'true');
      assert.match(await p.textContent('#trial-' + win + '-finish'), /60/);
      assert.ok((await p.textContent('#trial-' + other + '-finish')).includes(String(short)));
      await use('#trial-' + other);
      assert.equal(await p.inputValue('#pair'), pair);
      assert.equal(await p.getAttribute('#trace-plot', 'aria-valuenow'), '61');
      assert.equal(await stored(), before);
      await fits(p);
      await use('#leave-example');
      await wait();
    }
    assert.equal(await stored(), before);
    await check();
  });
  test(
    'Montio Workflow · reconcile two offsets without changing a payout · ' + title,
    { skip: !local },
    async (t) => {
      const { p, touch, use, check } = await scenario(
        t,
        'montio-workflow',
        'montio-reconcile',
        'documents',
        lang,
        width,
      );
      const log = () => p.evaluate(() => JSON.parse(localStorage.getItem('ib.montio.demo.v1')));
      const ready = () => p.waitForSelector('#sync[data-state=ok]');
      await ready();
      assert.ok(await p.isDisabled('#file-paper'));
      for (const [field, amount] of [
        ['serial', '14500'],
        ['kind', '11000'],
      ]) {
        if (field === 'kind') await use('.paired-case');
        await use('[data-copy=' + field + ']');
        await use('[data-copy=amount]');
        assert.equal(await p.inputValue('#draft-amount'), amount);
        assert.equal(await p.locator('#edited-fields dt').count(), 2);
        for (const sel of ['#file-paper', '#confirm-file', '[data-review=approve]', '#confirm'])
          await use(sel);
        await ready();
      }
      for (const sel of ['#handoff', '#pay', '#confirm']) await use(sel);
      await ready();
      const paid = await log();
      assert.deepEqual(paid.at(-1), { type: 'pay', ids: [5, 6] });
      await use('#detail [data-balance="2"]');
      for (const [example, edits, variance] of [
        ['#practice', 1, '110'],
        ['#practice-swap', 2, '35'],
      ]) {
        await use(example);
        const offsets = await p.locator('.offsets dd').allInnerTexts();
        assert.equal(offsets.length, 3);
        assert.ok(offsets[0].startsWith('+') && offsets[0].includes(variance));
        assert.ok(offsets[1].startsWith('-') && offsets[1].includes(variance));
        assert.match(offsets[2], /0[,.]00/);
        await use('#review-pair');
        assert.equal(await p.evaluate(() => document.activeElement.id), 'proposal-title');
        assert.equal(await p.locator('.proposed-row').count(), 2);
        assert.equal(await p.locator('.proposed-row .edited').count(), edits);
        assert.match((await p.innerText('.preview-outcome')).replace(/\s+/g, ' '), /2 → 0.+255/);
        await fits(p);
        if (touch) await use('#cancel-pair');
        else await p.keyboard.press('Escape');
        assert.equal(await p.locator('.pair-row.problem').count(), 2);
        await use('#review-pair');
        await use('#apply-pair');
        assert.equal(await p.locator('.pair-row.problem').count(), 0);
        assert.deepEqual(await log(), paid);
      }
      await check();
    },
  );
}
