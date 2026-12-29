import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { collection } from '../lib/projects.js';
import { footage, masters, originals } from '../lib/films.js';
import { smaller, singles, smallEdition } from '../lib/editions.js';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
test('The small versions resolve to reviewed files and cannot redirect other URLs', () => {
  for (const [url, [bytes, integrity]] of Object.entries(smaller)) {
    const item = smallEdition(url);
    const id = url.slice(1, -4);
    if (id === 'amber-circuit') {
      // This short recording has a single edition in both repositories.
      const single = readFileSync(new URL('../public' + url, import.meta.url));
      assert.equal(single.length, bytes);
      assert.equal('sha256-' + createHash('sha256').update(single).digest('base64'), integrity);
    } else {
      assert.ok(Object.hasOwn(originals, id));
      assert(bytes < originals[id][1]);
    }
    assert.match(
      item.url,
      /^https:\/\/raw\.githubusercontent\.com\/Ivan-Beneda\/portfolio\/[0-9a-f]{40}\/public\/editions\/[a-z0-9-]+\.mp4$/,
    );
    assert(item.url.endsWith(url));
    const mirror = new URL('../public/editions' + url, import.meta.url);
    const data = readFileSync(
      existsSync(mirror) ? mirror : new URL('../public' + url, import.meta.url),
    );
    assert.equal(data.length, bytes);
    assert.equal('sha256-' + createHash('sha256').update(data).digest('base64'), integrity);
    assert.deepEqual(item.file.slice(1), [bytes, integrity]);
  }
  for (const path of [
    '/constructor',
    '__proto__',
    '/../file',
    '//host',
    '',
    '/Trnky.mp4',
    '/Vetrisko.mp4',
    '/sachta.mp4/extra',
    '/showreel.mp4',
    '/snowline-47.mp4?next=',
  ])
    assert.equal(smallEdition(path), null);
});

test('Original-size walkthroughs resolve only to reviewed public recordings', () => {
  const sources = Object.values(footage).flatMap((cuts) => cuts.map(([id]) => id));
  assert.equal(Object.keys(singles).length, 6);
  for (const [url, [size, integrity]] of Object.entries(singles)) {
    assert.match(url, /^\/[a-z0-9-]+\.mp4$/);
    const id = url.slice(1, -4);
    assert.ok(sources.includes(id));
    assert.ok(!Object.hasOwn(originals, id));
    assert.ok(!Object.hasOwn(masters, id));
    assert.ok(!Object.hasOwn(smaller, url));
    const { url: remote, file } = smallEdition(url);
    assert.match(file[0], /^[a-f0-9]{40}$/);
    assert.equal(
      remote,
      'https://raw.githubusercontent.com/Ivan-Beneda/portfolio/' + file[0] + '/public' + url,
    );
    assert.deepEqual(file.slice(1), [size, integrity]);
    const src = readFileSync(new URL('../public' + url, import.meta.url));
    assert.equal(src.length, size);
    assert.equal('sha256-' + createHash('sha256').update(src).digest('base64'), integrity);
    for (const key of [url.toUpperCase(), url + '?next=x', '/' + url, '/..' + url, [url], null]) {
      assert.equal(smallEdition(key), null);
    }
  }
});

test('Each gameplay route offers its own film, matching poster and caption tracks', () => {
  const sources = new Set();
  for (const [id, routes] of Object.entries(footage)) {
    const p = collection((sk) => sk).find((project) => project.id === id);
    assert.ok(p?.video && p.captions, id);
    assert.equal(routes[0][0], id);
    assert.ok(routes.length > 1);
    for (const [name, sk, en] of routes) {
      assert.match(name, /^[a-z0-9-]+$/);
      assert.ok(sk && en && sk !== en, name);
      assert.ok(!sources.has(name));
      sources.add(name);
      const file = (ext) => new URL('../public/' + name + '.' + ext, import.meta.url);
      const remote = name === id && p.master;
      const available = existsSync(file('mp4'));
      const bytes = available ? statSync(file('mp4')).size : remote?.[1];
      if (remote) {
        assert.equal(bytes, remote[1]);
        assert.ok(p.video.endsWith('/' + remote[0] + '/public/' + id + '.mp4'));
        if (available) assert.equal('sha256-' + createHash('sha256').update(readFileSync(file('mp4'))).digest('base64'), remote[2]);
      } else assert.ok(available, name);
      // In the public checkout a recording can be the larger master.
      // Keep the distribution cap for actual playback editions.
      const compact = smallEdition('/' + name + '.mp4');
      const master = originals[name];
      if (compact && bytes === master?.[1]) {
        const hash = createHash('sha256').update(readFileSync(file('mp4'))).digest('base64');
        assert.equal('sha256-' + hash, master[2], name);
        assert(bytes < 95_000_000, name);
      } else {
        assert.ok(bytes > 50000 && bytes < 25 * 1024 * 1024, name);
      }
      if (compact) assert(compact.file[1] > 50000 && compact.file[1] < 25 * 1024 * 1024, name);
      assert.equal(readFileSync(file('webp')).toString('ascii', 8, 12), 'WEBP');
      const tracks = ['sk', 'en'].map((lang) => readFileSync(file(lang + '.vtt'), 'utf8'));
      assert.notEqual(tracks[0], tracks[1]);
      for (const text of tracks) {
        assert.match(text.trim(), /^WEBVTT/);
        const cues = Array.from(
          text.matchAll(/(\d\d:\d\d:\d\d\.\d{3}) --> (\d\d:\d\d:\d\d\.\d{3})/g),
        );
        assert.ok(cues.length > 1, name);
        for (const [, start, end] of cues) assert.ok(start < end, name);
      }
    }
  }
});
