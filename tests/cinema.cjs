// Optional browser QA. The playback pass reads the real film files from the site
// and its pinned GitHub releases. No game iframe or write endpoint is opened.
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium } = require('playwright');
const { collection } = require('../lib/projects.js');
const { filmPath, programme, timecode } = require('../lib/collection-media.js');
const root = (process.env.QA_BASE || 'http://127.0.0.1:8793/').replace(/\/$/, '');
const list = (en) => {
  const t = (a, b) => (en ? b : a);
  return programme(collection(t), t);
};
const titleCount = list(false).filter((a) => a.primary).length;
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => {
  await browser?.close();
});
async function open(t, width, height) {
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: width <= 420,
    hasTouch: width <= 420,
    reducedMotion: 'reduce',
  });
  t.after(() => page.close());
  page.setDefaultTimeout(28000);
  const errors = [],
    movies = [],
    games = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (url.pathname.endsWith('.mp4')) movies.push(url.pathname);
    if (url.pathname.startsWith('/play/')) games.push(url.pathname);
  });
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push([r.status(), new URL(r.url()).pathname.slice(0, 55)]);
  });
  const visit = async (id, en = false) => {
    const response = await page.goto(root + filmPath(id, en), { waitUntil: 'domcontentloaded' });
    assert.equal(response.status(), 200);
    await page.locator('[data-ready=yes]').waitFor();
    await page.evaluate(() => document.fonts.ready);
  };
  return { page, errors, movies, games, visit };
}
for (const [width, height, en] of [
  [1440, 940, false],
  [390, 844, true],
  [320, 720, false],
]) {
  test('Film links, cuts, filters, keyboard and orientation at ' + width, async (t) => {
    const { page: p, visit, movies, games, errors } = await open(t, width, height);
    const act = async (node) => (width < 500 ? node.tap() : node.press('Enter'));
    await visit('copperwake-whale', en);
    assert.equal(await p.locator('.cutList a').count(), titleCount);
    assert.equal(await p.locator('.cutTakes a').count(), 4);
    assert.equal(
      await p.locator('.cutTakes a[aria-current=true]').getAttribute('href'),
      filmPath('copperwake-whale', en),
    );
    assert.equal(
      await p.locator('#site-nav [data-active=true]').getAttribute('href'),
      filmPath('copperwake-whale', en),
    );
    assert.equal(
      await p.locator('meta[property="og:url"]').getAttribute('content'),
      'https://ivan-beneda.vezen.chatgpt.site' + filmPath('copperwake-whale', en),
    );
    assert.match(await p.title(), /Copperwake/);
    const oldHistory = await p.evaluate(() => history.length);
    await act(p.locator('.cutTakes a').last());
    await p.waitForURL(/watch=copperwake-skies/);
    assert.match(await p.locator('h1').innerText(), /spoiler|prezrádza/);
    assert.equal(
      new URL(await p.locator('video').getAttribute('poster'), root).pathname,
      '/copperwake-skies.webp',
    );
    const bar = p.locator('.cinemaFilter button');
    await act(bar.last());
    const apps = list(en).filter((item) => item.primary && item.p.type !== 1);
    assert.equal(await p.locator('.cutList a').count(), apps.length);
    assert.match(await p.locator('h1').innerText(), /Copperwake/);
    await act(p.locator('.cutSteps a').last());
    await p.waitForURL(root + filmPath(apps[0].id, en));
    await act(p.locator('.cutSteps a').first());
    await p.waitForURL(root + filmPath(apps.at(-1).id, en));
    await act(bar.first());
    const first = p.locator('.cutList a').first();
    await first.focus();
    await p.keyboard.press('End');
    assert(
      await p
        .locator('.cutList a')
        .last()
        .evaluate((n) => document.activeElement === n),
    );
    await p.keyboard.press('Home');
    await p.keyboard.press('ArrowDown');
    const second = p.locator('.cutList a').nth(1);
    assert(await second.evaluate((n) => document.activeElement === n));
    await p.keyboard.press('ArrowUp');
    assert(await first.evaluate((n) => document.activeElement === n));
    await act(second);
    await p.waitForFunction(() => document.activeElement.matches('.cutStage'));
    assert.equal(await p.evaluate(() => history.length), oldHistory);
    const selected = new URL(p.url()).searchParams.get('watch');
    assert.equal(await p.locator('.lang').getAttribute('href'), filmPath(selected, !en));
    await act(p.locator('.lang'));
    await p.waitForURL(root + filmPath(selected, !en));
    await p.locator('[data-ready=yes]').waitFor();
    assert.equal(await p.locator('html').getAttribute('lang'), en ? 'sk' : 'en');
    for (const [w, h] of [
      [320, 680],
      [359, 695],
      [390, 844],
      [560, 860],
      [680, 815],
      [681, 840],
      [720, 900],
      [844, 390],
      [945, 600],
      [960, 680],
      [1024, 768],
      [1280, 720],
      [1536, 900],
      [1920, 1080],
    ]) {
      await p.setViewportSize({ width: w, height: h });
      const issues = await p.evaluate(() => {
        const failures = [];
        const rect = (e) => e.getBoundingClientRect();
        const top = rect(document.querySelector('#site-nav'));
        if (document.documentElement.scrollWidth > innerWidth) failures.push('page');
        if (
          top.height &&
          (top.left < rect(document.querySelector('.logo')).right - 1 ||
            top.right > rect(document.querySelector('.topTools')).left + 1)
        )
          failures.push('header');
        for (const n of document.querySelectorAll(
          'h1,h2,.cinema button,.cinema a,#site-nav a,.logo',
        )) {
          const r = rect(n);
          if (r.width < 2 || r.height < 2) continue;
          if (r.left < -0.75 || r.right > innerWidth + 0.75 || n.scrollWidth > n.clientWidth + 3)
            failures.push(n.className || n.textContent);
        }
        return failures;
      });
      assert.deepEqual(issues, [], w + ' ' + JSON.stringify(issues));
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(movies, []);
    assert.deepEqual(games, []);
  });
}
test('A selection change cancels a download and leaves the next title paused', async (t) => {
  const { page: p, visit, errors, games } = await open(t, 1366, 800);
  let release;
  const gate = new Promise((r) => (release = r));
  const movie = '**/copperwake-whale.mp4';
  await p.route(movie, async (route) => {
    await gate;
    await route.abort().catch(() => {});
  });
  await visit('copperwake-whale');
  const seen = p.waitForRequest(movie);
  await p.locator('.filmStart').click();
  await seen;
  await p.locator('.cutSteps a').last().click();
  await p.waitForFunction(() => !location.search.includes('copperwake'));
  release();
  await p.waitForTimeout(100);
  assert(await p.locator('video').evaluate((n) => n.paused));
  assert.equal(await p.locator('.filmStart').getAttribute('aria-busy'), 'false');
  assert.deepEqual(games, []);
  assert.deepEqual(errors, []);
});
if (process.env.CINEMA_ALL === '1')
  test('Every recording plays with its real duration, selected captions and a working seek bar', async (t) => {
    const { page: p, visit, movies, games, errors } = await open(t, 1280, 880);
    const films = list(false),
      english = list(true);
    for (const [i, row] of films.entries()) {
      const en = i % 2 === 1,
        expected = en ? english[i] : row;
      const before = movies.length;
      await visit(row.id, en);
      const fill = p.locator('.cutStage video');
      const title = await p.locator('#film-title').textContent();
      assert(title.includes(expected.title), title);
      assert.equal(await p.locator('.cutMeta time').innerText(), timecode(row.length));
      assert.equal(
        await p.locator('.cutActions a.primary').getAttribute('href'),
        '/?p=' +
          row.p.id +
          (en ? '&lang=en' : '') +
          ({
            'frame-pacing': '&study=medznik',
            'frame-saving': '&study=checkpoint',
          }[row.id] || ''),
        row.id,
      );
      assert.equal(movies.length, before, row.id);
      await p.locator('.filmStart').press('Enter');
      try {
        await p.waitForFunction(
          () => {
            const v = document.querySelector('video');
            return (
              v?.currentTime > 0.08 &&
              v.seekable.length > 0 &&
              [...v.textTracks].some((t) => t.mode === 'showing' && t.cues?.length)
            );
          },
          null,
          { timeout: 65000 },
        );
      } catch (e) {
        throw Error(
          row.id + ' did not start or show captions. ' + JSON.stringify(errors.slice(-2)),
        );
      }
      const data = await fill.evaluate((n) => {
        n.pause();
        const track = [...n.textTracks].find((t) => t.mode === 'showing');
        const cue = track.cues[Math.floor(track.cues.length / 2)];
        n.currentTime = (cue.startTime + cue.endTime) / 2;
        return [Math.round(n.duration), track.language, n.videoWidth, n.controls];
      });
      assert.equal(data[0], row.length, row.id);
      assert.equal(data[1], en ? 'en' : 'sk', row.id);
      assert(data[2] >= 480 && data[3], row.id);
      await p.waitForFunction(() => {
        const n = document.querySelector('video');
        return (
          !n.seeking && [...n.textTracks].some((t) => t.mode === 'showing' && t.activeCues?.length)
        );
      });
      assert.equal(movies.length, before + 1, row.id + ' single download');
    }
    assert.deepEqual(games, []);
    assert.deepEqual(errors, []);
  });
