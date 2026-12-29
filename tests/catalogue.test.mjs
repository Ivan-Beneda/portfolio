import test from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { collection, collectionMeta } from '../lib/projects.js';
import { labs } from '../lib/labs.js';
import { galleryId } from '../lib/screens.js';
import { linkMetadata, previewViews } from '../lib/previews.js';
import { handle } from '../lib/labs/meadow/api.ts';
import { validate } from '../lib/labs/request.ts';
import { create, snapshot, points, suggest, buy, tick } from '../lib/labs/meadow/valley.ts';

const en = (a, b) => b,
  sk = (a, b) => a;
const asset = (p) => assert.ok(statSync(new URL('../public/' + p, import.meta.url)).size > 0, p);
test('Collection links have matching titles, previews and field guides', () => {
  for (const key of [
    'all',
    'games',
    'apps',
    'web',
    'windows',
    'slovensko',
    'ucm',
    'trnava',
    'gamedev',
  ]) {
    for (const t of [en, sk]) {
      const meta = collectionMeta(key, t);
      assert.match(meta.title, / · Ivan Beneda$/);
      assert.ok(meta.description.length > 38);
      asset(meta.image + '.webp');
    }
  }
  for (const key of ['constructor', '__proto__', 'unknown'])
    assert.deepEqual(collectionMeta(key, sk), collectionMeta('', sk));
  for (const lang of ['sk', 'en']) {
    asset('Ivan-Beneda-Slovensko-' + lang + '.pdf');
    asset('Ivan-Beneda-Game-Dev-' + lang + '.pdf');
    asset('copperwake-all.' + lang + '.vtt');
  }
  asset('minitrnava-lab-loop.mp4');
  asset('Trnky.mp4');
  asset('copperwake-all.mp4');
  asset('copperwake-all.webp');
  asset('models/index.html');
  for (const name of ['pip', 'tram', 'tug', 'lark']) asset('model-' + name + '.webp');
});

test('Public links expose localized Open Graph and large image metadata without client scripts', () => {
  const base = 'https://ivan-beneda.vezen.chatgpt.site/';
  const used = new Set();
  for (const t of [en, sk]) {
    const english = t === en;
    const cases = [...previewViews.map((key) => [null, key]), ...collection(t).map((p) => [p, ''])];
    const urls = new Set();
    for (const [project, key] of cases) {
      const selection = collectionMeta(key, t);
      const meta = linkMetadata(project, key, selection, english);
      const graph = meta.openGraph;
      const image = graph.images[0];
      assert.equal(graph.type, 'website');
      assert.equal(graph.locale, english ? 'en_GB' : 'sk_SK');
      assert.equal(graph.description, project?.desc || selection.description);
      assert.equal(graph.title, meta.title);
      assert.equal(meta.twitter.card, 'summary_large_image');
      assert.equal(image.type, 'image/jpeg');
      assert.deepEqual([image.width, image.height], [1200, 630]);
      assert.equal(image.url, meta.twitter.images[0].url);
      const heading = project ? project.title + ' · ' + project.tech.join(' · ') : selection.title;
      assert.ok(image.alt.startsWith(heading + '. '));
      assert.ok(image.alt.length > heading.length + 15 && image.alt.length <= 230);
      assert.equal(image.alt, meta.twitter.images[0].alt);
      const other = linkMetadata(project, key, selection, !english);
      assert.notEqual(image.alt, other.openGraph.images[0].alt);
      assert.ok(image.url.startsWith(base + 'og/'));
      if (project && project.id !== 'cabin') {
        const name = galleryId(project.id, english, 'cover');
        assert.equal(image.url, base + 'og/' + name + '.jpg');
        assert.equal(
          image.url === other.openGraph.images[0].url,
          galleryId(project.id, true, 'cover') === project.id,
        );
      }
      const local = image.url.slice(base.length);
      assert.match(local, /^og\/[a-z0-9-]+\.jpg$/);
      asset(local);
      used.add(local);
      const url = new URL(graph.url);
      assert.equal(url.origin + '/', base);
      assert.equal(url.searchParams.get('lang'), english ? 'en' : null);
      assert.equal(url.searchParams.get('p'), project?.id || null);
      assert.equal(url.searchParams.get('view'), key || null);
      assert.equal(urls.has(graph.url), false);
      urls.add(graph.url);
    }
    const home = linkMetadata(null, '', collectionMeta('', t), english);
    for (const invalid of ['__proto__', 'bad', 'constructor', '../data']) {
      assert.deepEqual(linkMetadata(null, invalid, collectionMeta(invalid, t), english), home);
    }
  }
  const extra = collection(en).filter((p) => galleryId(p.id, true, 'cover') !== p.id);
  assert.equal(extra.length, 18);
  // One extra view for Cabin, whose title itself changes with the language.
  assert.equal(used.size, previewViews.length * 2 + collection(en).length + 1 + extra.length);
});

test('Catalogue uses stable identifiers, complete local assets and bilingual entries', () => {
  const projects = collection(en),
    slovak = collection(sk);
  const ids = projects.map((p) => p.id);
  assert.equal(new Set(ids).size, projects.length);
  assert.deepEqual(
    slovak.map((p) => p.id),
    ids,
  );
  for (const p of projects) {
    asset(p.id + '.webp');
    if (p.extra) asset(p.extra + '.webp');
    if (p.related) assert.ok(ids.includes(p.related));
    if (p.master) {
      const [commit, bytes, integrity] = p.master;
      assert.match(commit, /^[0-9a-f]{40}$/);
      assert.equal(
        p.video,
        'https://raw.githubusercontent.com/Ivan-Beneda/portfolio/' +
          commit +
          '/public/' +
          p.id +
          '.mp4',
      );
      assert.ok(bytes > 50000 && bytes < 25000000);
      assert.match(integrity, /^sha256-[a-zA-Z0-9+/]{43}=$/);
    } else if (p.video) asset(p.video.slice(1));
    if (p.clip) {
      assert.ok(p.video && p.video !== p.clip);
      const short = statSync(new URL('../public/' + p.clip.slice(1), import.meta.url));
      assert.ok(short.size > 0 && short.size < 2000000, 'hover excerpt exceeds the card budget');
    }
    if (p.captions) for (const lang of ['sk', 'en']) asset(p.id + '.' + lang + '.vtt');
    if (p.embed) asset('play/' + p.id + '/index.html');
    assert.notEqual(p.desc, slovak.find((q) => q.id === p.id).desc);
  }
});
test('Every independent project has its own source link and any download has a known size', () => {
  const entries = labs(en);
  assert.equal(entries.length, 38);
  assert.equal(entries.filter((p) => p.download).length, 17);
  for (const p of entries) {
    const path = p.id === 'kolobeh' ? 'portfolio/tree/main/public/play/kolobeh' : p.id;
    assert.equal(p.source, 'https://github.com/Ivan-Beneda/' + path);
    assert.ok(p.embed || p.video);
    for (const key of ['guide', 'note', 'detail', 'desc', 'role']) assert.ok(p[key]?.length > 8);
    if (p.size) {
      assert.match(p.size, /^\d+(?:\.\d+)? MB$/);
      assert.equal(p.download, p.source + '/releases/latest');
    }
  }
});
test('Meadowline only accepts completed server-replayable timetables', async () => {
  const replay = (data) =>
    validate(
      new Request('https://example.invalid/api/meadow', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(data),
      }),
      handle,
    );
  for (const id of [0, 1, 2]) {
    const game = create(id);
    assert.equal((await replay(snapshot(game))).status, 400);
    while (!game.end) {
      const i = suggest(game);
      if (i >= 0) assert.ok(buy(game, i));
      else tick(game);
    }
    assert.equal(game.end, 'won');
    const state = snapshot(game);
    const response = await replay(state);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      score: points(game),
      steps: game.steps,
      transfers: game.transfers,
      delivered: game.delivered,
    });
    assert.equal((await replay({ ...state, score: 9999 })).status, 400);
    assert.equal((await replay({ ...state, steps: game.steps + 1 })).status, 400);
  }
});
