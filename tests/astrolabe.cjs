// Optional browser integration checks. All game state stays in the test context.
const { chromium } = require('playwright');
const test = require('node:test');
const assert = require('node:assert/strict');
const base = (process.env.QA_BASE || 'http://127.0.0.1:5173/').replace(/\/$/, '');
const readings = [
  [
    [16, 21, 68],
    [8, 7, 10],
    [55, 72, 165],
  ],
  [
    [8, 10, 13],
    [12, 9, 7],
    [73, 132, 88],
  ],
  [
    [13, 17, 25],
    [10, 7, 13],
    [16, 40, 21],
  ],
];
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => {
  await browser?.close();
});
async function sail(t, width, en = false, noStorage = false) {
  const p = await browser.newPage({
    viewport: { width, height: width < 600 ? 820 : 930 },
    reducedMotion: 'reduce',
    isMobile: width < 600,
    hasTouch: width < 600,
  });
  p.setDefaultTimeout(12500);
  const errors = [];
  t.after(async () => {
    await p.close();
    assert.deepEqual(errors, []);
  });
  p.on('pageerror', (err) => errors.push(err.message));
  if (noStorage)
    await p.addInitScript(() =>
      Object.defineProperty(window, 'localStorage', {
        configurable: true,
        get() {
          throw new DOMException('Denied', 'SecurityError');
        },
      }),
    );
  await p.goto(base + '/?p=numerion' + (en ? '&lang=en' : ''), { waitUntil: 'domcontentloaded' });
  const at = p.locator('.starAtlas[data-started=true]');
  await at.waitFor();
  const click = async (selector) => {
    const button = at.locator(selector);
    if (width < 600) await button.tap();
    else await button.click();
  };
  return { p, at, click };
}
for (const [width, en] of [
  [1440, false],
  [360, true],
])
  test('Earn every star and play all bearings at ' + width, async (t) => {
    const { p, at, click } = await sail(t, width, en);
    const input = at.locator('.atEntry input');
    const answer = async (n) => {
      await input.fill(String(n));
      if (en) await click('form button[type=submit]');
      else await input.press('Enter');
      await at.locator('[data-done=true]').waitFor();
      assert.match(await at.locator('[role=status]').innerText(), /Správne|Correct/);
      await click('[data-next-task]');
    };
    for (let y = 0; y < 3; y++) {
      await click('[data-grade="' + (y + 7) + '"]');
      const grade = readings[y];
      for (let i = 0; i < 3; i++) {
        if (i === 0) await click('[data-port="0"]');
        for (let step = 0; step < 3; step++) {
          if (step === 0) {
            await click('.atHint');
            await click('.atHint');
            assert.ok((await at.locator('.atHints p').innerText()).length > 25);
            await click('.atHint');
            await input.fill('0');
            await input.press('Enter');
            assert.equal(await input.getAttribute('aria-invalid'), 'true');
            await input.fill('1');
            await input.press('Enter');
            assert.equal(await input.getAttribute('aria-invalid'), 'true');
            assert.equal(await at.locator('[data-next-task]').count(), 0);
          }
          if (y === 1 && i === 1 && step === 1) {
            await p.reload({ waitUntil: 'domcontentloaded' });
            await at.waitFor();
            assert.equal(await at.locator('[data-grade="8"]').getAttribute('aria-pressed'), 'true');
            await click('[data-port="1"]');
            assert.match(await at.locator('.atEyebrow').innerText(), /2 \/ 3/);
          }
          await answer(grade[i][step]);
        }
        await at.locator('.atArrive').waitFor();
        assert.equal(await at.locator('.atArrive b').innerText(), grade[i][2] + '°');
        if (i < 2) await click('.atArrive .atBrass');
        else {
          await click('.atArrive .atSide');
          assert.deepEqual(
            await at.locator('.atLine b').allTextContents(),
            grade.map((a) => a[2] + '°'),
          );
          await click('[data-dial]');
        }
      }
      await answer(grade.reduce((sum, v) => sum + v[2], 0));
      await at.locator('.atSky').waitFor();
      assert.match(await at.locator('.atEyebrow').innerText(), new RegExp(y + 1 + ' / 3'));
      if (y !== 2) await click('.atDawn .atBrass');
    }
    assert.equal(await at.locator('.atSky svg').count(), 3);
    await p.reload({ waitUntil: 'domcontentloaded' });
    await at.waitFor();
    await click('.atPilot');
    await click('[data-dial]');
    assert.equal(await at.locator('.atSky svg').count(), 3);
    await click('.atBack');
    await click('[data-port="0"]');
    await answer(13);
    await click('.atBack');
    assert.equal(await at.locator('[data-lit=true]').count(), 3);
    assert.deepEqual(
      await p.evaluate(() => JSON.parse(localStorage.getItem('ib.star-atlas')).lens),
      [243, 108, 59],
    );
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
  });
test('Pointer readings, focus, shortcuts, saved options and storage refusal', async (t) => {
  const { p, at, click } = await sail(t, 1180);
  await click('.atTop .atButton');
  const dlg = at.locator('dialog');
  await dlg.locator('input').first().uncheck();
  await dlg.locator('input').last().check();
  await p.keyboard.press('Escape');
  assert.equal(await at.getAttribute('data-bold'), 'true');
  await p.keyboard.press('Tab');
  assert.equal(await p.evaluate(() => document.activeElement.dataset.port), '0');
  await p.keyboard.press('Enter');
  const range = at.locator('input[type=range]');
  await range.press('ArrowRight');
  assert.equal(await at.locator('.atEntry input').inputValue(), '1');
  const meter = at.locator('.atMachine svg');
  async function touchMeter(x, y) {
    const [px, py] = await meter.evaluate(
      (el, [x, y]) => {
        const p = new DOMPoint(x, y).matrixTransform(el.getScreenCTM());
        return [p.x, p.y];
      },
      [x, y],
    );
    await p.mouse.click(px, py);
  }
  await touchMeter(0, 93 - 179 / 4);
  assert.equal(await range.inputValue(), '16');
  await range.press('Enter');
  await at.locator('[data-next-task]').waitFor();
  await p.keyboard.press('Escape');
  await click('[data-port="2"]');
  const a = (45 * Math.PI) / 180;
  await touchMeter(105 * Math.sin(a), -105 * Math.cos(a));
  assert.ok(Math.abs(Number(await range.inputValue()) - 55) <= 1);
  await p.reload({ waitUntil: 'domcontentloaded' });
  await at.waitFor();
  assert.equal(await at.getAttribute('data-bold'), 'true');
  await click('.atTop .atButton');
  assert.equal(await dlg.locator('input').first().isChecked(), false);
  const privateVisit = await sail(t, 320, false, true);
  await privateVisit.click('[data-port="0"]');
  await privateVisit.at.locator('.atEntry input').fill('16');
  await privateVisit.click('form button[type=submit]');
  await privateVisit.at.locator('[data-next-task]').waitFor();
  assert.equal(await privateVisit.at.locator('.atWarning').count(), 1);
});
