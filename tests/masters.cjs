// Optional integration checks. These fetch public, commit-pinned game recordings
// only after the explicit play action. They do not write to the score API.
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium } = require('playwright');
const { masters } = require('../lib/films.js');
const base = (process.env.QA_BASE || 'http://127.0.0.1:5173/').replace(/\/$/, '');
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => {
  await browser?.close();
});
for (const [i, id] of Object.keys(masters).entries()) {
  test(id + ' · opt-in playback, no referrer, live captions, seek, suspend', async () => {
    const [sha, bytes] = masters[id];
    const english = i % 2 === 1;
    const url =
      'https://raw.githubusercontent.com/Ivan-Beneda/portfolio/' + sha + '/public/' + id + '.mp4';
    const page = await browser.newPage({
      viewport: english ? { width: 320, height: 671 } : { width: 1400, height: 912 },
      isMobile: english,
      hasTouch: english,
      reducedMotion: 'reduce',
    });
    page.setDefaultTimeout(45000);
    const calls = [],
      errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (req) => {
      if (req.url() === url) calls.push(req);
    });
    try {
      await page.goto(base + '/?p=' + id + (english ? '&lang=en' : ''), {
        waitUntil: 'domcontentloaded',
      });
      await page.locator('[data-ready=yes]').waitFor();
      const frame = page.locator('.nativeClip .playback');
      const panel = page.locator('details.nativeClip:has(.playback) > summary');
      await panel.click();
      const start = frame.locator('.filmStart');
      await start.waitFor();
      assert.equal(calls.length, 0);
      assert.ok((await start.innerText()).includes('GitHub'));
      const video = frame.locator('video');
      await video.evaluate((v) => {
        v.muted = true;
      });
      if (!i) {
        await page.route(url, (r) => r.abort('failed'), { times: 1 });
        await start.click();
        await start.getByText('Skúsiť znova').waitFor();
      }
      if (english) await start.tap();
      else {
        await start.focus();
        await page.keyboard.press('Enter');
      }
      await page.waitForFunction(
        () => document.querySelector('.playback video')?.currentTime > 0.08,
      );
      assert.equal(calls.length, i ? 1 : 2);
      const request = calls.at(-1),
        headers = await request.allHeaders();
      assert.equal(headers.referer, undefined);
      assert.equal(headers.cookie, undefined);
      const result = await request.response();
      assert.equal(result.status(), 200);
      assert.equal((await result.body()).byteLength, bytes);
      await video.evaluate((v) => {
        v.currentTime = v.duration * 0.5;
        v.textTracks[0].mode = 'showing';
        v.textTracks[1].mode = 'showing';
      });
      await page.waitForFunction(() => {
        const v = document.querySelector('.playback video');
        return (
          !v.seeking &&
          v.currentTime > v.duration * 0.43 &&
          [...v.textTracks].every((k) => k.cues?.length > 1)
        );
      });
      assert.equal(await video.evaluate((v) => v.textTracks.length), 2);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      await panel.click();
      await page.waitForFunction(() => document.querySelector('.playback video').paused);
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  });
}
test('An open gallery owns the keyboard and suspends the local game', async () => {
  for (const id of ['ember', 'luna']) {
    const page = await browser.newPage({ viewport: { width: 1220, height: 920 } });
    try {
      await page.goto(base + '/?p=' + id, { waitUntil: 'domcontentloaded' });
      await page.locator('[data-ready=yes] .dispatch canvas').waitFor();
      await page.locator('.runChoice button').nth(1).click();
      await page.locator('.trailStart,.moduleStart').click();
      await page.locator('.proofJump').click();
      await page.locator('dialog[open].proofViewer').waitFor();
      await page.keyboard.press('r');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('z');
      await page.keyboard.press('Escape');
      await page.locator('.proofViewer').waitFor({ state: 'hidden' });
      assert.equal(await page.locator('.dispatch').getAttribute('data-mode'), 'pause');
    } finally {
      await page.close();
    }
  }
});
