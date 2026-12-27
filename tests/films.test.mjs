import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { labs } from '../lib/labs.js';
import { footage } from '../lib/films.js';

test('Each gameplay route offers its own film, matching poster and caption tracks', () => {
  const sources = new Set();
  for (const [id, routes] of Object.entries(footage)) {
    const p = labs((sk) => sk).find((project) => project.id === id);
    assert.ok(p?.video && p.captions, id);
    assert.equal(routes[0][0], id);
    assert.ok(routes.length > 1);
    for (const [name, sk, en] of routes) {
      assert.match(name, /^[a-z0-9-]+$/);
      assert.ok(sk && en && sk !== en, name);
      assert.ok(!sources.has(name));
      sources.add(name);
      const file = (ext) => new URL('../public/' + name + '.' + ext, import.meta.url);
      const bytes = statSync(file('mp4')).size;
      assert.ok(bytes > 50000 && bytes < 25 * 1024 * 1024, name);
      assert.equal(readFileSync(file('webp')).toString('ascii', 8, 12), 'WEBP');
      const tracks = ['sk', 'en'].map((lang) => readFileSync(file(lang + '.vtt'), 'utf8'));
      assert.notEqual(tracks[0], tracks[1]);
      for (const text of tracks) {
        assert.match(text.trim(), /^WEBVTT/);
        const cues = Array.from(text.matchAll(/(\d\d:\d\d:\d\d\.\d{3}) --> (\d\d:\d\d:\d\d\.\d{3})/g));
        assert.ok(cues.length > 1, name);
        for (const [, start, end] of cues) assert.ok(start < end, name);
      }
    }
  }
});
