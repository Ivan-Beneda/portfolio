// Check the actual server response seen by a crawler that runs no client JavaScript.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { join } = require('node:path');
const { collection, collectionMeta } = require('../lib/projects.js');
const { linkMetadata, previewViews } = require('../lib/previews.js');
const base = new URL(process.env.QA_BASE || 'http://127.0.0.1:8793/');
const deployed = new URL('https://ivan-beneda.vezen.chatgpt.site/');
const replacements = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  '#x27': "'",
  '#39': "'",
  '#x2F': '/',
};
function attributes(head) {
  const result = new Map();
  for (const tag of head.match(/<meta\s[^>]+>/gi) || []) {
    const attrs = Object.fromEntries(
      [...tag.matchAll(/([a-z-]+)="([^"]*)"/gi)].map(([, name, v]) => [
        name,
        v.replace(/&(amp|quot|apos|lt|gt|#x27|#39|#x2F);/g, (_, name) => replacements[name]),
      ]),
    );
    const key = attrs.name || attrs.property;
    if (!/^(og|twitter):/.test(key || '')) continue;
    assert.equal(result.has(key), false, 'duplicate tag ' + key);
    result.set(key, attrs.content);
  }
  return result;
}
async function request(path, type) {
  const url = new URL(path, base);
  assert.equal(url.origin, base.origin);
  const r = await fetch(url, {
    redirect: 'error',
    // The framework streams metadata for regular browsers and emits it
    // inside <head> for social previews. Ask for the latter explicitly.
    headers: {
      Accept: type,
      'User-Agent': 'PortfolioPreviewTest/1.0 (LinkedInBot rendering check)',
    },
    signal: AbortSignal.timeout(25000),
  });
  assert.equal(r.status, 200, path);
  assert.equal(r.headers.get('content-type').split(';')[0], type, path);
  return r;
}
async function batch(items, run) {
  let i = 0;
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      while (i < items.length) await run(items[i++]);
    }),
  );
}
test('Direct SK and EN links deliver the expected title, alternative text and JPEG bytes', async (t) => {
  const shots = new Set(),
    routes = [];
  for (const english of [false, true]) {
    const translate = (a, b) => (english ? b : a);
    const projects = collection(translate).filter((p) => p.id !== 'loans');
    for (const [p, key] of [
      ...previewViews.map((key) => [null, key]),
      ...projects.map((p) => [p, '']),
    ]) {
      const { openGraph: og } = linkMetadata(p, key, collectionMeta(key, translate), english);
      assert.ok(og.url.startsWith(deployed.href));
      routes.push(og);
    }
  }
  await batch(routes, async (og) => {
    const path = og.url.slice(deployed.href.length);
    const response = await request('./' + path, 'text/html');
    const head = (await response.text()).split('</head>')[0];
    const fields = attributes(head),
      im = og.images[0];
    for (const [name, value] of Object.entries({
      'og:url': og.url,
      'og:title': og.title,
      'og:description': og.description,
      'og:locale': og.locale,
      'og:image': im.url,
      'og:image:alt': im.alt,
      'og:image:width': String(im.width),
      'og:image:height': String(im.height),
      'og:image:type': im.type,
      'twitter:image': im.url,
      'twitter:image:alt': im.alt,
      'twitter:card': 'summary_large_image',
    })) {
      assert.equal(fields.get(name), value, path + ' ' + name);
    }
    const file = im.url.slice(deployed.href.length);
    assert.match(file, /^og\/[a-z0-9-]+\.jpg$/);
    shots.add(file);
  });
  await batch([...shots], async (file) => {
    const expected = await readFile(join(__dirname, '..', 'public', file));
    const r = await request(file, 'image/jpeg');
    const photo = Buffer.from(await r.arrayBuffer());
    assert.equal(photo.length, expected.length, file + ' length');
    assert.ok(photo.equals(expected), file + ' contents');
  });
  t.diagnostic(routes.length + ' server-rendered pages, ' + shots.size + ' unique JPEGs');
});
