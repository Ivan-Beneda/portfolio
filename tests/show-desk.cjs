// The integration suite always uses an isolated local D1 emulator.
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const origin = 'http://127.0.0.1:' + (Number(process.env.PORT) || 8793);
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => await browser?.close());

for (const phone of [false, true]) {
  test('Call standby, run a cue and restore a hold in the catalogue · ' + (phone ? 'EN' : 'SK'), async (t) => {
    const page = await browser.newPage({
      viewport: phone ? {width: 360, height: 800} : {width: 1400, height: 970},
      hasTouch: phone, isMobile: phone, reducedMotion: 'reduce',
    });
    t.after(() => page.close());
    const errors = [];
    page.setDefaultTimeout(15500);
    page.on('pageerror', e => errors.push(e.message));
    page.on('response', r => {
      if (r.url().endsWith('/api/rezia') && r.status() >= 400) errors.push(r.status());
    });
    const panel = page.frameLocator('.labStage iframe');
    const locate = s => panel.locator(s).first();
    const press = async selector => {
      if (phone) await locate(selector).tap();
      else await locate(selector).click();
      await locate('body:not([data-busy=true])').waitFor();
    };
    const mode = s => locate('body[data-state="' + s + '"]').waitFor();
    await page.goto(origin + '/?p=rezia' + (phone ? '&lang=en' : ''), {waitUntil:'domcontentloaded'});
    await locate('body[data-ready=true]').waitFor();
    assert.ok(await locate('[data-do=go]').isDisabled());
    await press('[data-do=recover]');
    await press('dialog[open] [type=submit]');
    await press('[data-do=arm]');
    for (const n of [1,2,4,8]) await press('[data-do=ack][data-value="' + n + '"]');
    await press('[data-do=go]');
    await mode('live');
    await page.keyboard.press('Control+Space');
    await mode('hold');
    const counter = await locate('[data-counter]').innerText();
    const revision = await locate('body').getAttribute('data-revision');
    assert.equal(Number(revision),8);
    await page.reload({waitUntil:'domcontentloaded'});
    await mode('hold');
    assert.equal(await locate('body').getAttribute('data-revision'),revision);
    assert.equal(await locate('[data-counter]').innerText(),counter);
    assert.deepEqual(errors,[]);
  });
}
