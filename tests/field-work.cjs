// Playwright integration via actual catalogue links. No public mutations.
const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium } = require('playwright');
const { screenshots, screenshotUrl } = require('../lib/screens.js');
const base = new URL(process.env.QA_BASE || 'http://127.0.0.1:8793/');
const local = ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname);
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => {
  await browser?.close();
});
async function open(t, id, lang) {
  const touch = lang === 'en';
  const context = await browser.newContext({
    viewport: touch ? { width: 360, height: 800 } : { width: 1400, height: 920 },
    isMobile: touch,
    hasTouch: touch,
    reducedMotion: 'reduce',
  });
  context.setDefaultTimeout(15500);
  const errors = [];
  context.on('page', (p) => p.on('pageerror', (err) => errors.push(err.name)));
  if (!local)
    context.on('request', (req) => {
      if (new URL(req.url()).pathname.startsWith('/api/') && req.method() !== 'GET')
        errors.push('write to public API');
    });
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
  });
  const p = await context.newPage();
  await p.goto(new URL('/?p=' + id + '&lang=' + lang, base).href, {
    waitUntil: 'domcontentloaded',
  });
  await p.locator('[data-ready=yes] .proofJump').waitFor();
  await p.locator('.proofJump').click();
  for (let i = 0; i < screenshots[id].length; i++) {
    if (i) await p.keyboard.press('ArrowRight');
    const src = screenshotUrl(id, screenshots[id][i][0], touch);
    await p.waitForFunction((path) => {
      const img = document.querySelector('.proofSurface[aria-busy=false] .proofImage img');
      return img?.naturalWidth > 0 && new URL(img.src).pathname === path;
    }, src);
  }
  await p.keyboard.press('Escape');
  const iframe = p.locator('.labStage iframe');
  await iframe.scrollIntoViewIfNeeded();
  const f = p.frameLocator('.labStage iframe');
  await f.locator('body[data-ready=true]').waitFor({ state: 'attached' });
  assert.ok(
    await iframe.evaluate(
      (el) => el.contentDocument.documentElement.scrollWidth <= el.contentWindow.innerWidth + 1,
    ),
  );
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  return { p, f, context };
}
for (const lang of ['sk', 'en']) {
  test(
    'Ink Trail · parallel text, bookmark, language and untouched editor · ' + lang,
    async (t) => {
      const { p, f, context } = await open(t, 'ink-trail', lang);
      const title = await f.locator('#title').inputValue();
      async function shortcut(target) {
        const a = p.locator('.labShortcut[href$="' + target + '"]');
        const [next] = await Promise.all([context.waitForEvent('page'), a.click()]);
        await next.locator('body[data-ready=true]').waitFor({ state: 'attached' });
        assert.deepEqual(
          await next.evaluate(() => [location.search, document.referrer, window.opener === null]),
          ['?lang=' + lang + target, '', true],
        );
        return next;
      }
      const next = await shortcut('&book=signal&view=parallel');
      await next.locator('.opposite h3').waitFor();
      for (const key of ['2', '1', 'b', 'r', 'l']) await next.keyboard.press(key);
      await next.locator('#reader.station.illuminated').waitFor();
      const text = await next.locator('#page h2').textContent();
      assert.equal(text, lang === 'en' ? 'Lamps in the mist' : 'Svetlá v hmle');
      await next.keyboard.press('t');
      assert.equal(
        (await next.locator('.opposite h3').textContent()).split('·').at(-1).trim(),
        text,
      );
      assert.equal(await f.locator('#title').inputValue(), title);
      await next.close();
      const tr = await shortcut('&view=translate');
      await tr.locator('#translate[aria-pressed=true]').waitFor();
      await tr.locator('#edition-count').waitFor();
      assert.equal(await tr.locator('#edition-progress').getAttribute('value'), '24');
      assert.equal(await f.locator('#title').inputValue(), title);
    },
  );
  test('Dielňa · compare, branch and keep the approved job · ' + lang, async (t) => {
    const { f } = await open(t, 'dielna', lang);
    const previous = await f.locator('#detail h2').textContent();
    await f.locator('#tab-versions').click();
    const delta = await f.locator('#net-delta').textContent();
    assert.match(delta.replace(/\s/g, ''), lang === 'en' ? /−€58\.19/ : /−58,19€/);
    await f.locator('#changed-only').check();
    assert.equal(await f.locator('.diff .same').count(), 0);
    await f.locator('#fork').click();
    const q = f.locator('.item [name=qty]');
    const labels = await f
      .locator('.item [name=name]')
      .evaluateAll((fields) => fields.map((el) => el.value));
    const idx = labels.findIndex((s) => /rezanie|cutting/i.test(s));
    assert(idx >= 0, 'the cutting line is present');
    await q.nth(idx).fill('5.25');
    await f.locator('#discount').fill('7');
    assert.match((await f.locator('#variant-price').innerText()).replace(/\s/g, ''), /30[,.]36/);
    assert.match((await f.locator('#total').innerText()).replace(/\s/g, ''), /550[,.]56/);
    await f.locator('#save').click();
    await f.locator('#edit').waitFor({ state: 'hidden' });
    assert.equal(await f.locator('#quick option').count(), 7);
    assert.equal(await f.locator('#detail h2').textContent(), previous);
    assert.equal(await f.locator('#compare-with').inputValue(), '7');
    await f.locator('#open-variant').click();
    await f.locator('#tab-quote').click();
    assert.match((await f.locator('#detail').innerText()).replace(/\s/g, ''), /550[,.]56/);
  });
  test('Dvorná · day sheet, equipment check and free intervals · ' + lang, async (t) => {
    const { p, f, context } = await open(t, 'dvorna', lang);
    const res = await context.request.get(new URL('/api/booking', base).href);
    assert.equal(res.status(), 200);
    const { exceptions } = await res.json();
    const day = exceptions.find(
      ([, at, h, type]) => type === 'equipment' && at === 8 && h === 4,
    )[0];
    const initial = await f.locator('#dates [aria-pressed=true]').getAttribute('data-day');
    await f.locator('#open-diary').click();
    assert.equal(await f.locator('#inspect-day option').count(), 42);
    await f.locator('[data-jump="' + day + '"]').click();
    assert.equal(await f.locator('#inspect-day').inputValue(), day);
    assert.equal(await f.locator('#dates [aria-pressed=true]').getAttribute('data-day'), initial);
    await f.locator('#runs [data-state="pause"]').waitFor();
    if (!local) return;
    assert.equal(new URL(p.url()).origin, base.origin);
    await f.locator('#runs [data-pick="12"]').click();
    await f.locator('[data-h="4"]').click();
    await f.locator('[data-start="12"]').click();
    assert.ok(await f.locator('[data-start="10"]').isDisabled());
    const act = async (target, action) => {
      const [result] = await Promise.all([
        p.waitForResponse(
          (response) =>
            response.url() === base.origin + '/api/booking' &&
            response
              .request()
              .postData()
              ?.startsWith('action=' + action + '&'),
        ),
        f.locator(target).click(),
      ]);
      assert.ok(result.ok(), action + ' ' + result.status());
      return result.json();
    };
    const hold = await act('#submit', 'book');
    await f.locator('#reschedule').click();
    await f.locator('[data-h="8"]').click();
    assert.equal(
      await f.locator('#delta').innerText(),
      lang === 'en' ? 'Change +€76' : 'Rozdiel +76 €',
    );
    await f.locator('#review').waitFor();
    assert.match(await f.locator('#from-slot .rate').innerText(), /108/);
    assert.match(await f.locator('#to-slot .rate').innerText(), /184/);
    assert.match(await f.locator('#move-time').innerText(), /\d\d:\d\d/);
    assert.equal(await f.locator('#move-time').getAttribute('aria-live'), 'off');
    assert.match(await f.locator('#submit').getAttribute('aria-describedby'), /deadline/);
    const change = await act('#submit', 'move');
    assert.equal(change.until, hold.until);
    assert.equal(change.hours, 8);
    await f.locator('#success').waitFor();
    await act('#cancel', 'cancel');
    await f.locator('#choose').waitFor();
  });
}
