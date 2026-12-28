// Use a clean browser context per shift. Confirm only against the local D1 fixture.
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium } = require('playwright');
const { screenshots, screenshotUrl } = require('../lib/screens.js');
const root = new URL(
  process.env.QA_BASE || 'http://127.0.0.1:' + (Number(process.env.PORT) || 8793) + '/',
);
const local = ['127.0.0.1', 'localhost', '[::1]'].includes(root.hostname);
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => browser?.close());

for (const [width, height, lang] of [
  [1440, 960, 'sk'],
  [390, 844, 'en'],
  [320, 690, 'sk'],
]) {
  const title = 'Výjazd · visit times and reserved material · ' + width;
  test(title, async (t) => {
    const phone = width < 500;
    const context = await browser.newContext({
      viewport: { width, height },
      reducedMotion: 'reduce',
      hasTouch: phone,
      isMobile: phone,
    });
    context.setDefaultTimeout(18000);
    t.after(() => context.close());
    const errors = [];
    const acts = [];
    const opened = [];
    context.on('page', (p) => p.on('pageerror', (err) => errors.push(err.name)));
    context.on('response', (res) => {
      if (res.status() >= 400) errors.push([res.status(), new URL(res.url()).pathname]);
      if (new URL(res.url()).pathname !== '/api/vyjazd') return;
      const req = res.request();
      if (req.method() !== 'POST') return;
      const op = req.postDataJSON().op;
      if (op === 'act') acts.push(res.status());
      else if (op === 'read') opened.push(res.status());
    });
    const page = await context.newPage();
    const press = async (target) => {
      if (phone) return target.tap();
      await target.focus();
      return target.press('Enter');
    };
    await page.goto(new URL('/?p=vyjazd&lang=' + lang, root).href, {
      waitUntil: 'domcontentloaded',
    });
    await page.locator('[data-ready=yes] .proofJump').waitFor();
    await press(page.locator('.proofJump'));
    for (const [i, [key]] of screenshots.vyjazd.entries()) {
      if (i) await page.keyboard.press('ArrowRight');
      const path = screenshotUrl('vyjazd', key, lang === 'en');
      await page.waitForFunction((url) => {
        const el = document.querySelector('.proofSurface[aria-busy=false] .proofImage img');
        return el?.naturalWidth > 0 && new URL(el.src).pathname === url;
      }, path);
    }
    await page.keyboard.press('Escape');
    const desk = page.frameLocator('.labStage iframe');
    await page.locator('.labStage iframe').scrollIntoViewIfNeeded();
    const caseFile = desk.locator('.ticket.selected');
    await desk.locator('body[data-ready=true]').waitFor();
    await caseFile.waitFor();
    assert.equal(await desk.locator('[name=at]').first().inputValue(), '570');
    assert.match(await caseFile.innerText(), /241/);
    const stock = page.locator('.labShortcut[href$="&view=stock"]');
    assert.equal(await stock.getAttribute('href'), '/play/vyjazd/?lang=' + lang + '&view=stock');
    const link = page.locator('.labShortcut[href$="&view=shift"]');
    const [plan] = await Promise.all([page.waitForEvent('popup'), press(link)]);
    await plan.locator('.shift-mid').waitFor();
    assert.equal(plan.url(), new URL('/play/vyjazd/?lang=' + lang + '&view=shift', root).href);
    assert.equal(await plan.locator('.offline').count(), 0);
    const placed = () =>
      plan
        .locator('.roster .proposed-bar')
        .evaluateAll((els) => els.map((el) => Number(el.dataset.id)).sort((a, b) => a - b));
    const job = (id) => plan.locator('[data-cmd=shift-focus][data-id="' + id + '"]').first();
    assert.deepEqual(await placed(), [241, 242, 244, 245]);
    if (phone) await plan.locator('#mode-2').tap();
    else await plan.locator('#mode-1').press('ArrowRight');
    assert.ok(await plan.locator('#mode-2').isChecked());
    assert.deepEqual(await placed(), [241, 244, 245]);
    assert.match(await plan.locator('.order-summary').innerText(), /208\s*min/);
    await press(job(245));
    assert.match(await plan.locator('.shift-finding').innerText(), /135\s*min/);
    await press(job(242));
    await press(plan.locator('[data-cmd=shift-cap][data-id="76"]').first());
    assert.deepEqual(await placed(), [241, 242, 244, 245]);
    assert.match(await plan.locator('.order-summary').innerText(), /255\s*min/);
    await press(plan.locator('[data-cmd=shift-check]').first());
    const review = plan.locator('dialog[open]');
    assert.match(await review.innerText(), /115[.,]16/);
    const visible = await review.boundingBox();
    assert.ok(visible && visible.x >= -1 && visible.x + visible.width <= width + 1);
    assert.deepEqual(acts, []);
    if (local) {
      await press(review.locator('[data-cmd=shift-write]'));
      await plan.locator('.settled').waitFor();
      assert.deepEqual(acts, [200]);
      await plan.reload({ waitUntil: 'domcontentloaded' });
      await plan.locator('.shift-mid').waitFor();
      assert.equal(await plan.locator('.matrix-row').count(), 1);
      assert.match(await plan.locator('.matrix-row').innerText(), /243/);
      assert.equal(await plan.locator('.offline').count(), 0);
    } else {
      await plan.keyboard.press('Escape');
      assert.deepEqual(acts, []);
    }
    assert.ok(opened.length >= 2 && opened.every((n) => n === 200));
    assert.ok(await plan.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await plan.close();
    assert.match(await caseFile.innerText(), /241/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    assert.deepEqual(errors, []);
    t.diagnostic(lang + ' · 13 images, 60 and 76 minute caps, writes = ' + acts.length);
  });
}

// A full call-out changes the shift. Run it only on a fresh local fixture.
if (local) {
  for (const en of [false, true]) {
    test(
      'Dispatch at 09:30, record three metres, reload the site · ' + (en ? 'EN' : 'SK'),
      async (t) => {
        const page = await browser.newPage({
          viewport: en ? { width: 360, height: 780 } : { width: 1440, height: 920 },
          isMobile: en,
          hasTouch: en,
          reducedMotion: 'reduce',
        });
        t.after(() => page.close());
        const errors = [];
        const replies = [];
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('response', (r) => {
          if (new URL(r.url()).pathname === '/api/vyjazd') replies.push(r.status());
        });
        const panel = page.frameLocator('.labStage iframe');
        const q = (selector) => panel.locator(selector).first();
        const press = async (target) => (en ? q(target).tap() : q(target).press('Enter'));
        const rev = async (r) =>
          panel
            .locator('.base > span:last-child')
            .filter({ hasText: new RegExp('\\b' + r + '\\s*/\\s*140') })
            .waitFor();
        await page.goto(root.origin + '/?p=vyjazd' + (en ? '&lang=en' : ''), {
          waitUntil: 'domcontentloaded',
        });
        await rev(0);
        assert.equal(await panel.locator('.offline').count(), 0);
        assert.equal(await q('[name=crew]').inputValue(), '2');
        assert.equal(await q('[name=at]').inputValue(), '570');
        await q('[name=crew]').selectOption('1');
        assert.ok(await q('.assign button[type=submit]').isDisabled());
        await press('[data-cmd=suggest]');
        await press('.assign button[type=submit]');
        await rev(1);
        await press('[data-cmd=depart][data-id="241"]');
        await rev(2);
        await press('[data-cmd=begin][data-id="241"]');
        await rev(3);
        await press('[data-cmd=finish][data-id="241"]');
        await q('form[data-form=finish] [name=qty]').fill('999');
        await press('dialog button[type=submit]');
        await q('#form-error:not(:empty)').waitFor();
        await rev(3);
        await q('form[data-form=finish] [name=qty]').fill('3');
        await press('dialog button[type=submit]');
        await rev(4);
        await page.reload({ waitUntil: 'domcontentloaded' });
        await rev(4);
        await press('nav [data-to=stock]');
        await press('[data-cmd=item][data-id="5"]');
        assert.match(await q('.ledger-lines').innerText(), /V–241/);
        assert.match(await q('.ledger-side .summary-row').innerText(), /11 m/);
        assert.equal(await q('body').evaluate((b) => b.scrollWidth > b.clientWidth + 1), false);
        assert.deepEqual(errors, []);
        assert.ok(replies.filter((status) => status === 200).length >= 6, JSON.stringify(replies));
        assert.ok(
          replies.every((status) => status < 500),
          JSON.stringify(replies),
        );
      },
    );
  }
}
