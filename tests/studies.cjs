const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = (process.env.QA_BASE || 'http://127.0.0.1:5173/').replace(/\/$/, '');
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => {
  if (browser) await browser.close();
});
async function pageFor(slug, width = 1180) {
  const p = await browser.newPage({ viewport: { width, height: 820 }, reducedMotion: 'reduce' });
  p.setDefaultTimeout(11000);
  await p.goto(base + '/?p=' + slug, { waitUntil: 'domcontentloaded' });
  await p.waitForSelector('[data-ready=yes]');
  return p;
}
test('Field guide grants a single reward per grade and island', async () => {
  const p = await pageFor('numerion', 320);
  try {
    const s = p.locator('.journalSteps button');
    await s.nth(1).click();
    assert.equal(await s.nth(1).getAttribute('data-done'), 'false');
    for (const i of [0, 0, 1, 2, 3, 3]) await s.nth(i).click();
    const balance = p.locator('.bookFoot strong');
    assert.match(await balance.innerText(), /35 XP · 100/);
    await p.locator('.scoreTabs button').nth(1).click();
    assert.equal(await s.nth(2).getAttribute('data-done'), 'false');
    await p.locator('.fieldControls select').first().selectOption('9');
    for (const i of [0, 2, 1, 3]) await s.nth(i).click();
    assert.match(await balance.innerText(), /70 XP · 200/);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 320);
    await p.locator('.bookFoot button').click();
    assert.match(await balance.innerText(), /^0 XP/);
  } finally {
    await p.close();
  }
});
test('Review all eight benchmark cells and compare two local captures against the same budget', async () => {
  const p = await pageFor('frame', 1040);
  try {
    const grid = p.locator('.scenarioMatrix button');
    assert.equal(await grid.count(), 8);
    await grid.last().click();
    assert.equal(await p.locator('.benchFilters select').first().inputValue(), 'S4');
    assert.equal(await p.locator('.benchFilters select').nth(1).inputValue(), '2560');
    await p.locator('.benchFilters select').last().selectOption('g');
    await grid.first().click();
    assert.match(await p.locator('.reading h3').innerText(), /17,8 % kratší/);
    await p.getByRole('button', { name: 'Vlastné dáta' }).click();
    const input = p.locator('.traceBody input[type=file]');
    const file = (name, text) => ({
      name: name + '.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(text),
    });
    await input.setInputFiles([
      file('A', 'FrameTime\n12\n20\n31\n8'),
      file('B', 'FrameTime\n6\n6\n6'),
    ]);
    await p.locator('.pairTrace').waitFor();
    assert.match(await p.locator('.traceHint').innerText(), /2 \/ 4/);
    assert.equal(await p.locator('.readTrace input').inputValue(), '3');
    await p.locator('.traceInputs select').selectOption('30');
    assert.match(await p.locator('.traceHint').innerText(), /0 \/ 4/);
    await p.locator('.readTrace input').press('ArrowLeft');
    assert.equal(await p.locator('.readTrace input').inputValue(), '2');
    await p.locator('.runSlots button').nth(1).click();
    assert.match(await p.locator('.metrics').innerText(), /166.67/);
    const [dl] = await Promise.all([
      p.waitForEvent('download'),
      p.locator('.traceCommands button').last().click(),
    ]);
    const bytes = await require('node:fs/promises').readFile(await dl.path(), 'utf8');
    assert.match(bytes, /3,6,30,0,0.000000/);
    await input.setInputFiles(file('x', 'invalid'));
    await p.getByRole('alert').waitFor();
    assert.equal(await p.locator('.pairTrace tbody tr').count(), 2);
    for (const width of [320, 390, 780, 1050]) {
      await p.setViewportSize({ width, height: 820 });
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
    }
    await p.getByRole('button', { name: 'Nanite', exact: true }).click();
    await p.getByRole('button', { name: 'Vlastné dáta' }).click();
    assert.equal(await p.locator('.pairTrace tbody tr').count(), 2);
  } finally {
    await p.close();
  }
});
test('Drive dependencies, screenshot controls, arrow keys and zoom', async () => {
  const p = await pageFor('clockwork');
  try {
    const tasks = p.locator('.driveTasks button');
    await tasks.nth(3).click();
    assert.match(await p.locator('.bookFoot strong').innerText(), /0 \/ 4/);
    for (const i of [0, 1, 2, 3]) await tasks.nth(i).click();
    assert.match(await p.locator('.feedback').innerText(), /spustil/);
    await p.locator('.driveToggle button').last().click();
    for (const i of [0, 2, 1, 3]) await tasks.nth(i).click();
    assert.match(await p.locator('.feedback').innerText(), /spustil/);
    await p.locator('.openStudy').click();
    await p.keyboard.press('ArrowRight');
    const glass = p.locator('dialog[open]');
    await glass
      .locator('.proofSurface[aria-busy=false] .proofImage img[src="/ssd.webp"]')
      .waitFor();
    assert.match(await p.locator('.openStudy img').getAttribute('src'), /ssd/);
    const before = (await glass.locator('.proofImage img').boundingBox()).width;
    await p.keyboard.press('=');
    await glass.locator('.proofScale').filter({ hasText: '2×' }).waitFor();
    const after = (await glass.locator('.proofImage img').boundingBox()).width;
    assert.ok(Math.abs(after / before - 2) < 0.04, 'fit-relative zoom');
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('dialog[open]').count(), 0);
  } finally {
    await p.close();
  }
});
test('Loan QR carries only samples. Resume, change language, return and reset', async () => {
  const p = await pageFor('loans', 390);
  try {
    await p.locator('.loanFields select').first().selectOption('2');
    await p.locator('.loanFields select').last().selectOption('14');
    await p.locator('.loanFooter button').last().click();
    assert.match(await p.locator('.openStudy img').getAttribute('src'), /form/);
    await p.locator('.loanFooter button').last().click();
    await p.locator('.progressLoan').click();
    assert.match(p.url(), /demo=2-14-1/);
    await p.locator('.loanSlip .sheetQr').waitFor();
    await p.locator('a.lang').click();
    await p.waitForSelector('html[lang=en] [data-ready=yes]');
    assert.match(await p.locator('.loanSlip').innerText(), /22 March/);
    await p.locator('.progressLoan').click();
    await p.reload();
    await p.waitForSelector('[data-ready=yes]');
    assert.match(await p.locator('.feedback').innerText(), /Return the item/);
    await p.locator('.progressLoan').click();
    assert.match(await p.locator('.feedback').innerText(), /back in the catalogue/);
    await p.locator('.progressLoan').click();
    assert.ok(!p.url().includes('demo='));
  } finally {
    await p.close();
  }
});
test('Cottage delays the external WebGL scene until activated, then unloads it', async () => {
  const p = await pageFor('cabin');
  try {
    // Count project embeds only. The hosting service can insert a blank 1 × 1 frame.
    assert.equal(await p.locator('[data-ready=yes] iframe').count(), 0);
    await p.locator('.launchStudy').click();
    await p.locator('.cottageLive iframe').waitFor();
    const live = p.frameLocator('.cottageLive iframe').frameLocator('iframe[src*="wallpaper"]');
    await live.locator('canvas').first().waitFor({ state: 'attached', timeout: 30000 });
    assert.equal(await live.locator('canvas').count(), 2);
    const outer = await (await p.locator('.cottageLive iframe').elementHandle()).contentFrame();
    assert.ok(outer && !outer.isDetached());
    await Promise.all([
      p.waitForEvent('framedetached', (frame) => frame === outer),
      p.locator('.cottageTools button').click(),
    ]);
    await p.locator('.launchStudy').waitFor();
    assert.equal(await p.locator('.cottageLive iframe').count(), 0);
    assert.equal(await p.locator('[data-ready=yes] iframe').count(), 0);
  } finally {
    await p.close();
  }
});
