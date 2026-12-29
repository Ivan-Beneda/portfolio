// A localized still and the clip that replaces it must describe the same build.
const { collection } = require('../lib/projects.js');
const { previewClip, cardPath } = require('../lib/collection-media.js');
const { chromium } = require('playwright');
const test = require('node:test');
const assert = require('node:assert/strict');
const base = new URL(process.env.QA_BASE || 'http://127.0.0.1:8793/');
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

const ids = [
  'vetrisko',
  'medznik',
  'priehrada',
  'copperwake',
  'solstice-drift',
  'prestup-bk',
  'frame',
  'atlas-obci',
  'vyjazd',
  'montio-workflow',
  'economy-lab',
];
for (const en of [false, true])
  for (const w of [1440, 390]) {
    const lang = en ? 'en' : 'sk';
    test('Localized previews · ' + lang + ' · ' + w + ' px', async (t) => {
      const { page, files } = await visit(
        t,
        '?view=all&lang=' + lang + '#projekty',
        w,
        'no-preference',
      );
      const projects = collection((a, b) => (en ? b : a));
      const clips = [];
      const file = (id, english) =>
        '/' + id + (english ? '-en' : id === 'vetrisko' ? '-light' : '') + '-loop.mp4';
      for (const id of ids) {
        const p = projects.find((q) => q.id === id);
        const card = page.locator('.project[data-slug="' + id + '"]');
        const img = card.locator('picture img');
        await card.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await img.evaluate((el) => el.decode());
        assert.equal(await img.getAttribute('src'), cardPath(p, en));
        const clip = previewClip(p, en);
        assert.equal(clip, file(id, en));
        if (w === 390) continue;
        await card.hover();
        const movie = card.locator('video.visible');
        await movie.waitFor();
        assert.equal(await movie.getAttribute('src'), clip);
        const info = await movie.evaluate((v) => [
          !v.paused,
          v.muted,
          v.videoWidth > 0,
          v.readyState >= 2,
          v.duration > 1 && v.duration < 12,
        ]);
        assert.deepEqual(info, [true, true, true, true, true], id);
        clips.push(clip);
        await page.mouse.move(2, 2);
        await movie.waitFor({ state: 'detached' });
      }
      const fetched = files.filter((u) => u.endsWith('.mp4'));
      if (!clips.length) assert.deepEqual(fetched, []);
      else for (const file of clips) assert.ok(fetched.includes(file), file);
      for (const id of ids)
        assert.ok(!fetched.includes(file(id, !en)), id + ' unexpected language');
    });
  }

// Keep the actual server markup in place while the user moves to a project
// before its client scripts arrive. No HTML, media or response is mocked.
for (const [lang, id, action, motion, leave = false] of [
  ['sk', 'vetrisko', 'hover', 'no-preference'],
  ['en', 'vetrisko', 'focus', 'no-preference'],
  ['en', 'montio-workflow', 'hover', 'no-preference'],
  ['sk', 'prestup-bk', 'focus', 'no-preference'],
  ['sk', 'vetrisko', 'hover', 'reduce'],
  ['en', 'vetrisko', 'focus', 'reduce'],
  ['en', 'vetrisko', 'hover', 'no-preference', true],
]) {
  test(
    'Before hydration · ' + [lang, id, action, motion, leave ? 'move away' : 'stay'].join(' · '),
    async (t) => {
      const page = await browser.newPage({
        viewport: { width: 1440, height: 910 },
        reducedMotion: motion,
      });
      page.setDefaultTimeout(18000);
      let resume;
      const blocked = new Promise((done) => {
          resume = done;
        }),
        files = [],
        errors = [];
      t.after(async () => {
        resume();
        await page.close();
        assert.deepEqual(errors, []);
      });
      page.on('pageerror', (err) => errors.push(err.name));
      page.on('request', (req) => {
        const u = new URL(req.url());
        if (u.origin === base.origin && u.pathname.endsWith('.mp4')) files.push(u.pathname);
      });
      await page.route('**/*', async (r) => {
        if (r.request().resourceType() === 'script') await blocked;
        await r.continue();
      });
      await page.goto(new URL('/?view=all&lang=' + lang, base).href, { waitUntil: 'commit' });
      const card = page.locator('.project[data-slug="' + id + '"]');
      await card.waitFor();
      await card.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await page.evaluate(() => document.fonts.ready);
      await card[action]();
      assert.ok(
        await card.evaluate(
          (el, act) => el.matches(act === 'hover' ? ':hover' : ':focus-visible'),
          action,
        ),
      );
      assert.equal(await page.locator('[data-ready=no]').count(), 1);
      assert.deepEqual(files, []);
      if (leave) await page.mouse.move(2, 2);
      resume();
      await page.locator('[data-ready=yes]').waitFor();
      if (motion === 'reduce' || leave) {
        await page.waitForTimeout(730);
        assert.deepEqual(files, []);
        assert.equal(await card.locator('video').getAttribute('src'), null);
      } else {
        const clip = card.locator('video.visible');
        await clip.waitFor();
        const file =
          '/' + id + (lang === 'en' ? '-en' : id === 'vetrisko' ? '-light' : '') + '-loop.mp4';
        assert.equal(await clip.getAttribute('src'), file);
        assert.ok(files.includes(file));
        if (action === 'hover') await page.mouse.move(2, 2);
        else await page.keyboard.press('Tab');
        await clip.waitFor({ state: 'detached' });
      }
    },
  );
}
