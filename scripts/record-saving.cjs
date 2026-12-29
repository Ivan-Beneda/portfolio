// Capture the Frame Lab study and its gallery through the local production server.
// node scripts/record-saving.cjs NEW_DIR sk 1
// node scripts/record-saving.cjs OTHER_DIR en 24    (stills and one frame per second)
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const base = process.env.QA_BASE || 'http://127.0.0.1:8793/';
assert.ok(/^http:\/\/127\.0\.0\.1:(5173|8793)\/$/.test(base));
const folder = path.resolve(process.argv[2]);
const fps = 24,
  seconds = 36,
  skip = Number(process.argv[4] || 1);
assert.ok(Number.isInteger(skip) && skip > 0 && skip <= seconds * fps);
const language = process.argv[3] || 'sk';
assert.ok(['sk', 'en'].includes(language));
const en = language === 'en';
fs.mkdirSync(folder, { recursive: true });
assert.equal(fs.readdirSync(folder).length, 0);
function put(name, data) {
  const file = path.join(folder, name);
  fs.writeFileSync(file, data, { flag: 'wx' });
  assert.deepEqual(fs.readFileSync(file), Buffer.from(data));
}
async function open(browser, phone, study = '') {
  const p = await browser.newPage(
    phone
      ? {
          viewport: { width: 390, height: 844 },
          deviceScaleFactor: 2,
          isMobile: true,
          hasTouch: true,
          reducedMotion: 'reduce',
        }
      : { viewport: { width: 1440, height: 2270 }, deviceScaleFactor: 1.35 },
  );
  const faults = [],
    start = Date.now();
  p.on('pageerror', (e) => faults.push(e.message));
  p.on('response', (r) => {
    if (r.status() >= 400) faults.push([new URL(r.url()).pathname, r.status()]);
  });
  await p.route('**/*', (r) =>
    r.request().url().startsWith(base) && r.request().method() === 'GET' ? r.continue() : r.abort(),
  );
  p.setDefaultTimeout(18000);
  if (!phone) await p.clock.install({ time: new Date(start) });
  await p.goto(base + '?p=frame' + (study ? '&study=' + study : '') + (en ? '&lang=en' : ''), {
    waitUntil: 'networkidle',
  });
  const find = (s) => p.locator(s);
  const root = find('[data-ready=yes] .measureDesk');
  await root.waitFor();
  assert.equal(await find('html').getAttribute('lang'), language);
  await p.evaluate(() => document.fonts.ready);
  if (!phone) await p.clock.pauseAt(new Date(Math.max(start + 6200, Date.now() + 1400)));
  const ready = (s) =>
    find(s)
      .first()
      .evaluate((img) => img.decode());
  const press = async (locator) => {
    if (phone) return locator.tap();
    const r = await locator.boundingBox();
    assert.ok(r);
    await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
  };
  const click = (selector, i = 0) => press(find(selector).nth(i));
  const select = (selector, value, i = 0) =>
    find(selector).nth(i).selectOption(String(value), { force: true });
  const close = async () => {
    assert.deepEqual(faults, []);
    await p.close();
  };
  const cdp = await p.context().newCDPSession(p);
  async function capture(name, top, height, video) {
    const r = await root.boundingBox();
    assert.equal(r.width, 1080);
    const clip = { x: Math.round(r.x), y: Math.round(r.y) + top, width: r.width, height, scale: 1 };
    assert.ok(clip.y >= 0 && clip.y + height <= 2270);
    const data = await cdp.send('Page.captureScreenshot', {
      ...(video ? { format: 'jpeg', quality: 98, optimizeForSpeed: true } : { format: 'png' }),
      fromSurface: true,
      clip,
    });
    put(name + (video ? '.jpg' : '.png'), Buffer.from(data.data, 'base64'));
  }
  async function still(name, first = null, last = null) {
    if (phone) {
      put(name + '.png', await root.screenshot());
      return;
    }
    const r = await root.boundingBox(),
      from = first && (await find(first).first().boundingBox()),
      to = last && (await find(last).first().boundingBox());
    const top = from ? Math.max(0, Math.floor(from.y - r.y) - 10) : 0;
    const bottom = to ? Math.ceil(to.y - r.y + to.height) + 10 : Math.ceil(r.height);
    await capture(name, top, bottom - top, false);
  }
  return { p, root, find, ready, click, select, capture, still, close };
}
async function record(browser) {
  const { p, root, find, ready, click, capture, still, close } = await open(
    browser,
    false,
    'checkpoint',
  );
  const jobs = new Map(),
    actions = [];
  function add(at, note, fn) {
    const f = Math.round(at * fps);
    assert(!jobs.has(f));
    jobs.set(f, async () => {
      await fn();
      actions.push([f, note]);
    });
  }
  const press = (at, note, s, n = 0) => add(at, note, () => click(s, n));
  const numeric = (t) => parseFloat(t.replace(',', '.'));
  async function verify(mark, a, b) {
    await p.waitForURL((u) => (u.searchParams.get('point') || '') === mark);
    const act = new URL(p.url()).searchParams;
    assert.equal(act.get('study'), 'checkpoint');
    assert.equal(act.get('point') || '', mark);
    assert.deepEqual(
      (await find('.cpHead .cpa dd,.cpHead .cpb dd').allTextContents()).map(numeric),
      [a, b],
    );
    await ready('.cpLook img');
  }
  const route = async (mark, x) => {
    await p.waitForURL((a) => (a.searchParams.get('point') || '') === mark);
    const u = new URL(p.url()).searchParams;
    assert.equal(u.get('study'), 'pipeline');
    assert.equal(u.get('point') || '', mark);
    assert.equal(numeric(await find('.pipeTime strong').innerText()), x);
  };
  await verify('', 52.19, 33.15);
  add(0.25, 'station A, two releases', async () => still('saving', null, '.cpElapsed'));
  press(3, 'one step forward', '.cpControl button', 1);
  add(3.35, 'the next interval', async () => {
    await verify('1.9.1', 14.68, 33.28);
    await still('follow', '.cpTools', '.cpElapsed');
  });
  press(5.5, 'same observation', '.cpShortcuts button');
  press(6.7, 'repeat pair', '.cpPairs button', 1);
  add(7.1, 'same input on the second pair', () => verify('2.9.0', 40.93, 33.39));
  add(9, 'observe an input without a revision', async () => {
    await click('.cpJump');
    await verify('2.6.0', 33.34, 33.33);
  });
  add(9.4, 'phone control', () => still('control', null, '.cpElapsed'));
  add(11.9, 'repeat station A', async () => {
    await click('.cpJump');
    await click('.cpPairs button');
    await verify('', 52.19, 33.15);
  });
  add(13, 'median of twelve saves', async () => {
    const rows = find('.cpSummary tbody tr');
    assert.equal(await rows.count(), 6);
    for (const [i, pair] of [
      [0, [48.54, 33.35]],
      [3, [300, 300.03]],
      [5, [33.34, 33.36]],
    ])
      assert.deepEqual((await rows.nth(i).locator('td').allTextContents()).map(numeric), pair);
    await still('twelve', '.cpElapsed', '.cpSummary');
  });
  add(16.6, 'download reads all 144 pairs', async () => {
    const [file] = await Promise.all([p.waitForEvent('download'), click('.cpDownload')]);
    assert.equal(file.suggestedFilename(), 'medznik-1.0.0-1.0.1.csv');
    const csv = fs
      .readFileSync(await file.path(), 'utf-8')
      .trimEnd()
      .split(/\r?\n/);
    assert.equal(csv.length, 145);
    assert.equal(csv[30], '1,6,35,0,0,35,33.55570,33.42560,0.13010');
    assert.equal(csv[102], '2,6,35,0,0,35,33.34290,33.32890,0.01400');
  });
  add(18.5, 'separate experiment, after close', async () => {
    await click('.expNav button', 2);
    await find('.pipeChart').waitFor();
    await route('', 67.141);
  });
  add(18.9, 'all eight runs in sequence', () => still('exit', null, '.pipeChart'));
  press(21.3, 'two seconds', '.pipeZoom');
  add(21.7, 'check the two long bars', async () => {
    assert.equal(await find('.pipeTrack i[data-capped=yes]').count(), 2);
    await route('A1.exit.zoom', 67.141);
  });
  add(22.7, 'reverse pair', async () => {
    await click('.pipeRow input', 3);
    await route('A2.exit.zoom', 1.228);
  });
  add(23.1, 'same A in the reverse order', () => still('reverse', null, '.pipeChart'));
  add(25.1, 'first return', async () => {
    await click('.pipeJumps button');
    await route('B1.140', 159.73);
  });
  add(25.5, 'one long interval', () => still('handover', null, '.pipeChart'));
  add(27.7, 'repeat of first return', async () => {
    await find('.pipeRow input:checked').press('ArrowDown');
    await route('B2.140', 33.3);
  });
  add(30, 'two confirmed writes', async () => {
    await click('.pipeJumps button', 2);
    await route('A3.155', 33.36);
    assert.equal(numeric(await find('.pipeProfile dd').first().innerText()), 17.17);
  });
  add(30.5, 'inclusion of flush and close', () => still('twice', null, '.pipeProfile'));
  add(33.25, 'repeat with other setting', async () => {
    await click('.pipeRow input', 5);
    await route('B3.155', 33.32);
  });
  const moves = [
    [0, 0],
    [2, 0],
    [3.3, 112],
    [11.3, 112],
    [12.15, 112],
    [13.2, 355],
    [15.1, 355],
    [16.36, 0],
    [23.25, 0],
    [24.8, 94],
    [35.8, 94],
    [36, 94],
  ];
  function offset(time) {
    const i = moves.findIndex(([s]) => s >= time);
    if (i <= 0) return 0;
    const [s, a] = moves[i - 1],
      [e, b] = moves[i],
      t = (time - s) / (e - s);
    return Math.round(a + (b - a) * t * t * (3 - 2 * t));
  }
  let previous = 0;
  for (let f = 0; f < seconds * fps; f++) {
    const now = Math.round((1000 * f) / fps);
    if (previous !== now) await p.clock.runFor(now - previous);
    previous = now;
    const op = jobs.get(f);
    if (op) await op();
    if (skip > 1 && f % skip && !op && f !== seconds * fps - 1) continue;
    await capture('frame-' + String(f).padStart(4, '0'), offset(f / fps), 936, true);
  }
  assert.equal(actions.length, jobs.size);
  assert.equal(await root.locator('.pipeRow').count(), 8);
  put('capture.json', JSON.stringify({ language, fps, seconds, skip, actions }, null, 2));
  await close();
}
// Recapture the companion gallery in the same language through the public controls.
async function illustrations(browser) {
  const { p, ready, click, select, find, still, close } = await open(browser, false);
  const tick = () => p.clock.runFor(450);
  await tick();
  await still('median');
  await select('.benchFilters select', 'g', 2);
  await click('.scenarioMatrix button', 7);
  await tick();
  await still('gpu');
  await click('.benchModes button', 1);
  const at = async (n, pair = 'a') => {
    await ready('.tracePhoto img[src="/timings/snap/' + pair + '-' + n + '.webp"]');
    assert.equal(await find('.readTrace input').inputValue(), String(n));
    await tick();
  };
  const step = (key) => find('.readTrace input').press(key);
  await at(248);
  await still('cover', null, '.cursorStrip');
  for (const n of [251, 267]) {
    await step(']');
    await at(n);
  }
  await select('.optionalTrack select', 'gpu');
  await step('0');
  await tick();
  await still('route', null, '.traceStats');
  await select('.traceInputs select', 2);
  await at(779);
  for (const n of [804, 838]) {
    await step(']');
    await at(n);
  }
  await click('.benchHero .runPicks button', 1);
  await at(838, 'b');
  await still('garden', null, '.traceCommands');
  await select('.traceInputs select', 5);
  await at(2441, 'b');
  for (const n of [2466, 2504, 2516]) {
    await step(']');
    await at(n, 'b');
  }
  await step('+');
  await step('+');
  await tick();
  await still('dome', '.traceInputs', '.traceCommands');
  await click('.deskIssues summary');
  await tick();
  await still('events', '.cursorStrip');
  await click('.benchModes button', 2);
  const check = async (n, f) => {
    await ready('.expAt img');
    await tick();
    assert.equal(parseInt(await find('.expAt strong').innerText(), 10), n);
    const phrase = await find('.expSlider input').getAttribute('aria-valuetext');
    assert.ok(phrase.includes(' ' + f + ' ·'), phrase);
  };
  await check(11, 44);
  await still('pacing', null, '.expAt');
  await click('.expGo button');
  await check(9, 158);
  await click('.expRangeEnds button', 1);
  await check(9, 159);
  await still('next', '.expCaption', '.expAt');
  await click('.expRangeEnds button');
  await click('.expAt button');
  await check(9, 158);
  await still('single', null, '.expAt');
  await click('.expAt button');
  await select('.expRead select', 50);
  await check(9, 158);
  assert.deepEqual((await find('.expCount td').allTextContents()).map(Number), [3, 2]);
  await still('one', '.expTools', '.expAt');
  await close();
}
async function smallScreen(browser) {
  const { find, ready, click, still, close } = await open(browser, true);
  await still('phone');
  await click('.benchModes button', 1);
  await ready('.tracePhoto img');
  await click('.hop button', 1);
  await ready('.tracePhoto img[src$="a-251.webp"]');
  await still('phone-trace');
  await click('.benchModes button', 2);
  await ready('.expAt img');
  await click('.expFinding button');
  assert.equal(await find('.expSlider input').inputValue(), '154');
  await ready('.expAt img');
  await still('phone-pace');
  await click('.expNav button', 1);
  await ready('.cpLook img');
  await click('.cpBar input', 3);
  await still('phone-save');
  await click('.expNav button', 2);
  await click('.pipeJumps button', 2);
  assert.equal(await find('.pipeRow input:checked').inputValue(), 'A3');
  await still('phone-menu');
  await close();
}
(async () => {
  const browser = await chromium.launch({
    channel: process.env.CHANNEL || 'msedge',
    args: ['--disable-gpu'],
  });
  try {
    await record(browser);
    await illustrations(browser);
    await smallScreen(browser);
    const files = fs.readdirSync(folder);
    assert.equal(files.filter((k) => k.endsWith('.png')).length, 24);
    if (skip === 1) assert.equal(files.filter((k) => k.endsWith('.jpg')).length, fps * seconds);
    console.log({ language, seconds, skip, files: files.length });
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err.stack?.slice(0, 1120));
  process.exitCode = 1;
});
