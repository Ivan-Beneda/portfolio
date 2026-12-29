// Check the routes a reviewer uses before opening a game or the full film shelf.
const { chromium } = require('playwright');
const test = require('node:test');
const assert = require('node:assert/strict');
const base = new URL(process.env.QA_BASE || 'http://127.0.0.1:5173/');
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => browser?.close());

async function visit(t, path, width, motion = 'reduce') {
  const page = await browser.newPage({
    viewport: { width, height: width < 700 ? 844 : 900 },
    hasTouch: width < 700,
    isMobile: width < 700,
    reducedMotion: motion,
  });
  page.setDefaultTimeout(25000);
  const errors = [],
    files = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (req) => {
    const u = new URL(req.url());
    if (u.origin === base.origin && /\.(webp|mp4|vtt)$/.test(u.pathname)) files.push(u.pathname);
  });
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  const response = await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded' });
  assert.equal(response.status(), 200);
  await page.locator('[data-ready=yes]').waitFor();
  await page.evaluate(() => document.fonts.ready);
  return { page, files };
}

for (const [en, w] of [
  [false, 1440],
  [true, 390],
  [false, 320],
  [true, 288],
]) {
  test(
    'Films, builds, project credits and the route back to the studio selection · ' +
      w +
      (en ? ' EN' : ' SK'),
    async (t) => {
      const path = (en ? '?lang=en&' : '?') + 'view=gamedev#projekty';
      const { page: p } = await visit(t, path, w);
      const notes = p.locator('.studioNotes article');
      const href = (selector) => p.locator(selector).getAttribute('href');
      assert.equal(await notes.count(), 2);
      assert.ok(
        await p.locator('.studioPlay img').evaluate(async (img) => {
          await img.decode();
          return img.naturalWidth === 1200;
        }),
      );
      assert.equal(await href('.studioPlay'), en ? '/studio/en/' : '/studio/');
      const title = en
        ? 'Ivan Beneda 8 games · 48s Open game reel'
        : 'Ivan Beneda 8 hier · 48 s Otvoriť zostrih';
      assert.equal(await p.getByRole('link', { name: title, exact: true }).count(), 1);
      assert.deepEqual(
        await p
          .locator('.studioGroup')
          .evaluateAll((gs) => gs.map((g) => g.querySelectorAll('a.project').length)),
        [3, 12, 7],
      );
      assert.equal(await p.locator('.studioGroup [data-slug="amber-circuit"]').count(), 1);
      assert.match(
        await p.locator('[data-slug="numerion"] .cardCapture').innerText(),
        en ? /Star Atlas/ : /Hviezdny atlas/,
      );
      assert.match(
        await p.locator('[data-slug="clockwork"] .cardCapture').innerText(),
        /SWITCHBOARD 07/,
      );
      for (const id of ['medznik', 'vetrisko']) {
        const area = notes.filter({ has: p.locator('[data-sample="' + id + '"]') });
        const code = 'https://github.com/Ivan-Beneda/' + id;
        const film = id === 'vetrisko' ? 'vetrisko-light' : en ? 'medznik-en' : 'medznik';
        assert.equal(
          await area
            .locator('a[href^="https://github.com/"][href$="/' + id + '"]')
            .getAttribute('href'),
          code,
        );
        assert.equal(
          await area.locator('a[href*="watch="]').getAttribute('href'),
          '/?watch=' + film + (en ? '&lang=en' : ''),
        );
        const build = await area.locator('.sampleBuild').getAttribute('href');
        if (id === 'medznik') assert.equal(build, code + '/releases/latest');
        else assert.equal(new URL(build, base).searchParams.get('p'), id);
      }
      const study = new URL(await href('.sampleStudy'), base);
      assert.equal(study.searchParams.get('study'), 'medznik');
      assert.equal(study.searchParams.get('p'), 'frame');
      const sizes = await p.evaluate(() => {
        const pos = (selector) =>
          Math.round(document.querySelector(selector).getBoundingClientRect().bottom);
        return {
          vw: innerWidth,
          width: document.documentElement.scrollWidth,
          first: pos('.studioNotes article:first-child .sampleBuild'),
          second: pos('.studioNotes article:last-of-type .sampleBuild'),
          links: [...document.querySelectorAll('.studioLinks a')]
            .filter(
              (a) => a.scrollWidth > a.clientWidth + 1 && getComputedStyle(a).display !== 'inline',
            )
            .map((a) => a.textContent.slice(0, 40)),
        };
      });
      t.diagnostic(JSON.stringify(sizes));
      assert.equal(sizes.vw, sizes.width);
      assert.deepEqual(sizes.links, []);
      if (w >= 390) assert.ok(sizes.second <= 844 && sizes.first <= 720);
      const med = p.locator('[data-sample="medznik"]');
      if (w < 700) await med.tap();
      else await med.press('Enter');
      await p.locator('.detailHeading .windowsRelease').waitFor();
      assert.equal(
        await href('.windowsRelease'),
        'https://github.com/Ivan-Beneda/medznik/releases/latest',
      );
      assert.match(await p.locator('.releaseSource').innerText(), /GitHub/);
      await p.locator('[data-ready=yes]').waitFor();
      await p.locator('.returnLink').press('Enter');
      await p.waitForFunction(() => document.activeElement?.dataset.sample === 'medznik');
      assert.equal(p.url(), new URL(path, base).href);
    },
  );
}

for (const en of [true, false]) {
  test(
    'Closed reel stays idle, then loads both tracks on demand · ' + (en ? 'EN' : 'SK'),
    async (t) => {
      const { page: p, files } = await visit(t, en ? '?lang=en' : '', en ? 390 : 1440);
      const reel = p.locator('dialog.reel:has(#reel-heading)');
      assert.equal(await reel.locator('video').getAttribute('poster'), null);
      assert.equal(await reel.locator('track').count(), 0);
      assert.deepEqual(
        files.filter((f) => f.startsWith('/showreel') || f.startsWith('/Trnky')),
        [],
      );
      const btn = p.getByRole('button', {
        name: en ? 'Showreel · 60s' : 'Video · 60 s',
        exact: true,
      });
      await btn.click();
      await p.waitForFunction(() =>
        [...document.querySelectorAll('dialog[open] video')].some(
          (v) => v.currentTime > 0 && !v.paused,
        ),
      );
      assert.deepEqual(
        await reel.locator('track').evaluateAll((ts) => ts.map((a) => [a.srclang, a.kind])),
        [
          ['sk', 'captions'],
          ['en', 'captions'],
        ],
      );
      assert.ok(files.includes('/showreel.mp4'));
      assert.equal(await reel.locator('video').getAttribute('poster'), '/showreel.webp');
      if (en)
        await p.waitForFunction(() =>
          [...document.querySelector('dialog[open] video').textTracks].some(
            (t) => t.mode === 'showing' && t.language === 'en' && t.cues?.length >= 10,
          ),
        );
      await p.keyboard.press('Escape');
      await reel.waitFor({ state: 'hidden' });
      await p.waitForFunction(() => document.querySelector('dialog.reel video').paused);
      await btn.click();
      await p.waitForFunction(() =>
        [...document.querySelectorAll('dialog[open] video')].some(
          (v) => v.currentTime > 0 && !v.paused,
        ),
      );
      assert.equal(await reel.locator('track').count(), 2);
    },
  );
}

test('Moving across a card, reduced motion and flash warnings do not start an automatic film', async (t) => {
  const { page: p, files } = await visit(t, '?view=gamedev#projekty', 1440, 'no-preference');
  const card = (id) => p.locator('.project[data-slug="' + id + '"]');
  const noFilm = (id) => assert.ok(!files.some((s) => s.includes(id) && s.endsWith('.mp4')), id);
  await card('vetrisko').scrollIntoViewIfNeeded();
  await card('vetrisko').hover();
  await p.mouse.move(2, 2);
  await p.waitForTimeout(475);
  noFilm('vetrisko');
  for (const id of ['protisvit', 'sachta']) {
    await card(id).hover();
    await p.waitForTimeout(450);
    noFilm(id);
  }
  await card('vetrisko').hover();
  await card('vetrisko').locator('video.visible').waitFor();
  assert.ok(files.includes('/vetrisko-light-loop.mp4'));
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await card('vetrisko').locator('video.visible').waitFor({ state: 'detached' });
  await card('medznik').hover();
  await p.waitForTimeout(475);
  noFilm('medznik');
  for (const film of ['sachta', 'protisvit', 'protisvit-en']) {
    await p.goto(new URL('?watch=' + film + '&lang=en', base).href, {
      waitUntil: 'domcontentloaded',
    });
    await p.locator('[data-ready=yes]').waitFor();
    await p.locator('.flashNotice').waitFor();
    assert.match(await p.locator('.flashNotice').textContent(), /flashes/);
    assert.ok(await p.locator('.filmStart').isVisible());
  }
});

test('Four game previews keep English on hover and point to English high-density sources', async (t) => {
  const { page: p } = await visit(t, '?lang=en&view=gamedev#projekty', 1440, 'no-preference');
  for (const [id, file] of [
    ['priehrada', '/screens/priehrada-en/mail-drum.webp'],
    ['copperwake', '/copperwake-en.webp'],
    ['medznik', '/medznik-en.webp'],
    ['vetrisko', '/screens/vetrisko-en/light-cover.webp'],
  ]) {
    const card = p.locator('.project[data-slug="' + id + '"]');
    const img = card.locator('picture img');
    await card.scrollIntoViewIfNeeded();
    await img.evaluate((el) => el.decode());
    assert.equal(await img.getAttribute('src'), '/cards/' + id + '-en.webp');
    assert.equal(await card.locator('source').getAttribute('srcset'), file);
    await card.hover();
    const movie = card.locator('video.visible');
    await movie.waitFor();
    assert.equal(await movie.getAttribute('src'), '/' + id + '-en-loop.mp4');
    const playing = await movie.evaluate((v) => [!v.paused, v.muted, v.videoWidth > 0]);
    assert.deepEqual(playing, [true, true, true]);
    await p.mouse.move(2, 2);
    await movie.waitFor({ state: 'detached' });
  }
  await p.locator('.project[data-slug="copperwake"]').click();
  await p.locator('.routeFilms button[aria-pressed=true]').waitFor();
  assert.match(await p.locator('.routeFilms button[aria-pressed=true]').innerText(), /All lights/);
});
