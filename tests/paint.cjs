const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');
const base = (process.env.QA_BASE || 'http://127.0.0.1:5173/').replace(/\/$/, '');
let engine;
test.before(async () => {
  engine = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => {
  if (engine) await engine.close();
});
async function open(t, width = 1280) {
  const phone = width <= 480;
  const p = await engine.newPage({
    viewport: { width, height: phone ? 820 : 1000 },
    reducedMotion: 'reduce',
    isMobile: phone,
    hasTouch: phone,
  });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  t.after(async () => {
    await p.close();
    assert.deepEqual(errors, []);
  });
  p.setDefaultTimeout(11000);
  await p.goto(base + '/?p=pixels&lang=en', { waitUntil: 'domcontentloaded' });
  await p.locator('[data-ready=yes]').waitFor();
  const board = p.locator('.pixelBoard canvas');
  const key = (name) => p.locator('.forge').getByRole('button', { name, exact: true });
  const click = (name) => (phone ? key(name).tap() : key(name).click());
  const saved = async () => {
    await click('Save');
    return p.evaluate(() => JSON.parse(localStorage.getItem('ib.pixels')));
  };
  const file = async (name) => {
    const [download] = await Promise.all([p.waitForEvent('download'), click(name)]);
    const b = await fs.readFile(await download.path());
    if (process.env.QA_CELS) {
      const target = path.join(process.env.QA_CELS, download.suggestedFilename());
      await fs.writeFile(target, b, { flag: 'wx' });
      assert.deepEqual(await fs.readFile(target), b);
    }
    return b;
  };
  return { p, board, click, key, saved, file };
}

test('Drag can be cancelled, moving the selection is a single undo and the clipboard survives a frame change', async (t) => {
  const { p, board, click, saved, key } = await open(t);
  const drag = async (x, y, tx, ty, esc = false) => {
    await board.scrollIntoViewIfNeeded();
    const r = await board.boundingBox();
    const go = (x, y, n = 1) =>
      p.mouse.move(r.x + ((x + 0.5) * r.width) / 16, r.y + ((y + 0.5) * r.height) / 16, {
        steps: n,
      });
    await go(x, y);
    await p.mouse.down();
    await go(tx, ty, 6);
    if (esc) await p.keyboard.press('Escape');
    await p.mouse.up();
  };
  const dot = (x, y) => y * 16 + x;
  await click('Clear');
  await click('Rectangle');
  await drag(7, 7, 10, 9, true);
  assert.match((await saved())[0], /^0{256}$/);
  await drag(0, 0, 2, 2);
  const a = (await saved())[0];
  assert.equal(a.split('7').length, 9);
  assert.equal(a[dot(1, 1)], '0');
  await click('Select');
  await drag(0, 0, 2, 2);
  await click('Copy selection');
  await drag(1, 1, 7, 7);
  const b = (await saved())[0];
  assert.equal(b[0], '0');
  assert.equal(b[dot(6, 6)], '7');
  await click('Undo');
  assert.deepEqual((await saved())[0], a);
  await click('Redo');
  assert.deepEqual((await saved())[0], b);
  await click('Blank frame');
  await board.press('End');
  await click('Paste selection');
  const fs = await saved();
  assert.equal(fs.length, 2);
  assert.equal(fs[1][255], '7');
  assert.equal(fs[1][dot(14, 14)], '0');
  assert.equal(fs[1][dot(13, 13)], '7');
  assert.equal(fs[0], b);
  assert.equal(await key('Flip').isEnabled(), true);
});

test('Keyboard drawing, toolbar focus, motion timing, custom art and export return via an APNG', async (t) => {
  const { p, board, click, key, file, saved } = await open(t, 1120);
  await click('Kingfisher');
  await key('Draw').focus();
  await p.keyboard.press('ArrowRight');
  assert.ok(await key('Erase').evaluate((e) => e === document.activeElement));
  await board.focus();
  await board.press('Home');
  await board.press('l');
  await board.press('Space');
  await board.press('ArrowRight');
  await board.press('ArrowRight');
  await board.press('Space');
  assert.equal((await saved())[0].slice(0, 3), '777');
  await board.press('Control+z');
  await click('Frame 3');
  await click('Extend frame');
  await click('Extend frame');
  await click('Move right');
  await key('Frame 4 ×3').waitFor();
  await p.getByRole('slider', { name: 'FPS' }).press('ArrowRight');
  await click('Previous onion skin');
  await click('Next onion skin');
  const stored = await saved();
  const png = await file('PNG'),
    apng = await file('APNG'),
    tres = await file('Godot');
  assert.equal(png.readUInt32BE(16), 128);
  assert.equal(png.readUInt32BE(20), 16);
  assert.equal(apng.readUInt32BE(16), 16);
  assert.match(tres.toString(), /"speed": 11.0/);
  assert.equal((tres.toString().match(/"duration": 3.0/g) || []).length, 1);
  await click('Beacon');
  assert.equal(await p.locator('.frames button').count(), 6);
  const f = p.locator('.forge input[type=file]');
  const upload = (buffer) => f.setInputFiles({ name: 'flip.apng', mimeType: 'image/apng', buffer });
  const corrupt = Buffer.from(apng);
  corrupt[50] ^= 55;
  await upload(corrupt);
  await p.getByText('Check your APNG.', { exact: false }).waitFor();
  assert.equal(await p.locator('.frames button').count(), 6);
  await upload(apng);
  await p.getByText('APNG loaded with its timing.', { exact: true }).waitFor();
  assert.equal(await p.getByRole('slider', { name: 'FPS' }).inputValue(), '11');
  await key('Frame 4 ×3').waitFor();
  assert.deepEqual(await saved(), stored);
  await click('Ember Run');
  await click('Play');
  await p.waitForFunction(() => document.querySelector('.pfMonitor em')?.textContent !== '01');
  await click('Pause');
  await p.locator('.studioFoot a[href*="ember"]').click();
  const use = p.locator('.workshop').getByRole('button', { name: 'Custom character' });
  await use.click();
  assert.equal(await use.getAttribute('aria-pressed'), 'true');
});

test('Touch draws, selects and pastes on a phone, including after a turn', async (t) => {
  const { p, board, click, saved } = await open(t, 360);
  const touch = await p.context().newCDPSession(p);
  async function draw(x1, y1, x2, y2, cancel = false) {
    await board.evaluate((b) => b.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await p.evaluate(
      () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
    );
    const r = await board.boundingBox();
    const cell = (x, y) => [
      { x: r.x + (r.width * (x + 0.5)) / 16, y: r.y + (r.height * (y + 0.5)) / 16, id: 1 },
    ];
    const dispatch = (type, touchPoints = []) =>
      touch.send('Input.dispatchTouchEvent', { type, touchPoints });
    await dispatch('touchStart', cell(x1, y1));
    // Exercise a real swipe followed immediately by a toolbar tap.
    for (let i = 1; i <= 5; i++) {
      await p.waitForTimeout(24);
      await dispatch('touchMove', cell(x1 + ((x2 - x1) * i) / 5, y1 + ((y2 - y1) * i) / 5));
    }
    await p.waitForTimeout(70);
    await dispatch(cancel ? 'touchCancel' : 'touchEnd');
  }
  await click('Clear');
  await click('Line');
  await draw(1, 2, 11, 2, true);
  assert.match((await saved())[0], /^0{256}$/);
  await draw(1, 2, 11, 2);
  assert.equal((await saved())[0].slice(33, 44), '7'.repeat(11));
  await click('Select');
  await draw(1, 2, 4, 2);
  await click('Copy selection');
  await click('Blank frame');
  await p.setViewportSize({ width: 820, height: 360 });
  await draw(2, 7, 2, 7);
  await click('Paste selection');
  assert.equal((await saved())[1].slice(114, 118), '7777');
  await click('Ember Run');
  await click('Play');
  await p.setViewportSize({ width: 320, height: 680 });
  await click('Pause');
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
});
