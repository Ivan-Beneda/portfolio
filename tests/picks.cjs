const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = (process.env.QA_BASE || 'http://127.0.0.1:5173/').replace(/\/$/, '');
const game = ['numerion', 'frame', 'copperwake', 'harbor-shift', 'tideglass', 'snowline-47'];
const apps = [
  'montio-workflow',
  'minitrnava-lab',
  'atlas-obci',
  'dielna',
  'dvorna',
  'kota-terrain',
];
const fs = require('node:fs/promises');
const path = require('node:path');
const dir = process.env.QA_OUTPUT;
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => {
  if (browser) await browser.close();
});
async function ready(page, u) {
  const r = await page.goto(base + u, { waitUntil: 'domcontentloaded' });
  assert.equal(r.status(), 200);
  await page.waitForSelector('[data-ready=yes]');
  await page.evaluate(() => document.fonts.ready);
  const scope = await page.evaluate(() => [innerWidth, document.documentElement.scrollWidth]);
  assert.equal(scope[1], scope[0], u);
}
function watch(p) {
  const errors = [];
  p.on('pageerror', (err) => errors.push(err.message));
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push([r.status(), r.url()]);
  });
  return errors;
}
test('search, switch category, follow the only result, return with focus', async () => {
  const p = await browser.newPage({ reducedMotion: 'reduce' }),
    errors = watch(p);
  try {
    await ready(p, '/?view=games#projekty');
    await p.keyboard.press('/');
    const field = p.locator('.findRow input');
    await field.fill('Dielna pdf');
    await p.locator('.noResults .primary').click();
    assert.equal(await p.locator('.project').count(), 1);
    await field.press('Enter');
    await p.waitForURL(/p=dielna/);
    await p.waitForSelector('[data-ready=yes]');
    assert.ok(!p.url().includes('pdf'));
    await p.locator('.returnLink').click();
    await p.waitForURL(/view=all/);
    await p.waitForFunction(
      () => document.querySelector('.findRow input')?.value === 'Dielna pdf',
      null,
      { timeout: 8000 },
    );
    await p.waitForFunction(() => document.activeElement?.dataset.slug === 'dielna', null, {
      timeout: 5000,
    });
    assert.equal(await p.locator('.project').count(), 1);
    assert.ok(!p.url().includes('pdf'));
    await field.press('Escape');
    const { collection } = await import('../lib/projects.js');
    const all = collection((sk) => sk).map((project) => project.id);
    assert.deepEqual(
      await p.locator('.project').evaluateAll((cards) => cards.map((card) => card.dataset.slug)),
      all,
    );
    assert.deepEqual(errors, []);
  } finally {
    await p.close();
  }
});
test('choose, remove, reorder, edit, open a project, switch language and return', async () => {
  const p = await browser.newPage({
      reducedMotion: 'reduce',
      viewport: { width: 390, height: 844 },
    }),
    errors = watch(p);
  try {
    await ready(p, '/');
    await p.locator('.pickLaunch').click();
    const d = p.locator('.picker');
    await d.locator('input').fill('switchboard 07');
    const capture = d.locator('.pickRows button');
    assert.equal(await capture.count(), 1);
    assert.match(await capture.innerText(), /CLOCKWORK[\s\S]*SWITCHBOARD 07/);
    assert.equal(await capture.locator('img').getAttribute('src'), '/cards/clockwork.webp');
    await d.locator('input').fill('unity');
    await d.getByRole('button', { name: 'Pridať · Numerion', exact: true }).click();
    for (const name of ['Tideglass', 'Frame Lab', 'Snowline 47', 'Harbor Shift', 'Copperwake'])
      await d.getByRole('button', { name: 'Pridať · ' + name, exact: true }).click();
    assert.equal(await d.locator('li').count(), 6);
    assert.ok(
      await d
        .locator('li img')
        .evaluateAll((imgs) => imgs.every((img) => img.getAttribute('src').startsWith('/cards/'))),
    );
    if (dir) {
      await fs.mkdir(dir, { recursive: true });
      await p.screenshot({ path: path.join(dir, 'dialog.png') });
    }
    await d.getByRole('button', { name: 'Vynechať · Tideglass' }).click();
    await d.getByRole('button', { name: 'Pridať · Tideglass' }).click();
    await d.getByRole('button', { name: 'Vyššie · Copperwake' }).click();
    await d.locator('.primary').click();
    await p.locator('.folio').waitFor();
    const order = ['numerion', 'frame', 'snowline-47', 'copperwake', 'harbor-shift', 'tideglass'];
    const ids = () => p.locator('.project').evaluateAll((a) => a.map((e) => e.dataset.slug));
    assert.deepEqual(await ids(), order);
    await p.getByRole('button', { name: 'Upraviť výber' }).click();
    await p.keyboard.press('Escape');
    await d.waitFor({ state: 'detached' });
    assert.deepEqual(await ids(), order);
    await p.locator('.project[data-slug=numerion]').click();
    await p.locator('.detail').waitFor();
    await p.locator('.lang').click();
    await p.locator('html[lang=en] .returnLink').waitFor();
    assert.equal(await p.locator('.returnLink').innerText(), 'Back to selection');
    await p.locator('.returnLink').click();
    await p.locator('.folio').waitFor();
    assert.deepEqual(await ids(), order);
    assert.deepEqual(errors, []);
  } finally {
    await p.close();
  }
});
for (const [kind, order] of Object.entries({ game, apps })) {
  for (const lang of ['sk', 'en'])
    test(kind + ' selection, valid metadata, QR and A4 (' + lang + ')', async () => {
      const p = await browser.newPage({ reducedMotion: 'reduce' }),
        errors = watch(p);
      try {
        const u = '/?' + (lang === 'sk' ? '' : 'lang=en&') + 'list=' + order.join(',');
        await ready(p, u);
        assert.equal(await p.locator('.folio .project').count(), order.length);
        assert.equal(
          await p.locator('meta[property="og:url"]').getAttribute('content'),
          'https://ivan-beneda.vezen.chatgpt.site' + u,
        );
        await p.locator('.sheetQr').waitFor();
        await p.evaluate(() => Promise.all([...document.images].map((x) => x.decode())));
        for (const width of [320, 360, 470, 725, 860, 1115, 1440]) {
          await p.setViewportSize({ width, height: 820 });
          assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
        }
        if (dir) {
          await fs.mkdir(dir, { recursive: true });
          await p.screenshot({ path: path.join(dir, kind + '-' + lang + '.png'), fullPage: true });
          await p.emulateMedia({ media: 'print' });
          await p.evaluate(() => document.fonts.ready);
          await p.pdf({
            path: path.join(dir, kind + '-' + lang + '.pdf'),
            printBackground: true,
            preferCSSPageSize: true,
          });
        }
        assert.deepEqual(errors, []);
      } finally {
        await p.close();
      }
    });
}
