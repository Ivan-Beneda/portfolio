import test from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { collection, collectionMeta } from '../lib/projects.js';
import { labs } from '../lib/labs.js';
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
  asset('copperwake-all.mp4');
  asset('copperwake-all.webp');
  asset('models/index.html');
  for (const name of ['pip', 'tram', 'tug', 'lark']) asset('model-' + name + '.webp');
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
    if (p.video) asset(p.video.slice(1));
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
  assert.equal(entries.length, 28);
  assert.equal(entries.filter((p) => p.download).length, 8);
  for (const p of entries) {
    assert.equal(p.source, 'https://github.com/Ivan-Beneda/' + p.id);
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
