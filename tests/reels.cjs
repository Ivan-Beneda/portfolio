// Read-only walkthrough of the homepage film. No accounts or score submissions.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const test = require('node:test');
const path = require('node:path'),
  fs = require('node:fs/promises');
const root = (process.env.QA_BASE || 'http://127.0.0.1:8793/').replace(/\/$/, '') + '/';
const snaps = process.env.FILM_SHOTS;
const chapters = [
  'amber-circuit',
  'atlas-forge',
  'numerion',
  'minitrnava-lab',
  'sachta',
  'montio-workflow',
  'vyjazd',
  'rezia',
  'skyweave',
  'copperwake',
];
const starts = [0, 6, 12, 18, 24, 30, 36, 42, 48, 52];
let b;
test.before(async () => {
  b = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
  if (snaps) await fs.mkdir(snaps, { recursive: true });
});
test.after(async () => b?.close());
async function save(p, key) {
  if (!snaps) return;
  const name = path.join(snaps, key + '.png'),
    data = await p.screenshot();
  await fs.writeFile(name, data, { flag: 'wx' });
  assert.ok((await fs.readFile(name)).equals(data));
}
for (const [width, height, en] of [
  [1440, 940, false],
  [390, 844, true],
  [320, 640, false],
  [844, 390, true],
]) {
  test('Portfolio reel · ' + width + ' px · ' + (en ? 'EN' : 'SK'), async (t) => {
    const touch = width < 1000,
      p = await b.newPage({
        viewport: { width, height },
        hasTouch: touch,
        isMobile: touch,
        reducedMotion: 'reduce',
      });
    t.after(() => p.close());
    p.setDefaultTimeout(28000);
    const x = [],
      requests = [];
    p.on('pageerror', (e) => x.push(e.message));
    p.on('request', (req) => {
      if (req.url().endsWith('/showreel.mp4')) requests.push(req.method());
    });
    await p.goto(root + (en ? '?lang=en' : ''), { waitUntil: 'domcontentloaded' });
    await p.locator('[data-ready=yes]').waitFor();
    await p.evaluate(() => document.fonts.ready);
    await save(p, 'home-' + width);
    const launch = p.getByRole('button', {
      name: en ? 'Showreel · 60s' : 'Video · 60 s',
      exact: true,
    });
    assert.equal(requests.length, 0);
    const act = async (target) => (touch ? target.tap() : target.press('Enter'));
    await act(launch);
    const dialog = p.locator('dialog.reel[open]'),
      film = dialog.locator('video');
    await p.waitForFunction(() => {
      const v = document.querySelector('dialog[open] video');
      return v && v.readyState >= 2 && !v.paused;
    });
    assert.deepEqual(
      await film.evaluate((v) => [v.videoWidth, v.videoHeight, Math.round(v.duration)]),
      [1280, 800, 60],
    );
    assert.deepEqual(requests, ['GET']);
    await film.evaluate((v) => {
      v.pause();
      for (let t of v.textTracks)
        t.mode = t.language === document.documentElement.lang ? 'showing' : 'hidden';
    });
    await p.waitForFunction(() =>
      [...document.querySelector('dialog[open] video').textTracks].every(
        (t) => t.cues?.length === 19,
      ),
    );
    const links = dialog.locator('.reelScene a');
    await act(dialog.locator('summary'));
    assert.equal(await links.count(), 10);
    const geometry = () =>
      dialog.evaluate((d) => {
        const rows = [...d.querySelectorAll('.reelScene button,.reelScene a')];
        return {
          extra: d.scrollWidth - d.clientWidth,
          page: document.documentElement.scrollWidth - innerWidth,
          targets: rows.filter((n) => {
            const r = n.getBoundingClientRect();
            return r.width < 44 || r.height < 44;
          }).length,
        };
      });
    const result = await geometry();
    assert.ok(
      result.extra <= 1 && result.page <= 1 && result.targets === 0,
      JSON.stringify(result),
    );
    for (let i = 0; i < chapters.length; i++) {
      const u = new URL(await links.nth(i).getAttribute('href'), root);
      assert.equal(u.searchParams.get('p'), chapters[i]);
      assert.equal(u.searchParams.get('lang') === 'en', en);
      assert.ok((await links.nth(i).getAttribute('aria-label')).trim().length > 12);
    }
    await links.last().scrollIntoViewIfNeeded();
    await save(p, 'chapters-' + width);
    for (const i of [9, 1, 7, 5, 4, 0, 2, 6, 3, 8]) {
      const target = dialog.locator('.reelScene button').nth(i);
      await act(target);
      await p.waitForFunction((time) => {
        const v = document.querySelector('dialog[open] video');
        return (
          !v.paused && !v.seeking && v.currentTime >= time - 0.05 && v.currentTime < time + 2.7
        );
      }, starts[i]);
      await film.evaluate((v) => v.pause());
      const rect = await film.boundingBox();
      assert.ok(rect.y >= -1 && rect.y + rect.height <= height + 1, JSON.stringify(rect));
      if (i === 7) await save(p, 'playing-' + width);
    }
    assert.equal(requests.length, 1);
    if (touch)
      await dialog.getByRole('button', { name: en ? 'Close' : 'Zavrieť', exact: true }).tap();
    else await p.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    if (!touch) assert.ok(await launch.evaluate((n) => n === document.activeElement));
    assert.deepEqual(x, []);
    await p.goto(root + 'studio/' + (en ? 'en/' : ''), { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.locator('.stage .launch').waitFor();
    await save(p, 'studio-' + width);
    assert.equal(await p.locator('button.chapter').count(), 8);
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  });
}
