import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { collection } from '../lib/projects.js';
import { screenshots, screenshotUrl, thumbnailUrl, galleryId } from '../lib/screens.js';

function image(url) {
  const b = readFileSync(new URL('../public' + url, import.meta.url));
  assert.equal(b.toString('ascii', 0, 4), 'RIFF', url);
  assert.equal(b.toString('ascii', 8, 12), 'WEBP', url);
  assert.equal(b.readUInt32LE(4) + 8, b.length, url);
  let offset = 12,
    encoded = 0;
  while (offset < b.length) {
    const tag = b.toString('ascii', offset, offset + 4);
    assert.ok(
      ['VP8 ', 'VP8L', 'VP8X', 'ALPH', 'ICCP'].includes(tag),
      url + ' unexpected metadata ' + tag,
    );
    if (tag === 'VP8 ' || tag === 'VP8L') encoded++;
    const bytes = b.readUInt32LE(offset + 4);
    offset += 8 + bytes + (bytes % 2);
  }
  assert.equal(offset, b.length, url);
  assert.equal(encoded, 1, url);
  return b.length;
}
test('All 41 Vetrisko scenes have distinct English and Slovak captures, including touch controls', () => {
  const view = (url) => readFileSync(new URL('../public' + url, import.meta.url));
  assert.equal(screenshots.vetrisko.length, 41);
  for (const [key] of screenshots.vetrisko) {
    for (const path of [screenshotUrl, thumbnailUrl]) {
      const sk = path('vetrisko', key);
      const en = path('vetrisko', key, true);
      assert.notEqual(sk, en, key);
      assert(!view(sk).equals(view(en)), key);
    }
  }
});

test('All 24 Frame Lab captions have their own localized application captures', () => {
  assert.equal(screenshots.frame.length, 24);
  for (const [key] of screenshots.frame)
    for (const url of [screenshotUrl, thumbnailUrl])
      assert.notDeepEqual(
        readFileSync(new URL('../public' + url('frame', key), import.meta.url)),
        readFileSync(new URL('../public' + url('frame', key, true), import.meta.url)),
        key,
      );
});

test('Public gallery captures and thumbnails are in the bilingual manifest', () => {
  const shots = new Set(),
    thumbs = new Set();
  const ids = collection((sk) => sk).map((p) => p.id);
  assert.deepEqual(Object.keys(screenshots).sort(), ids.sort());
  for (const [id, frames] of Object.entries(screenshots)) {
    assert.match(id, /^[a-z0-9-]+$/);
    assert.ok(frames.length >= 2, id);
    let previewBytes = 0;
    for (const [i, [name, sk, en]] of frames.entries()) {
      assert.match(name, /^[a-zA-Z0-9-]+$/);
      assert.notEqual(sk, en);
      for (const label of [sk, en]) {
        assert.ok(label.trim().length > 8, id + ' ' + name);
        assert.doesNotMatch(label, /[@<>]|https?:|file:|[a-z]:[\\/]|[\r\n]/i);
      }
      for (const english of galleryId(id, true, name) !== id ? [false, true] : [false]) {
        const url = screenshotUrl(id, name, english);
        assert.ok(!shots.has(url), url);
        shots.add(url);
        image(url);
        const small = thumbnailUrl(id, name, english);
        assert.ok(!thumbs.has(small), small);
        thumbs.add(small);
        const thumbBytes = image(small);
        assert.ok(thumbBytes < 65000, small);
        if (i < 3) previewBytes += thumbBytes;
      }
    }
    assert.ok(previewBytes < 150000, id + ' oversized preview strip');
  }
  assert.equal(shots.size, 769);
  assert.equal(thumbs.size, shots.size);
  for (const [dir, allowed] of [
    ['screens', shots],
    ['thumbs', thumbs],
  ]) {
    const paths = readdirSync(new URL('../public/' + dir + '/', import.meta.url), {
      recursive: true,
      withFileTypes: true,
    });
    for (const f of paths.filter((f) => !f.isDirectory())) {
      const url =
        '/' + dir + '/' + f.parentPath.replaceAll('\\', '/').split('/').pop() + '/' + f.name;
      assert.ok(f.isFile() && allowed.has(url), 'unexpected asset ' + url);
    }
  }
});
