'use strict';
// Black-box tests. No imported game state, debug hooks or externally served assets.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const start = require('../tools/serve.cjs');
const channel = process.env.CHANNEL || 'msedge';
const pathToAxe = require.resolve('axe-core/axe.min.js');
const cases = [];
let audits = 0;

async function session({ url, mode, lang, run }) {
  const noGL = mode === 'schematic',
    touch = mode === 'touch';
  const args = ['--disable-background-networking'];
  if (noGL) args.push('--disable-webgl');
  else if (process.env.SWIFT === '1')
    args.push('--use-angle=swiftshader', '--enable-unsafe-swiftshader');
  const browser = await chromium.launch({ channel, headless: true, args });
  try {
    const viewport = touch ? { width: 360, height: 780 } : { width: 1280, height: 720 };
    const p = await browser.newPage({
      viewport,
      hasTouch: touch,
      isMobile: touch,
      reducedMotion: 'reduce',
    });
    const faults = [];
    p.setDefaultTimeout(13000);
    p.on('pageerror', (e) => faults.push(e.message));
    p.on('response', (r) => {
      if (r.status() >= 400) faults.push(r.status() + ' ' + r.url());
    });
    await p.route('**/*', async (r) => {
      if (new URL(r.request().url()).origin === new URL(url).origin) await r.continue();
      else {
        faults.push('Remote: ' + r.request().url());
        await r.abort();
      }
    });
    const button = (id) => p.locator('[data-do="' + id + '"]').first();
    const doIt = async (id) => {
      const ctrl = button(id);
      assert.ok(await ctrl.isEnabled(), mode + ' ' + id + ' is unavailable');
      if (touch) await ctrl.tap();
      else if (mode === 'keys') {
        await ctrl.focus();
        await p.keyboard.press('Enter');
      } else await ctrl.click();
    };
    const reached = async (phase) => p.locator('#app[data-phase=' + phase + ']').waitFor();
    const ready = async () => {
      await p.locator('body[data-ready=true]').waitFor();
      assert.equal(await p.locator('html').getAttribute('lang'), lang);
      assert.equal(await p.locator('body').getAttribute('data-graphics'), noGL ? 'schematic' : 'webgl');
    };
    const audit = async (topic) => {
      if (!(await p.evaluate(() => !!window.axe))) await p.addScriptTag({ path: pathToAxe });
      const result = await p.evaluate(async () => {
        const check = await window.axe.run({
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        });
        return check.violations.map((v) => [
          v.id,
          v.nodes.map((n) => n.target[0]),
          v.nodes[0].failureSummary,
        ]);
      });
      assert.deepEqual(result, [], mode + ' ' + topic + ' ' + JSON.stringify(result));
      audits++;
    };
    const geometry = async () => {
      const page = await p.evaluate(() => {
        const offscreen = [],
          sq = [];
        for (const n of document.querySelectorAll('button')) {
          if (!n.getClientRects().length) continue;
          const r = n.getBoundingClientRect();
          if (r.left < -0.51 || r.right > innerWidth + 0.51) offscreen.push(n.dataset.do);
          if (r.width < 24 || r.height < 24) sq.push(n.dataset.do);
        }
        return {
          offscreen,
          sq,
          overflow: Math.max(0, document.documentElement.scrollWidth - innerWidth),
        };
      });
      assert.deepEqual(
        page,
        { offscreen: [], sq: [], overflow: 0 },
        mode + ' geometry ' + JSON.stringify(page),
      );
    };
    await p.goto(url + '?lang=' + lang);
    await ready();
    console.log(channel, browser.version(), mode, viewport.width + '×' + viewport.height);
    await run({ p, url, mode, lang, touch, ready, doIt, button, reached, geometry, audit });
    assert.deepEqual(faults, []);
  } finally {
    await browser.close();
  }
}

async function campaign({
  p,
  url,
  mode,
  lang,
  touch,
  ready,
  doIt: go,
  button,
  reached,
  geometry,
  audit,
}) {
  const key = async (code) => p.keyboard.press(code);
  const off = async () => {
    await go('power');
    await reached('off');
  };
  const power = async (ending) => {
    if (mode === 'keys') await key('p');
    else await go('power');
    await reached(ending);
  };
  const fit = async (port, field, value) => {
    const part = ['eps', 'ram', 'gpu', 'm2', 'sata', 'cooler', 'air'].indexOf(port);
    const id = `fit:${field}:${value}`;
    if ((await p.locator('#app').getAttribute('data-part')) !== port) {
      if (mode === 'keys') await key(String(part + 1));
      else await go('part:' + port);
    }
    await go(id);
    assert.equal(await button(id).getAttribute('aria-pressed'), 'true');
    if (mode === 'keys') await key('Escape');
    else await go('dismiss');
  };
  const bios = async (boot, profile) => {
    if (mode === 'keys') await key('b');
    else await go('bios');
    const bios = p.locator('#firmware');
    await bios.waitFor();
    for (const [name, value] of Object.entries({ boot, profile })) {
      if (!value) continue;
      const el = bios.locator('[name="' + name + '"][value="' + value + '"]');
      if (mode === 'keys') {
        await el.focus();
        await key('Space');
      } else if (touch) await el.tap();
      else await el.check();
      assert.equal(await el.isChecked(), true);
    }
    await go('saveBios');
    await reached('ready');
  };
  const burn = async (phase) => {
    if (mode === 'keys') await key('t');
    else await go('load');
    await reached(phase);
    assert.ok(await p.locator('.trace b').isVisible());
  };
  const deliver = async (id) => {
    await burn('passed');
    await go('closeJob');
    await reached('closed');
    assert.equal(await p.locator('[data-value=grade]').innerText(), '100 / 100');
    assert.equal(await p.locator('[data-value=total]').innerText(), id + ' / 8');
    await geometry();
    cases.push(mode + '#' + id);
    if (id < 8) {
      await go('job:' + (id + 1));
      await reached('off');
    } else {
      assert.equal(await p.locator('[data-value=career]').innerText(), '800 / 800');
      await go('restart');
      await reached('off');
    }
    console.log(mode, 'delivered', id);
  };
  await geometry();
  await audit('off');
  await power('halt');
  assert.equal(await button('bios').isDisabled(), true);
  assert.equal(await p.locator('.ledset>span.fail').count(), 1);
  await go('part:ram');
  assert.equal(await button('fit:ram:pair').isDisabled(), true);
  await go('isolate');
  await reached('off');
  if (touch) {
    // Capture-beyond-viewport changes the emulated viewport, even with no
    // animation. A cold bench must retain its last drawing across that change.
    for (let i = 0; i < 4; i++) {
      await p.screenshot({ fullPage: i % 2 === 0 });
      const center = await p.locator('#model').evaluate((canvas) => {
        const gl = canvas.getContext('webgl2');
        const rgb = new Uint8Array(4);
        gl.readPixels(canvas.width / 2, canvas.height / 2, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, rgb);
        return rgb[0] + rgb[1] + rgb[2];
      });
      assert.ok(center > 10, 'Canvas must not be blank after resize');
    }
  }
  await fit('ram', 'ram', 'pair');
  await power('ready');
  await deliver(1);

  await power('halt');
  await off();
  await fit('eps', 'eps', true);
  await power('halt');
  assert.match(await p.locator('.readout h3').innerText(), /VGA/);
  await off();
  await fit('gpu', 'gpu', true);
  await power('ready');
  await deliver(2);

  await power('halt');
  await go('bios');
  assert.equal(await p.locator('input[name=boot][value=m2]').isDisabled(), true);
  await audit('bios');
  await key('Escape');
  assert.equal(await p.evaluate(() => document.activeElement?.dataset.do), 'bios');
  await off();
  await fit('m2', 'm2', 'A');
  await power('ready');
  await burn('failed');
  assert.match(await p.locator('.readout h3').innerText(), /arch[ií]v/i);
  await off();
  await fit('sata', 'sata', 2);
  await power('ready');
  await deliver(3);

  await fit('sata', 'power', true);
  await fit('sata', 'sata', 1);
  await power('halt');
  await bios('sata');
  await deliver(4);

  await power('halt');
  assert.match(await p.locator('.readout h3').innerText(), /CPU_FAN/);
  await off();
  await fit('cooler', 'fan', 'cpu');
  await fit('air', 'air', 'out');
  await power('ready');
  await burn('failed');
  assert.match(await p.locator('.trace b').innerText(), /1770/);
  await bios(null, 'quiet');
  await deliver(5);

  await power('halt');
  await bios('m2');
  await burn('failed');
  assert.match(await p.locator('.readout p').innerText(), /90/);
  await off();
  await fit('ram', 'ram', 'pair');
  await fit('air', 'air', 'out');
  await power('ready');
  await bios(null, 'boost');
  await deliver(6);

  await fit('gpu', 'gpu', true);
  await fit('cooler', 'fan', 'cpu');
  await fit('sata', 'sata', 2);
  await power('halt');
  await bios('sata', 'normal');
  await deliver(7);

  for (const [part, k, v] of [
    ['eps', 'eps', true],
    ['ram', 'ram', 'pair'],
    ['gpu', 'gpu', true],
    ['cooler', 'fan', 'cpu'],
    ['air', 'air', 'out'],
    ['m2', 'm2', 'A'],
    ['sata', 'sata', 2],
    ['sata', 'power', true],
  ])
    await fit(part, k, v);
  await power('halt');
  await bios('m2', 'boost');
  await deliver(8);

  await go('hint');
  await go('inspect:eps');
  await go('fit:eps:true');
  await p.reload();
  await ready();
  await reached('off');
  assert.equal(await p.locator('#app').getAttribute('data-job'), '8');
  await go('part:eps');
  assert.equal(await button('fit:eps:true').getAttribute('aria-pressed'), 'true');
  await go('jobs');
  await audit('orders');
  await go('reset');
  await go('restart');
  await go('part:eps');
  assert.equal(await button('fit:eps:false').getAttribute('aria-pressed'), 'true');
  await go('language');
  assert.notEqual(await p.locator('html').getAttribute('lang'), lang);
}

async function layouts({ p, doIt: go, button, geometry, audit, url }) {
  await go('wiring');
  const svg = p.locator('#leaders svg');
  await svg.waitFor();
  assert.equal(await svg.locator('[data-pick]').count(), 7);
  const initial = await svg.innerHTML();
  await go('explode');
  await p.waitForFunction((old) => document.querySelector('#leaders svg').innerHTML !== old, initial);
  await p.locator('#leaders [data-pick=m2]').click();
  assert.equal(await p.locator('#app').getAttribute('data-part'), 'm2');
  await go('dismiss');
  await go('wiring');
  await go('explode');
  const c = p.locator('#model');
  const r = await c.boundingBox();
  const drag = async () => {
    await p.mouse.move(r.x + r.width * 0.5, r.y + r.height * 0.46);
    await p.mouse.down();
    await p.mouse.move(r.x + r.width * 0.68, r.y + r.height * 0.57, { steps: 5 });
    await p.mouse.up();
  };
  await drag();
  await p.locator('#picture').focus();
  await p.keyboard.press('ArrowDown');
  await go('move:home');
  await go('move:closer');
  await go('move:top');
  await go('move:home');
  await p.mouse.click(r.x + r.width * 0.373, r.y + r.height * 0.325);
  assert.equal(await p.locator('#app').getAttribute('data-part'), 'cooler');
  await go('dismiss');
  await go('settings');
  await audit('preferences');
  await p.locator('#config input[name=quality][value=eco]').check();
  await p.locator('#config input[name=contrast]').check();
  await p.locator('#config input[name=sound]').uncheck();
  await p.locator('#config input[name=hotkeys]').uncheck();
  await go('apply');
  await p.keyboard.press('p');
  assert.equal(await p.locator('#app').getAttribute('data-phase'), 'off');
  assert.equal(await button('sound').getAttribute('aria-pressed'), 'false');
  for (const quality of ['fine', 'flat', 'normal']) {
    await go('settings');
    await p.locator('#config input[name=quality][value=' + quality + ']').check();
    await go('apply');
    await p
      .locator('body[data-graphics=' + (quality === 'flat' ? 'schematic' : 'webgl') + ']')
      .waitFor();
    if (quality === 'flat') {
      await p.locator('#diagram [data-pick=air]').click();
      await go('dismiss');
    }
  }
  for (const language of ['en', 'sk']) {
    if ((await p.locator('html').getAttribute('lang')) !== language) await go('language');
    for (const width of [
      320, 360, 375, 410, 480, 600, 760, 761, 830, 960, 1024, 1130, 1280, 1440, 1920,
    ]) {
      await p.setViewportSize({ width, height: width < 450 ? 610 : 760 });
      await geometry();
      await go('part:sata');
      await geometry();
      if (width === 320 || width === 1280) await audit('tray ' + width);
      await go('dismiss');
      await go('help');
      await geometry();
      if (width === 320) await audit('manual');
      await p.keyboard.press('Escape');
      assert.equal(await p.evaluate(() => document.activeElement?.dataset.do), 'help');
    }
  }
  console.log('30 desktop and mobile layouts × 3 states');
  await p.goto(url + '?job=3&lang=en&gpu=0');
  await p.locator('body[data-graphics=schematic]').waitFor();
  assert.equal(await p.locator('#app').getAttribute('data-job'), '3');
  await p.route('**/host.html', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body:
        '<!doctype html><meta charset="utf-8"><style>body{margin:0}iframe{display:block;width:100%;border:0}</style>' +
        '<iframe height="680" src="./?job=3&lang=sk" title="Workshop"></iframe><script>' +
        'const frame=document.querySelector("iframe");window.count=0;addEventListener("message",e=>{' +
        'if(e.origin===location.origin && e.source===frame.contentWindow && e.data.kind==="lab-height")' +
        '{frame.height=e.data.value;window.count++}})</script>',
    }),
  );
  await p.goto(url + 'host.html');
  for (const width of [1280, 320]) {
    await p.setViewportSize({ width, height: 720 });
    const frame = p.frameLocator('iframe');
    await frame.locator('body[data-ready=true]').waitFor();
    await frame.locator('[data-do="part:sata"]').click();
    await p.waitForFunction(() => {
      const f = document.querySelector('iframe');
      const r = f.contentDocument.querySelector('#app').getBoundingClientRect();
      return window.count > 0 && Math.abs(f.clientHeight - r.height) <= 1 && r.width <= innerWidth;
    });
    assert.ok(await p.evaluate(() => window.count < 14));
    await frame.locator('[data-do=dismiss]').click();
  }
  console.log('Same-origin iframe resized at 1280 and 320 px');
}
(async () => {
  const { url, server } = await start();
  const targets = process.argv.slice(2);
  try {
    for (const [mode, lang, run] of [
      ['keys', 'sk', campaign],
      ['touch', 'en', campaign],
      ['schematic', 'sk', campaign],
      ['layout', 'en', layouts],
    ]) {
      if (!targets.length || targets.includes(mode)) await session({ url, mode, lang, run });
    }
    console.log('Verified deliveries', cases.length, 'axe scans', audits);
  } finally {
    server.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
