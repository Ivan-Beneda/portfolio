import test from 'node:test';
import assert from 'node:assert/strict';
import { session } from '../tools/edge.mjs';
import { catalog } from '../src/catalog.js';

async function fit(surface) {
  const clipped = await surface.evaluate(() => {
    const bad = [];
    if (document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight) {
      bad.push('viewport ' + innerWidth + '×' + innerHeight);
    }
    const model = document.querySelector('#model')?.getBoundingClientRect();
    for (const element of document.querySelectorAll('h1, button, input, select, canvas, dt, dd, #zoom, #value')) {
      const r = element.getBoundingClientRect();
      if (!r.width || !r.height || element.closest('dialog')) continue;
      if (r.x < -1 || r.y < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) {
        bad.push(element.id || element.textContent);
      }
      if (model && element.matches('h1, button') && r.left < model.right && r.right > model.left &&
        r.bottom > model.top && r.top < model.bottom) bad.push('overlap ' + (element.id || element.tagName));
    }
    return bad;
  });
  assert.deepEqual(clipped, []);
}

// Read the next transient frame before compositing discards the drawing buffer.
// Avoid fragile golden image comparisons across GPU and font implementations.
async function image(surface) {
  return surface.evaluate(async () => {
    const canvas = document.querySelector('canvas');
    const gl = canvas.getContext('webgl2');
    window.dispatchEvent(new Event('resize'));
    return new Promise(resolve => requestAnimationFrame(() => {
      const bytes = new Uint8Array(canvas.width * canvas.height * 4);
      gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
      let hash = 0, pixels = 0;
      for (let i = 0; i < bytes.length; i += 28) {
        if (bytes[i + 3] < 180) continue;
        pixels++;
        hash = Math.imul(hash ^ i ^ bytes[i] ^ (bytes[i + 1] << 8), 16777619);
      }
      resolve({ hash, pixels });
    }));
  });
}
const painted = sample => assert(sample.pixels > 250, 'Empty WebGL scene');

test('local inspection page', async t => session(async ({ page, open, context, requests, origin }) => {
  const el = sel => page.locator(sel);
  const pressed = async sel => (await el(sel).getAttribute('aria-pressed')) === 'true';
  const focus = () => page.evaluate(() => document.activeElement?.id);

  await t.test('Four local GLBs, real surfaces, motion controls and camera studies', async () => {
    const counts = { pip: 19266, tram: 15588, tug: 5548, lark: 5552 };
    for (const [id, item] of Object.entries(catalog)) {
      const before = requests.length;
      await open(id, 'sk');
      assert.deepEqual(requests.slice(before).filter(path => path.endsWith('.glb')), ['/models/' + id + '.glb']);
      assert.equal(await el('html').getAttribute('lang'), 'sk');
      assert.equal(Number((await el('#triangles').textContent()).replace(/\D/g, '')), counts[id]);
      assert.equal(await el('#pose').inputValue(), String(item.initial));
      const first = await image(page);
      painted(first);
      await el('#pose').fill(String(item.max));
      assert.notEqual((await image(page)).hash, first.hash);
      for (const n of [1, 2, 3]) {
        const view = '[data-view="' + n + '"]';
        await el(view).click();
        assert(await pressed(view));
        painted(await image(page));
      }
      await fit(page);
      await el('#reset').click();
      assert(await pressed('[data-view="0"]'));
      assert.equal(await el('#pose').inputValue(), String(item.max), 'Reset should preserve pose');
    }
  });

  await t.test('Keyboard, pause, help, motion preference and hidden-line topology', async () => {
    await open('pip', 'en');
    assert(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches));
    const canvas = el('#model');
    await canvas.focus();
    const still = await image(page);
    await page.waitForTimeout(140);
    assert.deepEqual(await image(page), still);
    await canvas.press('ArrowLeft');
    assert.notEqual((await image(page)).hash, still.hash);
    await canvas.press('+');
    assert.equal(await el('#zoom').innerText(), '120 %');
    await canvas.press('Shift+ArrowUp');
    await canvas.press('Home');
    assert.deepEqual(await image(page), still);
    await canvas.press('w');
    assert(await pressed('#wire'));
    const wire = await image(page);
    painted(wire);
    assert.notEqual(wire.hash, still.hash);
    await canvas.press('w');
    await canvas.press('Space');
    await page.waitForFunction(() => Number(document.querySelector('#pose').value) > 48);
    await canvas.press('Space');
    const pose = await el('#pose').inputValue();
    await page.waitForTimeout(190);
    assert.equal(await el('#pose').inputValue(), pose);
    await el('#help').click();
    assert.equal(await focus(), 'dismiss');
    await page.keyboard.press('Escape');
    assert.equal(await focus(), 'help');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await el('#play').click();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => document.querySelector('#play').title === 'Play motion');
    await canvas.press('i');
    assert.equal(await focus(), 'paint');
    await page.keyboard.press('Escape');
    assert.equal(await focus(), 'info');
  });

  await t.test('Surface raycast, selected finish, hidden parent joint, repeated orbit and wheel', async () => {
    await open('pip', 'sk');
    const original = await image(page);
    const bounds = await el('#model').boundingBox();
    const x = Math.round(bounds.x + bounds.width / 2), y = Math.round(bounds.y + bounds.height / 2);
    await page.mouse.move(x, y);
    await page.mouse.wheel(0, -180);
    assert.equal(await el('#zoom').innerText(), '100 %');
    await page.mouse.click(x, y);
    await el('#panel').waitFor();
    assert.match(await el('#hex').textContent(), /^#[\dA-F]{6}$/);
    await el('#paint').selectOption({ label: 'Scarlet' });
    await el('#solo').check();
    const scarlet = await image(page);
    painted(scarlet);
    assert.notEqual(scarlet.hash, original.hash);
    await el('#paint').selectOption({ label: 'Jade' });
    assert.notEqual((await image(page)).hash, scarlet.hash);
    await el('#close').click();
    assert(!(await el('#solo').isChecked()));
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 115, y - 25, { steps: 4 });
    await page.mouse.up();
    assert(!(await el('#panel').isVisible()));
    assert.notEqual((await image(page)).hash, original.hash);
    await page.mouse.wheel(0, -180);
    await page.waitForFunction(() => document.querySelector('#zoom').textContent !== '100 %');
    await el('#reset').click();
    assert.deepEqual(await image(page), original);
  });

  await t.test('Isolating a roof surface while looking at the wheels brings it into frame', async () => {
    await open('tram', 'en');
    await el('[data-view="3"]').click();
    await el('#plus').click();
    await el('#info').click();
    await el('#paint').selectOption({ label: 'Snow' });
    await el('#solo').check();
    assert.equal(await el('#zoom').innerText(), '100 %');
    painted(await image(page));
    await el('#close').click();
    assert.equal(await el('#zoom').innerText(), '120 %');
  });

  await t.test('English touch-sized layouts, material readouts and breakpoint edges', async () => {
    for (const id of Object.keys(catalog)) {
      await page.setViewportSize({ width: 284, height: 500 });
      await open(id, 'en');
      assert.equal(await el('html').getAttribute('lang'), 'en');
      await fit(page);
      await el('#info').click();
      await fit(page);
      painted(await image(page));
      await el('#close').click();
    }
    await open('tug', 'sk');
    for (const width of [284, 320, 355, 356, 390, 590, 591, 779, 780, 840, 925, 926, 1280]) {
      await page.setViewportSize({ width, height: width < 500 ? 500 : 560 });
      await fit(page);
      await el('#info').click();
      await fit(page);
      await el('#close').click();
    }
  });

  await t.test('A 284 × 500 iframe accepts true touch rotation, pinch and keyboard input', async () => {
    await page.setViewportSize({ width: 354, height: 630 });
    await page.goto(origin + '/models/LICENSE.txt');
    await page.setContent('<iframe width="284" height="500" src="' + origin + '/models/?model=tram&amp;lang=sk"></iframe>');
    const frame = page.frames().find(f => f.parentFrame());
    await frame.waitForSelector('body[data-ready=true][data-mode=webgl]');
    await fit(frame);
    const first = await image(frame);
    const canvas = frame.locator('#model');
    const bounds = await canvas.boundingBox();
    const x = Math.round(bounds.x + bounds.width / 2), y = Math.round(bounds.y + bounds.height / 2);
    const cdp = await context.newCDPSession(page);
    const touch = (type, offsets) => cdp.send('Input.dispatchTouchEvent', {
      type, touchPoints: offsets.map((dx, id) => ({ id, x: x + dx, y })),
    });
    await touch('touchStart', [0]);
    await touch('touchMove', [61]);
    await touch('touchEnd', []);
    assert.notEqual((await image(frame)).hash, first.hash);
    await touch('touchStart', [-20, 20]);
    await touch('touchMove', [-55, 55]);
    await touch('touchEnd', []);
    await cdp.detach();
    await frame.waitForFunction(() => document.querySelector('#zoom').textContent !== '100 %');
    await canvas.press('Home');
    assert.deepEqual(await image(frame), first);
  });

  await t.test('Unsupported WebGL and lost contexts have a real local preview', async () => {
    await open('tug', 'en');
    await el('#model').dispatchEvent('webglcontextlost');
    assert.equal(await el('body').getAttribute('data-mode'), 'fallback');
    await el('img').evaluate(img => img.decode());
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type === 'webgl2' ? null : original.call(this, type, ...args);
      };
    });
    for (const [id, lang] of [['pip', 'sk'], ['tram', 'en'], ['lark', 'sk']]) {
      const before = requests.length;
      await open(id, lang, 'fallback');
      await el('img').evaluate(img => img.decode());
      assert.equal(await el('img').getAttribute('src'), './' + id + '.webp');
      assert(!requests.slice(before).some(path => path.endsWith('.glb')));
      assert(await el('#retry').isVisible());
      await fit(page);
    }
  });
}));
