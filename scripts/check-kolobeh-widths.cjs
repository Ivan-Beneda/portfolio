const { chromium } = require('playwright'),
  fs = require('node:fs/promises'),
  path = require('node:path');
const assert = require('node:assert/strict');
// Optional visual and accessibility checks with axe-core installed locally.
// Provide an empty output folder. Inspect the captured sheets before using them.
const out = process.env.KO_DIR,
  base = process.env.QA_BASE || 'http://127.0.0.1:8793/';
assert(out && ['localhost', '127.0.0.1'].includes(new URL(base).hostname));
const widths = [
  288, 300, 319, 320, 350, 358, 359, 360, 374, 390, 412, 430, 480, 500, 539, 540, 580, 640, 700,
  780, 839, 840, 850, 894, 980, 1024, 1079, 1080, 1100, 1200, 1280, 1360, 1440, 1920,
];
const display = async (page, w) => {
  await page.setViewportSize({ width: w, height: w < 500 ? 808 : 945 });
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
  );
};
const all = {},
  errors = [],
  audit = [];
let total = 0;
function layout() {
  const a = [],
    b = (e) => e.getBoundingClientRect();
  const bad = (kind, key, ...detail) => a.push([kind, key, ...detail]);
  if (document.documentElement.scrollWidth > innerWidth)
    bad('page', 'width', document.documentElement.scrollWidth);
  if (document.querySelectorAll('#warning').length > 1) bad('ui', 'two alerts');
  let ids = new Set();
  const cv = document.createElement('canvas').getContext('2d');
  for (const e of document.querySelectorAll(
    'button,select,input,.section-title,h2,th,.publish,.controls,.key,.samplelinks,.tools,.problem,.alert,.top,nav,.pencil,#variants,li',
  )) {
    const r = b(e),
      key = e.id || e.className || e.tagName;
    if (e.id) {
      if (ids.has(e.id)) bad('id', key);
      ids.add(e.id);
    }
    if (!r.width || !r.height) continue;
    if (r.left < -0.15 || r.right > innerWidth + 0.15) bad('bound', key, r.left, r.right);
    if (e.clientWidth + 2 < e.scrollWidth) bad('overflow', key, e.clientWidth, e.scrollWidth);
    if (e.matches('button,select,input') && (r.width < 24 || r.height < 24))
      bad('target', key, r.width, r.height);
    if (e.tagName === 'SELECT') {
      const label = e.selectedOptions[0].label,
        s = getComputedStyle(e);
      cv.font = [s.fontWeight, s.fontSize, s.fontFamily].join(' ');
      if (s.letterSpacing !== 'normal') cv.letterSpacing = s.letterSpacing;
      else cv.letterSpacing = '0px';
      const diff =
        cv.measureText(label).width +
        parseFloat(s.paddingRight) +
        parseFloat(s.paddingLeft) +
        (s.appearance === 'none' ? 0 : 19) -
        e.clientWidth;
      if (diff > 1) bad('label', key, Math.ceil(diff), label);
    }
    if (e.matches('.owner button')) {
      const parts = Array.from(e.children)
        .filter((x) => b(x).width)
        .map(b);
      for (let i = 0; i < parts.length; i++)
        for (let j = i + 1; j < parts.length; j++) {
          const u = parts[i],
            v = parts[j];
          if (
            Math.min(u.right, v.right) > Math.max(u.left, v.left) &&
            Math.min(u.bottom, v.bottom) > Math.max(u.top, v.top)
          )
            bad('overlap', e.id, i, j);
        }
    }
  }
  return a;
}
(async () => {
  await fs.mkdir(out, { recursive: true });
  assert.equal((await fs.readdir(out)).length, 0);
  const b = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
  try {
    for (const lang of ['sk', 'en']) {
      const page = await b.newPage({
        locale: lang === 'sk' ? 'sk-SK' : 'en-GB',
        viewport: { width: 1280, height: 960 },
        reducedMotion: 'reduce',
      });
      page.setDefaultTimeout(11000);
      page.on('pageerror', (err) => errors.push(err.message));
      page.on('response', (r) => {
        if (r.status() >= 400) errors.push([r.status(), new URL(r.url()).pathname]);
      });
      await page.goto(base + 'play/kolobeh/?lang=' + lang);
      await page.locator('[data-ready=true]').waitFor();
      await page.evaluate(() => document.fonts.ready);
      await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
      const press = (id) => page.locator('#' + id).click();
      const pick = (id, n) => page.locator('#' + id).selectOption(String(n));
      const run = async (name, view, wds = widths) => {
        for (const w of wds) {
          await display(page, w);
          if (w < 840 && (await page.getAttribute('.stationery', 'data-view')) !== view)
            await press(view === 'rota' ? 'r-view' : 'a-view');
          const findings = await page.evaluate(layout);
          for (const a of findings) {
            let key = [lang, ...a.slice(0, 2)].join(' ');
            const res = (all[key] ??= { lo: w, hi: w, n: 0, eg: a.slice(2), views: [] });
            res.lo = Math.min(res.lo, w);
            res.hi = Math.max(res.hi, w);
            res.n++;
            if (!res.views.includes(name)) res.views.push(name);
          }
          if ([320, 840, 1280].includes(w)) {
            const violations = await page.evaluate(async () => {
              const r = await axe.run(document, {
                runOnly: {
                  type: 'tag',
                  values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
                },
              });
              return r.violations.map((o) => [o.id, o.nodes.map((n) => n.target[0])]);
            });
            audit.push([lang, w, name, violations]);
          }
          if ([288, 320, 360, 390, 540, 839, 840, 1080, 1280].includes(w)) {
            const data = await page.screenshot({ fullPage: true });
            const file = path.join(out, lang + '-' + w + '-' + name + '.png');
            await fs.writeFile(file, data, { flag: 'wx' });
            assert.deepEqual(await fs.readFile(file), data);
          }
          total++;
        }
      };
      await run('exam', 'availability');
      await press('resolve-1');
      await run('move', 'rota');
      await press('choice-2');
      await run('add', 'rota');
      await press('apply');
      await press('seminar');
      await run('seminar', 'rota');
      await press('fresh');
      await pick('item', 2);
      await pick('copies', 3);
      await pick('count', 8);
      await page.fill('#first', '2027-09-29');
      await press('date-apply');
      for (let i = 0; i < 8; i++) {
        await press('who-' + i);
        await pick('span', 3);
      }
      await pick('fixed', 1);
      await run('span', 'availability');
      await run('triple', 'rota');
      await press(
        'resolve-' + (await page.locator('.waiting .seat').first().getAttribute('data-i')),
      );
      await run('unable', 'rota', [288, 320, 360, 390, 540, 840, 1080, 1280]);
      await press('cancel');
      await pick('item', 0);
      await run('caution', 'availability', [288, 320, 360, 390, 540, 840, 1080, 1280]);
      await press('keep');
      await press('help');
      await run('guide', 'availability', [288, 320, 360, 390, 540, 840, 1080, 1280]);
      await page.fill('#first', '2100-01-03');
      await run('invalid', 'availability', [288, 320, 360, 390, 540, 840, 1080, 1280]);
      await page.close();
    }
  } finally {
    await b.close();
  }
  const report = JSON.stringify({ total, all, errors, audit });
  await fs.writeFile(path.join(out, 'results.json'), report, { flag: 'wx' });
  assert.equal(await fs.readFile(path.join(out, 'results.json'), 'utf8'), report);
  console.log(
    total,
    'layouts',
    audit.length,
    'axe scans',
    JSON.stringify({ all, errors, axe: audit.filter((row) => row[3].length) }),
  );
  assert.equal(Object.keys(all).length, 0);
  assert.equal(errors.length, 0);
  assert.equal(audit.filter((row) => row[3].length).length, 0);
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
