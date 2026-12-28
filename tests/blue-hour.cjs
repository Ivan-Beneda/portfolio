const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');
const root = new URL(process.env.QA_BASE || 'http://127.0.0.1:8793/');
const output = process.env.QA_EXPORT;
for (const [width, height, lang, still] of [
  [1440, 940, 'sk', false],
  [390, 844, 'en', false],
  [320, 680, 'sk', true],
]) {
  test('Blue Hour · ' + width + ' · select, photograph, return, inspect and reopen', async (t) => {
    const phone = width < 500;
    const browser = await chromium.launch({
      channel: process.env.CHANNEL || 'msedge',
      args: still ? ['--disable-webgl'] : [],
    });
    t.after(() => browser.close());
    const p = await browser.newPage({
      viewport: { width, height },
      isMobile: phone,
      hasTouch: phone,
      reducedMotion: 'reduce',
      acceptDownloads: true,
    });
    p.setDefaultTimeout(28000);
    const seen = [],
      issues = [];
    p.on('pageerror', (err) => issues.push(err.message));
    p.on('request', (req) => {
      const url = new URL(req.url());
      if (url.pathname.startsWith('/play/blue-hour/')) seen.push(url.pathname);
      if (/horska-chalupa/.test(url.hostname)) issues.push('external scene requested');
    });
    const button = p.locator('[data-start="winter"]');
    const activate = async (node) => {
      if (phone) await node.tap();
      else {
        await node.focus();
        await p.keyboard.press('Enter');
      }
    };
    const capture = async (id, bytes) => {
      if (!output) return;
      const file = path.join(output, width + '-' + id + '.png');
      await fs.writeFile(file, bytes, { flag: 'wx' });
      assert.ok(bytes.equals(await fs.readFile(file)));
    };
    await p.goto(new URL('/?p=cabin&lang=' + lang, root).href, { waitUntil: 'domcontentloaded' });
    await p.locator('[data-ready=yes]').waitFor();
    await p.evaluate(() => document.fonts.ready);
    // Count project embeds only. The hosting service can insert a blank 1 × 1 frame.
    assert.equal(await p.locator('[data-ready=yes] iframe').count(), 0);
    assert.deepEqual(seen, []);
    assert.equal(await p.locator('.seasonPhoto').count(), 2);
    assert.equal(await p.locator('.seasonPhoto img').nth(1).getAttribute('src'), '/cabin.webp');
    const inspect = p.locator('.winter .seasonInspect');
    await activate(inspect);
    await p.locator('.proofViewer .proofImage img[src="/screens/cabin/moon.webp"]').waitFor();
    await p.keyboard.press('Escape');
    await p.locator('.proofViewer').waitFor({ state: 'hidden' });
    assert.equal(await inspect.evaluate((b) => b === document.activeElement), true);
    assert.equal(seen.length, 0);
    await activate(button);
    const holder = p.locator('.cottageLive iframe');
    await holder.waitFor();
    assert.equal(
      await holder.getAttribute('src'),
      '/play/blue-hour/?lang=' + lang + '&view=trail&time=blue',
    );
    const frame = await (await holder.elementHandle()).contentFrame();
    // The hosting service can delay the first navigation past about:blank.
    const ready = () => frame.locator('body[data-ready=true][aria-busy=false]').waitFor();
    await ready();
    assert.equal(await frame.title(), lang === 'en' ? 'Blue Hour' : 'Modrá hodina');
    assert.equal(await frame.locator('#digits').innerText(), '16:55');
    assert.equal(await frame.locator('body').getAttribute('data-active'), 'false');
    const mode = await frame.locator('body').getAttribute('data-render');
    if (still) assert.equal(mode, 'still');
    else assert.match(mode, /^(low|high|balanced)$/);
    assert.equal(
      await p.locator('.cottageTools button').evaluate((el) => el === document.activeElement),
      true,
    );
    const fit = () =>
      p.evaluate(() => {
        const el = document.querySelector('.cottageLive iframe');
        const d = el.contentDocument;
        return [
          document.documentElement.scrollWidth <= innerWidth + 1,
          d.documentElement.scrollWidth <= d.documentElement.clientWidth + 1,
          el.clientWidth,
          d.getElementById('shell').clientHeight - el.clientHeight,
        ];
      });
    const check = async () => {
      await p.waitForFunction(
        () => {
          const frame = document.querySelector('.cottageLive iframe');
          return (
            Math.abs(
              frame.contentDocument.getElementById('shell').clientHeight - frame.clientHeight,
            ) <= 1
          );
        },
        null,
        { timeout: 3200 },
      );
      const [outer, inner, w, dh] = await fit();
      assert.ok(
        outer && inner && w > 255 && Math.abs(dh) <= 1,
        JSON.stringify([outer, inner, w, dh]),
      );
    };
    await check();
    if (output) await capture('winter', await holder.screenshot());
    await activate(frame.locator('#next'));
    await frame.locator('body[data-view=front]').waitFor();
    await ready();
    await activate(frame.locator('#photo'));
    const [x, y] = phone ? [9, 16] : [16, 9];
    const format = x + ':' + y;
    await activate(frame.locator('[data-crop="' + format + '"]'));
    if (phone && !still) {
      await p.setViewportSize({ width: 844, height: 390 });
      await p.waitForTimeout(350);
      await check();
    }
    const saveButton = frame.locator('#save');
    await saveButton.waitFor();
    await saveButton.scrollIntoViewIfNeeded();
    if (output) await capture('photo', await holder.screenshot());
    const [download] = await Promise.all([p.waitForEvent('download'), activate(saveButton)]);
    const raw = await fs.readFile(await download.path());
    assert.equal(raw.readUInt32BE(), 0x89504e47);
    const w = raw.readUInt32BE(16),
      h = raw.readUInt32BE(20);
    assert.ok(w * h >= 350000 && Math.abs(w * y - x * h) <= Math.max(x, y));
    assert.ok(download.suggestedFilename().endsWith(w + 'x' + h + '.png'));
    const chunks = [];
    for (let at = 8; at + 12 <= raw.length; at += 12 + raw.readUInt32BE(at))
      chunks.push(raw.toString('ascii', at + 4, at + 8));
    assert.equal(chunks.at(-1), 'IEND');
    assert.equal(
      chunks.some((c) => ['eXIf', 'tEXt', 'iTXt', 'zTXt'].includes(c)),
      false,
    );
    await capture('saved', raw);
    t.diagnostic(mode + ' · ' + w + ' × ' + h + ' · ' + raw.length + ' bytes');
    assert.equal(
      seen.some((x) => x.includes('/art/')),
      !still,
    );
    assert.equal(
      seen.some((x) => x.includes('/still/')),
      still,
    );
    if (phone && !still) await p.setViewportSize({ width, height });
    const exit = p.locator('.cottageTools button');
    await exit.scrollIntoViewIfNeeded();
    await activate(exit);
    await button.waitFor();
    await p.waitForFunction(() => document.activeElement?.dataset.start === 'winter');
    assert.equal(await p.locator('[data-ready=yes] iframe').count(), 0);
    assert.ok(frame.isDetached());
    await activate(button);
    await p.frameLocator('.cottageLive iframe').locator('body[data-ready=true]').waitFor();
    assert.equal(await p.locator('[data-ready=yes] iframe').count(), 1);
    await activate(exit);
    await button.waitFor();
    assert.deepEqual(issues, []);
  });
}
