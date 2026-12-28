// Real browser actions against the built app. No runtime test hooks.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { gunzipSync } = require('node:zlib');
const path = require('node:path');
const { hash, pageAt, snapDownload, withServer } = require('./session.cjs');
const state = (p, name) => p.getAttribute('body', 'data-' + name);
const waitForMode = (p, mode) =>
  p.waitForFunction(
    (mode) =>
      document.body.dataset.render === mode && document.body.getAttribute('aria-busy') === 'false',
    mode
  );
const waitActive = (p, active) =>
  p.waitForFunction((active) => document.body.dataset.active === String(active), active);
const pressed = (p, q) => p.getAttribute(q, 'aria-pressed');
const focused = (p) => p.evaluate(() => document.activeElement?.id);
async function image(p) {
  await p.mouse.move(3, 3);
  await p.waitForTimeout(140);
  return hash(await p.locator('#lens').screenshot());
}
async function desktop(env) {
  const { p, visit, requests, finish } = await pageAt(env);
  await visit('?lang=sk&time=blue&quality=high');
  assert.equal(await state(p, 'render'), 'high');
  assert.equal(await state(p, 'active'), 'false');
  assert.equal(await p.textContent('#digits'), '16:55');
  assert.equal(await p.title(), 'Modrá hodina');
  assert.equal(requests.filter((r) => r.includes('/art/')).length, 8);
  assert.ok(!requests.some((r) => r.includes('/still/')));
  await p.keyboard.press('Tab');
  assert.equal(await focused(p), 'lens');
  const first = await image(p);
  assert.equal(await image(p), first);
  await p.keyboard.press('ArrowLeft');
  assert.notEqual(await image(p), first);
  await p.keyboard.press('r');
  assert.equal(await image(p), first);
  await p.keyboard.press('Tab');
  assert.equal(await focused(p), 'language');
  await p.keyboard.press('Enter');
  assert.equal(await p.title(), 'Blue Hour');
  await p.keyboard.press('Tab');
  assert.equal(await focused(p), 'pause');
  await p.keyboard.press('Tab');
  assert.equal(await focused(p), 'help');
  await p.keyboard.press('Enter');
  assert.equal(await focused(p), 'dismiss');
  assert.match(await p.textContent('#guide'), /Save PNG/);
  await p.keyboard.press('Escape');
  assert.equal(await focused(p), 'help');
  await p.keyboard.press('s');
  assert.equal(await focused(p), 'panelTitle');
  await p.keyboard.press('Tab');
  assert.equal(await focused(p), 'panelPause');
  await p.keyboard.press('Escape');
  assert.equal(await focused(p), 'controls');
  await p.keyboard.press('p');
  assert.equal(await focused(p), 'panelTitle');
  await p.keyboard.press('Escape');
  assert.equal(await focused(p), 'photo');
  await p.keyboard.press('h');
  assert.equal(await p.locator('#dock').isVisible(), false);
  await p.keyboard.press('Escape');
  assert.equal(await focused(p), 'hide');
  await p.keyboard.press('h');
  await p.keyboard.press('Tab');
  assert.ok(await p.locator('#dock').isVisible());
  for (const [index, name] of ['trail', 'front', 'porch', 'window'].entries()) {
    await p.keyboard.press(String(index + 1));
    await p.waitForFunction((name) => document.body.dataset.view === name, name);
  }
  await p.locator('#next').click();
  assert.equal(await p.textContent('#view'), 'From the trail');
  await p.locator('#prev').click();
  assert.equal(await p.textContent('#view'), 'Through glass');
  await p.locator('#hour').press('Home');
  assert.equal(await p.textContent('#digits'), '15:38');
  await p.keyboard.press('ArrowRight');
  assert.equal(await p.textContent('#digits'), '15:39');
  await p.keyboard.press('End');
  assert.equal(await p.textContent('#digits'), '17:42');
  await p.locator('#cool').click();
  await p.locator('#controls').click();
  assert.equal(await p.textContent('#current'), 'Detail');
  const lit = await image(p);
  await p.locator('#room').click();
  const dark = await image(p);
  assert.notEqual(lit, dark);
  await p.locator('#lanterns').click();
  assert.notEqual(await image(p), dark);
  await p.locator('#room').click();
  await p.locator('#lanterns').click();
  await p.locator('[data-snow="2"]').click();
  const snow = await image(p);
  await p.locator('[data-snow="0"]').click();
  assert.notEqual(snow, await image(p));
  await p.locator('#wind').press('Home');
  assert.equal(await p.textContent('#windLevel'), '0 %');
  await p.locator('[data-aim="up"]').click();
  await p.locator('#recenter').click();
  await p.locator('[data-quality="low"]').click();
  await waitForMode(p, 'low');
  assert.equal(await p.textContent('#current'), 'Eco');
  assert.equal(await pressed(p, '[data-quality="low"]'), 'true');
  assert.equal(await state(p, 'active'), 'false');
  await p.locator('#close').click();
  assert.ok(
    await p.evaluate(() => {
      const c = document.querySelector('#world');
      return c.width * c.height <= 692000;
    })
  );
  await p.locator('#photo').click();
  await p.locator('[data-crop="9:16"]').click();
  const low = await snapDownload(p);
  assert.deepEqual([low.width, low.height], [720, 1280]);
  await p.locator('#swap').click();
  await p.locator('[data-quality="high"]').click();
  await waitForMode(p, 'high');
  await p.locator('#swap').click();
  assert.equal(await pressed(p, '[data-crop="9:16"]'), 'true');
  await p.locator('#reset').click();
  const full = await snapDownload(p);
  assert.ok(Math.abs(full.width / full.height - 1366 / 800) < 0.003);
  await p.locator('[data-crop="16:9"]').click();
  const a = await snapDownload(p);
  assert.deepEqual([a.width, a.height], [2304, 1296]);
  await p.locator('#thirds').click();
  assert.ok(await p.locator('#grid').isVisible());
  const b = await snapDownload(p);
  assert.equal(a.hash, b.hash, 'no grid in PNG');
  await p.locator('#ev').press('End');
  const bright = await snapDownload(p);
  assert.notEqual(bright.hash, a.hash);
  await p.locator('#reset').click();
  await p.locator('#close').click();
  assert.ok(!requests.some((r) => r.includes('/still/')), '3D must never download a still');
  await finish();
  console.log(
    'Keyboard, languages, lighting, Eco, photo and grid-free PNG',
    a.width,
    a.height,
    low.width,
    low.height
  );
}
async function loss(env) {
  const { p, visit, finish, requests } = await pageAt(env);
  await visit('?lang=sk&quality=high&view=porch');
  await p.locator('#hour').press('ArrowRight');
  await p.locator('#lens').focus();
  await p.keyboard.press('ArrowLeft');
  await p.keyboard.press('p');
  await p.locator('[data-crop="4:5"]').click();
  await p.locator('#zoom').press('ArrowRight');
  await p.locator('#ev').press('ArrowLeft');
  await p.locator('#thirds').click();
  const a = await snapDownload(p);
  const before = await p.textContent('#digits');
  await p.evaluate(() => {
    const gl = document.querySelector('#world').getContext('webgl2');
    window.testLoss = gl.getExtension('WEBGL_lose_context');
    if (!window.testLoss) throw Error('Missing WEBGL_lose_context extension');
    window.testLoss.loseContext();
  });
  await waitForMode(p, 'still');
  assert.equal(await pressed(p, '[data-crop="4:5"]'), 'true');
  assert.equal(await p.locator('#zoom').inputValue(), '101');
  assert.equal(await p.locator('#ev').inputValue(), '-1');
  assert.equal(await p.isVisible('#grid'), true);
  assert.equal(requests.filter((r) => r.includes('/still/')).length, 1);
  const spare = await snapDownload(p);
  assert.equal(spare.width * 5, spare.height * 4);
  await p.evaluate(() => window.testLoss.restoreContext());
  await waitForMode(p, 'high');
  await waitActive(p, false);
  assert.equal(before, await p.textContent('#digits'));
  assert.equal(await pressed(p, '[data-crop="4:5"]'), 'true');
  const b = await snapDownload(p);
  assert.deepEqual([a.width, a.height], [b.width, b.height]);
  const difference =
    a.preview.reduce((sum, c, n) => sum + Math.abs(c - b.preview[n]), 0) / a.preview.length;
  assert.ok(difference < 0.5, 'same view, focal setting and exposure after loss');
  await finish();
  console.log(
    'Context lost, still, restored',
    a.width,
    a.height,
    'mean RGB difference',
    difference.toFixed(5)
  );
}
async function touch(env) {
  const { p, visit, finish, requests } = await pageAt(env, {
    viewport: { width: 375, height: 812 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  await visit('?lang=sk');
  assert.equal(await state(p, 'render'), 'low');
  const initial = await image(p);
  const cdp = await p.context().newCDPSession(p);
  const send = (type, points) =>
    cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: points.map(([x, y], id) => ({ x, y, id, force: 0.65 })),
    });
  await send('touchStart', [[230, 420]]);
  for (let x = 225; x >= 120; x -= 15) await send('touchMove', [[x, 414]]);
  await send('touchEnd', []);
  assert.notEqual(await image(p), initial);
  await send('touchStart', [
    [145, 390],
    [220, 390],
  ]);
  await send('touchMove', [
    [122, 384],
    [237, 395],
  ]);
  await send('touchEnd', []);
  await p.locator('#photo').tap();
  assert.ok(Number(await p.inputValue('#zoom')) > 115);
  await p.locator('[data-crop="9:16"]').tap();
  await p.locator('#thirds').tap();
  await p.setViewportSize({ width: 812, height: 375 });
  const result = await snapDownload(p);
  assert.deepEqual([result.width, result.height], [720, 1280]);
  await p.locator('#panelHelp').tap();
  assert.match(await p.innerText('#guide'), /Uložiť PNG/);
  await p.locator('#dismiss').tap();
  await p.locator('#close').tap();
  await p.setViewportSize({ width: 320, height: 568 });
  await p.locator('#hide').tap();
  assert.ok(!(await p.isVisible('#top')));
  await p.touchscreen.tap(155, 294);
  assert.ok(await p.isVisible('#top'));
  await p.locator('#next').tap();
  assert.equal(await p.textContent('#view'), 'Pred štítom');
  await p.locator('#language').tap();
  assert.equal(await p.textContent('#view'), 'The gable');
  await p.locator('#night').tap();
  assert.equal(await p.textContent('#digits'), '17:42');
  assert.ok(!requests.some((r) => r.includes('/still/')));
  await finish();
  console.log('Touch drag, pinch, portrait crop, rotation, 320 px and help');
}
async function movement(env) {
  const { p, visit, finish } = await pageAt(env, {
    reducedMotion: 'no-preference',
    viewport: { width: 1040, height: 680 },
  });
  await visit('?quality=low&lang=en');
  await waitActive(p, true);
  assert.equal(await pressed(p, '#tour'), 'false');
  assert.equal(await pressed(p, '#timePlay'), 'false');
  await p.locator('#lens').focus();
  await p.keyboard.press('Space');
  await waitActive(p, false);
  await p.keyboard.press('l');
  await p.keyboard.press('t');
  await waitActive(p, true);
  await p.waitForFunction(() => document.querySelector('#counter').textContent.startsWith('00:01'));
  await p.setViewportSize({ width: 348, height: 717 });
  assert.equal(await pressed(p, '#tour'), 'true');
  await p.setViewportSize({ width: 1260, height: 612 });
  await p.waitForFunction(() => document.querySelector('#counter').textContent.startsWith('00:02'));
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await waitActive(p, false);
  const stopped = await p.textContent('#counter');
  await p.waitForTimeout(1090);
  assert.equal(await p.textContent('#counter'), stopped);
  await p.keyboard.press('Space');
  await waitActive(p, true);
  await p.locator('#help').click();
  await waitActive(p, false);
  await p.keyboard.press('Escape');
  await waitActive(p, true);
  if (await p.evaluate(() => document.fullscreenEnabled)) {
    await p.locator('#screen').click();
    await p.waitForFunction(() => !!document.fullscreenElement);
    await p.locator('#screen').click();
    await p.waitForFunction(() => !document.fullscreenElement);
  }
  await p.locator('#prev').click();
  assert.equal(await pressed(p, '#tour'), 'false');
  await p.locator('#night').click();
  assert.equal(await pressed(p, '#timePlay'), 'false');
  await finish();
  console.log('Tour resize, fullscreen, clock, motion preference and help pause');
}
async function embedded(env) {
  const { p, visit, finish } = await pageAt(env, { viewport: { width: 960, height: 714 } });
  const frame = await visit('?lang=en&view=front&quality=low', '/frame');
  for (const width of [960, 320, 393, 720, 1280]) {
    await p.setViewportSize({ width, height: 800 });
    await frame.waitForFunction(
      () => Math.abs(document.querySelector('#shell').clientHeight - innerHeight) <= 1
    );
    assert.equal(await frame.evaluate(() => innerWidth), width);
    assert.equal(await frame.evaluate(() => document.body.scrollWidth), width);
    assert.equal(
      Number(await p.getAttribute('body', 'data-height')),
      await frame.evaluate(() => innerHeight)
    );
  }
  await frame.locator('#next').click();
  assert.equal(await frame.textContent('#view'), 'At the steps');
  await frame.locator('#timePlay').click();
  await waitActive(frame, true);
  await p.addStyleTag({ content: 'body{padding-bottom:200vh!important}' });
  await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await frame.waitForFunction(() => document.body.dataset.active === 'false', null, {
    polling: 100,
    timeout: 6500,
  });
  await p.evaluate(() => scrollTo(0, 0));
  await waitActive(frame, true);
  await finish();
  console.log('Same-origin iframe height handshake, offscreen pause, resize and resume');
}
async function noWebGL(env) {
  const { p, visit, finish, requests } = await pageAt(env);
  await visit('?view=front&time=sunset&lang=en');
  assert.equal(await state(p, 'render'), 'still');
  assert.equal(requests.filter((r) => r.includes('/still/')).length, 1);
  assert.ok(!requests.some((r) => r.includes('/art/')));
  assert.equal(await p.isVisible('#pause'), false);
  assert.equal(await p.isVisible('#tour'), false);
  await p.locator('#hour').press('ArrowRight');
  await waitForMode(p, 'still');
  assert.equal(await p.textContent('#digits'), '16:55');
  await p.locator('#night').click();
  await p.locator('#prev').click();
  await p.waitForFunction(
    () =>
      document.body.dataset.view === 'trail' && document.body.getAttribute('aria-busy') === 'false'
  );
  await p.setViewportSize({ width: 375, height: 812 });
  await p.waitForFunction(
    () => document.getElementById('image').height > document.getElementById('image').width
  );
  assert.ok(requests.some((r) => r.endsWith('trail-night-portrait.webp')));
  await p.locator('#photo').click();
  await p.locator('[data-crop="9:16"]').click();
  const png = await snapDownload(p);
  assert.equal(png.width * 16, png.height * 9);
  await p.locator('#swap').click();
  assert.ok(!(await p.isVisible('#room')));
  assert.ok(!requests.some((r) => r.includes('/art/')));
  await finish();
  console.log('WebGL disabled, no scene assets, single still then requested views and PNG');
}
async function unpacked(env) {
  const { p, visit, finish } = await pageAt(env);
  const source = await fs.readFile(path.join(process.argv[2] || 'dist', 'art/lodge.glb.gz'));
  await p.route('**/lodge.glb.gz', (r) =>
    r.fulfill({ contentType: 'model/gltf-binary', body: gunzipSync(source) })
  );
  await visit('?quality=low', '/');
  assert.equal(await state(p, 'render'), 'low');
  await finish();
  console.log('Direct root, server-expanded glTF');
}
async function recoverAsset(env) {
  const { p, visit, finish, errors } = await pageAt(env);
  await p.route('**/lodge.glb.gz', (r) => r.fulfill({ status: 200, body: 'Unavailable' }), {
    times: 1,
  });
  await visit('?lang=sk&quality=low');
  assert.equal(await state(p, 'render'), 'still');
  await p.locator('#controls').click();
  await p.locator('[data-quality="low"]').click();
  await waitForMode(p, 'low');
  assert.equal(await state(p, 'active'), 'false');
  await p.route(
    '**/still/*.webp',
    (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'incomplete' }),
    { times: 1 }
  );
  await p.locator('[data-quality="still"]').click();
  await p.locator('#retry').waitFor({ state: 'visible' });
  assert.match(await p.innerText('#message'), /nepodarilo/);
  await p.locator('#retry').click();
  await waitForMode(p, 'still');
  assert.deepEqual(errors, []);
  await finish();
  console.log('Malformed model and unavailable photograph, explicit retries');
}
(async () => {
  await withServer(async (env) => {
    for (const run of [desktop, loss, touch, movement, embedded, unpacked, recoverAsset]) {
      console.log('Run', run.name);
      await run(env);
    }
  });
  await withServer(noWebGL, true);
})().catch((err) => {
  console.error(err.stack);
  process.exitCode = 1;
});
