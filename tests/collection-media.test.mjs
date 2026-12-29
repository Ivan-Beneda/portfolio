import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync, existsSync } from 'node:fs';
import { collection } from '../lib/projects.js';
import { linkMetadata } from '../lib/previews.js';
import { masters, archiveUrl } from '../lib/films.js';
import {
  artwork,
  cardPath,
  previewClip,
  programme,
  filmPath,
  filmId,
  duration,
  timecode,
  filmMeta,
} from '../lib/collection-media.js';

const sk = (a) => a,
  en = (a, b) => b;
const projects = collection(sk);
const films = programme(projects, sk);
const publicFile = (url) => new URL('../public' + url, import.meta.url);
const bytes = (url) => readFileSync(publicFile(url));

test('The catalogue shows smaller versions of full captures at unchanged project URLs', () => {
  const ids = new Set(),
    cards = new Set();
  let source = 0,
    previews = 0;
  for (const p of projects) {
    const full = artwork(p),
      file = cardPath(p);
    assert(!ids.has(p.id) && !cards.has(file), p.id);
    ids.add(p.id);
    cards.add(file);
    const a = bytes(full),
      b = bytes(file);
    for (const data of [a, b]) assert.equal(data.toString('ascii', 8, 12), 'WEBP', file);
    if (p.companion) assert.equal(full, p.companion.poster);
    assert(b.length <= a.length, p.id);
    source += a.length;
    previews += b.length;
  }
  assert(previews < source * 0.35);
});
test('Eighteen localized covers keep the same framing at both display densities', () => {
  const local = [];
  for (const p of projects) {
    const full = artwork(p, true);
    const small = cardPath(p, true);
    if (full === artwork(p)) {
      assert.equal(small, cardPath(p));
      continue;
    }
    assert.equal(small, '/cards/' + p.id + '-en.webp');
    assert.notDeepEqual(bytes(small), bytes(cardPath(p)));
    assert.ok(bytes(small).length < bytes(full).length);
    assert.equal(bytes(small).toString('ascii', 8, 12), 'WEBP');
    local.push(p.id);
  }
  assert.deepEqual(local.sort(), [
    'amber-circuit',
    'atlas-obci',
    'copperwake',
    'dielna',
    'dvorna',
    'economy-lab',
    'frame',
    'kolobeh',
    'medznik',
    'montio-workflow',
    'pathsmith',
    'prestup-bk',
    'priehrada',
    'protisvit',
    'solstice-drift',
    'tune',
    'vetrisko',
    'vyjazd',
  ]);
});

test('Focus previews keep the English interface and use the matching master for Copperwake', () => {
  const served = [];
  for (const p of collection(en)) {
    const src = previewClip(p, true);
    if (['protisvit', 'sachta'].includes(p.id)) assert.equal(src, '', p.id);
    if (cardPath(p, true) === cardPath(p) || !src) continue;
    assert.equal(src, '/' + p.id + '-en-loop.mp4');
    const track = bytes(src);
    assert.equal(track.toString('ascii', 4, 8), 'ftyp');
    assert(!track.includes(Buffer.from('soun')), p.id);
    served.push(p.id);
  }
  assert.deepEqual(served.sort(), [
    'atlas-obci',
    'copperwake',
    'economy-lab',
    'frame',
    'medznik',
    'montio-workflow',
    'prestup-bk',
    'priehrada',
    'solstice-drift',
    'vetrisko',
    'vyjazd',
  ]);
  const english = programme(collection(en), en).filter((f) => f.primary && f.p.id === 'copperwake');
  assert.deepEqual(
    english.map((f) => f.id),
    ['copperwake-all'],
  );
});

test('The localized studio conflict leads into the two real backends', () => {
  for (const [t, id, fixture] of [
    [sk, 'dvorna-change', 'D1'],
    [en, 'dvorna-change-en', 'Java 21 · SQLite'],
  ]) {
    const cuts = programme(collection(t), t).filter((entry) => entry.p.id === 'dvorna');
    assert.deepEqual(
      cuts.map((c) => c.length),
      [36, 23, 22],
    );
    const feature = cuts.find((c) => c.primary);
    assert.equal(feature.id, id);
    assert.equal(feature.tech, fixture);
    assert.equal(feature.web, true);
    assert.equal(feature.master, null);
  }
});
test('Nanite and Protisvit open in the selected language alongside both Medzník recordings', () => {
  for (const t of [sk, en]) {
    const cuts = programme(collection(t), t).filter((entry) => entry.p.id === 'frame');
    assert.deepEqual(
      cuts.map((entry) => entry.id),
      ['frame', 'frame-en', 'frame-pacing', 'frame-saving'],
    );
    const main = cuts.find((entry) => entry.primary);
    assert.equal(main.id, t === en ? 'frame-en' : 'frame');
    assert.equal(main.length, 48);
    assert.equal(main.poster, '/' + main.id + '.webp');
    for (const cut of cuts.slice(0, 2))
      for (const lang of ['sk', 'en']) {
        const cc = bytes(cut.caption + lang + '.vtt').toString('utf8');
        assert.equal(cc.split(' --> ').length - 1, 13);
        assert.match(cc, lang === 'sk' ? /medián priemerov/ : /median\s+of five run averages/);
      }
  }
});
test('Matched releases open in the current language and leave the earlier walkthrough available', () => {
  for (const [id, prefix, seconds] of [
    ['atlas-obci', 'atlas-years', 40],
    ['vyjazd', 'vyjazd-plans', 44],
    ['prestup-bk', 'prestup-choice', 29],
    ['montio-workflow', 'montio-reconcile', 40],
    ['economy-lab', 'economy-limits', 36],
  ]) {
    for (const t of [sk, en]) {
      const routes = programme(collection(t), t).filter((entry) => entry.p.id === id);
      assert.deepEqual(
        routes.map((item) => item.id),
        [id, prefix, prefix + '-en'],
      );
      const cut = routes.find((entry) => entry.primary);
      assert.equal(cut.id, prefix + (t === en ? '-en' : ''));
      assert.equal(cut.video, '/' + cut.id + '.mp4');
      assert.equal(cut.poster, '/' + cut.id + '.webp');
      assert.equal(cut.length, seconds);
      assert.ok(routes[0].master);
      for (const track of ['sk', 'en']) assert.ok(bytes(cut.caption + track + '.vtt').length > 100);
    }
  }
});
test('One primary recording per filmed project with a choice of cuts', () => {
  assert.deepEqual(
    films.filter((f) => f.primary).map((f) => f.p.id),
    projects.filter(filmId).map((p) => p.id),
  );
  assert.deepEqual([...new Set(films.map((f) => f.id))].sort(), Object.keys(duration).sort());
  assert.equal(films.length, Object.keys(duration).length);
  assert(films.filter((f) => f.p.id === 'copperwake').length >= 4);
  assert(films.some((f) => f.id === 'Trnky' && f.caption === '/Trnky-'));
  assert.equal(films.find((f) => f.id === 'clockwork').title, 'SWITCHBOARD 07');
  assert.notEqual(films.find((f) => f.id === 'numerion').title, 'Numerion');
  assert.equal(timecode(0), '0:00');
  assert.equal(timecode(60), '1:00');
});
test('A second light leads into Vetrisko without replacing either flight', () => {
  for (const t of [sk, en]) {
    const cuts = programme(collection(t), t).filter((f) => f.p.id === 'vetrisko');
    assert.deepEqual(
      cuts.map((f) => [f.id, f.primary, f.length]),
      [
        ['vetrisko', false, 40],
        ['vetrisko-landing', false, 10],
        ['vetrisko-light', true, 39],
      ],
    );
    const light = cuts[2];
    assert.equal(light.route, t('Druhé svetlo', 'A second light'));
    assert.equal(light.original, 'vetrisko-light');
    assert.equal(light.poster, artwork(light.p));
    assert.equal(light.p.clip, '/vetrisko-light-loop.mp4');
    assert.equal(light.p.embed, true);
    assert.equal(light.p.size, t('51,7 MB', '51.7 MB'));
  }
});
test('Night Six opens first while the original cup link remains playable', () => {
  for (const t of [sk, en]) {
    const races = programme(collection(t), t).filter((f) => f.p.id === 'amber-circuit');
    assert.deepEqual(
      races.map((r) => r.id),
      ['amber-circuit', 'amber-endurance'],
    );
    const [cup, night] = races;
    assert.equal(cup.primary, false);
    assert.equal(night.primary, true);
    assert.equal(night.original, 'amber-endurance');
    assert.equal(night.web, true);
    assert.equal(night.poster, artwork(night.p));
    assert.equal(night.p.clip, '/amber-endurance-loop.mp4');
    assert.equal(night.length, 42);
    assert.equal(cup.length, 18);
  }
});
for (const project of ['medznik', 'protisvit']) {
  test(project + ' defaults to the localized Windows footage in both catalogues', () => {
    for (const [t, id] of [
      [sk, project],
      [en, project + '-en'],
    ]) {
      const entries = programme(collection(t), t).filter((f) => f.p.id === project);
      assert.deepEqual(
        entries.filter((f) => f.primary).map((f) => f.id),
        [id],
      );
      assert.deepEqual(
        entries.map((f) => f.id),
        [project, project + '-en'],
      );
      for (const entry of entries) {
        assert.equal(entry.web, false);
        assert.equal(entry.video, '/' + entry.id + '.mp4');
        assert.equal(entry.original, entry.id);
        assert.equal(entry.poster, '/' + entry.id + '.webp');
      }
    }
  });
}
test('All programme posters, subtitle tracks and durations belong to the released files', () => {
  for (const item of films) {
    const { id, poster, video, length, master, caption } = item;
    assert.equal(bytes(poster).toString('ascii', 8, 12), 'WEBP', poster);
    if (master) {
      assert.equal(video, archiveUrl(id, masters[id][0]));
      assert.equal(master[1], masters[id][1]);
    } else assert.equal(video, '/' + id + '.mp4');
    const local = '/' + id + '.mp4';
    if (!master || existsSync(publicFile(local))) {
      const b = bytes(local),
        start = b.indexOf('mvhd') + 4;
      assert.ok(start > 4 && start + 34 < b.length, id);
      const pos = start + (b[start] === 1 ? 20 : 12);
      const ticks = b[start] === 1 ? Number(b.readBigUInt64BE(pos + 4)) : b.readUInt32BE(pos + 4);
      const seconds = ticks / b.readUInt32BE(pos);
      assert.equal(Math.round(seconds), length, id);
      if (master) assert.equal(statSync(publicFile(local)).size, master[1]);
    }
    for (const lang of ['sk', 'en']) {
      const cc = bytes(caption + lang + '.vtt').toString('utf8');
      assert(cc.trim().startsWith('WEBVTT') && cc.includes(' --> '), id + ' ' + lang);
    }
  }
});
test('Every copied route previews the right title, language and project artwork', () => {
  for (const english of [false, true])
    for (const entry of programme(collection(english ? en : sk), english ? en : sk)) {
      const basic = linkMetadata(entry.p, '', {}, english);
      const meta = filmMeta(basic, entry, english);
      const url = new URL(meta.openGraph.url);
      assert.equal(url.pathname + url.search, filmPath(entry.id, english));
      assert.equal(url.searchParams.get('watch'), entry.id);
      assert.equal(url.searchParams.has('p'), false);
      assert.deepEqual(meta.openGraph.images, basic.openGraph.images);
      assert(meta.title.startsWith(entry.titleLine));
      assert.equal(meta.twitter.title, meta.title);
      assert(meta.description.includes(timecode(entry.length)));
    }
});
