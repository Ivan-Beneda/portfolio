// Capture the real app. Use a fresh output directory and a loopback production server.
// node scripts/record-kolobeh.cjs <directory> [screens|movie|both]
// Requires Node 24, Playwright, Microsoft Edge and FFmpeg on PATH or in FFMPEG.
// The same named controls are used in screenshots, the film and browser tests.
const { chromium } = require('playwright');
const fs = require('node:fs/promises'),
  path = require('node:path');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const [out, mode = 'both'] = process.argv.slice(2);
const url = new URL(process.env.QA_BASE || 'http://127.0.0.1:8793/');
assert(['127.0.0.1', 'localhost'].includes(url.hostname));
assert(out && ['screens', 'movie', 'both'].includes(mode));
const file = (...names) => path.join(out, ...names);
const delay = (ms) => new Promise((r) => setTimeout(r, ms));
async function put(name, data) {
  const b = Buffer.from(data);
  await fs.writeFile(file(name), b, { flag: 'wx' });
  assert.deepEqual(await fs.readFile(file(name)), b);
}
async function run(b, lang, movie) {
  const p = await b.newPage({
    locale: lang === 'sk' ? 'sk-SK' : 'en-GB',
    timezoneId: 'Europe/Bratislava',
    viewport: { width: 1280, height: movie ? 950 : 980 },
    deviceScaleFactor: 1,
    reducedMotion: movie ? 'no-preference' : 'reduce',
  });
  const faults = [];
  p.setDefaultTimeout(7500);
  p.on('pageerror', (e) => faults.push(e.message));
  p.on('response', (r) => {
    if (r.status() >= 400) faults.push([r.status(), new URL(r.url()).pathname]);
  });
  await p.route('**/*', (r) =>
    new URL(r.request().url()).origin === url.origin ? r.continue() : r.abort(),
  );
  const el = (id) => p.locator('#' + id),
    choose = (id, value) => el(id).selectOption(String(value));
  const inspect = async (count) => assert.equal(await p.locator('.ratio').innerText(), count);
  const open = async (week) => {
    const r = await p.goto(new URL('play/kolobeh/?lang=' + lang + '&week=' + week, url).href, {
      waitUntil: 'domcontentloaded',
    });
    assert.equal(r.status(), 200);
    await p.locator('body[data-ready=true]').waitFor();
    await p.evaluate(() => document.fonts.ready);
    await p.mouse.move(1, 1);
    await delay(310);
  };
  await open('exam');
  try {
    await inspect('5 / 6');
    if (!movie) {
      async function still(name) {
        await p.mouse.move(1, 1);
        await p.evaluate(async () => {
          await document.fonts.ready;
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        });
        const range = await p.evaluate(() => [
          innerWidth,
          document.documentElement.scrollWidth,
          document.querySelector('#app').getBoundingClientRect().height,
        ]);
        assert.equal(range[0], range[1]);
        // The full sheet is the capture area, including warnings and footer.
        const data = await el('app').screenshot({ animations: 'disabled' });
        assert.equal(data.readUInt32BE(16), range[0]);
        assert(Math.abs(data.readUInt32BE(20) - range[2]) < 2);
        await put(lang + '-' + name + '.png', data);
      }
      const click = (id) => el(id).click();
      await still('cover');
      await click('resolve-1');
      assert.equal(await p.locator('tr.changed').count(), 6);
      await still('shift');
      await click('choice-2');
      await still('pair');
      await click('choice-1');
      assert.equal(await p.locator('tr.changed').count(), 1);
      await still('sunday');
      await click('apply');
      await inspect('6 / 6');
      assert.equal(
        await p.locator('.chain tbody tr:last-child button').getAttribute('id'),
        'loan-1',
      );
      await click('pin');
      assert.equal(await el('fixed').inputValue(), '6');
      await still('settled');
      await click('seminar');
      await inspect('8 / 8');
      await click('who-1');
      await still('seminar');
      const pdf = await p.pdf({ printBackground: true, preferCSSPageSize: true });
      assert.equal((pdf.toString('binary').match(/\/Type\s*\/Page\b/g) || []).length, 1);
      await put(lang + '-handover.pdf', pdf);
      await click('fresh');
      await choose('item', 2);
      await el('first').fill('2027-09-29');
      if (await el('date-apply').isVisible()) await click('date-apply');
      await choose('count', 8);
      await choose('copies', 3);
      for (let i = 0; i < 8; i++) {
        await click('who-' + i);
        await choose('span', 3);
      }
      await choose('fixed', 1);
      await inspect('6 / 8');
      await still('triple');
      await p.setViewportSize({ width: 390, height: 844 });
      await open('exam');
      await click('r-view');
      await click('resolve-1');
      await click('choice-1');
      await still('phone');
      assert.deepEqual(faults, []);
      return;
    }
    const fps = 12,
      seconds = 36,
      trace = [];
    const actions = new Map();
    function at(time, id, fn) {
      const f = Math.round(time * fps);
      assert(!actions.has(f));
      actions.set(f, [id, fn]);
    }
    const focus = (time, id) =>
      at(time, id + ' focus', async () => {
        await el(id).focus();
        assert.equal(await p.evaluate(() => document.activeElement.id), id);
      });
    const enter = (time, id) => at(time, id + ' Enter', () => el(id).press('Enter'));
    focus(1.3, 'who-1');
    enter(2.1, 'who-1');
    focus(3.2, 'resolve-1');
    enter(3.9, 'resolve-1');
    at(4.3, 'six differences', async () => assert.equal(await p.locator('tr.changed').count(), 6));
    focus(7.5, 'choice-2');
    enter(8.1, 'choice-2');
    at(8.6, 'copy comparison', async () => assert.equal(await el('copies').inputValue(), '1'));
    focus(11, 'choice-1');
    enter(11.6, 'choice-1');
    at(12.1, 'one row', async () => assert.equal(await p.locator('tr.changed').count(), 1));
    focus(14.8, 'apply');
    enter(15.5, 'apply');
    at(16, 'fully covered', () => inspect('6 / 6'));
    focus(17.5, 'pin');
    enter(18.2, 'pin');
    at(18.6, 'Sunday fixed', async () => assert.equal(await el('fixed').inputValue(), '6'));
    focus(20.3, 'ics');
    at(21, 'download', async () => {
      const [download] = await Promise.all([p.waitForEvent('download'), el('ics').press('Enter')]);
      assert.equal(download.suggestedFilename(), 'Kolobeh-2027-03-08-SK.ics');
      const text = await fs.readFile(await download.path(), 'utf8');
      assert.equal(text.match(/BEGIN:VEVENT/g).length, 6);
      assert(text.includes('DTSTART;VALUE=DATE:20270314'));
    });
    focus(22.8, 'undo');
    enter(23.4, 'undo');
    enter(24.1, 'undo');
    at(24.5, 'check undo', () => inspect('5 / 6'));
    focus(25.2, 'redo');
    enter(25.8, 'redo');
    at(26.4, 'redo', () => inspect('6 / 6'));
    focus(27.5, 'seminar');
    enter(28.1, 'seminar');
    at(28.6, 'two copies', () => inspect('8 / 8'));
    focus(30.2, 'loan-1');
    enter(30.8, 'loan-1');
    at(31.3, 'three days', async () => assert.equal(await el('span').inputValue(), '3'));
    focus(33, 'print');
    const cdp = await p.context().newCDPSession(p);
    const started = performance.now();
    const drifts = [],
      bounds = new Set();
    for (let f = 0; f < seconds * fps; f++) {
      const tick = started + (f * 1000) / fps;
      const wait = tick - performance.now();
      if (wait > 0) await delay(wait);
      if (actions.has(f)) {
        const [action, fn] = actions.get(f);
        await fn();
        trace.push([f, action]);
      }
      const dims = await p.evaluate(() => [
        scrollX,
        Math.round(scrollY),
        innerWidth,
        document.body.scrollWidth,
        document.body.scrollHeight,
      ]);
      assert.equal(dims[0], 0);
      assert.equal(dims[2], dims[3]);
      bounds.add(dims.join('x'));
      drifts.push(Math.round(performance.now() - tick));
      const snap = await cdp.send('Page.captureScreenshot', {
        format: 'png',
        fromSurface: true,
        optimizeForSpeed: true,
      });
      const data = Buffer.from(snap.data, 'base64');
      assert.deepEqual([data.readUInt32BE(16), data.readUInt32BE(20)], [1280, 950]);
      await put('f' + ('0000' + f).slice(-4) + '.png', data);
    }
    assert.equal(trace.length, actions.size);
    assert.deepEqual(faults, []);
    assert.deepEqual(await p.evaluate(() => [localStorage.length, sessionStorage.length]), [0, 0]);
    const report = {
      width: 1280,
      height: 950,
      seconds,
      fps,
      trace,
      bounds: [...bounds],
      maxLag: Math.max(...drifts),
    };
    await put('capture.json', JSON.stringify(report, null, 2));
    console.log(seconds * fps, 'frames', report.bounds, 'maximum lag', report.maxLag, 'ms');
  } finally {
    await p.close();
  }
}
const captions = [
  [
    0,
    3850,
    'Dvaja potrebujú kalkulačku v pondelok.\\nTermín už má potvrdený A.',
    'Two people need the calculator on Monday.\\nA was promised that date.',
  ],
  [
    3900,
    7950,
    'Ak A súhlasí s presunom na utorok,\\nzmení sa všetkých šesť riadkov.',
    'If A moves to Tuesday,\\nall six rows change.',
  ],
  [
    8100,
    11500,
    'S druhým kusom by si kalkulačku\\nmohli v pondelok vziať obaja.',
    'A second calculator would let both\\nborrow one on Monday.',
  ],
  [
    11600,
    15450,
    'Čo ak môže B aj v nedeľu?\\nOstatným sa nič neposunie.',
    'What if Sunday suits B too?\\nEveryone else keeps their dates.',
  ],
  [
    15500,
    18200,
    'Dohoda platí. Na každý deň\\nuž pripadá jedna výpožička.',
    'The group agrees. The calculator\\nis now in use every day.',
  ],
  [18300, 20600, 'Zámok drží nedeľu pre B.', 'Lock Sunday for B.'],
  [
    20700,
    23300,
    'Kalendár obsahuje šesť termínov\\nbez pozvánok.',
    'The calendar file contains six entries\\nwithout invitations.',
  ],
  [
    23400,
    27900,
    'Dva kroky späť zrušia zámok aj návrh.\\nStačí zopakovať len návrh.',
    'Undo twice to remove the lock and proposal.\\nThen restore just the proposal.',
  ],
  [
    28100,
    30600,
    'Na seminári si osem ľudí\\npožičiava dve učebnice.',
    'Eight people share two textbooks\\nfor a seminar.',
  ],
  [30800, 33100, 'B má jednu od štvrtka do soboty.', 'B keeps one from Thursday to Saturday.'],
  [
    33200,
    35900,
    'Prevzatia aj vrátenia si môžu\\noznačiť na vytlačenom hárku.',
    'Check off pickups and returns\\non a printed copy.',
  ],
];
const timestamp = (ms) => new Date(ms).toISOString().slice(11, 23);
async function encode() {
  for (const [suffix, opts] of [
    ['', ['-vf', 'fps=24', '-crf', '15']],
    [
      '-loop',
      ['-ss', '00:00:02.500', '-t', '5', '-vf', 'scale=768:570:flags=lanczos,fps=24', '-crf', '20'],
    ],
  ]) {
    const final = file('kolobeh' + suffix + '.mp4');
    const r = spawnSync(
      process.env.FFMPEG || 'ffmpeg',
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-n',
        '-framerate',
        '12',
        '-i',
        file('f%04d.png'),
        ...opts,
        '-an',
        '-vcodec',
        'libx264',
        '-preset',
        'slow',
        '-threads',
        '3',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        final,
      ],
      { encoding: 'utf8' },
    );
    if (r.status !== 0) throw Error(r.stderr || r.error?.message);
    const data = await fs.readFile(final);
    assert(data.length > 40000 && data.length < (suffix ? 2e6 : 25e6));
    assert(data.indexOf('moov') > 0 && data.indexOf('moov') < data.indexOf('mdat'));
    {
      const checked = spawnSync(
        process.env.FFMPEG || 'ffmpeg',
        ['-loglevel', 'error', '-xerror', '-i', final, '-f', 'null', '-'],
        { encoding: 'utf8' },
      );
      assert.equal(checked.status, 0, checked.stderr);
    }
    console.log(path.basename(final), data.length);
  }
  for (const [lang, pos] of [
    ['sk', 2],
    ['en', 3],
  ]) {
    const text = captions
      .map(
        (row) =>
          timestamp(row[0]) + ' --> ' + timestamp(row[1]) + '\n' + row[pos].replaceAll('\\n', '\n'),
      )
      .join('\n\n');
    await put('kolobeh.' + lang + '.vtt', 'WEBVTT\n\n' + text + '\n');
  }
}
(async () => {
  await fs.mkdir(out, { recursive: true });
  assert.equal((await fs.readdir(out)).length, 0);
  const b = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
  try {
    if (mode !== 'movie') for (const lang of ['sk', 'en']) await run(b, lang, false);
    if (mode !== 'screens') await run(b, 'sk', true);
  } finally {
    await b.close();
  }
  if (mode !== 'screens') await encode();
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
