// Generate standalone A4 briefs from the same captions and captures as the website.
// Each build goes to a new review directory. Copy approved PDF files separately.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const sharp = require('sharp');
const { chromium } = require('playwright');
const source = path.resolve(process.env.GUIDE_ROOT || path.join(__dirname, '../..'));
const { screenshots, screenshotUrl } = require(path.join(source, 'lib/screens.js'));
const base = 'https://ivan-beneda.vezen.chatgpt.site/';
const git = 'https://github.com/Ivan-Beneda';
const output = path.resolve(process.argv[2] || '');
const choices = process.argv.slice(3);
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const assets = new Map();
const local = (file) => path.join(source, 'public', file);
const font = (name) => {
  const data = fs.readFileSync(local('play/blue-hour/type/' + name + '.ttf')).toString('base64');
  return `@font-face{font-family:${name};font-weight:200 800;src:url(data:font/ttf;base64,${data}) format("truetype")}`;
};
const baseStyle =
  font('Manrope') + font('Newsreader') + fs.readFileSync(path.join(__dirname, 'print.css'), 'utf8');
const read = (file) => require(path.join(__dirname, file));
const jobs = read('briefs.cjs');

async function asset(file, width) {
  const key = file + '@' + width;
  if (!assets.has(key)) {
    assert.match(file, /^\/[a-zA-Z0-9./-]+\.webp$/);
    assert.ok(!file.includes('..'));
    const url = local(file);
    const img = await sharp(url)
      .resize({ width, withoutEnlargement: true })
      .jpeg({ quality: 92, mozjpeg: true, chromaSubsampling: '4:4:4' })
      .toBuffer();
    assets.set(key, 'data:image/jpeg;base64,' + img.toString('base64'));
  }
  return assets.get(key);
}
async function produce(browser, topic, lang) {
  const sk = lang === 'sk';
  // Bind short Slovak prepositions and conjunctions to the following word.
  const t = (a, b) =>
    sk ? String(a).replace(/(^|[\s„(])([AaIiKkOoSsUuVvZz]) (?=[^\s])/gu, '$1$2\u00a0') : b;
  const detail = (id) => base + '?p=' + id + t('', '&lang=en');
  const view = (name) => base + '?' + t('', 'lang=en&') + 'view=' + name + '#projekty';
  const play = (id, option = '') => base + 'play/' + id + '/?lang=' + lang + option;
  const watch = (id) => base + '?watch=' + id + t('', '&lang=en');
  const repo = (id, file = '', version = 'main') =>
    git + '/' + id + (file ? '/blob/' + version + '/' + file : '');
  const release = (id) => repo(id) + '/releases/latest';
  const links = [];
  const scans = [];
  const photos = [];
  function anchor(href, markup, cls = '') {
    assert.ok(new URL(href).protocol === 'https:' && !/[\s@]/.test(href), href);
    links.push(href);
    return `<a class="${cls}" href="${esc(href)}" rel="noopener noreferrer">${markup}</a>`;
  }
  const list = (items) =>
    `<nav>${items.map(([label, url]) => anchor(url, esc(label))).join('')}</nav>`;
  function code(url, label) {
    const cmd = process.env.GUIDE_PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
    const [size, ink] = JSON.parse(
      execFileSync(cmd, ['-B', path.join(__dirname, 'qr.py'), url], { encoding: 'utf8' }),
    );
    scans.push(url);
    return anchor(
      url,
      `<svg role="img" aria-label="QR" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg"><rect fill="white" width="${size}" height="${size}"/><path fill="#101620" d="${ink}"/></svg><span>${esc(label)}</span>`,
      'qr',
    );
  }
  async function picture(id, frame, width = 760, href = detail(id)) {
    const record = screenshots[id].find((r) => r[0] === frame);
    assert.ok(record, id + '/' + frame);
    const file = screenshotUrl(id, frame, !sk);
    const src = await asset(file, width);
    photos.push(file);
    return anchor(href, `<img src="${src}" alt="${esc(record[sk ? 1 : 2])}">`, 'pic');
  }
  const { label, pages } = await jobs[topic]({
    sk,
    t,
    lang,
    base,
    git,
    view,
    detail,
    play,
    watch,
    repo,
    release,
    anchor,
    list,
    code,
    picture,
    esc,
  });
  const title = 'Ivan Beneda · ' + label;
  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><style>${baseStyle}</style></head><body><main>${pages.join('')}</main></body></html>`;
  const p = await browser.newPage({
    viewport: { width: 1366, height: 1100 },
    offline: true,
    javaScriptEnabled: true,
  });
  let errors = [],
    external = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('request', (r) => {
    if (!r.url().startsWith('data:')) external.push(r.url().slice(0, 20));
  });
  try {
    await p.emulateMedia({ media: 'print' });
    await p.setContent(html);
    const metrics = await p.evaluate(async () => {
      await Promise.all([...document.images].map((img) => img.decode()));
      await document.fonts.ready;
      if ([...document.fonts].some((f) => f.status !== 'loaded'))
        throw Error('A print font did not load');
      return [...document.querySelectorAll('article')].map((page) => {
        const r = page.getBoundingClientRect();
        const cut = [];
        const body = page.querySelector('[data-flow]');
        const foot = page.querySelector('footer');
        for (const node of page.querySelectorAll(
          'a, h1, h2, h3, p, aside, img, li, figcaption, nav, [data-check]',
        )) {
          const box = node.getBoundingClientRect();
          if (
            box.left < r.left - 0.8 ||
            box.right > r.right + 0.8 ||
            box.top < r.top - 0.8 ||
            box.bottom > r.bottom + 0.8 ||
            (node.scrollWidth > node.clientWidth + 1 && node.clientWidth > 0)
          )
            cut.push(node.tagName + ':' + node.textContent.slice(0, 29));
        }
        return {
          margin: Math.round(
            foot.getBoundingClientRect().top - body.getBoundingClientRect().bottom,
          ),
          cut,
          height: Math.round(r.height),
          content: Math.round(body.getBoundingClientRect().height),
          links: page.querySelectorAll('a').length,
        };
      });
    });
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    const stem = 'Ivan-Beneda-' + topic + '-' + lang;
    const pdf = await p.pdf({
      format: 'A4',
      preferCSSPageSize: true,
      printBackground: true,
      tagged: true,
      outline: true,
      margin: { top: 0, bottom: 0, left: 0, right: 0 },
    });
    const meta = { stem, title, lang, metrics, links, scans, photos };
    for (const [suffix, body] of [
      ['pdf', pdf],
      ['html', html],
      ['json', JSON.stringify(meta, null, 2) + '\n'],
    ]) {
      const dest = path.join(output, stem + '.' + suffix);
      fs.writeFileSync(dest, body, { flag: 'wx' });
      assert.ok(fs.readFileSync(dest).equals(Buffer.from(body)));
    }
    console.log(stem, pdf.length, JSON.stringify(metrics));
    if (metrics.length !== pages.length || metrics.some((m) => m.cut.length || m.margin < 6))
      process.exitCode = 2;
  } finally {
    await p.close();
  }
}
(async () => {
  assert.ok(process.argv[2] && choices.length && choices.every((n) => Object.hasOwn(jobs, n)));
  fs.mkdirSync(output);
  const browser = await chromium.launch({
    channel: process.env.CHANNEL || 'msedge',
    args: ['--disable-gpu'],
  });
  try {
    for (const name of choices) for (const lang of ['sk', 'en']) await produce(browser, name, lang);
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err.message.slice(0, 450));
  process.exitCode = 1;
});
