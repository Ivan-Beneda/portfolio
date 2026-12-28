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
const fs = require('node:fs/promises');
const by = (p, name) => p.getByRole('button', { name, exact: true });
async function fileFor(p, name) {
  const [dl] = await Promise.all([p.waitForEvent('download'), by(p, name).click()]);
  if (process.env.QA_EXPORT && dl.suggestedFilename().endsWith('.zip')) {
    const path = require('node:path');
    const target = path.join(
      process.env.QA_EXPORT,
      p.viewportSize().width + '-' + dl.suggestedFilename(),
    );
    const bytes = await fs.readFile(await dl.path());
    await fs.writeFile(target, bytes, { flag: 'wx' });
    assert.ok((await fs.readFile(target)).equals(bytes));
  }
  return fs.readFile(await dl.path());
}

async function deck(width, en) {
  const p = await browser.newPage({
    viewport: { width, height: 824 },
    reducedMotion: 'reduce',
    isMobile: width <= 480,
    hasTouch: width <= 480,
  });
  p.setDefaultTimeout(10500);
  const errors = [],
    sent = [];
  p.on('pageerror', (err) => errors.push(err.message));
  p.on('request', (req) => {
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method())) return;
    const url = new URL(req.url());
    // On the hosted site the browser also contacts the edge's challenge
    // endpoint. Only that same-origin request is separate from application IO.
    if (
      req.method() === 'POST' &&
      url.origin === base &&
      url.hostname.endsWith('.chatgpt.site') &&
      url.pathname.startsWith('/cdn-cgi/challenge-platform/')
    )
      return;
    sent.push(url.origin === base ? url.pathname.split('/').slice(0, 3).join('/') : 'external');
  });
  // Inspect the arguments of the real Web Audio nodes. The browser still renders the sound.
  await p.addInitScript(() => {
    const calls = (window.transportCheck = { start: [], stop: [], fade: [] });
    for (const method of ['start', 'stop']) {
      const fn = AudioBufferSourceNode.prototype[method];
      AudioBufferSourceNode.prototype[method] = function (...args) {
        // Game ambience loops its own two-second buffer without a loopEnd.
        if (this.loop && this.loopEnd > 0)
          calls[method].push([args[0], args[1], this.buffer.length, this.buffer.sampleRate]);
        return fn.apply(this, args);
      };
    }
    const fade = AudioParam.prototype.setTargetAtTime;
    AudioParam.prototype.setTargetAtTime = function (...args) {
      calls.fade.push(args);
      return fade.apply(this, args);
    };
  });
  await p.goto(base + '/?p=tune&lang=' + (en ? 'en' : 'sk'), { waitUntil: 'domcontentloaded' });
  await p.locator('[data-ready=yes] .ldUnit[aria-busy=false] [data-cell]').first().waitFor();
  await p.evaluate(() => document.fonts.ready);
  return { p, errors, sent };
}
async function clock(p) {
  return p.evaluate(() => window.transportCheck);
}
function synchronized(starts, count = 1) {
  assert.equal(starts.length, count * 4);
  for (let i = 0; i < starts.length; i += 4) {
    const ref = starts[i];
    assert.equal(ref[3], 44100);
    assert.ok(ref[0] >= 0 && ref[1] >= 0 && ref[2] > 50000);
    for (let j = 1; j < 4; j++) assert.deepEqual(starts[i + j], ref);
  }
}
function entries(zip) {
  const files = new Map();
  let i = 0;
  while (zip.readUInt32LE(i) === 0x04034b50) {
    assert.equal(zip.readUInt16LE(i + 8), 0);
    const length = zip.readUInt32LE(i + 18),
      nameLen = zip.readUInt16LE(i + 26),
      extra = zip.readUInt16LE(i + 28);
    const key = zip.subarray(i + 30, i + 30 + nameLen).toString('utf8');
    assert.ok(!files.has(key) && key.startsWith('LoopDeck/'));
    i += 30 + nameLen + extra;
    const bytes = zip.subarray(i, i + length);
    assert.equal(bytes.length, length);
    files.set(key.slice(9), bytes);
    i += length;
  }
  assert.equal(zip.readUInt32LE(i), 0x02014b50);
  assert.deepEqual([...files.keys()].sort(), [
    'README.md',
    'bed.wav',
    'hat.wav',
    'kick.wav',
    'lead.wav',
    'mix.wav',
    'pattern.json',
    'pattern.mid',
  ]);
  return files;
}
for (const [width, en] of [
  [1440, false],
  [390, true],
]) {
  const lang = en ? 'en' : 'sk';
  test('Loop Deck · ' + lang + ' · aligned layers, editor history and portable files', async () => {
    const { p, errors, sent } = await deck(width, en);
    try {
      const hit = async (el) => (width < 480 ? el.tap() : el.click());
      const json = async () => fileFor(p, 'JSON');
      await hit(p.locator('.deckPresets button').last());
      const original = await json(),
        song = JSON.parse(original);
      assert.equal(song.bars.length, 2);
      assert.equal(song.bpm, 92);
      const cursor = p.locator('[data-cell="7"]');
      await cursor.focus();
      await p.keyboard.press('ArrowRight');
      await p.locator('[data-cell="8"]:focus').waitFor();
      await p.keyboard.press('ArrowDown');
      await p.locator('[data-cell="24"]:focus').waitFor();
      await p.keyboard.press('Space');
      assert.equal((await json()).equals(original), false);
      await p.keyboard.press('Control+z');
      assert.ok((await json()).equals(original));
      await p.keyboard.press('Control+Shift+z');
      assert.equal((await json()).equals(original), false);
      await p.keyboard.press('Control+z');
      const row = p.locator('.ldRowActions button');
      await hit(row.nth(1));
      const pattern = song.bars[0][1];
      assert.equal(JSON.parse(await json()).bars[0][1], pattern.slice(-1) + pattern.slice(0, -1));
      await hit(row.first());
      assert.ok((await json()).equals(original));
      await hit(row.nth(2));
      assert.equal(JSON.parse(await json()).bars[0][1], [...pattern].reverse().join(''));
      await hit(row.nth(3));
      assert.equal(JSON.parse(await json()).bars[0][1], '0'.repeat(16));
      const input = p.locator('.ldImport input');
      const open = (buf) =>
        input.setInputFiles({ name: 'pattern.json', mimeType: 'application/json', buffer: buf });
      await open(original);
      const status = p.locator('.studioFoot [role=status]');
      await status.filter({ hasText: en ? 'opened' : 'otvorená' }).waitFor();
      assert.ok((await json()).equals(original));
      for (const invalid of [
        Buffer.from('{"bars":[]}'),
        Buffer.from('{'),
        Buffer.alloc(16385, 32),
      ]) {
        await open(invalid);
        await status.filter({ hasText: en ? 'unchanged' : 'bez zmeny' }).waitFor();
        assert.ok((await json()).equals(original));
      }
      await hit(p.locator('.ldControls .primary'));
      await p.locator('.beat button.on').first().waitFor();
      const current = (await clock(p)).start;
      synchronized(current);
      const pads = p.locator('.ldLayers button');
      for (const n of [0, 2, 1, 3, 0]) {
        await hit(pads.nth(n));
        assert.equal(await pads.nth(n).getAttribute('aria-pressed'), 'true');
        assert.equal(await p.locator('.deckRow[data-mix=in]').count(), [3, 4, 7, 8][n]);
      }
      const played = await clock(p);
      assert.deepEqual(played.start, current);
      assert.equal(played.stop.length, 0);
      assert.equal(played.fade.filter((a) => a[2] === 0.038).length, 11);
      await hit(p.locator('.ldControls .primary'));
      await p.waitForFunction(() => window.transportCheck.stop.length === 4);
      const files = entries(await fileFor(p, en ? 'Four stems · ZIP' : 'Štyri vrstvy · ZIP'));
      assert.ok(files.get('pattern.json').equals(original));
      assert.ok(files.get('pattern.mid').equals(await fileFor(p, 'MIDI')));
      const mix = files.get('mix.wav');
      assert.ok(mix.equals(await fileFor(p, 'WAV')));
      const stems = ['bed', 'kick', 'lead', 'hat'].map((key) => files.get(key + '.wav'));
      for (const wav of [mix, ...stems]) {
        assert.equal(wav.readUInt32LE(24), 44100);
        assert.equal(wav.length, 44 + current[0][2] * 2);
        assert.equal(wav.readUInt16LE(22), 1);
        assert.equal(wav.readUInt16LE(34), 16);
      }
      for (let i = 44; i < mix.length; i += 2) {
        assert.equal(
          mix.readInt16LE(i),
          stems.reduce((sum, wav) => sum + wav.readInt16LE(i), 0),
        );
      }
      assert.deepEqual(sent, []);
      assert.deepEqual(errors, []);
    } finally {
      await p.close();
    }
  });
}

for (const [id, width, en] of [
  ['ember', 1152, false],
  ['luna', 320, true],
]) {
  test(id + ' · game controls the saved loop without restarting or posting scores', async () => {
    const { p, errors, sent } = await deck(width, en);
    try {
      await p.locator('.deckPresets button').last().click();
      await p.locator('.ldFiles button').last().click();
      await p.locator('.studioFoot a[href*="' + id + '"]').click();
      await by(p, en ? 'Practice' : 'Tréning').click();
      const music = by(p, en ? 'Custom music · 92 BPM' : 'Vlastná hudba · 92 BPM');
      await music.click();
      const adaptive = p.locator('.workshop .gameLayers');
      assert.equal(await adaptive.getAttribute('aria-pressed'), 'false');
      await adaptive.click();
      await p.locator('.gameLayerNote').waitFor();
      assert.equal(await p.locator('.gameBars [data-active=true]').count(), 1);
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
      await by(p, en ? 'Start' : 'Štart').click();
      await p.waitForFunction(() => window.transportCheck.start.length === 4);
      if (id === 'luna')
        await p.waitForFunction(() =>
          window.transportCheck.fade.some((a) => a[0] === 1 && a[2] === 0.038),
        );
      else await p.waitForTimeout(140);
      await p.keyboard.press('Escape');
      const resume = by(p, en ? 'Resume' : 'Pokračovať');
      await resume.waitFor();
      const first = await clock(p);
      synchronized(first.start);
      assert.equal(first.stop.length, 4);
      await resume.click();
      await p.waitForFunction(() => window.transportCheck.start.length === 8);
      await p.keyboard.press('p');
      await resume.waitFor();
      const next = await clock(p);
      synchronized(next.start, 2);
      assert.ok(next.start[4][1] > 0, 'resume should pick up the prior position');
      assert.equal(next.stop.length, 8);
      assert.deepEqual(errors, []);
      assert.deepEqual(sent, []);
    } finally {
      await p.close();
    }
  });
}

test('The sequencer accepts the first click only once it can handle it', async () => {
  const p = await browser.newPage({
    viewport: { width: 320, height: 724 },
    isMobile: true,
    hasTouch: true,
  });
  p.setDefaultTimeout(11000);
  let release;
  const hold = new Promise((r) => {
    release = r;
  });
  try {
    await p.route('**/*', async (r) => {
      if (r.request().resourceType() === 'script') await hold;
      await r.continue();
    });
    await p.goto(base + '/?p=tune', { waitUntil: 'commit' });
    const readout = p.locator('.ldWarmup');
    await readout.waitFor();
    const save = p.locator('.ldFiles button').last();
    assert.equal(await save.evaluate((b) => !!b.closest('[inert]')), true);
    const target = await save.boundingBox();
    assert.ok(target);
    await p.touchscreen.tap(target.x + target.width / 2, target.y + target.height / 2);
    assert.equal(await p.evaluate(() => localStorage.getItem('ib.song')), null);
    release();
    await p.locator('[data-ready=yes] .ldUnit[aria-busy=false]').waitFor();
    await save.tap();
    await p.locator('.ldNotice').filter({ hasText: 'Uložené' }).waitFor();
    assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('ib.song')).bpm), 110);
  } finally {
    release();
    await p.close();
  }
});

test('Keyboard transport, tap tempo and concurrent file selection preserve the intended pattern', async () => {
  const { p, errors, sent } = await deck(320, true);
  try {
    const cell = p.locator('[data-cell="2"]');
    const state = await cell.getAttribute('aria-pressed');
    await cell.focus();
    await p.keyboard.press('Shift+Space');
    await p.locator('.ldUnit[data-play=true]').waitFor();
    await p.keyboard.press('Shift+Space');
    await p.locator('.ldUnit[data-play=false]').waitFor();
    assert.equal(await cell.getAttribute('aria-pressed'), state);
    await p.clock.install({ time: new Date(2030, 0, 1) });
    await p.clock.pauseAt(new Date(2030, 0, 1, 0, 0, 5));
    const tap = p.locator('.ldTap');
    for (let i = 0; i < 4; i++) {
      await tap.evaluate((b) => b.click());
      await p.clock.runFor(500);
    }
    const bpm = p.getByRole('slider', { name: 'BPM' });
    assert.equal(await bpm.inputValue(), '120');
    await p.clock.resume();
    // Hold completion of an older file while the player selects a second file.
    await p.evaluate(() => {
      const read = File.prototype.text;
      File.prototype.text = async function () {
        if (this.name === 'slow.json') await new Promise((r) => (window.finishRead = r));
        return read.call(this);
      };
    });
    const load = (name, bpm) =>
      p
        .locator('.ldImport input')
        .setInputFiles({
          name,
          mimeType: 'application/json',
          buffer: Buffer.from(JSON.stringify({ b: bpm, p: Array(8).fill('0'.repeat(16)) })),
        });
    await load('slow.json', 83);
    await p.waitForFunction(() => window.finishRead !== undefined);
    await load('current.json', 147);
    await p.locator('.studioFoot [role=status]').filter({ hasText: 'opened' }).waitFor();
    await p.evaluate(() => window.finishRead());
    await p.waitForTimeout(100);
    assert.equal(await bpm.inputValue(), '147');
    assert.match(await p.locator('.studioFoot [role=status]').textContent(), /opened/);
    assert.deepEqual(errors, []);
    assert.deepEqual(sent, []);
  } finally {
    await p.close();
  }
});
