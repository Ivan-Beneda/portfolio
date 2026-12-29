// Read-only Edge tests. No input files or writes to public services.
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { readFile } = require('node:fs/promises');
const { createHash } = require('node:crypto');
const { banks, shots } = require('../lib/survey-shots.js');
const root = new URL(process.env.QA_BASE || 'http://127.0.0.1:8793/');
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => {
  await browser?.close();
});

async function fresh(t, width, english) {
  const mobile = width <= 720;
  const page = await browser.newPage({
    viewport: { width, height: mobile ? 800 : 930 },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: 'reduce',
  });
  page.setDefaultTimeout(15500);
  const errors = [],
    writes = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (req) => {
    const u = new URL(req.url());
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method()) && !u.pathname.startsWith('/cdn-cgi/'))
      writes.push([req.method(), u.pathname]);
  });
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(writes, []);
  });
  const open = async (query) => {
    await page.goto(new URL(query + (english ? '&lang=en' : ''), root).href, {
      waitUntil: 'domcontentloaded',
    });
    await page.locator('[data-ready=yes]').waitFor();
  };
  const press = async (loc) => {
    if (mobile) await loc.tap();
    else {
      await loc.focus();
      await loc.press('Enter');
    }
  };
  return { page, open, press };
}
async function grab(p, locator) {
  const [file] = await Promise.all([p.waitForEvent('download'), locator.click()]);
  return [file.suggestedFilename(), await readFile(await file.path())];
}

async function values(p) {
  const counts = await p
    .locator('.expRead tbody tr')
    .evaluateAll((rows) => rows.map((r) => Array.from(r.cells, (c) => c.innerText).slice(1)));
  return counts.map((pair) => pair.map((value) => Number(value.replace(',', '.'))));
}

for (const [width, en] of [
  [1440, false],
  [390, true],
  [320, false],
]) {
  test(`Medzník · release, all shots, frame comparison and downloads at ${width}`, async (t) => {
    const { page: p, open, press } = await fresh(t, width, en);
    await open('?p=medznik');
    assert.equal(await p.locator('h1').innerText(), 'Medzník');
    assert.equal(
      await p.locator('.windowsRelease').getAttribute('href'),
      'https://github.com/Ivan-Beneda/medznik/releases/latest',
    );
    assert.equal(
      await p.locator('.playback video').getAttribute('poster'),
      en ? '/medznik-en.webp' : '/medznik.webp',
    );
    const film = new URL(await p.locator('.watchThis').getAttribute('href'), root);
    assert.equal(film.searchParams.get('watch'), en ? 'medznik-en' : 'medznik');
    await press(p.locator('a[href*="study=medznik"]'));
    const dial = p.locator('.expSlider input');
    await dial.waitFor();
    assert.equal(new URL(p.url()).searchParams.get('study'), 'medznik');
    assert.match(await p.locator('.expAt strong').innerText(), /^11 /);
    assert.deepEqual(await values(p), [
      [33.33, 33.33],
      [33.53, 33.55],
      [33.75, 34.16],
      [52.66, 51.88],
      [6, 10],
    ]);
    assert.equal(await p.locator('.expBreak').count(), 30);
    const [whole, csv] = await grab(p, p.locator('.expCsv'));
    assert.equal(whole, 'medznik-all.csv');
    const lines = csv.toString().trimEnd().split(/\r?\n/);
    assert.equal(lines.length, 1680);
    assert.equal(lines[0], 'take_id,frame,medium_ms,high_ms');
    assert.ok(lines.includes('9,158,52.6585,50.2384'));
    for (const [limit, counts] of [
      [34, [10, 17]],
      [35, [6, 11]],
      [50, [3, 2]],
      [40, [6, 10]],
    ]) {
      await p.selectOption('.expRead select', String(limit));
      assert.deepEqual((await values(p)).at(-1), counts);
    }
    const jump = p.locator('.expJumps button');
    for (const [take, frame] of [
      [3, 10],
      [4, 33],
      [5, 32],
      [7, 82],
      [9, 158],
      [11, 44],
    ]) {
      await press(jump.last());
      const here = Number(await dial.inputValue());
      assert.deepEqual(lines[1 + here].split(',').slice(0, 2).map(Number), [take, frame]);
    }
    await press(p.locator('.expGo button').first());
    assert.equal(await dial.evaluate((n) => n === document.activeElement), true);
    assert.match(await dial.getAttribute('aria-valuetext'), /158 . A 52[.,]66 ms/);
    await dial.press('ArrowRight');
    assert.match(await dial.getAttribute('aria-valuetext'), /159 . A 14[.,]16 ms/);
    await press(p.locator('.expRangeEnds button').first());
    await press(p.locator('.expAt button'));
    const cuts = p.locator('.expScenes select');
    assert.equal(await cuts.inputValue(), '9');
    assert.equal(await dial.inputValue(), '154');
    const [part, out] = await grab(p, p.locator('.expCsv'));
    assert.equal(part, 'medznik-take-9.csv');
    assert.deepEqual(
      out.toString().trimEnd().split(/\r?\n/).slice(1),
      lines.filter((l) => l.startsWith('9,')),
    );
    await press(p.locator('.expAt button'));
    assert.equal(await cuts.inputValue(), '0');
    assert.match(await dial.getAttribute('aria-valuetext'), /158 . A 52[.,]66 ms/);
    for (let i = 1; i <= 16; i++) {
      await cuts.selectOption('' + i);
      const n = shots[i - 1][0];
      assert.equal(Number(await dial.getAttribute('max')), n - 1);
      assert.ok((await p.locator('.expAt strong').innerText()).includes(shots[i - 1][en ? 2 : 1]));
      assert.equal(await p.locator('.expBreak').count(), 0);
      await p.locator('.expAt img').evaluate(async (img) => img.decode());
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    }
    await press(p.locator('.expFinding button'));
    assert.equal(await cuts.inputValue(), '9');
    assert.equal(await dial.inputValue(), '154');
    assert.ok(
      await dial.evaluate(
        (el) =>
          el === document.activeElement && el.getBoundingClientRect().bottom <= innerHeight + 1,
      ),
    );
    await press(p.locator('.expRangeEnds button').last());
    assert.equal(await dial.inputValue(), '155');
    await press(p.locator('.expMethod summary'));
    const timing = p.locator('.expMethod a[href$="/Docs/Checkpoint.md"]');
    assert.equal(await timing.getAttribute('href'), 'https://github.com/Ivan-Beneda/medznik/blob/dadf07440f63d25df6179f734f99d9cade651643/Docs/Checkpoint.md');
    assert.match(await p.locator('.expMethod').innerText(), /5[.,]22 ms.+63[.,]97 ms/);
    for (const [i, b] of banks.entries()) {
      const [file, body] = await grab(p, p.locator('.expMethod a[download]').nth(i));
      assert.equal(file, b.url.split('/').pop());
      assert.equal(createHash('sha256').update(body).digest('hex'), b.sha);
    }
    await press(p.locator('.lang'));
    await p.locator('.expSlider input').waitFor();
    assert.equal(new URL(p.url()).searchParams.get('study'), 'medznik');
    assert.equal(await p.locator('html').getAttribute('lang'), en ? 'sk' : 'en');
    await press(p.locator('.benchModes button').first());
    assert.equal(new URL(p.url()).searchParams.has('study'), false);
    await press(p.locator('.benchModes button').filter({ hasText: 'Medzník' }));
    await dial.waitFor();
    assert.equal(new URL(p.url()).searchParams.get('study'), 'medznik');
  });
}

test('Frame Lab loads only the selected measurement and fails closed on a plausible edit', async (t) => {
  const { page: p, open, press } = await fresh(t, 1024, true);
  const urls = [];
  p.on('request', (req) => {
    const u = new URL(req.url());
    if (u.pathname.startsWith('/timings/')) urls.push(u.pathname);
  });
  await p.route(
    '**' + banks[1].url,
    async (route) => {
      const alteration = await route.fetch();
      const values = (await alteration.text()).split('\n');
      values[5] = values[5].split(',').slice(0, 2).join(',') + ',17.00000';
      await route.fulfill({ response: alteration, body: values.join('\n') });
    },
    { times: 1 },
  );
  await open('?p=frame');
  assert.deepEqual(urls, []);
  await press(p.getByRole('button', { name: 'Medzník', exact: true }));
  await p.locator('.expedition [role=alert]').waitFor();
  assert.equal(await p.locator('.expCsv').count(), 0);
  await press(p.locator('.expedition [role=alert] button'));
  await p.locator('.expCsv').waitFor();
  assert.deepEqual(urls.sort(), banks.flatMap((b) => [b.url, b.url]).sort());
  await p.context().setOffline(true);
  await press(p.locator('.expFinding button'));
  assert.equal((await grab(p, p.locator('.expCsv')))[0], 'medznik-take-9.csv');
});

test('The measurement and the correct cut link to one another in both languages', async (t) => {
  for (const en of [false, true]) {
    const { page: p, open, press } = await fresh(t, en ? 375 : 1440, en);
    await open('?p=frame&study=medznik');
    await p.locator('.expedition .expCsv').waitFor();
    assert.equal(await p.locator('.watchThis time').innerText(), '0:28');
    await press(p.locator('.nativeClip > summary'));
    assert.equal(await p.locator('.playback video').getAttribute('poster'), '/frame-pacing.webp');
    await press(p.locator('.watchThis'));
    await p.locator('.cutActions').waitFor();
    assert.equal(new URL(p.url()).searchParams.get('watch'), 'frame-pacing');
    assert.equal(await p.locator('.screeningFilm video').getAttribute('poster'), '/frame-pacing.webp');
    await press(p.locator('.cutActions .primary'));
    await p.locator('.expedition .expCsv').waitFor();
    assert.equal(new URL(p.url()).searchParams.get('study'), 'medznik');
    assert.equal(await p.locator('html').getAttribute('lang'), en ? 'en' : 'sk');
  }
});
