import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { screenshots, screenshotUrl, thumbnailUrl } from '../lib/screens.js';
import { mirrored, revision } from '../lib/mirrored-captures.js';
import { serveCapture } from '../worker/gallery.js';

const file = (path) => readFileSync(new URL('../public' + path, import.meta.url));
const root = 'https://raw.githubusercontent.com/Ivan-Beneda/portfolio/' + revision + '/public';
const host = 'https://portfolio.example';
const sample = Object.keys(mirrored)[0];

test('The archive contains only secondary full-size gallery views, each with a local preview', () => {
  const secondary = new Set();
  for (const [id, views] of Object.entries(screenshots)) {
    for (const [i, [key]] of views.entries()) {
      for (const en of [false, true]) {
        const path = screenshotUrl(id, key, en);
        if (i < 3 || id === 'loans') assert.ok(!Object.hasOwn(mirrored, path), path);
        if (i >= 3 && path.startsWith('/screens/')) secondary.add(path);
        if (Object.hasOwn(mirrored, path)) {
          assert.ok(file(thumbnailUrl(id, key, en)).length > 0);
        }
      }
    }
  }
  assert.match(revision, /^[a-f0-9]{40}$/);
  assert.ok(Object.keys(mirrored).length > 0);
  for (const [path, [size, sha]] of Object.entries(mirrored)) {
    assert.ok(secondary.has(path), path);
    assert.match(path, /^\/screens\/[a-z0-9-]+\/[a-z0-9-]+\.webp$/);
    const b = file(path);
    assert.ok(size > 0 && size <= 1048576);
    assert.equal(b.length, size);
    assert.equal(createHash('sha256').update(b).digest('hex'), sha);
  }
});

test('Viewer data stays on this origin. Only the exact public image is requested and returned', async () => {
  const data = file(sample);
  let downloads = 0;
  async function get(url, options) {
    downloads++;
    assert.equal(url, root + sample);
    assert.equal(options.method, 'GET');
    assert.equal(options.redirect, 'manual');
    assert.equal(options.headers, undefined);
    assert.equal(options.body, undefined);
    return new Response(data, {
      headers: { 'Set-Cookie': 'example=external', 'Content-Type': 'text/plain' },
    });
  }
  const req = new Request(host + sample + '?next=elsewhere', {
    headers: { Cookie: 'sample=local', Referer: host + '/?p=unknown' },
  });
  const result = await serveCapture(req, get);
  assert.equal(result.status, 200);
  assert.equal(result.headers.get('content-type'), 'image/webp');
  assert.equal(result.headers.get('set-cookie'), null);
  assert.deepEqual(Buffer.from(await result.arrayBuffer()), data);
  const etag = result.headers.get('etag');
  assert.equal(etag, '"' + mirrored[sample][1] + '"');
  const head = await serveCapture(new Request(host + sample, { method: 'HEAD' }), get);
  assert.equal(head.status, 200);
  assert.equal(Number(head.headers.get('content-length')), data.length);
  assert.equal(head.body, null);
  for (const value of ['*', etag, '"another", W/' + etag]) {
    const unchanged = await serveCapture(
      new Request(req, { headers: { 'If-None-Match': value } }),
      get,
    );
    assert.equal(unchanged.status, 304);
    assert.equal(unchanged.body, null);
  }
  assert.equal(downloads, 2);
});

test('Missing, truncated, oversized, changed or redirected responses cannot masquerade as an image', async () => {
  const b = file(sample);
  const req = new Request(host + sample);
  const bad = Buffer.from(b);
  bad[bad.length - 1] ^= 1;
  for (const get of [
    () => new Response(null, { status: 404 }),
    () => new Response(b.subarray(0, -1)),
    () => new Response(Buffer.concat([b, Buffer.of(0)])),
    () => new Response(bad),
    () => Response.redirect('https://elsewhere.example/'),
    () => {
      throw Error('offline');
    },
  ]) {
    const res = await serveCapture(req, get);
    assert.equal(res.status, 503);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.equal(res.headers.get('location'), null);
    assert.equal(res.body, null);
  }
});

test('Other files and methods fall through without a network request', async () => {
  let calls = 0;
  const get = () => {
    calls++;
  };
  for (const path of [
    '/',
    '/screens/unknown/test.webp',
    sample + '.js',
    sample + '/file',
    sample.replace('/screens/', '/thumbs/'),
    '/__proto__',
    '/constructor',
    '/screens/%2fother',
  ]) {
    assert.equal(await serveCapture(new Request(host + path), get), null, path);
  }
  for (const method of ['POST', 'PATCH', 'OPTIONS']) {
    assert.equal(await serveCapture(new Request(host + sample, { method }), get), null);
  }
  assert.equal(calls, 0);
});
