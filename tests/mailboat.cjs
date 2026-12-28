// Play the real Godot export through the portfolio. No engine state injection.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');
const root = new URL(process.env.QA_BASE || 'http://127.0.0.1:8793/');
for (const [width, height, lang] of [
  [1390, 960, 'en'],
  [390, 844, 'sk'],
]) {
  const name = 'Priehrada · new mailboat entry and separate saves · ' + lang;
  test(name, { timeout: 190000 }, async (t) => {
    const phone = width < 500;
    const browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
    t.after(() => browser.close());
    const p = await browser.newPage({
      viewport: { width, height },
      reducedMotion: 'reduce',
      isMobile: phone,
      hasTouch: phone,
    });
    p.setDefaultTimeout(20000);
    const failed = [];
    const binaries = [];
    p.on('pageerror', (err) => failed.push(err.name));
    p.on('response', (r) => {
      const file = new URL(r.url()).pathname;
      if (r.status() >= 400) failed.push([r.status(), file]);
      if (file.endsWith('.bin') && r.status() === 200) binaries.push(file);
    });
    const holder = p.locator('.labStage iframe');
    const f = p.frameLocator('.labStage iframe');
    const start = async () => {
      await p.locator('[data-ready=yes] .watchThis').waitFor();
      assert.equal(
        new URL(await p.locator('.watchThis').getAttribute('href'), root).searchParams.get('watch'),
        'priehrada-mail',
      );
      await holder.scrollIntoViewIfNeeded();
      await f.locator('body[data-ready=true][data-screen=title]').waitFor({
        state: 'attached',
        timeout: 85000,
      });
      const state = await f.locator('body').evaluate((el) => ({ ...el.dataset }));
      assert.equal(state.lang, lang);
      assert.equal(state.touch, String(phone));
      assert.ok(await f.locator('#cover').isHidden());
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      assert.ok(
        await holder.evaluate((el) => {
          const doc = el.contentDocument;
          const canvas = doc.querySelector('#canvas');
          return (
            doc.documentElement.scrollWidth <= el.clientWidth + 1 &&
            canvas.width > 255 &&
            canvas.height > 260
          );
        }),
      );
      return state;
    };
    const screen = (value) => f.locator('body[data-screen="' + value + '"]').waitFor();
    const press = async (control) => {
      if (phone) await control.tap();
      else await control.press('Enter');
    };
    const choose = (key) =>
      press(f.locator('button[data-action="' + key + '"][data-direction="1"]'));
    const pause = async () => {
      if (phone) {
        const canvas = f.locator('#canvas');
        const rect = await canvas.boundingBox();
        await canvas.tap({ position: { x: rect.width - 35, y: 35 } });
        await screen('pause');
        await press(f.locator('#reader'));
      } else {
        await f.locator('#canvas').press('F2');
        await screen('pause');
      }
    };
    const photo = async (name) => {
      if (!process.env.QA_EXPORT) return;
      const shot = await f.locator('#canvas').screenshot();
      const dest = path.join(process.env.QA_EXPORT, lang + '-' + name + '.png');
      await fs.writeFile(dest, shot, { flag: 'wx' });
      assert.deepEqual(await fs.readFile(dest), shot);
    };
    await p.goto(new URL('/?p=priehrada&lang=' + lang, root).href, {
      waitUntil: 'domcontentloaded',
    });
    const state = await start();
    assert.equal(state.mailHeld, 'false');
    await photo('menu');
    await press(f.locator('#reader'));
    await choose('mail');
    await screen('mail');
    await choose('postbook');
    await screen('postbook');
    assert.match(await f.locator('#summary').innerText(), phone ? /kotv/i : /yellow anchor/);
    await choose('back');
    await choose('mail_start');
    await screen('play');
    const body = f.locator('body[data-postal=true][data-mail-held=true][data-part="16"]');
    await body.waitFor();
    await photo('depot');
    // Keep an emulated touch test on the text menu. The English route also fires the rifle.
    if (!phone) {
      await f.locator('#canvas').focus();
      await p.keyboard.down('f');
      await f.locator('body[data-hoist="1"]').waitFor();
      await p.keyboard.up('f');
      assert.ok(Number(await body.getAttribute('data-shots')) >= 3);
    }
    await pause();
    await choose('letters');
    await screen('letters');
    assert.match(await f.locator('#summary').innerText(), /Jozef/);
    await choose('letter');
    assert.match(await f.locator('#summary').innerText(), /Žofia/);
    await choose('back');
    await choose('home');
    await screen('title');
    await choose('mail');
    await choose('mail_start');
    await screen('mail_confirm');
    await choose('back');
    await choose('mail_resume');
    await screen('play');
    await body.waitFor();
    // Allow Godot to finish the IndexedDB sync before reloading the parent.
    await pause();
    await p.waitForTimeout(1850);
    await p.reload({ waitUntil: 'domcontentloaded' });
    const again = await start();
    assert.equal(again.mailHeld, 'true');
    assert.equal(again.session, 'false');
    assert.equal(again.saved, 'false');
    await press(f.locator('#reader'));
    await choose('mail');
    await choose('mail_resume');
    await screen('play');
    await body.waitFor();
    assert.equal(await body.getAttribute('data-payload'), '0');
    await photo('resume');
    assert.ok(binaries.some((s) => s.endsWith('/brezova.bin')));
    assert.ok(binaries.some((s) => s.endsWith('/engine.bin')));
    assert.deepEqual(failed, []);
    t.diagnostic('Three campaigns, letter reader, restart warning and resume after reload');
  });
}
