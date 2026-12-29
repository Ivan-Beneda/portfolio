import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { collection } from '../lib/projects.js';

const root = new URL('../public/', import.meta.url);
const asset = (path) => new URL('studio/' + path, root);
const text = (path) => readFileSync(asset(path), 'utf8');
const ids = [
  'copperwake',
  'tideglass',
  'vetrisko',
  'snowline-47',
  'medznik',
  'priehrada',
  'bellwood',
  'amber-circuit',
];
const starts = [0, 6, 12, 18, 24, 30, 36, 40];
const base = 'https://ivan-beneda.vezen.chatgpt.site/';

test('The screening can be read from HTML and each chapter points to a catalogued game', () => {
  for (const en of [false, true]) {
    const lang = en ? 'en' : 'sk';
    const page = en ? 'en/index.html' : 'index.html';
    const url = base + 'studio/' + (en ? 'en/' : '');
    const html = text(page);
    const head = html.split('</head>')[0];
    assert.ok(head.includes('<html lang="' + lang + '">'));
    assert.ok(head.includes('rel="canonical" href="' + url + '"'));
    assert.ok(head.includes('property="og:url" content="' + url + '"'));
    const img = 'og/view-gamedev-' + lang + '.jpg';
    assert.ok(head.includes('property="og:image" content="' + base + img + '"'));
    assert.ok(head.includes('name="twitter:image" content="' + base + img + '"'));
    assert.ok(existsSync(new URL(img, root)));
    assert.doesNotMatch(html, /mailto:|team project|tímov(?:ý|á|é)/i);
    assert.match(html, /<video [^>]*controls [^>]*preload="none"/);
    assert.doesNotMatch(html, /autoplay/i);
    assert.ok(html.includes('DMR 5.0 © ÚGKK SR'));
    assert.ok(html.includes('href="https://creativecommons.org/licenses/by/4.0/"'));
    assert.equal(html.match(/<track kind="captions"/g).length, 2);
    const games = collection((a, b) => (en ? b : a));
    const anchors = [...html.matchAll(/<a class="chapter" href="([^"]+)" data-time="(\d+)"/g)];
    assert.equal(anchors.length, ids.length);
    for (const [index, [, href, time]] of anchors.entries()) {
      const expected = ids[index];
      const game = games.find((p) => p.id === expected);
      assert.ok(game);
      assert.equal(href, base + '?p=' + expected + (en ? '&amp;lang=en' : ''));
      assert.equal(Number(time), starts[index]);
      assert.ok(html.includes('data-name="' + game.title + '"'));
    }
    for (const [, ref] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if (ref.startsWith('https://') || ref.startsWith('#')) continue;
      const resolved = new URL(ref, asset(page));
      assert.ok(resolved.href.startsWith(root.href));
      assert.ok(existsSync(resolved), ref);
    }
  }
});

test('Caption timing agrees in both languages and the compact copy transfers less than half', () => {
  const read = (lang) => {
    const data = text('film.' + lang + '.vtt').replace(/\r\n?/g, '\n');
    assert.ok(data.startsWith('WEBVTT\n\n'));
    return data
      .trim()
      .split('\n\n')
      .slice(1)
      .map((block) => {
        const [line, message] = block.split('\n');
        assert.ok(message.length > 5);
        const parts = line.match(/^00:00:(\d{2}\.\d{3}) --> 00:00:(\d{2}\.\d{3}) line:\d+%$/);
        assert.ok(parts, line);
        return parts.slice(1).map(Number);
      });
  };
  const times = read('sk');
  assert.equal(times.length, 16);
  assert.deepEqual(times, read('en'));
  let prior = 0;
  for (const [a, b] of times) {
    assert.ok(a >= prior && a < b && b <= 48);
    prior = b;
  }
  const size = (path) => statSync(asset(path)).size;
  const full = size('ivan-beneda-games.mp4');
  assert.ok(full > 0 && full < 20000000);
  assert.ok(size('compact.mp4') > 0 && size('compact.mp4') < full / 2);
  assert.ok(ids.reduce((s, id) => s + size('thumbs/' + id + '.webp'), 0) < 80000);
});
