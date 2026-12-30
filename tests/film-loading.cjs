// Standalone Edge tests. Intercept both external URLs before a byte leaves
// the browser and deliver a real, digest-checked film from this checkout.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium } = require('playwright');
const { archiveUrl, originals } = require('../lib/films.js');
const { smallEdition } = require('../lib/editions.js');
const root = new URL(process.env.QA_BASE || 'http://127.0.0.1:8793/');
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => {
  await browser?.close();
});

for (const [view, en, width] of [
  ['watch', false, 320],
  ['watch', true, 1220],
  ['p', false, 1440],
  ['p', true, 320],
]) {
  test(
    [
      view,
      en ? 'EN' : 'SK',
      width,
      'cancel, recover, preserve the playhead, reject a damaged film',
    ].join(' · '),
    async () => {
      const touch = width < 600;
      const name = en ? 'frame-en' : 'frame';
      const compact = smallEdition('/' + name + '.mp4');
      const full = archiveUrl(name, originals[name][0]);
      const dir = path.join(__dirname, '..', 'public');
      const fixture = [path.join(dir, 'editions'), dir]
        .map((f) => path.join(f, name + '.mp4'))
        .find((f) => fs.existsSync(f) && fs.statSync(f).size === compact.file[1]);
      assert.ok(fixture, 'missing compact copy');
      const body = fs.readFileSync(fixture);
      const page = await browser.newPage({
        isMobile: touch,
        hasTouch: touch,
        viewport: { width, height: 800 },
        reducedMotion: touch ? 'reduce' : 'no-preference',
        serviceWorkers: 'block',
      });
      const errors = [],
        calls = [],
        releases = [];
      let mode = 'hold';
      page.setDefaultTimeout(16000);
      try {
        page.on('pageerror', (err) => errors.push(err.message));
        await page.route('**/*.mp4', async (r) => {
          const url = r.request().url();
          const kind = url === compact.url ? 'small' : url === full ? 'full' : 'other';
          calls.push(kind);
          if (kind === 'other') return r.abort();
          const selected = mode;
          if (selected === 'hold') await new Promise((resolve) => releases.push(resolve));
          const mp4 = Buffer.from(body);
          if (selected === 'corrupt') mp4[Math.floor(mp4.length / 2)] ^= 1;
          // A correctly shaped response of the wrong digest must not be used.
          await r
            .fulfill({
              contentType: 'video/mp4',
              headers: { 'Access-Control-Allow-Origin': '*' },
              body: mp4,
            })
            .catch(() => {});
        });
        const search = view === 'watch' ? '?watch=' + name : '?p=frame';
        await page.goto(new URL('/' + search + (en ? '&lang=en' : ''), root).href, {
          waitUntil: 'domcontentloaded',
        });
        await page.locator('[data-ready=yes]').waitFor();
        const activate = async (node) => (touch ? node.tap() : node.press('Enter'));
        if (view === 'p') await activate(page.locator('.nativeClip > summary'));
        const main = page.locator('.playback'),
          video = main.locator('video'),
          start = main.locator('.filmStart'),
          cancel = main.locator('.filmCancel'),
          quality = main.locator('.filmQuality');
        await video.evaluate((v) => {
          v.muted = true;
        });
        const pending = async (button, url, mb) => {
          const seen = page.waitForRequest(url);
          await activate(button);
          await seen;
          await cancel.waitFor();
          assert.equal(await start.getAttribute('aria-busy'), 'true');
          assert.equal(await start.getAttribute('aria-disabled'), 'true');
          const words = (await start.innerText()).replace(/\s+/g, ' ');
          assert.ok(words.includes(mb + ' MB') && !words.includes('0%'), words);
          assert.ok((await main.locator('.filmAnnouncement').textContent()).includes(mb + ' MB'));
          const rects = await main.evaluate((n) => {
            const frame = n.querySelector('.filmFrame').getBoundingClientRect();
            const line = n.querySelector('.filmStart span').getBoundingClientRect();
            const cancel = n.querySelector('.filmCancel').getBoundingClientRect();
            const inside = (r) =>
              r.left >= frame.left - 1 &&
              r.right <= frame.right + 1 &&
              r.top >= frame.top - 1 &&
              r.bottom <= frame.bottom + 1;
            return [
              inside(line) && line.bottom <= frame.bottom - frame.height * 0.25,
              inside(cancel),
              cancel.height >= 44 && cancel.width >= 44,
              cancel.bottom <= line.top || cancel.left >= line.right,
              document.documentElement.scrollWidth <= innerWidth + 1,
              getComputedStyle(n.querySelector('.filmStart svg')).animationName,
            ];
          });
          assert.deepEqual(rects, [true, true, true, true, true, touch ? 'none' : 'filmWait']);
        };
        const mb = (bytes) => (bytes / 1e6).toFixed(1).replace('.', en ? '.' : ',');
        const played = () =>
          page.waitForFunction(() => {
            const v = document.querySelector('.playback video');
            return (
              v.readyState >= 2 &&
              v.currentTime > 0 &&
              v.controls &&
              !v.seeking &&
              !v.paused &&
              [...v.textTracks].some((t) => t.mode === 'showing' && t.cues?.length === 13)
            );
          });
        const idle = async () => {
          assert.equal(await start.getAttribute('aria-busy'), 'false');
          assert.equal(await cancel.count(), 0);
          assert.ok(await video.evaluate((v) => v.paused && !v.hasAttribute('src')));
        };
        const stop = async () => {
          await activate(cancel);
          await idle();
          assert.ok(await start.evaluate((el) => document.activeElement === el));
          assert.equal(releases.length, 1);
          releases.shift()();
        };
        assert.deepEqual(calls, []);
        await pending(start, compact.url, mb(compact.file[1]));
        await stop();
        mode = 'corrupt';
        await activate(start);
        await start.getByText(en ? 'Try again' : 'Skúsiť znova').waitFor();
        await idle();
        mode = 'play';
        await activate(start);
        await played();
        assert.equal(
          await video.evaluate(
            (v) => [...v.textTracks].find((k) => k.mode === 'showing')?.language,
          ),
          en ? 'en' : 'sk',
        );
        await video.evaluate((v) => {
          v.pause();
          v.currentTime = 16;
        });
        mode = 'hold';
        await pending(quality, full, mb(originals[name][1]));
        // The smaller-version control remains usable during a slow transfer.
        await activate(quality);
        releases.shift()();
        await played();
        assert.ok(await video.evaluate((v) => v.currentTime >= 15.94));
        assert.deepEqual(calls, ['small', 'small', 'small', 'full']);
        await video.evaluate((v) => {
          v.pause();
          v.currentTime = 20;
        });
        await pending(quality, full, mb(originals[name][1]));
        await stop();
        assert.match(await start.innerText(), en ? /Resume at 0:20/ : /Pokračovať od 0:20/);
        assert.ok(
          await start.evaluate((button) => {
            const frame = button.getBoundingClientRect();
            const label = button.querySelector('span').getBoundingClientRect();
            return label.bottom <= frame.bottom - frame.height * 0.25;
          }),
          'The resume control must leave room for captions',
        );
        mode = 'play';
        await activate(start);
        await played();
        const after = await video.evaluate((v) => ({
          time: v.currentTime,
          focused: document.activeElement === v,
          language: [...v.textTracks].find((t) => t.mode === 'showing')?.language,
        }));
        assert.ok(after.time >= 19.94 && after.time < 22);
        assert.equal(after.focused, true);
        assert.equal(after.language, en ? 'en' : 'sk');
        assert.deepEqual(calls, ['small', 'small', 'small', 'full', 'full']);
        assert.deepEqual(errors, []);
      } finally {
        releases.forEach((done) => done());
        await page.close();
      }
    },
  );
}
