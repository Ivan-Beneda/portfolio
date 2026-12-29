// Read-only Edge tests. The export directory is optional, local and must be empty.
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { readFile, writeFile } = require('node:fs/promises');
const { join } = require('node:path');
const base = new URL(process.env.QA_BASE || 'http://127.0.0.1:5173/');
const canonical = 'https://ivan-beneda.vezen.chatgpt.site/';
const target = process.env.GEOMETRY_EXPORTS;
const ids = { f: 'frame', g: 'gpu', p: 'p99' };
const langPath = (en) => '?p=frame' + (en ? '&lang=en' : '');
const sheet = (p) => p.locator('.geometrySheet');
const point = (p) => new URL(p.url()).searchParams.get('point');
const buttons = (p) => p.locator('.runPicks button');
const ledger = (p) => p.locator('.benchBody .geometryLedger');
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => {
  await browser?.close();
});
async function open(t, suffix = '', en = false, mobile = false) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 360, height: 800 } : { width: 1380, height: 940 },
    reducedMotion: 'reduce',
    isMobile: mobile,
    hasTouch: mobile,
  });
  page.setDefaultTimeout(25000);
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async () => {
          throw new Error('test copy fallback');
        },
      },
    });
    window.print = () => {
      window.printCalls = (window.printCalls || 0) + 1;
    };
  });
  await page.goto(new URL(langPath(en) + suffix, base).href, { waitUntil: 'domcontentloaded' });
  await page.locator('[data-ready=yes] .measureDesk').waitFor();
  await page.evaluate(() => document.fonts.ready);
  return page;
}

test('Frame Lab retains both S1 findings when a reader inspects a different run', async (t) => {
  const p = await open(t);
  const verdict = p.locator('.reading');
  const select = p.locator('.benchFilters select');
  assert.match(await verdict.innerText(), /42,2\s*% dlhší/);
  assert.match(await verdict.innerText(), /mediány priemerov jednotlivých behov/);
  assert.match(await verdict.innerText(), /1,551.*1,274.*2,290.*3,257/);
  await p.locator('.benchBody summary').press('Enter');
  await select.nth(2).selectOption('g');
  const aggr = await verdict.innerText();
  assert.match(aggr, /17,8\s*% kratší/);
  assert.equal(point(p), 'S1.1080.gpu');
  await buttons(p).nth(1).press('Enter');
  assert.equal(point(p), 'S1.1080.gpu.1');
  assert.equal(await verdict.innerText(), aggr);
  assert.match(await p.locator('.geometryStatus').innerText(), /Beh 1.*1,304.*1,529/);
  assert.deepEqual(await ledger(p).locator('tfoot td').allTextContents(), [
    '1,274',
    '1,551',
    '3,406',
  ]);
  assert.deepEqual(await ledger(p).locator('tbody td strong').allTextContents(), [
    '3,406',
    '1,274',
    '1,551',
  ]);
  assert.equal(await ledger(p).locator('tbody tr[data-focus]').count(), 1);
  const copied = p.locator('.detailHeading .copyField');
  await p.locator('.detailHeading .subtle').filter({ hasText: 'Kopírovať odkaz' }).click();
  assert.equal(
    await copied.inputValue(),
    new URL('?p=frame&study=nanite&point=S1.1080.gpu.1', base).href,
  );
  await buttons(p).nth(3).press('Space');
  assert.equal(await copied.count(), 0);
  assert.equal(point(p), 'S1.1080.gpu.3');
  await p.locator('a.lang').click();
  await p.locator('[lang=en][data-ready=yes] .measureDesk').waitFor();
  assert.equal(point(p), 'S1.1080.gpu.3');
  assert.equal(await select.nth(2).inputValue(), 'g');
  assert.equal(await buttons(p).nth(3).getAttribute('aria-pressed'), 'true');
  assert.match(await verdict.innerText(), /1\.551.*1\.274.*2\.290.*3\.257/);
  await select.nth(2).selectOption('p');
  assert.match(await verdict.innerText(), /median of five 99th percentiles/);
  assert.doesNotMatch(await verdict.innerText(), /run averages/);
  await p.locator('.matrix button').last().click();
  assert.equal(point(p), 'S4.1440.p99.3');
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.locator('[data-ready=yes] .measureDesk').waitFor();
  assert.deepEqual(await select.evaluateAll((list) => list.map((e) => e.value)), [
    'S4',
    '2560',
    'p',
  ]);
  assert.equal(await p.locator('.rangeTrack .current').count(), 3);
  const [dl] = await Promise.all([p.waitForEvent('download'), p.locator('.csvBench').click()]);
  assert.equal(dl.suggestedFilename(), 'nanite-S4-2560.csv');
  const rows = (await readFile(await dl.path(), 'utf8')).trim().split('\n');
  assert.equal(rows.length, 16);
  assert.match(rows[0], /frame_mean_ms,gpu_mean_ms,frame_p99_ms/);
  for (const row of rows.slice(1)) assert.match(row, /^S4,[NLR],2560,1440,[1-5],/);
  const modes = p.locator('.benchModes button');
  await modes.nth(3).click();
  assert.equal(point(p), null);
  assert.equal(await sheet(p).count(), 0);
  await modes.first().click();
  assert.equal(point(p), 'S4.1440.p99.3');
});

test('Touch, invalid points, collections and the default address stay separate', async (t) => {
  const p = await open(t, '&study=nanite&point=invalid.csv&list=frame,vetrisko', true, true);
  const lang = p.locator('a.lang');
  assert.match(await p.locator('.reading').innerText(), /42.2% higher/);
  assert.doesNotMatch(await lang.getAttribute('href'), /invalid|point/);
  await p.locator('.matrix button').nth(3).tap();
  await buttons(p).nth(5).tap();
  assert.equal(point(p), 'S2.1440.frame.5');
  assert.equal(new URL(p.url()).searchParams.get('list'), 'frame,vetrisko');
  const other = new URL(await lang.getAttribute('href'), base);
  assert.equal(other.searchParams.get('point'), point(p));
  assert.equal(other.searchParams.get('list'), 'frame,vetrisko');
  await p.locator('.detailHeading .subtle').filter({ hasText: 'Copy link' }).tap();
  const field = p.locator('.detailHeading .copyField');
  const address = new URL(await field.inputValue());
  assert.equal(address.searchParams.get('point'), point(p));
  assert.equal(address.searchParams.has('list'), false);
  assert.equal(address.searchParams.get('lang'), 'en');
  await p.locator('.matrix button').first().tap();
  await buttons(p).first().tap();
  assert.equal(point(p), null);
  assert.equal(new URL(p.url()).searchParams.has('study'), false);
  await p.locator('.geometryExport button').last().tap();
  assert.equal(await p.evaluate(() => window.printCalls), 1);
});

for (const en of [false, true])
  test('All scenes, tables and A4 views · ' + (en ? 'EN' : 'SK'), async (t) => {
    const p = await open(t, '', en);
    await p.locator('.benchBody summary').click();
    const config = p.locator('.benchFilters select');
    const proof = [];
    for (const [index, metric] of ['f', 'g', 'p'].entries()) {
      await config.nth(2).selectOption(metric);
      for (let i = 0; i < 8; i++) {
        const scene = 'S' + (1 + Math.floor(i / 2)),
          height = i % 2 ? 1440 : 1080;
        const run = (i + index) % 6;
        await p.locator('.matrix button').nth(i).click();
        await buttons(p).nth(run).click();
        const id = scene + '.' + height + '.' + ids[metric] + (run ? '.' + run : '');
        const path = langPath(en) + (id === 'S1.1080.frame' ? '' : '&study=nanite&point=' + id);
        assert.equal(new URL(p.url()).search, path);
        const url = new URL(path, canonical).href;
        assert.equal(
          await sheet(p).locator('.geometrySources a').first().getAttribute('href'),
          url,
        );
        const medians = await ledger(p).locator('tfoot td').allTextContents();
        const selected = await ledger(p).locator('tr[data-focus] td').allTextContents();
        assert.equal(medians.length, 3);
        assert.deepEqual(
          (await p.locator('.runRow b').allTextContents()).map((s) => s.split(' ')[0]),
          selected,
        );
        for (let j = 0; j < 3; j++) {
          assert.equal(
            await ledger(p)
              .locator('tbody td:nth-child(' + (2 + j) + ') strong')
              .innerText(),
            medians[j],
          );
        }
        const topTable = sheet(p).locator('.geometryDelta tbody tr').nth(index);
        const values = await topTable.locator('td').allTextContents();
        assert.deepEqual([values[1], values[0], values[3]], medians);
        if (!target) continue;
        assert.equal(base.hostname, '127.0.0.1');
        await sheet(p)
          .locator('.sheetQr')
          .evaluate((e) => e.decode());
        const name = (en ? 'en-' : 'sk-') + id + '.pdf';
        const data = await p.pdf({
          format: 'A4',
          printBackground: i % 2 === 0,
          preferCSSPageSize: true,
          tagged: true,
        });
        await writeFile(join(target, name), data, { flag: 'wx' });
        proof.push({ name, url, medians, selected, metric, run, scene, height });
      }
    }
    if (target)
      await writeFile(join(target, en ? 'en.json' : 'sk.json'), JSON.stringify(proof), {
        flag: 'wx',
      });
    for (const width of [
      320, 340, 359, 375, 390, 412, 470, 510, 591, 617, 701, 740, 769, 820, 960, 1030, 1100, 1440,
      1920,
    ]) {
      await p.setViewportSize({ width, height: 820 });
      const over = await p
        .locator('.measureDesk')
        .evaluate((el) =>
          [
            el,
            ...el.querySelectorAll(
              '.benchBody,.geometryExport, .benchHero, .reading,.geometryLedger, th,td,.matrix button',
            ),
          ]
            .filter((n) => n.scrollWidth > n.clientWidth + 1)
            .map((n) => n.className || n.tagName),
        );
      assert.deepEqual(over, [], String(width));
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
    }
    assert.equal(await p.locator('.geometrySheet').isVisible(), false);
    await p.emulateMedia({ media: 'print' });
    assert.equal(await sheet(p).isVisible(), true);
    assert.equal(await p.locator('.benchBody').isVisible(), false);
    await p.emulateMedia({ media: 'screen' });
    assert.equal(await sheet(p).isVisible(), false);
    assert.equal(await ledger(p).isVisible(), true);
  });
