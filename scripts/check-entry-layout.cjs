// Review the host around games. Run the separate game suites for canvas and input tests.
const { chromium } = require('playwright');
const { source: axe } = require('axe-core');
const root = new URL(process.env.QA_BASE || 'http://127.0.0.1:5173/');
const fs = require('node:fs/promises'),
  assert = require('node:assert/strict');
const dir = process.argv[2];
assert.ok(dir, 'Supply a new directory outside the source tree for the captures and results.');
const { collection } = require('../lib/projects.js');
const { starts } = require('../lib/first-steps.js');
assert.ok(/^http:\/\/127\.0\.0\.1:(5173|8793)\/$/.test(root.href));
const widths = [
  288, 300, 310, 311, 320, 344, 360, 374, 390, 400, 420, 425, 426, 435, 445, 446, 480, 510, 568,
  619, 640, 659, 660, 670, 700, 721, 765, 768, 816, 840, 841, 884, 930, 931, 979, 1000, 1001, 1024,
  1065, 1079, 1080, 1100, 1200, 1270, 1300, 1366, 1440, 1680, 1920,
];
let errors = [],
  axeFails = [],
  cases = 0,
  runs = 0,
  photos = [];
const games = collection((sk) => sk)
  .filter((p) => p.type === 1)
  .map((p) => p.id);
assert.deepEqual([...games].sort(), Object.keys(starts).sort());
const list = ['studio', ...games];
(async () => {
  await fs.mkdir(dir);
  const b = await chromium.launch({
    channel: process.env.CHANNEL || 'msedge',
    args: ['--disable-gpu'],
  });
  try {
    for (const en of [false, true])
      for (const id of list) {
        const studio = id === 'studio';
        const p = await b.newPage({
          viewport: { width: 1440, height: 910 },
          reducedMotion: 'reduce',
          isMobile: true,
          hasTouch: true,
          locale: en ? 'en-GB' : 'sk-SK',
        });
        p.on('pageerror', (e) => errors.push([en, id, e.message.slice(0, 125)]));
        // Do not repeatedly initialize game canvases just to resize the surrounding host.
        await p.route('**/play/**', (route) =>
          route.request().isNavigationRequest()
            ? route.fulfill({
                contentType: 'text/html',
                body: '<!doctype html><meta charset="utf-8"><body></body>',
              })
            : route.continue(),
        );
        const url = studio ? '?view=gamedev' : '?p=' + id;
        await p.goto(
          new URL(url + (en ? '&lang=en' : '') + (studio ? '#projekty' : ''), root).href,
          { waitUntil: 'domcontentloaded' },
        );
        await p.locator('[data-ready=yes]').waitFor();
        await p.evaluate(() => document.fonts.ready);
        await p.addScriptTag({ content: axe });
        await p.locator(studio ? '.studioPlay' : '.gameLead > summary').waitFor();
        for (const stage of [0, 1, 2]) {
          if (studio && stage === 1) continue;
          if (stage === 1) await p.locator('.gameLead > summary').tap();
          if (stage === 2) await p.emulateMedia({ forcedColors: 'active' });
          for (const width of stage === 2 ? [320, 390, 844, 1440] : widths) {
            const height = width > 720 && width < 1050 ? 390 : 850;
            await p.setViewportSize({ width, height });
            const issues = await p.evaluate(async (studio) => {
              await new Promise((r) => requestAnimationFrame(r));
              const issues = [];
              const nodes = [
                ...document.querySelectorAll(
                  studio
                    ? '.galleryHead,.projectModes,.studioLinks'
                    : '.detailHeading,.gameLead,.labBand',
                ),
              ];
              if (
                !nodes.length ||
                document.querySelectorAll(studio ? '.studioLinks' : '.gameLead').length !== 1
              )
                issues.push('missing');
              for (const n of nodes) {
                const r = n.getBoundingClientRect();
                if (r.left < -0.5 || r.right > innerWidth + 0.5)
                  issues.push(n.className + ' beyond');
                for (const el of n.querySelectorAll(
                  'p,span,strong,small,h4,h1,kbd,div,li,button,select,summary,label,input,a,img',
                )) {
                  const q = el.getBoundingClientRect();
                  if (
                    !el.offsetWidth ||
                    el.closest('details:not([open])>*:not(summary)') ||
                    q.width < 3
                  )
                    continue;
                  if (q.left < -1 || q.right > innerWidth + 1)
                    issues.push(el.className + ' screen');
                  if (
                    el.clientWidth > 0 &&
                    el.scrollWidth > el.clientWidth + 2 &&
                    el.tagName !== 'IMG'
                  )
                    issues.push(
                      el.tagName + '.' + el.className + ' ' + (el.scrollWidth - el.clientWidth),
                    );
                }
                const a = [...n.querySelectorAll('button,a,summary,input,select')]
                  .filter((el) => el.clientWidth > 0 && el.getBoundingClientRect().height > 0)
                  .map((el) => el.getBoundingClientRect());
                for (let [i, x] of a.entries())
                  for (let y of a.slice(i + 1)) {
                    if (
                      Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 1 &&
                      Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1
                    )
                      issues.push('overlap');
                  }
              }
              return issues;
            }, studio);
            if (issues.length) errors.push([en, id, width, stage, issues.slice(0, 7)]);
            cases++;
            if ([320, 1440].includes(width) && stage < 2) {
              const res = await p.evaluate(async (studio) => {
                const scope = studio ? '.studioLinks' : '.gameLead';
                const result = await axe.run(document.querySelector(scope), {
                  runOnly: {
                    type: 'tag',
                    values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
                  },
                });
                return result.violations.map((v) => [
                  v.id,
                  v.nodes.map((n) => [n.target, n.failureSummary.slice(0, 175)]).slice(0, 3),
                ]);
              }, studio);
              if (res.length) axeFails.push([en, id, width, stage, res]);
              runs++;
            }
            if (
              [
                'vetrisko',
                'medznik',
                'harbor-shift',
                'amber-circuit',
                'numerion',
                'copperwake',
                'tideglass',
              ].includes(id) &&
              ((width === (en ? 390 : 1440) && stage === 1) ||
                (id === 'medznik' && width === 320 && stage === 2) ||
                (width === 320 && stage === 0))
            ) {
              await p.evaluate(() => scrollTo(0, 0));
              const name = id + '-' + (en ? 'en' : 'sk') + '-' + stage + '-' + width + '.png';
              const bytes = await p.screenshot({ path: dir + '/' + name });
              assert.ok(bytes.equals(await fs.readFile(dir + '/' + name)));
              photos.push(name);
            }
          }
        }
        await p.close();
      }
  } finally {
    await b.close();
  }
  assert.equal(cases, 2 * (widths.length + 4 + games.length * (widths.length * 2 + 4)));
  assert.equal(runs, 2 * (2 + games.length * 4));
  const raw = JSON.stringify({ cases, runs, photos, errors, axeFails }, null, 2);
  await fs.writeFile(dir + '/results.json', raw, { flag: 'wx' });
  assert.equal(await fs.readFile(dir + '/results.json', 'utf8'), raw);
  console.log(
    JSON.stringify({
      cases,
      runs,
      photos: photos.length,
      errors: errors.length,
      first: errors.slice(0, 4),
      axe: axeFails.length,
      example: axeFails[0],
    }),
  );
  if (errors.length || axeFails.length) process.exitCode = 2;
})().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
