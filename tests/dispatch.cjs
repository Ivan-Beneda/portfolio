// PORT=8793 node --test tests/dispatch.cjs
// Each case gets a new browser session and synthetic shift. No live records.
const { chromium } = require('playwright');
const test = require('node:test');
const assert = require('node:assert/strict');

const base = 'http://127.0.0.1:' + (Number(process.env.PORT) || 8793);
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => await browser?.close());

for (const en of [false, true]) {
  test('Dispatch at 09:30, record three metres, reload the site · ' + (en ? 'EN' : 'SK'), async (t) => {
    const page = await browser.newPage({
      viewport: en ? { width: 360, height: 780 } : { width: 1440, height: 920 },
      isMobile: en, hasTouch: en, reducedMotion: 'reduce',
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
    const press = async (target) => en ? q(target).tap() : q(target).press('Enter');
    const rev = async (r) => panel.locator('.base > span:last-child')
      .filter({ hasText: new RegExp('\\b' + r + '\\s*/\\s*140') }).waitFor();
    await page.goto(base + '/?p=vyjazd' + (en ? '&lang=en' : ''), { waitUntil: 'domcontentloaded' });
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
    await page.reload({waitUntil:'domcontentloaded'});
    await rev(4);
    await press('nav [data-to=stock]');
    await press('[data-cmd=item][data-id="5"]');
    assert.match(await q('.ledger-lines').innerText(), /V–241/);
    assert.match(await q('.ledger-side .summary-row').innerText(), /11 m/);
    assert.equal(await q('body').evaluate((b) => b.scrollWidth > b.clientWidth + 1), false);
    assert.deepEqual(errors, []);
    assert.ok(replies.filter(status => status === 200).length >= 6, JSON.stringify(replies));
    assert.ok(replies.every(status => status < 500), JSON.stringify(replies));
  });
}
