// Run from the portfolio root after rendering and before publishing the two cuts.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { timeline } = require('../scripts/film-plan.cjs');
const root = path.join(__dirname, '../public');
const asset = (file) => fs.readFileSync(path.join(root, file));
const read = (file) => asset(file).toString('utf8').replace(/\r\n/g, '\n');
const rows = [
  [
    'studio',
    'studio/film.',
    [0, 6, 12, 18, 24, 30, 36, 40, 44.5, 48],
    [
      'copperwake',
      'tideglass',
      'vetrisko',
      'snowline-47',
      'medznik',
      'priehrada',
      'bellwood',
      'amber-circuit',
    ],
    16,
  ],
  [
    'portfolio',
    'showreel.',
    [0, 6, 12, 18, 24, 30, 36, 42, 48, 52, 56, 60],
    [
      'amber-circuit',
      'atlas-forge',
      'numerion',
      'minitrnava-lab',
      'sachta',
      'montio-workflow',
      'vyjazd',
      'rezia',
      'skyweave',
      'copperwake',
    ],
    19,
  ],
];
for (const [edition, stem, times, names, count] of rows) {
  test(edition + ' has complete chapters and synchronised descriptive captions', () => {
    const { cut, shots, captions } = timeline(edition);
    assert.deepEqual(
      shots.map((row) => row[1]),
      names,
    );
    assert.deepEqual([...shots.map((row) => row[0]), cut.end.at, cut.duration], times);
    let at = 0;
    for (const [index, scene] of cut.scenes.entries()) {
      assert.equal(scene.at * 30, at);
      assert.ok(scene.at + scene.proof < times[index + 1]);
      for (const [source, start, length] of scene.pieces) {
        assert.match(source, /^[a-z0-9-]+$/i);
        assert.ok(Number.isFinite(start) && start >= 0 && length > 0);
        at += Math.round(length * 30);
      }
    }
    assert.equal(at, cut.end.at * 30);
    let timesSK;
    for (const lang of ['sk', 'en']) {
      const file = read(stem + lang + '.vtt');
      assert.equal(file, captions(lang === 'en'));
      const [tag, ...items] = file.trimEnd().split('\n\n');
      assert.equal(tag, 'WEBVTT');
      assert.equal(items.length, count);
      const positions = items.map((block) => {
        const lines = block.split('\n');
        assert.equal(lines.length, 2);
        const timing = lines[0].match(
          /^00:00:(\d{2}\.\d{3}) --> 00:00:(\d{2}\.\d{3}) line:(\d+)%$/,
        );
        assert.ok(timing, lines[0]);
        const [start, end, lane] = timing.slice(1).map(Number);
        assert.ok(start < end && lane > 0 && lane < 80);
        assert.ok(!times.some((b) => start < b && b < end), 'A cue straddles a chapter boundary');
        assert.ok(lines[1].length >= 5 && [...lines[1]].length / (end - start) <= 17);
        return [start, end, lane];
      });
      if (lang === 'sk') timesSK = positions;
      else assert.deepEqual(positions, timesSK);
      for (const [i, t] of times.slice(0, -1).entries()) {
        assert.ok(positions.some(([start, end]) => start >= t && end <= times[i + 1]));
      }
    }
  });
}
test('Both local screening pages carry the terrain attribution and the current chapter list', () => {
  const { cut } = timeline('studio');
  for (const lang of ['sk', 'en']) {
    const html = read(lang === 'sk' ? 'studio/index.html' : 'studio/en/index.html');
    assert.match(html, /DMR 5\.0 © ÚGKK SR/);
    assert.ok(html.includes('https://www.skgeodesy.sk/geoportal/inspire/udaje-stiahnutie/'));
    assert.ok(html.includes('https://creativecommons.org/licenses/by/4.0/'));
    assert.equal((html.match(/<track kind="captions"/g) || []).length, 2);
    assert.ok(!/autoplay|mailto:|file:\/|localhost/.test(html));
    const links = [
      ...html.matchAll(
        /class="chapter" href="https:\/\/ivan-beneda\.vezen\.chatgpt\.site\/[?]p=([a-z0-9-]+)(?:&amp;lang=en)?" data-time="(\d+)"/g,
      ),
    ];
    assert.deepEqual(
      links.map(([, id, t]) => [id, Number(t)]),
      cut.scenes.map((s) => [s.id, s.at]),
    );
  }
  const screen = fs.readFileSync(path.join(__dirname, '../scripts/screening.py'), 'utf8');
  const thumbs = screen.match(/NAMES\s*=\s*\[[\s\S]*?\]/)[0];
  assert.deepEqual(
    [...thumbs.matchAll(/'([a-z0-9-]+)'/g)].map((m) => m[1]),
    cut.scenes.map((r) => r.id),
  );
  let size = 0;
  for (const { id } of cut.scenes) {
    const webp = asset('studio/thumbs/' + id + '.webp');
    assert.equal(webp.subarray(8, 12).toString(), 'WEBP');
    assert.equal(webp.readUInt32LE(4), webp.length - 8);
    size += webp.length;
  }
  assert.ok(size < 80000);
});
