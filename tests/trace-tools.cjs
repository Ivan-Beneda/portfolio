// Public by design. Only immutable examples are fetched. Local files stay inside the browser.
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { readFile, writeFile } = require('node:fs/promises');
const { join } = require('node:path');
const base = new URL(process.env.QA_BASE || 'http://127.0.0.1:5173/');
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => {
  await browser?.close();
});
async function page(t, { mobile = false, url = '?p=frame', fault = false } = {}) {
  const p = await browser.newPage({
    viewport: mobile ? { width: 360, height: 813 } : { width: 1400, height: 936 },
    hasTouch: mobile,
    isMobile: mobile,
    reducedMotion: 'reduce',
  });
  p.setDefaultTimeout(18000);
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  t.after(async () => {
    await p.close();
    assert.deepEqual(errors, []);
  });
  if (fault)
    await p.route(
      '**/timings/image-a.csv',
      (r) => r.fulfill({ status: 200, body: 'FrameTime\n1\n2\n' }),
      { times: 1 },
    );
  await p.goto(new URL(url, base).href, { waitUntil: 'domcontentloaded' });
  await p.locator('[data-ready=yes] .measureDesk').waitFor();
  return p;
}
async function grab(p, trigger) {
  const [dl] = await Promise.all([p.waitForEvent('download'), trigger.click()]);
  const body = await readFile(await dl.path(), 'utf8');
  if (process.env.FRAME_EXPORTS) {
    const file = dl.suggestedFilename();
    assert.match(file, /^[a-zA-Z0-9._-]+$/);
    await writeFile(join(process.env.FRAME_EXPORTS, file), body, { flag: 'wx' });
  }
  return body;
}
async function go(p, index = 1) {
  const target = [/Nanite/, /Protisvit/, /My data|Vlastné dáta/][index];
  await p.locator('.benchModes button').filter({ hasText: target }).click();
}
async function still(p, letter, step) {
  await p
    .locator('.tracePhoto img[src="/timings/snap/' + letter + '-' + step + '.webp"]')
    .evaluate((el) => el.decode());
  assert.equal(await p.locator('.tracePhoto img').evaluate((el) => el.naturalWidth), 640);
}
const info = (p) => p.locator('.readTrace input');
test('A matched capture correlates all room markers, plots, exports and clip boundaries', async (t) => {
  const p = await page(t);
  assert.equal(await p.locator('.rangeTrack span').count(), 15);
  await p.locator('.runPicks button').nth(3).press('Enter');
  assert.equal(await p.locator('.rangeTrack span.current').count(), 3);
  await go(p);
  await still(p, 'a', 248);
  const times = p.locator('.peekTimes');
  assert.match(await times.innerText(), /188.20/);
  assert.match(await times.innerText(), /9.23/);
  assert.equal(await info(p).inputValue(), '248');
  assert.match(await p.locator('.traceHint').innerText(), /3 \/ 75/);
  await p.locator('.optionalTrack select').selectOption('gpu');
  assert.match(await p.locator('.cursorValues').innerText(), /4.276/);
  const exported = JSON.parse(await grab(p, p.locator('.traceCommands button').nth(2)));
  const events = exported.traceEvents.filter((e) => e.ph === 'X');
  assert.equal(events.length, 150);
  for (const [i, n] of [248, 251, 267].entries()) {
    const a = events[n - 212],
      b = events[n - 212 + 75];
    assert.equal(a.args.frame, n);
    assert.equal(b.args.frame, n);
    assert.equal(a.name, 'Over budget');
    assert.equal(b.name, 'Frame');
    assert.equal(a.args.frame_ms, [188.204, 191.8427, 184.2998][i]);
  }
  const csv = await grab(p, p.locator('.traceCommands button').last());
  assert.match(csv, /^frame,ms,target_fps,over_budget,excess_ms,gpu_ms,game_ms,render_ms\n212,/);
  assert.equal(csv.trim().split('\n').length, 76);
  const svg = await grab(p, p.locator('.scopeExport'));
  const valid = await p.evaluate((content) => {
    const doc = new DOMParser().parseFromString(content, 'image/svg+xml');
    return [
      doc.querySelectorAll('parsererror,script,foreignObject').length,
      doc.querySelectorAll('path[vector-effect]').length,
      doc.querySelector('svg')?.getAttribute('viewBox'),
    ];
  }, svg);
  assert.deepEqual(valid, [0, 3, '0 0 1040 524']);
  await info(p).press(']');
  await still(p, 'a', 251);
  assert.equal(await info(p).inputValue(), '251');
  await info(p).press('+');
  assert.match(await p.locator('.traceHint').innerText(), /\/ 38/);
  await p.locator('.scopeTools .iconOnly').last().click();
  assert.match(await p.locator('.traceHint').innerText(), /\/ 75/);
  await info(p).press('Enter');
  await info(p).press('ArrowRight');
  await info(p).press('ArrowRight');
  await info(p).press('Enter');
  assert.match(await p.locator('.traceHint').innerText(), /\/ 3/);
  await info(p).press('0');
  assert.match(await p.locator('.traceHint').innerText(), /\/ 3178/);
  for (let i = 0; i < 6; i++) {
    await p.locator('.traceInputs select').first().selectOption(String(i));
    const start = [1, 393, 764, 1295, 1782, 2426][i],
      end = [392, 763, 1294, 1781, 2425, 3178][i];
    assert.equal(await info(p).getAttribute('min'), String(start));
    assert.equal(await info(p).getAttribute('max'), String(end));
  }
  await p.locator('.traceInputs select').first().selectOption('atrium');
  for (const [letter, ms] of [
    ['B', '190.51'],
    ['C', '184.43'],
    ['A', '188.20'],
  ]) {
    await p
      .locator('.benchHero .runPicks')
      .getByRole('button', { name: letter, exact: true })
      .click();
    await still(p, letter.toLowerCase(), 248);
    assert.ok((await times.innerText()).includes(ms));
  }
  const wave = p.locator('[data-scope=wave]');
  await wave.scrollIntoViewIfNeeded();
  const rect = await wave.boundingBox();
  await p.mouse.move(rect.x + 0.7 * rect.width, rect.y + 64);
  await p.mouse.down();
  await p.mouse.move(rect.x + 0.4 * rect.width, rect.y + 58, { steps: 10 });
  await p.mouse.up();
  assert.ok(Number(await info(p).getAttribute('min')) >= 240);
  assert.ok(Number(await info(p).getAttribute('max')) <= 265);
  await p.locator('.runSlots button').last().click();
  assert.ok(Number(await info(p).getAttribute('min')) >= 240);
  await go(p, 0);
  await go(p);
  assert.ok(Number(await info(p).getAttribute('min')) >= 240);
});
test('Reject a corrupt example and retry without an invented fallback', async (t) => {
  const p = await page(t, { fault: true, url: '?p=frame&lang=en&study=protisvit' });
  await p.locator('.traceBody [role=alert]').waitFor();
  assert.equal(await p.locator('.tracePhoto').count(), 0);
  await p.locator('.traceTry').click();
  await still(p, 'a', 248);
});
test('Phone zooms to a selected interval by dragging, and opens settings', async (t) => {
  const p = await page(t, { mobile: true, url: '?p=frame&lang=en' });
  await p.locator('.benchModes button').nth(1).tap();
  await still(p, 'a', 248);
  const toggle = p.locator('.traceFold');
  await toggle.tap();
  await p.locator('.budgetChoice').selectOption('120');
  await p.locator('.optionalTrack select').selectOption('render');
  await toggle.tap();
  const pad = p.locator('.scopePad');
  await pad.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const { x, y, width } = await pad.boundingBox();
  const cdp = await p.context().newCDPSession(p);
  const touch = (type, n) =>
    cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: n == null ? [] : [{ x: x + width * n, y: y + 86, id: 1 }],
    });
  await touch('touchStart', 0.22);
  for (let i = 3; i < 9; i++) await touch('touchMove', i / 10);
  await touch('touchEnd', null);
  await p.waitForFunction(() => Number(document.querySelector('.readTrace input').min) > 213);
  assert.ok(Number(await info(p).getAttribute('max')) < 285);
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 360);
  await p.locator('.hop button').last().tap();
  await still(p, 'a', 251);
  await pad.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const area = await pad.boundingBox();
  const start = await p.evaluate(() => scrollY);
  for (let i = 0; i < 6; i++)
    await cdp.send('Input.dispatchTouchEvent', {
      type: i === 0 ? 'touchStart' : 'touchMove',
      touchPoints: [{ x: area.x + area.width / 2, y: area.y + 145 - 24 * i, id: 2 }],
    });
  await touch('touchEnd', null);
  await p.waitForFunction((top) => scrollY > top + 18, start);
  assert.equal(await info(p).inputValue(), '251');
});
test('Capture names, metadata and unsupported columns cannot escape the local session', async (t) => {
  const p = await page(t);
  const sent = [];
  let importing = false;
  p.context().on('request', (req) => {
    // Watch for synthetic markers from the start. Only count unrelated writes
    // once the host's initial requests have settled, before exposing any files.
    const marker = /benchsecret|mockvenue|privatescene/i;
    if (
      marker.test(req.url()) ||
      marker.test(req.postData() || '') ||
      marker.test(JSON.stringify(req.headers()))
    ) {
      sent.push('example text in ' + req.method());
    } else if (importing && (req.method() !== 'GET' || req.postData())) {
      sent.push(req.method() + ' during import');
    }
  });
  await go(p, 2);
  await p.waitForLoadState('networkidle');
  importing = true;
  const file = (str) => ({
    name: 'BenchSecret.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(str),
  });
  const input = p.locator('.traceBody input[type=file]');
  await input.setInputFiles([
    file(
      'FrameTime,GameThreadTime,GPUTime,Map\n7,5.2,0,PrivateScene\n18,6.1,10.2,MockVenue\n29,5.6,20.5,MockVenue\n[Metadata],MockVenue',
    ),
    file(
      'MsBetweenPresents,msGPUActive,ProcessID,SwapChainAddress\n16.5,1.3,1,1\n17.2,2.1,1,1\n18.6,NA,1,1',
    ),
  ]);
  await p.locator('.pairTrace').waitFor();
  await info(p).press('Home');
  assert.match(await p.locator('.cursorValues').innerText(), /—/);
  assert.equal(
    await p
      .locator('.traceBody')
      .getByText(/BenchSecret|MockVenue|PrivateScene/i)
      .count(),
    0,
  );
  await p.locator('.runSlots button').last().click();
  await input.setInputFiles([file('FrameTime\n1\n2'), file('FrameTime\nxx\n3')]);
  await p.locator('.traceError').waitFor();
  assert.equal(await p.locator('.pairTrace tbody tr').count(), 2);
  const [dl] = await Promise.all([
    p.waitForEvent('download'),
    p.locator('.traceCommands button').nth(2).click(),
  ]);
  const exported = await readFile(await dl.path(), 'utf8');
  assert.doesNotMatch(exported, /BenchSecret|MockVenue|PrivateScene|SwapChainAddress|ProcessID/i);
  assert.equal(JSON.parse(exported).traceEvents.filter((e) => e.ph === 'X').length, 6);
  await p.locator('.dropTrash').click();
  assert.equal(await p.locator('.pairTrace').count(), 0);
  await p.locator('.dropTrash').click();
  assert.equal(await p.locator('.readTrace').count(), 0);
  assert.deepEqual(sent, []);
});

test('Already open tools can compare and export a profile with the browser offline', async (t) => {
  const p = await page(t);
  await go(p, 2);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForLoadState('networkidle');
  await p.context().setOffline(true);
  assert.equal(await p.evaluate(() => navigator.onLine), false);
  const input = p.locator('.traceBody input[type=file]');
  await input.setInputFiles(
    ['7.5\n17.25', '8.5\n16.75'].map((values, i) => ({
      name: 'Local-' + i + '.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from('ms\n' + values),
    })),
  );
  await p.locator('.pairTrace').waitFor();
  const [dl] = await Promise.all([
    p.waitForEvent('download'),
    p.locator('.traceCommands button').nth(2).click(),
  ]);
  const { traceEvents } = JSON.parse(await readFile(await dl.path(), 'utf8'));
  assert.deepEqual(
    traceEvents.filter((e) => e.ph === 'X').map((e) => e.args.frame_ms),
    [7.5, 17.25, 8.5, 16.75],
  );
  assert.equal(await p.evaluate(() => navigator.onLine), false);
});
