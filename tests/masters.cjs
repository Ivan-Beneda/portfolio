// Optional integration checks. These fetch public, commit-pinned game recordings
// only after the explicit play action. They do not write to the score API.
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium } = require('playwright');
const { masters } = require('../lib/films.js');
const { smallEdition } = require('../lib/editions.js');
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
      // A newer language-specific cut can open first. Exercise the original
      // pinned recording here and leave the default to the route tests.
      const options = frame.locator('.routeFilms button');
      if (await options.count()) {
        const original = options.first();
        if (english) await original.tap();
        else await original.press('Enter');
        assert.equal(await original.getAttribute('aria-pressed'), 'true');
        assert.equal(await frame.locator('video').getAttribute('poster'), '/' + id + '.webp');
      }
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
      assert.ok(!headers.referer, 'no referring URL is sent');
      assert.equal(headers.cookie, undefined);
      const result = await request.response();
      assert.equal(result.status(), 200);
      assert.equal(
        await video.evaluate(async (v) =>
          v.currentSrc.startsWith('blob:') ? (await (await fetch(v.currentSrc)).blob()).size : -1,
        ),
        bytes,
      );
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
for (const [id, english, recording = id] of [
  ['vetrisko', false, 'vetrisko-light'],
  ['vetrisko', true, 'vetrisko-light'],
  ['tideglass', false],
  ['frame', false],
  ['frame', true, 'frame-en'],
  ['sachta', true],
  ['medznik', false],
  ['medznik', true, 'medznik-en'],
  ['protisvit', false],
  ['protisvit', true, 'protisvit-en'],
  ['priehrada', false, 'priehrada-mail'],
  ['amber-circuit', true, 'amber-endurance'],
]) {
  test(
    recording + (english ? ' · EN' : ' · SK') + ' · smaller copy, rejected original, live switch preserving position',
    async () => {
      const page = await browser.newPage({
        viewport: english ? { width: 320, height: 680 } : { width: 1280, height: 840 },
        reducedMotion: 'reduce',
        isMobile: english,
        hasTouch: english,
      });
      const errors = [],
        calls = [];
      page.setDefaultTimeout(48000);
      try {
        const { archiveUrl, originals } = require('../lib/films.js');
        const [sha, bytes] = originals[recording];
        const url = archiveUrl(recording, sha);
        const compact = smallEdition('/' + recording + '.mp4');
        const localMovies = [],
          delivery = [];
        page.on('pageerror', (e) => errors.push(e.message));
        page.on('request', (req) => {
          if (req.url() === url) calls.push(req);
          if (compact && req.url() === compact.url) delivery.push(req);
          if (req.url().startsWith(base + '/') && /\.mp4$/.test(req.url()))
            localMovies.push(new URL(req.url()).pathname);
        });
        await page.goto(base + '/?p=' + id + (english ? '&lang=en' : ''), {
          waitUntil: 'domcontentloaded',
        });
        await page.locator('[data-ready=yes]').waitFor();
        const fold = page.locator('details.nativeClip:has(.playback) > summary');
        if (await fold.count()) await fold.click();
        const frame = page.locator('.playback'),
          video = frame.locator('video'),
          quality = frame.locator('.filmQuality');
        const isPlaying = () =>
          page.waitForFunction(() => {
            const v = document.querySelector('.playback video');
            return (
              v &&
              !v.paused &&
              !v.seeking &&
              v.currentTime > 0.04 &&
              v.videoWidth > 0 &&
              v.readyState >= 2 &&
              v.controls
            );
          });
        const half = () =>
          video.evaluate((v) => {
            v.pause();
            v.currentTime = 5;
            return v.videoWidth;
          });
        const click = async (target) => {
          if (english) await target.tap();
          else {
            await target.focus();
            await page.keyboard.press('Enter');
          }
        };
        await video.evaluate((v) => (v.muted = true));
        await click(frame.locator('.filmStart'));
        await isPlaying();
        if (['protisvit', 'priehrada', 'medznik', 'vetrisko', 'frame'].includes(id)) {
          assert.equal(
            await video.evaluate(
              (v) => [...v.textTracks].find((k) => k.mode === 'showing')?.language,
            ),
            english ? 'en' : 'sk',
          );
          assert.equal(
            await frame.locator('.routeFilms button[aria-pressed=true]').innerText(),
            id === 'frame'
              ? english ? 'Nanite and Protisvit · EN' : 'Nanite a Protisvit · SK'
              : id === 'vetrisko'
                ? english ? 'A second light' : 'Druhé svetlo'
                : id === 'priehrada' ? 'Posledná pošta' : english ? 'English gameplay' : 'Hra po slovensky',
          );
          assert.equal(await video.getAttribute('poster'), '/' + recording + '.webp');
          // The player swaps in a blob URL so an Edge client can seek. Check
          // the actual network request before playback and the resulting object.
          assert.deepEqual(localMovies, compact ? [] : ['/' + recording + '.mp4']);
          if (compact) {
            assert.equal(delivery.length, 1);
            const headers = await delivery[0].allHeaders();
            assert.ok(!headers.referer && !headers.cookie && !headers.authorization);
            const res = await delivery[0].response();
            assert.equal(res.status(), 200);
            assert.equal((await res.body()).length, compact.file[1]);
          }
          assert.ok(
            await video.evaluate((v) => v.currentSrc.startsWith('blob:') && v.seekable.length > 0),
          );
          assert.equal(
            await page
              .locator('.watchThis')
              .evaluate((a) => new URL(a.href).searchParams.get('watch')),
            recording,
          );
        }
        const w = await half();
        assert.equal(calls.length, 0);
        await page.route(url, (r) => r.abort('failed'), { times: 1 });
        await click(quality);
        await frame
          .getByRole('status')
          .getByText(english ? /unavailable/ : /nedostupný/)
          .waitFor();
        await isPlaying();
        assert.ok(await video.evaluate((v) => v.currentTime >= 4.94));
        assert.equal(await half(), w);
        await click(quality);
        await page.waitForFunction(
          () =>
            document.querySelector('.playback .filmQuality')?.textContent?.indexOf('GitHub') === -1,
        );
        await isPlaying();
        assert.equal(calls.length, 2);
        const req = calls.at(-1),
          headers = await req.allHeaders();
        assert.equal(headers.cookie, undefined);
        assert.ok(!headers.referer, 'no referring URL is sent');
        assert.equal((await req.response()).status(), 200);
        // The inspector can evict responses over 20 MB. Inspect the active
        // object URL instead, and never retry the external transfer for a test.
        assert.equal(
          await video.evaluate(async (v) =>
            v.currentSrc.startsWith('blob:') ? (await (await fetch(v.currentSrc)).blob()).size : -1,
          ),
          bytes,
        );
        assert.ok(await video.evaluate((v) => v.currentTime >= 4.94));
        const full = await half();
        // A GitHub checkout deliberately includes the full MP4 at both paths.
        assert.ok(full >= w);
        assert.ok(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        );
        await click(quality);
        await quality.getByText(/GitHub/).waitFor();
        await isPlaying();
        assert.equal(await half(), w);
        assert.equal(calls.length, 2);
        // Rejecting the original and switching back must reuse the playable
        // small copy even when the network cache is disabled by routing.
        assert.equal(delivery.length, compact ? 1 : 0);
        assert.deepEqual(localMovies, compact ? [] : ['/' + recording + '.mp4']);
        assert.deepEqual(errors, []);
      } finally {
        await page.close();
      }
    },
  );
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
