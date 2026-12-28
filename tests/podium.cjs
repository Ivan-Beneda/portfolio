const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = new URL(process.env.QA_BASE || 'http://127.0.0.1:5173/');
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => await browser?.close());
const cases = ['46', '32', '43', '23', '33', '66', '330', '333', '643', '543', '434', '556'];
const stops = ['3421', '4344', '3641325', '53321441', '5454232', '033264223011'];
async function visit(t, mode, phone = false, deny = false) {
  const page = await browser.newPage({
    viewport: phone ? { width: 320, height: 752 } : { width: 1380, height: 890 },
    isMobile: phone,
    hasTouch: phone,
    reducedMotion: 'reduce',
  });
  page.setDefaultTimeout(10500);
  const calls = [],
    errors = [];
  page.on('request', (r) => {
    if (r.method() === 'POST' && r.url().includes('/api/arcade')) calls.push(r.url());
  });
  page.on('pageerror', (e) => errors.push(e.message));
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(calls, []);
  });
  if (deny)
    await page.addInitScript(() =>
      Object.defineProperty(window, 'localStorage', {
        get: () => {
          throw new Error('test blocked');
        },
      }),
    );
  await page.goto(new URL('?p=flux' + (phone ? '&lang=en' : ''), base).href, {
    waitUntil: 'domcontentloaded',
  });
  const g = page.locator('.stadium[aria-busy=false]');
  const btn = (name) => g.getByRole('button', { name, exact: true });
  const select = async (x) => await g.locator('select').selectOption(String(x));
  const play = async (c) => {
    const lane = g.locator('.f4-lane').nth(+c);
    if (phone) await lane.tap();
    else {
      await g.locator('.f4-lane:enabled').first().waitFor();
      assert.ok(await lane.isEnabled());
      await page.keyboard.press(String(+c + 1));
    }
  };
  await select(mode);
  return { page, g, select, btn, play };
}
test('Win the six-hall cup from scratch with number keys, restore after a mid-match reload and revisit results', async (t) => {
  const { page, g, select, play, btn } = await visit(t, 5);
  assert.equal(await g.locator('.f4-halls button:disabled').count(), 5);
  for (let i = 0; i < 6; i++) {
    if (i) await btn('Ďalšia hala').click();
    for (const [n, c] of [...stops[i]].entries()) {
      await play(c);
      if (i === 2 && n === 2) {
        // The clock may be between the player and the CPU at reload.
        await page.reload({ waitUntil: 'domcontentloaded' });
        await select(5);
        assert.equal(
          await g
            .locator('.f4-halls button[aria-pressed=true]')
            .getAttribute('title')
            .then((a) => a.slice(0, 2)),
          '3.',
        );
      }
    }
    await g.locator('.f4-strike').waitFor();
    assert.equal(await g.locator('.f4-halls button[data-pass=true]').count(), i + 1);
  }
  assert.equal(
    await g
      .locator('h3[role=status]')
      .innerText()
      .then((s) => s.toLowerCase()),
    'pohár je tvoj!',
  );
  await page.reload({ waitUntil: 'domcontentloaded' });
  await select(5);
  assert.equal(await g.locator('.f4-halls button[data-pass=true]').count(), 6);
  await btn('Odveta').click();
  assert.equal(await g.locator('.glowing').count(), 0);
  assert.match(await g.locator('.f4-par').innerText(), /6\s*\/\s*6/);
});
test('Tap all 12 forced combinations, reject a false start and restore the book on a small screen', async (t) => {
  const { page, btn, play, g, select } = await visit(t, 6, true);
  await play(0);
  assert.match(await g.locator('.problemResult').innerText(), /defence|would win/i);
  await btn('Hint').tap();
  assert.equal(await g.locator('.f4-lane[data-tip=true]').count(), 1);
  for (const [i, route] of cases.entries()) {
    if (i) await btn('Next puzzle').tap();
    for (const c of route) await play(c);
    await g.locator('.problemResult[data-win=true]').waitFor();
    assert.equal(await g.locator('.glowing').count(), 4);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  }
  await page.reload({ waitUntil: 'domcontentloaded' });
  await select(6);
  assert.equal(await g.locator('.f4-stamps [data-pass=true]').count(), 12);
});
test('A variation is isolated from live play, keyboard settings and unavailable storage are respected', async (t) => {
  const { page, btn, play, g } = await visit(t, 2, false, true);
  await g.locator('.f4-error').waitFor();
  await btn('Stĺpec 1').focus();
  await page.keyboard.press('ArrowLeft');
  assert.equal(
    await page.evaluate(() => document.activeElement.getAttribute('aria-label')),
    'Stĺpec 7',
  );
  for (const c of '0011') await play(c);
  await btn('Rozobrať').click();
  await btn('Predošlý ťah').click();
  await btn('Skúsiť variant').click();
  await play(4);
  await play(5);
  assert.equal(await g.locator('.f4-lane .disc:not(.d0)').count(), 5);
  await page.keyboard.press('z');
  assert.equal(await g.locator('.f4-ribbon [data-test=true]').count(), 1);
  await btn('Späť do hry').click();
  assert.equal(await g.locator('.f4-lane .disc:not(.d0)').count(), 4);
  await btn('Pravidlá a nastavenia').click();
  await page.keyboard.press('r');
  await btn('Výrazné žetóny').click();
  await page.keyboard.press('Escape');
  assert.equal(await g.getAttribute('data-contrast'), 'true');
  assert.equal(await g.locator('.f4-lane .disc:not(.d0)').count(), 4);
  await btn('Rozobrať').click();
  await btn('Začiatok').click();
  await btn('Prehrať').click();
  await g.locator('.f4-ribbon button').last().filter({ visible: true }).waitFor();
  await page.waitForFunction(
    () =>
      document.querySelector('.f4-ribbon button:last-child').getAttribute('aria-current') ===
      'step',
  );
  await btn('Späť do hry').click();
  await play(2);
  assert.equal(await g.locator('.f4-lane .disc:not(.d0)').count(), 5);
});
