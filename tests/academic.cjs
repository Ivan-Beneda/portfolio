const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { readFile } = require('node:fs/promises');
const base = new URL(process.env.QA_BASE || 'http://127.0.0.1:5173/');
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => {
  await browser?.close();
});
async function open(t, id, lang, query) {
  const phone = lang === 'en';
  const context = await browser.newContext({
    viewport: phone ? { width: 360, height: 800 } : { width: 1400, height: 940 },
    isMobile: phone,
    hasTouch: phone,
    reducedMotion: 'reduce',
  });
  const faults = [];
  context.on('page', (p) => p.on('pageerror', (e) => faults.push(e.message)));
  context.setDefaultTimeout(18000);
  t.after(async () => {
    await context.close();
    assert.deepEqual(faults, []);
  });
  const p = await context.newPage();
  const url = new URL('?p=' + id + '&lang=' + lang, base);
  await p.goto(url.href, { waitUntil: 'domcontentloaded' });
  const shortcut = p.locator('.labShortcut');
  const expected = '/play/' + id + '/?lang=' + lang + query;
  assert.equal(await shortcut.getAttribute('href'), expected);
  const iframe = p.locator('.labStage iframe');
  await iframe.scrollIntoViewIfNeeded();
  await p
    .frameLocator('.labStage iframe')
    .locator('body[data-ready=true]')
    .waitFor({ state: 'attached' });
  const popup = await follow(p, shortcut, expected);
  return popup;
}
async function follow(p, anchor, target) {
  const [next] = await Promise.all([p.context().waitForEvent('page'), anchor.click()]);
  // Semester appends the selected public study programme after loading.
  const expected = new URL(target, base);
  await next.waitForURL(
    (url) => url.origin === expected.origin && url.pathname === expected.pathname,
  );
  await next.locator('body[data-ready=true]').waitFor({ state: 'attached' });
  assert.deepEqual(
    await next.evaluate(() => [location.href, document.referrer, window.opener === null]),
    [
      expected.href +
        (expected.pathname.includes('/semester-fpv/')
          ? '&plan=APIN-BcD19&term=1&mode=regular'
          : ''),
      '',
      true,
    ],
  );
  return next;
}
async function width(page) {
  const [doc, viewport] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    innerWidth,
  ]);
  assert.ok(doc <= viewport + 1, doc + ' > ' + viewport);
}
for (const lang of ['sk', 'en']) {
  test('FPV to UCM shares the buildings and language only · ' + lang, async (t) => {
    const p = await open(t, 'semester-fpv', lang, '&view=transfers');
    const status = p.locator('#trip-status');
    assert.match(await status.innerText(), /2 min/);
    const first = p.locator('.trip-row').first();
    assert.match(await first.innerText(), /SMS35 → JC11/);
    const target = '/play/kompas-ucm/?lang=' + lang + '#from=herdu&to=vjame';
    const map = p.locator('.open-walk');
    assert.equal(new URL(await map.getAttribute('href'), base).href, new URL(target, base).href);
    const saved = await p.evaluate(() => JSON.stringify(localStorage));
    await p.locator('[data-action=tripEdit][data-id=lecture]').click();
    await p.locator('#example-start').fill('10:02');
    await p.locator('#example-form button[type=submit]').click();
    await p.locator('#trip-detail.exact').waitFor();
    assert.equal(await status.innerText(), lang === 'en' ? 'No time to spare' : 'Presne na čas');
    await width(p);
    for (const parity of ['even', 'odd']) {
      const tab = p.locator('[data-action=tripWeek][data-id=' + parity + ']');
      await tab.press('Enter');
      assert.equal(await tab.getAttribute('aria-pressed'), 'true');
    }
    await first.click();
    assert.match(await first.innerText(), /10:02/);
    assert.equal(await p.evaluate(() => JSON.stringify(localStorage)), saved);
    const walk = await follow(p, map, target);
    const gap = walk.locator('#break-value');
    assert.equal(await gap.inputValue(), '15');
    assert.match(await walk.locator('#break-result').innerText(), /2 min/);
    const dial = walk.locator('#walk-minute');
    await dial.press('Home');
    for (let i = 0; i < 6; i++) await dial.press('ArrowRight');
    assert.equal(await dial.inputValue(), '6');
    await gap.fill('17');
    await gap.press('Tab');
    await walk.locator('#break-result[data-state="0"]').waitFor();
    await width(walk);
  });
  test('Kóta shifts one shared edge and exports the new tile · ' + lang, async (t) => {
    const p = await open(t, 'kota-terrain', lang, '&view=tile');
    const col = p.locator('#tile-x');
    await col.waitFor();
    assert.equal(await col.inputValue(), '738');
    await p.locator('#tile-pin').click();
    await p.locator('#tile-east').click();
    assert.equal(await col.inputValue(), '990');
    assert.equal(await p.locator('#tile-y').inputValue(), '185');
    await p.locator('#tile-slope').click();
    await p.locator('#tile-top').click();
    assert.match(await p.locator('#tile-delta').innerText(), /20[.,]5/);
    assert.match(await p.locator('#tile-share').innerText(), /12[.,]7/);
    await width(p);
    const [download] = await Promise.all([
      p.waitForEvent('download'),
      p.locator('#tile-glb').click(),
    ]);
    assert.match(download.suggestedFilename(), /990-185-253\.glb$/);
    const file = await readFile(await download.path());
    assert.equal(file.toString('ascii', 0, 4), 'glTF');
    assert.equal(file.readUInt32LE(4), 2);
    assert.equal(file.readUInt32LE(8), file.length);
    const data = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)));
    const main = data.meshes[0].primitives[0];
    assert.equal(data.accessors[main.attributes.POSITION].count, 253 ** 2);
    assert.equal(data.accessors[main.indices].count, 6 * 252 ** 2);
  });
}
