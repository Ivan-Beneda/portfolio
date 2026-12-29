// Read-only deployment checks. The local development server keeps complete film files.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { singles, smallEdition } = require('../lib/editions.js');
const base = new URL(process.env.QA_BASE || 'http://127.0.0.1:8793/');
const request = (url, method) =>
  fetch(url, {
    method,
    credentials: 'omit',
    redirect: 'manual',
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(30000),
  });

test('Existing MP4 paths lead to exact original bytes without forwarding URL parameters', async (t) => {
  let total = 0;
  for (const [file, [bytes, integrity]] of Object.entries(singles)) {
    const expected = smallEdition(file);
    for (const method of ['HEAD', 'GET']) {
      const redirect = await request(new URL(file + '?lang=sk', base), method);
      assert.equal(redirect.status, 307, method + ' ' + file);
      assert.equal(redirect.headers.get('location'), expected.url);
      assert.equal(redirect.headers.get('referrer-policy'), 'no-referrer');
      assert.match(redirect.headers.get('cache-control'), /\bno-store\b/);
      await redirect.body?.cancel();
    }
    const source = new URL(expected.url);
    assert.equal(source.origin, 'https://raw.githubusercontent.com');
    assert.equal(source.pathname, '/Ivan-Beneda/portfolio/' + expected.file[0] + '/public' + file);
    assert.equal(source.search, '');
    const response = await request(source, 'GET');
    assert.equal(response.status, 200);
    const data = Buffer.from(await response.arrayBuffer());
    assert.equal(data.length, bytes);
    assert.equal('sha256-' + createHash('sha256').update(data).digest('base64'), integrity);
    assert.equal(data.toString('ascii', 4, 8), 'ftyp');
    total += bytes;
  }
  t.diagnostic(Object.keys(singles).length + ' single-edition movies, ' + total + ' bytes');
});
