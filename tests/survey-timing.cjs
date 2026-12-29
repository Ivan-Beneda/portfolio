// Read-only Edge tests. No input files or writes to public services.
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { readFile } = require('node:fs/promises');
const { createHash } = require('node:crypto');
const { banks, shots } = require('../lib/survey-shots.js');
const { saveBanks } = require('../lib/save-timing.ts');
const { menuBanks, menuOrder } = require('../lib/menu-timings.ts');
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

// The first row in a downloadable chart must be the same observation as
// the input, right down to the five decimals in each original file.
async function stepLabels(page) {
  return page
    .locator('.cpHead .cpa dd,.cpHead .cpb dd')
    .evaluateAll((nodes) => nodes.map((el) => parseFloat(el.textContent.replace(',', '.'))));
}
for (const [width, en] of [
  [1440, false],
  [390, true],
  [320, false],
]) {
  test(`Compare the two releases around E, share the exact step and download the data at ${width}`, async (t) => {
    const { page: p, open, press } = await fresh(t, width, en);
    const usesTouch = width < 600;
    const requests = [];
    p.on('request', (req) => {
      const f = new URL(req.url()).pathname;
      if (f.startsWith('/timings/')) requests.push(f);
    });
    await open('?p=frame&study=checkpoint');
    const cell = p.locator('.cpBar input:checked'),
      chart = p.locator('.cpInstrument');
    const url = () => new URL(p.url()).searchParams;
    await chart.waitFor();
    assert.equal(
      await p
        .locator('.expNav [aria-pressed=true]')
        .innerText()
        .then((x) => x.trim().endsWith(en ? 'Saving' : 'Ukladanie')),
      true,
    );
    assert.deepEqual(requests.sort(), saveBanks.map((a) => a.url).sort());
    assert.equal(await p.locator('.cpBar input[type=radio]').count(), 9);
    assert.deepEqual(await stepLabels(p), [52.19, 33.15]);
    assert.equal(await cell.inputValue(), '0');
    if (usesTouch) await p.locator('.cpBar input[value="1"]').tap();
    else {
      await cell.focus();
      await cell.press('ArrowRight');
      assert.equal(await cell.evaluate((el) => document.activeElement === el), true);
    }
    assert.equal(await cell.inputValue(), '1');
    assert.equal(url().get('point'), '1.9.1');
    assert.deepEqual(await stepLabels(p), [14.68, 33.28]);
    assert.equal(await p.locator('.cpTimeline i[data-current=yes]').count(), 2);
    await press(p.locator('.cpControl button').first());
    assert.equal(await cell.inputValue(), '0');
    assert(!url().has('point'));
    await press(p.locator('.cpPairs button').last());
    assert.equal(url().get('point'), '2.9.0');
    assert.deepEqual(await stepLabels(p), [40.93, 33.39]);
    await press(p.locator('.cpJump'));
    assert.equal(url().get('point'), '2.6.0');
    assert.deepEqual(await stepLabels(p), [33.34, 33.33]);
    await p.locator('.cpTake').selectOption('14');
    assert.deepEqual(await stepLabels(p), [33.34, 33.4]);
    await press(p.locator('.cpShortcuts button').last());
    assert.equal(url().get('point'), '2.14.1');
    await press(p.locator('.cpFold summary'));
    assert.equal(await p.locator('.cpFold tbody tr').count(), 9);
    const echo = await p.locator('.cpFold tbody tr').nth(3).locator('td').allTextContents();
    assert.deepEqual(
      echo.map((v) => v.replace(',', '.')),
      ['33.32200', '33.32430'],
    );
    const [name, bytes] = await grab(p, p.locator('.cpDownload'));
    assert.equal(name, 'medznik-1.0.0-1.0.1.csv');
    const csv = bytes.toString('utf8').trimEnd().split('\r\n');
    assert.equal(csv.length, 145);
    assert.equal(csv.at(-6), '2,14,10,0,1,11,33.32200,33.32430,-0.00230');
    await press(p.locator('.cpNotes summary'));
    for (const entry of saveBanks) {
      const link = p.locator('.cpNotes a[download][href="' + entry.url + '"]');
      const [download, body] = await grab(p, link);
      assert.equal(download, entry.url.split('/').pop());
      assert.equal(createHash('sha256').update(body).digest('hex'), entry.sha);
    }
    await press(p.locator('.lang'));
    await chart.waitFor();
    assert.equal(url().get('study'), 'checkpoint');
    assert.equal(url().get('point'), '2.14.1');
    assert.equal(await p.locator('html').getAttribute('lang'), en ? 'sk' : 'en');
    assert.equal(await cell.inputValue(), '1');
    assert.equal(await p.locator('.cpTake').inputValue(), '14');
    assert.equal(await p.locator('.cpPairs button[aria-pressed=true]').innerText(), 'A2 / B2');
    await p.reload({ waitUntil: 'domcontentloaded' });
    await chart.waitFor();
    assert.equal(await cell.inputValue(), '1');
    await press(p.locator('.expNav button').first());
    await p.locator('.expSlider input').waitFor();
    assert.equal(url().get('study'), 'medznik');
    assert(!url().has('point'));
    await press(p.locator('.expNav button').nth(1));
    assert.equal(url().get('point'), '2.14.1');
    await press(p.locator('.benchModes button').first());
    assert(!url().has('study') && !url().has('point'));
  });
}
test('An altered trace is never mixed into an otherwise valid four-run chart', async (t) => {
  const { page: p, open, press } = await fresh(t, 960, true);
  await p.route(
    '**' + saveBanks[2].url,
    async (r) => {
      const response = await r.fetch();
      const lines = (await response.text()).split('\n');
      lines[1] = '1,4,50.11111';
      await r.fulfill({ response, body: lines.join('\n') });
    },
    { times: 1 },
  );
  await open('?p=frame&study=checkpoint&point=1.13.3');
  await p.locator('.cpStudy [role=alert]').waitFor();
  assert.equal(await p.locator('.cpDownload,.cpInstrument').count(), 0);
  await press(p.locator('.cpStudy [role=alert] button'));
  await p.locator('.cpDownload').waitFor();
  assert.deepEqual(await stepLabels(p), [52.19, 33.15]);
  await p.context().setOffline(true);
  await press(p.locator('.cpShortcuts button').last());
  const [, b] = await grab(p, p.locator('.cpDownload'));
  assert.equal(b.toString('utf8').trim().split('\n').length, 145);
});

for (const [width, en] of [
  [1440, false],
  [390, true],
  [320, false],
]) {
  test('Menu timings · two clocks, correct order, zoom and share at ' + width, async (t) => {
    const { page: p, open, press } = await fresh(t, width, en);
    const mobile = width <= 720;
    const query = () => new URL(p.url()).searchParams;
    const requests = [];
    p.on('request', (req) => {
      const f = new URL(req.url()).pathname;
      if (f.startsWith('/timings/')) requests.push(f);
    });
    // Force the manual-copy path without writing to the computer's clipboard.
    await p.addInitScript(() =>
      Object.defineProperty(navigator, 'clipboard', { value: undefined }),
    );
    await open('?p=frame&study=pipeline');
    const chart = p.locator('.pipeChart'),
      active = chart.locator('input:checked'),
      profile = p.locator('.pipeProfile'),
      measure = p.locator('.pipeMeasure'),
      zoom = p.locator('.pipeZoom');
    const read = async () => (await p.locator('.pipeTime strong').innerText()).replace(',', '.');
    await chart.waitFor();
    assert.equal(await p.locator('.expNav button').count(), 3);
    assert.deepEqual(requests.sort(), menuBanks.map((x) => x.url).sort());
    assert.deepEqual(await chart.locator('.pipeRow strong').allTextContents(), menuOrder);
    assert.deepEqual(
      (await chart.locator('.pipeRow>span:last-child').allTextContents()).map((s) =>
        s.replace(',', '.'),
      ),
      ['67.141 s', '1.713 s', '1.052 s', '1.228 s', '66.009 s', '1.017 s', '1.098 s', '0.985 s'],
    );
    assert.equal(await active.inputValue(), 'A1');
    assert.equal(await read(), '67.141 s');
    assert.equal(await chart.locator('[data-capped=yes]').count(), 0);
    await press(zoom);
    assert.equal(query().get('point'), 'A1.exit.zoom');
    assert.equal(await zoom.getAttribute('aria-pressed'), 'true');
    assert.equal(await chart.locator('[data-capped=yes]').count(), 2);
    assert.equal(await read(), '67.141 s');
    if (mobile) await chart.locator('.pipeRow').nth(1).tap();
    else {
      await active.focus();
      await active.press('ArrowDown');
      assert.ok(await active.evaluate((el) => el === document.activeElement));
    }
    assert.equal(await active.inputValue(), 'B1');
    assert.equal(await read(), '1.713 s');
    assert.equal(query().get('point'), 'B1.exit.zoom');
    await press(p.getByRole('button', { name: en ? 'Copy link' : 'Kopírovať odkaz', exact: true }));
    const shared = new URL(await p.locator('.detailHeading .copyField').inputValue());
    for (const field of ['p', 'study', 'point', 'lang'])
      assert.equal(shared.searchParams.get(field), query().get(field));
    await measure.selectOption('140');
    assert.equal(query().get('point'), 'B1.140');
    assert.equal(await zoom.count(), 0);
    assert.equal(await p.locator('.detailHeading .copyField').count(), 0);
    assert.equal(await read(), '159.73 ms');
    assert.equal(await profile.locator('dd').count(), 0);
    await press(p.locator('.pipeJumps button').nth(1));
    assert.equal(await read(), '33.30 ms');
    assert.equal(await active.inputValue(), 'B2');
    assert.ok(await active.evaluate((el) => el === document.activeElement));
    await press(p.locator('.pipeJumps button').nth(2));
    assert.equal(query().get('point'), 'A3.155');
    assert.equal(await read(), '33.36 ms');
    assert.deepEqual(
      (await profile.locator('dd').allTextContents()).map((s) => s.replace(',', '.')),
      ['17.17 ms', '5.45 ms', '16.19 ms'],
    );
    assert.ok((await profile.innerText()).includes(en ? 'Two writes' : 'Dva zápisy'));
    await press(p.locator('.pipeNotes summary'));
    assert.equal(
      await p.locator('.pipeNotes a').getAttribute('href'),
      'https://github.com/Ivan-Beneda/medznik/blob/v1.0.1/Docs/Pipeline.md',
    );
    const [name, bytes] = await grab(p, p.locator('.pipeExport'));
    assert.equal(name, 'medznik-menu.csv');
    const csv = bytes.toString('utf8').trimEnd().split('\r\n');
    assert.equal(csv.length, 57);
    assert.ok(
      csv.includes(
        '2,A3,1,4536,3647,66009,66063,155,33.35770,17.16570,2,17.14480,5.44830,16.19200',
      ),
    );
    const [trace, raw] = await grab(p, profile.locator('a[download]'));
    assert.equal(trace, 'menu-A3.csv');
    assert.equal(
      createHash('sha256').update(raw).digest('hex'),
      menuBanks.find((b) => b.file === 'menu-A3').sha,
    );
    await press(p.locator('.lang'));
    await chart.waitFor();
    assert.equal(query().get('study'), 'pipeline');
    assert.equal(query().get('point'), 'A3.155');
    assert.equal(await p.locator('html').getAttribute('lang'), en ? 'sk' : 'en');
    assert.equal(await active.inputValue(), 'A3');
    assert.equal(await measure.inputValue(), '155');
    assert.equal(await read(), '33.36 ms');
    await press(p.locator('.expNav button').nth(1));
    await p.locator('.cpTake').selectOption('6');
    assert.equal(query().get('point'), '1.6.0');
    await press(p.locator('.expNav button').last());
    assert.equal(query().get('point'), 'A3.155');
    await press(p.locator('.pipeJumps button').last());
    assert.equal(query().has('point'), false);
    await press(zoom);
    await p.reload({ waitUntil: 'domcontentloaded' });
    await chart.waitFor();
    assert.equal(await zoom.getAttribute('aria-pressed'), 'true');
    assert.equal(await chart.locator('[data-capped=yes]').count(), 2);
    for (const m of ['2', '126', '128', '140', '141', '153', '155', 'exit']) {
      await measure.selectOption(m);
      assert.equal(await chart.locator('[data-capped=yes]').count(), 0);
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    }
    assert.equal(query().has('point'), false);
    await press(p.locator('.expNav button').first());
    await p.locator('.expSlider input').waitFor();
    assert.equal(query().get('study'), 'medznik');
    assert(!query().has('point'));
  });
}
test('A mixed revision of the menu data shows no chart until every file passes', async (t) => {
  const { page: p, open, press } = await fresh(t, 390, true);
  await p.route('**/timings/menu/waits.csv', (r) => r.fulfill({ status: 200, body: 'bad' }), {
    times: 1,
  });
  await open('?p=frame&study=pipeline&point=A2.128.zoom');
  const alert = p.locator('.pipeStudy [role=alert]');
  await alert.waitFor();
  assert.equal(await p.locator('.pipeChart,.pipeExport,.pipeProfile').count(), 0);
  await press(alert.locator('button'));
  await p.locator('.pipeChart').waitFor();
  assert.equal(await p.locator('.pipeRow input:checked').inputValue(), 'A1');
  assert.equal(await p.locator('.pipeMeasure').inputValue(), 'exit');
  assert.equal(await p.locator('.pipeZoom').getAttribute('aria-pressed'), 'false');
  await p.context().setOffline(true);
  await press(p.locator('.pipeJumps button').first());
  assert.equal(await p.locator('.pipeTime strong').innerText(), '159.73 ms');
  const [, csv] = await grab(p, p.locator('.pipeExport'));
  assert.equal(csv.toString('utf8').trim().split('\n').length, 57);
});

test('Save and shutdown views open the matching recording and return to the release comparison', async (t) => {
  for (const [width, en, mode] of [
    [1440, false, 'checkpoint'],
    [390, true, 'pipeline'],
  ]) {
    const { page: p, open, press } = await fresh(t, width, en);
    await open('?p=frame&study=' + mode);
    await p.locator('.expedition .expCsv').waitFor();
    assert.equal(await p.locator('.watchThis time').innerText(), '0:36');
    await press(p.locator('.nativeClip > summary'));
    assert.equal(await p.locator('.playback video').getAttribute('poster'), '/frame-saving.webp');
    assert.equal(
      await p.locator('.playback .routeFilms button[aria-pressed=true]').innerText(),
      en ? 'Saving and shutdown' : 'Ukladanie a koniec hry',
    );
    await press(p.locator('.watchThis'));
    await p.locator('.cutActions').waitFor();
    assert.equal(new URL(p.url()).searchParams.get('watch'), 'frame-saving');
    assert.equal(
      await p.locator('.screeningFilm video').getAttribute('poster'),
      '/frame-saving.webp',
    );
    await press(p.locator('.cutActions .primary'));
    await p.locator('.cpDownload').waitFor();
    assert.equal(new URL(p.url()).searchParams.get('study'), 'checkpoint');
    assert.equal(await p.locator('html').getAttribute('lang'), en ? 'en' : 'sk');
  }
});
