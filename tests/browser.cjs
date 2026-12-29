// Run only against an isolated local preview with the migration applied.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const base = 'http://127.0.0.1:' + (Number(process.env.PORT) || 5173);
const issues = [];
// Slow CI runners may share a GPU with the native builds.
const factor = Math.min(12, Math.max(1, Number(process.env.TEST_TIMEOUT_FACTOR) || 1));
async function earlyFrame(browser, url, slug = 'ink-trail') {
  const page = await browser.newPage({
    viewport: { width: 390, height: 860 },
    isMobile: true,
    hasTouch: true,
  });
  page.setDefaultTimeout(10500 * factor);
  let resume;
  const paused = new Promise((r) => (resume = r));
  await page.route('**/*', async (route) => {
    const request = route.request();
    if (request.resourceType() === 'script' && request.frame() === page.mainFrame()) await paused;
    return route.continue();
  });
  try {
    await page.goto(url + '/?p=' + slug + '&lang=en', { waitUntil: 'commit' });
    const frame = page.frameLocator('.labStage iframe');
    await frame.locator('body[data-ready=true]').waitFor();
    await page.waitForFunction(
      () => document.querySelector('.labStage iframe').contentDocument.readyState === 'complete',
    );
    assert.equal(await page.locator('[data-ready=yes]').count(), 0);
    await page.waitForTimeout(100);
    resume();
    await page.locator('[data-ready=yes]').waitFor();
    const measure = () =>
      page
        .locator('.labStage iframe')
        .evaluate((f) => [
          f.getBoundingClientRect().height,
          f.contentDocument.querySelector('#app').getBoundingClientRect().height,
        ]);
    const match = async () => {
      await page
        .waitForFunction(
          () => {
            const f = document.querySelector('.labStage iframe');
            return (
              Math.abs(
                f.getBoundingClientRect().height -
                  f.contentDocument.querySelector('#app').getBoundingClientRect().height,
              ) < 2
            );
          },
          null,
          { timeout: 3500 * factor },
        )
        .catch(() => {});
      const [a, b] = await measure();
      assert.ok(Math.abs(a - b) < 2, slug + ' parent ' + a + ' child ' + b);
      return a;
    };
    const large = await match();
    if (slug === 'ink-trail') {
      await frame.locator('#play').click();
      await page.waitForFunction(
        (h) =>
          document
            .querySelector('.labStage iframe')
            .contentDocument.querySelector('#app')
            .getBoundingClientRect().height <
          h - 50,
        large,
      );
      assert.ok((await match()) < large);
    }
    console.log(slug, 'initial frame loaded before hydration and stayed in sync');
  } finally {
    resume();
    await page.close();
  }
}
(async () => {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.CHANNEL ? { channel: process.env.CHANNEL } : {}),
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 840 },
      reducedMotion: 'reduce',
    });
    page.setDefaultTimeout(7500 * factor);
    page.on('pageerror', (e) => issues.push(e.message));
    page.on('response', (r) => {
      if (r.status() >= 400) issues.push([r.status(), r.url()]);
    });
    const go = async (path) => {
      const r = await page.goto(base + '/' + path, { waitUntil: 'domcontentloaded' });
      assert.equal(r.status(), 200, path);
      await page.locator('[data-ready=yes]').waitFor();
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
        true,
        path,
      );
    };
    const click = (label) => page.getByRole('button', { name: label, exact: true }).click();
    const expectText = async (locator, part) => {
      await locator.filter({ hasText: part }).first().waitFor({ state: 'visible' });
    };
    const download = async (label) => {
      const [file] = await Promise.all([page.waitForEvent('download'), click(label)]);
      const bytes = await fs.readFile(await file.path());
      return bytes;
    };
    async function checkPortfolio(lang) {
      const expected = ['Portfolio', 'Apps', 'Trnava'].map(
        (kind) => '/Ivan-Beneda-' + kind + '-' + lang + '.pdf',
      );
      const files = await page
        .locator('.about a[type="application/pdf"]')
        .evaluateAll((els) => els.map((e) => e.getAttribute('href')));
      assert.deepEqual(files, expected);
      for (const file of files) {
        const response = await page.request.get(base + file);
        assert.equal(response.status(), 200);
        assert.match(response.headers()['content-type'], /^application\/pdf/);
        assert.equal((await response.body()).toString('ascii', 0, 5), '%PDF-');
      }
    }
    await earlyFrame(browser, base);
    await go('');
    await checkPortfolio('sk');
    await click('Video · 60 s');
    await page.locator('dialog[open] video').waitFor();
    await page.waitForFunction(() => document.querySelector('dialog[open] video')?.readyState >= 2);
    const show = page.locator('dialog[open] video');
    assert.ok(Math.abs((await show.evaluate((v) => v.duration)) - 60) < 0.15);
    await page.locator('dialog[open] summary').click();
    assert.equal(await page.locator('.reelIndex button').count(), 10);
    await show.evaluate((video) => {
      video.pause();
      video.currentTime = 31;
    });
    await page.waitForFunction(
      () => document.querySelector('dialog[open] video')?.currentTime >= 31,
    );
    assert.equal(await page.locator('.reelScene a').count(), 10);
    await show.evaluate((v) => {
      for (const track of v.textTracks) track.mode = 'hidden';
    });
    await page.waitForFunction(() => {
      const t = document.querySelector('dialog[open] video').textTracks;
      return t.length === 2 && [...t].every((c) => c.cues?.length === 19);
    });
    await page.locator('.reelIndex button').filter({ hasText: 'Skyweave' }).click();
    await page.waitForFunction(
      () => document.querySelector('dialog[open] video').currentTime >= 48,
    );
    await click('Zavrieť');
    await click('Zapnúť zvuk električky');
    await click('Stlmiť električku');
    const expectedGroups = [3, 12, 7];
    const studioCount = expectedGroups.reduce((total, size) => total + size, 0);
    for (const [name, n] of [
      ['Hry', 22],
      ['Aplikácie', 25],
      ['Weby', 8],
      ['Windows', 17],
      ['Trnava', 3],
      ['Slovensko', 8],
      ['UCM', 2],
      ['Vývoj hier', studioCount],
      ['Všetko', 50],
      ['Výber', 8],
    ]) {
      if (['Windows', 'Trnava', 'Slovensko', 'UCM', 'Vývoj hier'].includes(name))
        await page.locator('.topicToggle').click();
      await click(name);
      assert.equal(await page.locator('.project').count(), n);
    }
    await page.locator('.findButton').click();
    await page.locator('.findRow input').fill('dielna PDF');
    await expectText(page.locator('.project'), 'Dielňa');
    assert.equal(await page.locator('.project').count(), 1);
    await page.locator('.findRow input').press('Escape');
    assert.equal(await page.locator('.project').count(), 8);
    await page.locator('.topicToggle').click();
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.topicToggle').getAttribute('aria-expanded'), 'false');
    await page.locator('.more').click();
    assert.equal(await page.locator('.project').count(), 50);
    await page.evaluate(async () =>
      Promise.all(
        [...document.images].map((el) => {
          el.loading = 'eager';
          return el.decode();
        }),
      ),
    );
    await page.locator('.lang').click();
    await expectText(page.locator('.galleryHead'), 'Projects');
    await page.locator('html[lang=en]').waitFor();
    assert.equal(await page.locator('html').getAttribute('lang'), 'en');
    await checkPortfolio('en');
    assert.equal(await page.locator('.project').count(), 50);
    await page.locator('.topicToggle').click();
    await click('Windows');
    assert.equal(new URL(page.url()).searchParams.get('view'), 'windows');
    await page.reload();
    await page.locator('[data-ready=yes]').waitFor();
    assert.equal(await page.locator('.project').count(), 17);
    for (const title of ['Ink Trail', 'Meshledger', 'Priehrada', 'Vetrisko', 'Šachta', 'Protisvit', 'Medzník', 'Výdajňa'])
      await expectText(page.locator('.project'), title);
    await go('?view=games#projekty');
    assert.equal(await page.locator('.project').count(), 22);
    await expectText(page.locator('.project'), 'Snowline 47');
    await expectText(page.locator('.project'), 'Copperwake');
    await go('?view=apps#projekty');
    assert.equal(await page.locator('.project').count(), 25);
    await go('?view=slovensko#projekty');
    assert.equal(await page.title(), 'Slovensko · Ivan Beneda');
    assert.equal(
      await page.locator('.townLinks a').getAttribute('href'),
      '/Ivan-Beneda-Slovensko-sk.pdf',
    );
    assert.equal(await page.locator('.project').count(), 8);
    await expectText(page.locator('.project'), 'Atlas obcí');
    await expectText(page.locator('.project'), 'Semester FPV');
    await expectText(page.locator('.project'), 'Kompas UCM');
    await expectText(page.locator('.project'), 'Prestup BK');
    await expectText(page.locator('.project'), 'Kóta');
    await go('?view=ucm#projekty');
    assert.equal(await page.title(), 'UCM · Ivan Beneda');
    assert.equal(
      await page.locator('.townLinks a').getAttribute('href'),
      '/Ivan-Beneda-Slovensko-sk.pdf#page=2',
    );
    assert.equal(await page.locator('.project').count(), 2);
    await expectText(page.locator('.project'), 'Kompas UCM');
    await expectText(page.locator('.project'), 'Semester FPV');
    await go('?lang=en&view=ucm#projekty');
    assert.equal(
      await page.locator('.townLinks a').getAttribute('href'),
      '/Ivan-Beneda-Slovensko-en.pdf#page=2',
    );
    for (const language of ['sk', 'en']) {
      const guide = await page.request.get(base + '/Ivan-Beneda-Slovensko-' + language + '.pdf');
      assert.equal(guide.status(), 200);
      assert.equal((await guide.body()).toString('ascii', 0, 5), '%PDF-');
    }
    await go('?view=trnava#projekty');
    assert.equal(await page.locator('.project').count(), 3);
    await go('?view=gamedev#projekty');
    assert.equal(await page.title(), 'Vývoj hier · Ivan Beneda');
    const groupSize = async () =>
      page
        .locator('.studioGroup')
        .evaluateAll((groups) => groups.map((g) => g.querySelectorAll('.project').length));
    assert.deepEqual(await groupSize(), expectedGroups);
    assert.equal(await page.locator('.studioGroup .project').count(), studioCount);
    assert.equal(
      await page.locator('.studioGroup').nth(1).locator('.project[href*="p=amber-circuit"]').count(),
      1,
    );
    assert.equal(await page.locator('.studioGroup .project[href*="p=numerion"]').count(), 1);
    assert.equal(
      await page.locator('.studioGroup').nth(1).locator('.project[href*="p=medznik"]').count(),
      1,
    );
    assert.equal(await page.locator('.studioLinks a[type="application/pdf"]').count(), 2);
    assert.equal(await page.locator('.modelShelf button').count(), 4);
    assert.equal(await page.locator('.modelStage iframe').count(), 0);
    await page.locator('.studioLinks a[href="/studio/"]').click();
    await page.locator('video[src*="ivan-beneda-games.mp4"]').waitFor();
    await page.locator('.list button.chapter').first().waitFor();
    assert.equal(await page.locator('.list button.chapter').count(), 8);
    await page.goBack({ waitUntil: 'domcontentloaded' });
    await page.locator('.studioLinks').waitFor();
    await page.locator('.findButton').click();
    await page.locator('.findRow input').fill('copperwake');
    assert.equal(await page.locator('.project').count(), 1);
    await page.locator('.findRow input').press('Escape');
    assert.deepEqual(await groupSize(), expectedGroups);
    await go('?lang=en&view=gamedev#projekty');
    assert.equal(await page.title(), 'Game development · Ivan Beneda');
    assert.deepEqual(await groupSize(), expectedGroups);
    await expectText(page.locator('.studioLinks'), 'Inside five games');
    assert.equal(await page.locator('.studioLinks a[href="/studio/en/"]').count(), 1);
    await go('?view=unknown');
    assert.equal(await page.locator('.project').count(), 8);
    console.log(
      'Gallery, all covers, sound, language and bilingual portfolios and field guides OK',
    );
    await go('?p=editor&map=XXXXXXXX___XoXX____XXX___b_XXp____XX_____XXXXXXXX');
    await click('Overiť riešenie');
    await expectText(page.locator('.notice'), 'Mapa nemá riešenie');
    await click('Podlaha');
    await click('Stena 6, 3');
    await click('Overiť riešenie');
    await expectText(page.locator('.notice'), '8');
    console.log('Blocked puzzle and correction OK');
    await go('?p=crates');
    await click('Nápoveda');
    await expectText(page.locator('.notice'), 'Vpravo');
    await page.keyboard.press('ArrowRight');
    await click('Späť');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expectText(page.locator('.panel'), 'Hotovo!');
    await expectText(page.locator('.records'), 'Overené');
    await click('Ďalšia úroveň');
    assert.equal(await page.locator('select').inputValue(), '1');
    await page.getByRole('link', { name: 'Upraviť mapu' }).click();
    await page.locator('[data-ready=yes] .brushes').waitFor();
    await click('Overiť riešenie');
    await expectText(page.locator('.notice'), '8');
    await click('Uložiť');
    await click('Prázdna mapa');
    await click('Overiť riešenie');
    await expectText(page.locator('.notice'), 'Pridaj jedného');
    await click('Otvoriť');
    await click('Overiť riešenie');
    await page.getByRole('link', { name: 'Hrať', exact: true }).click();
    await page.locator('[data-ready=yes] .dpad').waitFor();
    assert.equal(await page.locator('select').inputValue(), '-1');
    for (const key of '01112100')
      await page.keyboard.press(['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'][+key]);
    await expectText(page.locator('.panel'), 'Hotovo');
    console.log('Level editor, server validation, shared puzzle, undo and verified record OK');
    await go('?p=flux');
    for (let i = 0; i < 4; i++) await click('Stĺpec 1');
    await expectText(page.locator('.panel'), 'Fialová vyhrala');
    await expectText(page.locator('.records'), 'Overené');
    await page.locator('select').selectOption('2');
    for (const n of [1, 2, 1, 2, 1, 2, 1]) await click('Stĺpec ' + n);
    assert.equal(await page.locator('.glowing').count(), 4);
    console.log('Flux CPU and local multiplayer OK');
    await go('?p=ember');
    await click('Štart');
    await page.keyboard.press('Space');
    await page.keyboard.press('p');
    await click('Pokračovať');
    await expectText(page.locator('.records'), 'Overené');
    await click('Znova');
    await click('Reštart');
    await page.getByRole('button', { name: 'Štart', exact: true }).waitFor();
    await go('?p=luna');
    await click('Štart');
    await page.keyboard.down('ArrowUp');
    await page.waitForTimeout(200);
    await page.keyboard.up('ArrowUp');
    await page.keyboard.press('Escape');
    await click('Pokračovať');
    await expectText(page.locator('.scrim'), 'Tvrdé pristátie');
    await page.locator('select').selectOption('4');
    await expectText(page.locator('.instructions'), '1,55');
    console.log('Runner score, jump, pause and lander controls OK');
    await go('?p=frame');
    await page.getByText('Jednotlivé behy a metodika').click();
    assert.equal(await page.locator('.benchBody .geometryLedger tbody td').count(), 15);
    await page.locator('select').nth(2).selectOption('g');
    await expectText(page.locator('.bench h3'), '17,8 % kratší');
    const csv = await download('CSV');
    assert.equal(csv.toString().split('\n').length, 16);
    await click('Vlastné dáta');
    await page.locator('input[type=file]').setInputFiles({
      name: 'demo.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from('ms\n16\n18\n26'),
    });
    await expectText(page.locator('.metrics'), '50.00');
    await page
      .locator('input[type=file]')
      .setInputFiles({ name: 'bad.csv', mimeType: 'text/csv', buffer: Buffer.from('bad') });
    await page.getByRole('alert').waitFor();
    console.log('Benchmark comparison, export, valid and invalid CSV import OK');
    await go('?p=tune');
    await click('Prehrať');
    await page.locator('.beat button.on').first().waitFor();
    await click('Zastaviť');
    await click('Vyčistiť');
    await page.locator('.beat button').first().click();
    await click('Uložiť');
    await click('Pôvodný rytmus');
    await click('Otvoriť');
    assert.equal(await page.locator('.beat button[aria-pressed=true]').count(), 1);
    const wav = await download('WAV');
    assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
    assert.ok(wav.length > 10000);
    await go('?p=pixels');
    await click('Duplikovať');
    await click('Vyčistiť');
    await page.locator('.pixelBoard canvas').click();
    await click('Späť');
    await click('Uložiť');
    await click('Odstrániť snímku');
    await click('Otvoriť');
    const png = await download('PNG');
    assert.equal(png.readUInt32BE(16), 32);
    assert.equal(png.readUInt32BE(20), 16);
    console.log('Audio playback, saving, WAV and PNG export OK');
    for (const width of [320, 390, 768, 1024]) {
      await page.setViewportSize({ width, height: 800 });
      for (const p of [
        '',
        'editor',
        'crates',
        'flux',
        'frame',
        'tune',
        'pixels',
        'luna',
        'loans',
        'clockwork',
        'numerion',
        'cabin',
        'ember',
      ]) {
        await go('?p=' + p + '&lang=en');
        if (!p) {
          const targets = await page
            .locator('.projectModes button')
            .evaluateAll((buttons) => buttons.map((b) => [b.offsetWidth, b.offsetHeight]));
          assert.equal(targets.length, 5);
          assert.ok(targets.every(([w, h]) => w >= 44 && h >= 44));
        }
      }
    }
    await go('?lang=en&view=trnava#projekty');
    assert.equal(await page.locator('.project').count(), 3);
    await page.locator('.townLinks button').filter({ hasText: 'Trnky' }).click();
    const townPlayer = page.locator('dialog[open] video');
    await page.waitForFunction(
      () => document.querySelector('dialog[open] video')?.textTracks[0]?.cues?.length === 13,
      undefined,
      { timeout: 20000 * factor },
    );
    assert.equal(await townPlayer.evaluate((v) => v.textTracks[0].mode), 'showing');
    await page.locator('dialog[open] summary').click();
    await page.locator('dialog[open] .reelIndex button').filter({ hasText: 'Pickup' }).click();
    await page.waitForFunction(
      () => {
        const v = document.querySelector('dialog[open] video');
        return v && v.currentTime > 37.1 && !v.seeking && v.readyState >= 2;
      },
      undefined,
      { timeout: 25000 * factor },
    );
    await page.keyboard.press('Escape');
    await page.locator('dialog[open]').waitFor({ state: 'detached' });
    for (const width of [320, 390, 840, 1150]) {
      await page.setViewportSize({ width, height: 820 });
      await go('?p=minitrnava-lab&lang=en');
      assert.equal(
        await page.locator('.labBand a[href*="tab=home"]').getAttribute('href'),
        '/play/minitrnava-lab/?lang=en&tab=home',
      );
      assert.equal(
        await page.locator('.detailText a[type="application/pdf"]').getAttribute('href'),
        '/Trnky-karty-en.pdf',
      );
    }
    console.log('Trnky player, subtitles, chapters, registration and print links OK');
    assert.deepEqual(issues, []);
    console.log('All projects pass layout checks at four widths. No browser errors.');
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err, issues);
  process.exitCode = 1;
});
