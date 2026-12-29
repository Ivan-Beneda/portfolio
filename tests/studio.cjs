// Run with CHANNEL=msedge or an installed Playwright browser.
// STUDIO_OFFLINE_ROOT points to an unpacked screening bundle.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs/promises');
const crypto = require('node:crypto');
const offline = process.env.STUDIO_OFFLINE_ROOT;
const home = offline
  ? pathToFileURL(path.resolve(offline)).href + '/'
  : (process.env.QA_BASE || 'http://127.0.0.1:' + (Number(process.env.PORT) || 5173)).replace(
      /\/$/,
      '',
    ) + '/';
const chapters = [
  'copperwake',
  'tideglass',
  'vetrisko',
  'snowline-47',
  'medznik',
  'priehrada',
  'bellwood',
  'amber-circuit',
];
const starts = [0, 6, 12, 18, 24, 30, 36, 40];
const hash = (b) => crypto.createHash('sha256').update(b).digest('hex');
const entry = (lang) =>
  home +
  (offline ? (lang === 'en' ? 'en.html' : 'index.html') : 'studio/' + (lang === 'en' ? 'en/' : ''));
const origin = new URL(home).origin;

(async () => {
  const b = await chromium.launch({ channel: process.env.CHANNEL, headless: true });
  const problems = [];
  try {
    for (const lang of ['sk', 'en']) {
      const touch = lang === 'en',
        width = touch ? 390 : 1440;
      const p = await b.newPage({
        viewport: { width, height: touch ? 800 : 900 },
        isMobile: touch,
        hasTouch: touch,
        reducedMotion: 'reduce',
      });
      const requests = [];
      p.setDefaultTimeout(45000);
      p.on('request', (r) => {
        if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== origin)
          problems.push('external request');
        if (r.url().includes('.mp4')) requests.push(r.url());
      });
      p.on('pageerror', (e) => problems.push(e.message));
      p.on('response', (r) => {
        if (r.status() >= 400) problems.push([r.status(), new URL(r.url()).pathname]);
      });
      const film = p.locator('video');
      const rows = p.locator('.list button.chapter');
      await p.goto(entry(lang), { waitUntil: 'load' });
      await p.locator('.launch').waitFor();
      await p.evaluate(() => document.fonts.ready);
      const artwork = await film.evaluate(async (video) => {
        const image = new Image();
        image.src = video.poster;
        await image.decode();
        const button = document.querySelector('.launch');
        const fit = getComputedStyle(video).objectFit;
        return [
          image.naturalWidth,
          image.naturalHeight,
          fit,
          video.getBoundingClientRect().bottom <= button.getBoundingClientRect().top + 1,
          button.getBoundingClientRect().height >= 44,
        ];
      });
      assert.deepEqual(artwork, [1200, 675, 'contain', true, true]);
      assert.equal(await p.locator('html').getAttribute('lang'), lang);
      assert.equal(await rows.count(), chapters.length);
      const open = p.locator('a.open');
      const play = async (index) => {
        await p.waitForFunction((t) => {
          const v = document.querySelector('video');
          return (
            !v.paused &&
            v.readyState >= 2 &&
            v.currentTime >= t &&
            v.currentTime < t + 3 &&
            !v.seeking
          );
        }, starts[index]);
        assert.equal(await rows.nth(index).getAttribute('aria-current'), 'true');
        assert.equal(
          new URL(await open.getAttribute('href')).searchParams.get('p'),
          chapters[index],
        );
        assert.equal(await p.locator('.status').textContent(), '');
        assert.equal(await film.evaluate((v) => v.controls), true);
      };
      assert.equal(requests.length, 0);
      if (touch) {
        await rows.last().tap();
        await play(chapters.length - 1);
        const box = await film.boundingBox();
        assert(box.y >= -1 && box.y + box.height < 801);
      } else {
        await film.click();
        await play(0);
      }
      const metrics = await film.evaluate((v) => [v.duration, v.videoWidth, v.videoHeight]);
      assert(Math.abs(metrics[0] - 48) < 0.05);
      assert.deepEqual(metrics.slice(1), touch && !offline ? [960, 600] : [1280, 800]);
      if (!offline) {
        assert.equal(requests.length, 1);
        assert.equal(requests[0].endsWith('compact.mp4'), touch);
      }
      await film.evaluate((v) => {
        v.pause();
        for (const t of v.textTracks) t.mode = 'hidden';
      });
      await p.waitForFunction(() =>
        [...document.querySelector('video').textTracks].every((t) => t.cues?.length === 16),
      );
      const captions = await film.evaluate((v) =>
        [...v.textTracks].map((t) => [t.language, t.cues.length]),
      );
      assert.deepEqual(captions, [
        [lang, 16],
        [lang === 'sk' ? 'en' : 'sk', 16],
      ]);
      for (const i of [1, 6, 4, 7, 0, 3, 5, 2]) {
        if (touch) await rows.nth(i).tap();
        else await rows.nth(i).press('Enter');
        await play(i);
        await film.evaluate((v) => v.pause());
      }
      await film.evaluate((v) => {
        v.currentTime = 6.4;
      });
      await p.waitForFunction(() => document.querySelector('a.open').href.includes('p=tideglass'));
      if (!touch) {
        await p.evaluate(() => {
          const a = document.querySelectorAll('button.chapter');
          for (const i of [6, 4, 0, 1, 3]) a[i].click();
        });
        await play(3);
        await film.evaluate((v) => v.pause());
        if (!offline) {
          const [file] = await Promise.all([
            p.waitForEvent('download'),
            p.locator('.download').click(),
          ]);
          const data = await fs.readFile(await file.path());
          const original = await fs.readFile('public/studio/ivan-beneda-games.mp4');
          assert.equal(hash(data), hash(original));
        }
      }
      await p.locator('summary').click();
      assert.equal(await p.locator('details[open] li a').count(), chapters.length);
      await p.locator('.lang').click();
      const next = lang === 'sk' ? 'en' : 'sk';
      await p.locator('html[lang=' + next + '] .launch').waitFor();
      await p.locator('.launch').click();
      await play(0);
      await film.evaluate((v) => {
        v.pause();
        v.currentTime = 47.74;
        return v.play();
      });
      await p.waitForFunction(() => document.querySelector('video').ended);
      assert.equal(await rows.last().getAttribute('aria-current'), 'true');
      await p.close();
      console.log(
        lang,
        width,
        'all eight chapters, direct seek, captions, replay and language switch passed',
      );
    }
    if (!offline && !process.env.QA_BASE) {
      // No network manipulation against the published site. Check retries and a
      // switch of chapter mid-download on the local copy.
      const retry = await b.newPage({ viewport: { width: 390, height: 770 }, hasTouch: true });
      retry.setDefaultTimeout(20000);
      let count = 0,
        resolve;
      const hold = new Promise((r) => (resolve = r));
      await retry.route('**/studio/compact.mp4', async (route) => {
        count++;
        if (count === 1) return route.fulfill({ status: 503, body: 'Unavailable' });
        await hold;
        return route.continue();
      });
      await retry.goto(entry('sk'), { waitUntil: 'load' });
      await retry.locator('.launch').click();
      await retry.locator('.status:not(:empty)').waitFor();
      await retry.waitForFunction(() =>
        document.querySelector('.status').textContent.includes('nepodarilo'),
      );
      await retry.locator('button.chapter').last().click();
      await retry.locator('button.chapter').nth(1).click();
      resolve();
      await retry.waitForFunction(() => {
        const v = document.querySelector('video');
        return v.currentTime >= 6 && v.currentTime < 9 && !v.paused;
      });
      assert.equal(count, 2);
      assert.equal(await retry.locator('.now h2').textContent(), 'Tideglass');
      await retry.close();
      console.log('Retry after a rejected download and rapid chapter selection passed');
    }
    const doc = await b.newPage({ javaScriptEnabled: false });
    await doc.goto(entry('sk'), { waitUntil: 'load' });
    assert.equal(await doc.locator('.list a.chapter').count(), chapters.length);
    assert.equal(await doc.locator('video[controls]').count(), 1);
    assert.equal(await doc.locator('h1').innerText(), 'Osem hier za 48 sekúnd');
    assert.deepEqual(problems, []);
    console.log('Native controls and project links work without JavaScript');
  } finally {
    await b.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
