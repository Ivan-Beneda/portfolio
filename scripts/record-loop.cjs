// Playwright capture of the actual editor and saved loop in both games.
// The clock drives the unmodified step and campaign controls. OfflineAudioContext
// collects the same source buffers and automated gain changes in the browser.
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const root = process.cwd();
const { drive } = require(path.join(root, 'tests/pilot.cjs'));
const [dest, mode = 'brief'] = process.argv.slice(2);
const base = (process.env.QA_BASE || 'http://127.0.0.1:8793/').replace(/\/$/, '') + '/';
const fps = 25,
  dwell = 1000 / fps;
const epoch = new Date('2026-12-28T07:00:00Z');
const faults = [],
  commands = [],
  audit = {};
function put(file, data) {
  const full = path.join(dest, file);
  fs.writeFileSync(full, data, { flag: 'wx' });
  assert.ok(Buffer.from(data).equals(fs.readFileSync(full)));
}
const nap = (ms) => new Promise((r) => setTimeout(r, ms));
async function delays(p, ms) {
  await p.clock.runFor(ms);
  await p.evaluate(() => document.fonts.ready);
}
async function button(p, sel, i = 0) {
  const el = p.locator(sel).nth(i);
  await el.evaluate((b) => {
    if (b.disabled) throw Error('disabled ' + b.textContent);
    b.click();
  });
  commands.push([await p.evaluate(() => window.filmTime()), sel, i]);
}
async function inspect(p, els) {
  return p.evaluate(
    (list) =>
      Object.fromEntries(
        list.map((sel) => {
          const el = document.querySelector(sel);
          if (!el) return [sel, null];
          const b = el.getBoundingClientRect();
          return [
            sel,
            [b.left + scrollX, b.top + scrollY, b.width, b.height].map(
              (n) => Math.round(n * 10) / 10,
            ),
          ];
        }),
      ),
    els,
  );
}
async function locate(p, topic) {
  const capture = await inspect(
    p,
    topic === 'tune'
      ? ['.ldUnit', '.ldChassis', '.ldTop', '.ldRack', '.ldPrint', '.ldLayers']
      : [
          '.dispatch',
          '.screen',
          '.pilotGrid',
          '.pilotHead',
          '.consoleShelf',
          '.gameLayerNote',
          '.workshop',
          '.posts',
          'canvas',
          '.runReport',
        ],
  );
  console.log(topic, JSON.stringify(capture));
  return capture;
}
async function scene(p, slug, lang = 'sk') {
  await p.goto(base + '?p=' + slug + '&lang=' + lang, { waitUntil: 'domcontentloaded' });
  await p
    .locator(
      '[data-ready=yes] ' + (slug === 'tune' ? '.ldUnit[aria-busy=false]' : '.dispatch canvas'),
    )
    .waitFor();
  await p.evaluate(() => document.fonts.ready);
  await p.mouse.move(3, 3);
  await p.waitForTimeout(480);
  if (slug === 'luna') await p.locator('.moduleStart [role=status]').waitFor({ state: 'hidden' });
}
async function activateBank(p, slug, lang = 'sk') {
  await p.locator('.runChoice button').nth(1).click();
  await p
    .getByRole('button', {
      name: lang === 'en' ? 'Custom music · 92 BPM' : 'Vlastná hudba · 92 BPM',
      exact: true,
    })
    .click();
  await p.locator('.gameLayers').click();
  await p.locator('.gameLayerNote').waitFor();
  assert.equal(await p.locator('.dispatch').getAttribute('data-layers'), '1');
  await p.mouse.move(2, 2);
}
async function page(ctx, width = 1440, height = 1512, scale = 1) {
  const p = await ctx.newPage();
  p.setDefaultTimeout(12800);
  p.on('pageerror', (e) => faults.push(e.message));
  p.on('request', (req) => {
    if (req.method() === 'POST') faults.push(new URL(req.url()).pathname);
  });
  p.on('response', (res) => {
    if (res.status() >= 400) faults.push(res.status() + ' ' + new URL(res.url()).pathname);
  });
  await p.clock.install({ time: epoch });
  await p.addInitScript(enableBounce);
  return p;
}
async function pause(p) {
  await p.clock.pauseAt(new Date(epoch.getTime() + 60000));
  await p.evaluate(() => window.take0());
}

function enableBounce() {
  let origin = 0,
    tracks = [];
  window.AudioContext = class Bounce {
    constructor() {
      const t = new OfflineAudioContext(1, 48000 * 48, 48000);
      this.state = 'running';
      this.sampleRate = t.sampleRate;
      this.destination = t.destination;
      this.bus = t;
      tracks.push(t);
    }
    get currentTime() {
      return Math.max(0, (performance.now() - origin) / 1000);
    }
    createGain() {
      return this.bus.createGain();
    }
    createOscillator() {
      return this.bus.createOscillator();
    }
    createBiquadFilter() {
      return this.bus.createBiquadFilter();
    }
    createBuffer(...args) {
      return this.bus.createBuffer(...args);
    }
    createBufferSource() {
      const node = this.bus.createBufferSource(),
        start = node.start.bind(node);
      node.start = (at, offset) => start(at ?? this.currentTime, offset ?? 0);
      return node;
    }
    resume() {
      return Promise.resolve();
    }
  };
  window.take0 = (padding = 0) => {
    origin = performance.now() - padding;
  };
  window.filmTime = () => performance.now() - origin;
  window.bounce = async (time) => {
    if (tracks.length !== 1) throw Error('Missing context');
    const buf = await tracks[0].startRendering(),
      f = buf.getChannelData(0);
    let length = Math.ceil(time * 48000);
    if (length > f.length) throw Error('clip too long');
    const data = new Int16Array(length);
    let peak = 0,
      avg = 0;
    for (let i = 0; i < length; i++) {
      data[i] = Math.round(32767 * Math.max(-1, Math.min(1, f[i])));
      peak = Math.max(peak, Math.abs(f[i]));
      avg += f[i] ** 2;
    }
    let bytes = new Uint8Array(data.buffer),
      parts = [];
    for (let i = 0; i < bytes.length; i += 12000)
      parts.push(btoa(String.fromCharCode(...bytes.slice(i, i + 12000))));
    return { peak, rms: Math.sqrt(avg / length), parts };
  };
}

async function snap(p, name, sel) {
  const v = p.locator(sel);
  await v.waitFor();
  const clip = await v.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height };
  });
  const data = await p.screenshot({ clip, fullPage: true, animations: 'disabled', timeout: 11000 });
  put(name + '.png', data);
}
async function preview(ctx) {
  const p = await page(ctx);
  await scene(p, 'tune');
  await p.locator('.deckPresets button').last().click();
  await p.locator('.ldFiles button').last().click();
  await p.locator('.studioFoot a').first().waitFor();
  await pause(p);
  await button(p, '.ldControls .primary');
  await delays(p, 2370);
  await locate(p, 'tune');
  await snap(p, 'tune', '.ldUnit');
  await p.close();
  const { postTape, approachTape } = await import(
    pathToFileURL(path.join(root, 'tests/campaign-inputs.mjs'))
  );
  for (const [id, fly, dur] of [
    ['ember', false, 8600],
    ['luna', true, 5100],
  ]) {
    const q = await page(ctx);
    await scene(q, id);
    await activateBank(q, id);
    await pause(q);
    await delays(q, 150);
    await locate(q, id);
    await snap(q, id + '-intro', '.dispatch');
    const tape = fly ? approachTape(0) : postTape(0);
    await drive(q, tape, { fly });
    await delays(q, dur);
    await locate(q, id);
    await snap(q, id + '-play', '.dispatch');
    await delays(q, Math.ceil((tape.length * (1000 / 60)) / (fly ? 0.54 : 1)) - dur + 300);
    assert.equal(await q.locator('.dispatch').getAttribute('data-mode'), 'over');
    console.log(id, await q.locator('.runReport').innerText());
    await snap(q, id + '-end', '.dispatch');
    await q.close();
  }
}

async function stills(ctx, browser) {
  const { postTape, approachTape } = await import(
    pathToFileURL(path.join(root, 'tests/campaign-inputs.mjs'))
  );
  for (const lang of ['sk', 'en']) {
    fs.mkdirSync(path.join(dest, lang));
    const en = lang === 'en';
    const shot = async (p, id, sel = '.ldUnit') => {
      await delays(p, 130);
      await snap(p, lang + '/' + id, sel);
    };
    const p = await page(ctx);
    await scene(p, 'tune', lang);
    await p.locator('.deckPresets button').last().click();
    await p.mouse.move(2, 2);
    await pause(p);
    await button(p, '.ldControls .primary');
    await delays(p, 1070);
    await shot(p, 'cover', '.ldChassis');
    await button(p, '.ldLayers button', 0);
    await delays(p, 480);
    await shot(p, 'bed');
    await button(p, '.deckBars button[aria-pressed]', 1);
    await button(p, '.ldLayers button', 1);
    await delays(p, 1600);
    await shot(p, 'duo', '.ldChassis');
    await button(p, '.ldLayers button', 3);
    await button(p, '.deckRow .silence', 0);
    await delays(p, 570);
    await shot(p, 'mute');
    await button(p, '.deckRow .silence', 0);
    await button(p, '.ldControls .primary');
    await button(p, '.ldFiles button', 1);
    await p.locator('.studioFoot a').first().waitFor();
    assert.equal(
      await p.evaluate(() => JSON.parse(localStorage.getItem('ib.song')).muted),
      '00000000',
    );
    const download = p.waitForEvent('download');
    await button(p, '.ldBundle');
    assert.equal((await download).suggestedFilename(), 'Loop-Deck-92.zip');
    await delays(p, 2000);
    await shot(p, 'export');
    await p.close();
    for (const [id, fly, dur, file, level] of [
      ['ember', false, 12900, 'lanterns', '3'],
      ['luna', true, 5800, 'approach', '4'],
    ]) {
      const q = await page(ctx);
      await scene(q, id, lang);
      await activateBank(q, id, lang);
      await pause(q);
      await drive(q, fly ? approachTape(0) : postTape(0), { fly });
      await delays(q, dur);
      assert.equal(await q.locator('.dispatch').getAttribute('data-layers'), level);
      await shot(q, file, '.dispatch');
      await q.close();
    }
    const phone = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      reducedMotion: 'reduce',
    });
    const m = await page(phone);
    await scene(m, 'tune', lang);
    await m.locator('.deckPresets button').last().tap();
    await pause(m);
    await button(m, '.barPart button', 1);
    await button(m, '.ldControls .primary');
    await delays(m, 1530);
    assert.equal(await m.locator('[data-cell]').count(), 64);
    await shot(m, 'phone', '.ldChassis');
    await phone.close();
  }
}

// Render a 25 fps master at real simulation speed. No diagram, substituted HUD
// or externally supplied audio is composited into the recording.
async function shoot(ctx) {
  const { postTape, approachTape } = await import(
    pathToFileURL(path.join(root, 'tests/campaign-inputs.mjs'))
  );
  const checking = mode === 'check',
    buffers = [];
  let number = 0;
  for (const [id, seconds] of [
    ['tune', 18],
    ['ember', 25],
    ['luna', 10],
  ]) {
    const deck = id === 'tune',
      fly = id === 'luna';
    const p = await page(ctx);
    await scene(p, id);
    if (deck) {
      await p.locator('.deckPresets button').last().click();
      await p.locator('.ldLayers button').first().click();
      assert.equal(await p.getByRole('slider', { name: 'BPM' }).inputValue(), '92');
    } else await activateBank(p, id);
    const host = p.locator(deck ? '.ldUnit' : '.dispatch');
    const pos = await host.evaluate((el) => {
      const b = el.getBoundingClientRect();
      return [Math.round(b.left + scrollX), Math.round(b.top + scrollY), Math.round(b.width)];
    });
    assert.equal(pos[2], 1080);
    await p.mouse.move(2, 2);
    await p.waitForTimeout(140);
    const session = await p.context().newCDPSession(p);
    await pause(p);
    const take = deck ? null : fly ? approachTape(0) : postTape(0);
    const actions = new Map(
      deck
        ? [
            [640, () => button(p, '.ldControls .primary')],
            [3240, () => button(p, '.ldLayers button', 1)],
            [5840, () => button(p, '.ldLayers button', 2)],
            [8480, () => button(p, '.ldLayers button', 3)],
            [11200, () => button(p, '.deckBars button[aria-pressed]', 1)],
            [13240, () => button(p, '.ldFiles button', 1)],
            [15520, () => button(p, '.ldBundle')],
            [17240, () => button(p, '.ldControls .primary')],
          ]
        : [[fly ? 1040 : 880, () => drive(p, take, { fly })]],
    );
    const layers = [],
      byMode = new Set(),
      livePositions = new Set();
    const tops = deck
      ? [0, 20, 60, 106, 180, 244, 330, 377, 412, 446]
      : fly
        ? [0, 16, 40, 65, 112, 151, 182, 214, 238]
        : [0, 44, 105, 182, 230, 283, 390, 487, 550, 582, 600, 620];
    const dropped = [];
    p.on('download', (dl) => dropped.push(dl.suggestedFilename()));
    for (let f = 0; f < seconds * fps; f++, number++) {
      const now = f * dwell;
      if (f) await p.clock.runFor(dwell);
      if (actions.has(now)) {
        await actions.get(now)();
        await p.evaluate(() => new Promise((r) => queueMicrotask(r)));
      }
      const info = await p.evaluate((deck) => {
        const el = document.querySelector(deck ? '.ldUnit' : '.dispatch');
        const stage = deck
          ? Number(el.querySelector('.ldLayers [aria-pressed=true]').dataset.bus) + 1
          : Number(el.dataset.layers);
        const pos = deck ? el.querySelector('.ldDigits b').textContent : el.dataset.mode;
        for (const effect of el.getAnimations({ subtree: true })) {
          if (effect.effect.getComputedTiming().iterations !== Infinity) effect.finish();
        }
        return [stage, pos, el.offsetHeight];
      }, deck);
      if (layers.at(-1)?.[1] !== info[0]) layers.push([now, info[0]]);
      if (deck) livePositions.add(info[1]);
      else byMode.add(info[1]);
      if (!checking || tops.includes(f)) {
        const frame = { x: pos[0], y: pos[1], width: 1080, height: 888, scale: 1 };

        const shot = await session.send('Page.captureScreenshot', {
          format: 'jpeg',
          quality: 98,
          clip: frame,
          captureBeyondViewport: true,
          fromSurface: true,
          optimizeForSpeed: true,
        });
        put('frame-' + String(number).padStart(4, '0') + '.jpg', Buffer.from(shot.data, 'base64'));
      }
    }
    if (deck) {
      assert.ok(livePositions.size >= 30);
      assert.deepEqual(dropped, ['Loop-Deck-92.zip']);
      assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('ib.song')).bpm), 92);
    } else {
      assert.ok(byMode.has('playing') && byMode.has('over'));
      assert.equal(
        await p.evaluate((id) => JSON.parse(localStorage.getItem('ib.voyage.' + id))[0], id),
        3,
      );
    }
    const stages = layers.map((a) => a[1]);
    assert.deepEqual(stages, [1, 2, 3, 4], id + ' ' + JSON.stringify(layers));
    const result = await p.evaluate((t) => window.bounce(t), seconds);
    assert.ok(result.peak > 0.02 && result.peak < 1, 'range ' + result.peak);
    const pcm = Buffer.concat(result.parts.map((t) => Buffer.from(t, 'base64')));
    assert.equal(pcm.length, seconds * 96000);
    buffers.push(pcm);
    audit[id] = {
      layers,
      seconds,
      frames: fps * seconds,
      modes: [...byMode],
      positions: livePositions.size,
      peak: result.peak,
      rms: result.rms,
      inputs: take?.length,
      first: number - seconds * fps,
    };
    console.log(id, JSON.stringify(audit[id]));
    await session.detach();
    await p.close();
  }
  assert.equal(number, 1325);
  put('source.pcm', Buffer.concat(buffers));
}

(async () => {
  assert(dest && (mode === 'brief' || mode === 'record' || mode === 'photos' || mode === 'check'));
  fs.mkdirSync(dest);
  const browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
  try {
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 1800 },
      deviceScaleFactor: mode === 'record' ? 4 / 3 : mode === 'photos' ? 1.5 : 1,
      reducedMotion: 'no-preference',
      acceptDownloads: true,
    });
    if (mode === 'brief') await preview(ctx);
    else if (mode === 'photos') await stills(ctx, browser);
    else await shoot(ctx);
    assert.deepEqual(faults, []);
    put('capture.json', JSON.stringify({ commands, audit, mode }, null, 2));
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err.message.slice(-560), err.stack?.split('\n').slice(-2));
  console.log(faults.slice(0, 8));
  process.exitCode = 1;
});
