import test from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { collection } from '../lib/projects.js';
import { labs } from '../lib/labs.js';
import { handle } from '../lib/labs/meadow/api.ts';
import { validate } from '../lib/labs/request.ts';
import { create, snapshot, points, suggest, buy, tick } from '../lib/labs/meadow/valley.ts';

const en = (a, b) => b,
  sk = (a, b) => a;
const asset = (p) => assert.ok(statSync(new URL('../public/' + p, import.meta.url)).size > 0, p);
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
    if (p.embed) asset('play/' + p.id + '/index.html');
    assert.notEqual(p.desc, slovak.find((q) => q.id === p.id).desc);
  }
});
test('Every independent project has its own source link and any download has a known size', () => {
  const entries = labs(en);
  assert.equal(entries.length, 24);
  assert.equal(entries.filter((p) => p.download).length, 6);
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
